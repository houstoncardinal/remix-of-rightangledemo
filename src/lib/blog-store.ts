/**
 * Blog storage (server only — call from server functions and server routes).
 *
 *   blog/posts/<id>         BlogPost
 *   blog/seeded/<id>        the shipped article <id> has been copied in once
 *   blog/media/<id>         an uploaded image (file + metadata)
 *   blog/media-index/<id>   MediaItem — the image library listing
 */
import { byPublished, isLivePost, type BlogPost } from "@/data/blog";
import { SHIPPED_REVISIONS, seedPosts } from "@/data/blog-posts";
import { fillMarkdown, fillText, phrases, visible } from "./credentials/model";
import { readingMinutes } from "./blog-format";
import { all, kv } from "./store";

export type PostSummary = Omit<BlogPost, "body" | "faqs" | "cta" | "seo"> & { minutes: number };

export type MediaItem = {
  id: string;
  src: string;
  name: string;
  type: string;
  size: number;
  width?: number;
  height?: number;
  alt: string;
  uploadedAt: string;
};

let seeding: Promise<void> | undefined;

/**
 * The newer shipped version of a stored article, when the stored copy is an
 * earlier shipped version nobody has edited in /admin › Blog. Edited copies
 * are never replaced.
 */
function newerShipped(stored: BlogPost | null | undefined) {
  if (!stored) return null;
  const shipped = seedPosts.find((post) => post.id === stored.id);
  if (!shipped || shipped.updatedAt === stored.updatedAt) return null;
  if (!SHIPPED_REVISIONS[stored.id]?.includes(stored.updatedAt)) return null;
  return { ...shipped, createdAt: stored.createdAt };
}

/** Local development reads the live database: show upgrades, don't write them. */
const PREVIEW_ONLY = import.meta.env.DEV;

/**
 * Copies each shipped article into storage once (edits and deletions then
 * stick), and replaces unedited copies of earlier shipped versions.
 */
export function ensureSeeded() {
  seeding ??= (async () => {
    const store = await kv();
    await Promise.all(
      seedPosts.map(async (post) => {
        const key = `blog/posts/${post.id}`;
        if (await store.get(`blog/seeded/${post.id}`)) {
          const newer = newerShipped(await store.get<BlogPost>(key));
          if (newer && !PREVIEW_ONLY) await store.set(key, newer);
          return;
        }
        if (PREVIEW_ONLY) return;
        if (!(await store.get(key))) await store.set(key, post);
        await store.set(`blog/seeded/${post.id}`, new Date().toISOString());
      }),
    );
  })().catch((error) => {
    seeding = undefined;
    throw error;
  });
  return seeding;
}

export async function allPosts(): Promise<BlogPost[]> {
  await ensureSeeded();
  const posts = await all<BlogPost>("blog/posts/");
  return (PREVIEW_ONLY ? posts.map((post) => newerShipped(post) ?? post) : posts).sort(byPublished);
}

/**
 * Fill credential tokens ({{cage}}, {{cslb}}, {{naics_list}} …) from the live
 * credential records, so articles always match /admin › Credentials.
 */
export function fillPost(post: BlogPost, values: Record<string, string>): BlogPost {
  const text = (value: string) => fillText(value, values);
  return {
    ...post,
    title: text(post.title) || post.title,
    dek: text(post.dek),
    excerpt: text(post.excerpt),
    body: fillMarkdown(post.body, values),
    faqs: post.faqs.flatMap((faq) => {
      const answer = text(faq.answer);
      return answer ? [{ ...faq, answer }] : [];
    }),
    cta: { ...post.cta, text: text(post.cta.text) },
    seo: { ...post.seo, description: text(post.seo.description) },
    cover: { ...post.cover, caption: text(post.cover.caption) },
  };
}

async function credentialValues() {
  try {
    const { readPublic } = await import("./credentials/repo.server");
    return phrases(visible((await readPublic()).items));
  } catch (error) {
    console.warn("[blog] credentials unavailable; credential sentences are left out", error);
    return {};
  }
}

export async function livePosts(): Promise<BlogPost[]> {
  const [posts, values] = await Promise.all([
    allPosts()
      .then((list) => list.filter((post) => isLivePost(post)))
      .catch((error) => {
        // Storage unavailable: the shipped articles still render.
        console.warn("[blog] storage unavailable, serving shipped articles", error);
        return seedPosts.filter((post) => isLivePost(post));
      }),
    credentialValues(),
  ]);
  return posts.map((post) => fillPost(post, values));
}

export function summarize(post: BlogPost): PostSummary {
  const { body, faqs: _faqs, cta: _cta, seo: _seo, ...rest } = post;
  return { ...rest, minutes: readingMinutes(body) };
}

export async function mediaLibrary(): Promise<MediaItem[]> {
  return (await all<MediaItem>("blog/media-index/")).sort((a, b) =>
    b.uploadedAt.localeCompare(a.uploadedAt),
  );
}

/**
 * Blog storage (server only — call from server functions and server routes).
 *
 *   blog/posts/<id>         BlogPost
 *   blog/seeded/<id>        the shipped article <id> has been copied in once
 *   blog/media/<id>         an uploaded image (file + metadata)
 *   blog/media-index/<id>   MediaItem — the image library listing
 */
import { byPublished, isLivePost, type BlogPost } from "@/data/blog";
import { seedPosts } from "@/data/blog-posts";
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

/** Copies each shipped article into storage once (edits and deletions then stick). */
export function ensureSeeded() {
  seeding ??= (async () => {
    const store = await kv();
    await Promise.all(
      seedPosts.map(async (post) => {
        if (await store.get(`blog/seeded/${post.id}`)) return;
        if (!(await store.get(`blog/posts/${post.id}`)))
          await store.set(`blog/posts/${post.id}`, post);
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
  return (await all<BlogPost>("blog/posts/")).sort(byPublished);
}

export async function livePosts(): Promise<BlogPost[]> {
  try {
    return (await allPosts()).filter((post) => isLivePost(post));
  } catch (error) {
    // Storage unavailable: the shipped articles still render.
    console.warn("[blog] storage unavailable, serving shipped articles", error);
    return seedPosts.filter((post) => isLivePost(post));
  }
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

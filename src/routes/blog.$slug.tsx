import { createFileRoute, redirect } from "@tanstack/react-router";

import { ArticleUnavailable, BlogArticle } from "@/components/site/blog/BlogArticle";
import { BLOG_NAME, categoryLabel, postPath, serviceLink } from "@/data/blog";
import { getPublicPost } from "@/lib/blog-api";
import { readingMinutes, wordCount } from "@/lib/blog-format";

/** Outbound links in an article body ([text](https://…)), cited in its schema. */
function citations(body: string) {
  const seen = new Set<string>();
  const out: { name: string; url: string }[] = [];
  for (const match of body.matchAll(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g)) {
    const [, name = "", url = ""] = match;
    if (/rightanglesolutionsinc\.com/.test(url) || seen.has(url)) continue;
    seen.add(url);
    out.push({ name: name.replace(/[*_`]/g, ""), url });
  }
  return out;
}
import { SERIF_FONT_LINKS } from "@/lib/blog-head";
import { blogPosting, faqPage, webPage } from "@/lib/schema";
import { canonicalUrl, ogCardFor, pageHead } from "@/lib/seo";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const data = await getPublicPost({ data: { slug: params.slug } });
    // An earlier URL of an article: send readers (and search engines) to the current one.
    if (data.moved)
      throw redirect({ to: "/blog/$slug", params: { slug: data.moved }, statusCode: 301 });
    return data;
  },
  staleTime: 0,
  head: ({ loaderData, params }) => {
    const post = loaderData?.post;
    const path = `/blog/${params.slug}`;
    if (!post) {
      const head = pageHead({
        title: `Article not found | ${BLOG_NAME}`,
        description:
          "This article isn’t available. Read the latest insights from Right Angle Solutions.",
        path,
        noindex: true,
      });
      return { ...head, links: [...head.links, ...SERIF_FONT_LINKS] };
    }
    const description = post.seo.description || post.excerpt || post.dek;
    const title = post.seo.title || `${post.title} | RAS`;
    // The branded card, only while it still shows this article's headline.
    const card = ogCardFor(postPath(post));
    const head = pageHead({
      title,
      description,
      path: postPath(post),
      image: post.cover.src,
      imageAlt: post.cover.alt,
      type: "article",
      card: card?.title === post.title ? card : undefined,
      schema: [
        ...webPage({
          path: postPath(post),
          name: post.title,
          description,
          image: post.cover.src,
          trail: [
            { name: "Insights", path: "/blog" },
            { name: post.title, path: postPath(post) },
          ],
          mainEntity: `${canonicalUrl(postPath(post))}#article`,
        }),
        blogPosting({
          path: postPath(post),
          title: post.title,
          description,
          image: post.cover.src,
          imageAlt: post.cover.alt,
          publishAt: post.publishAt,
          updatedAt: post.updatedAt,
          section: categoryLabel(post.category),
          tags: post.tags,
          words: wordCount(post.body),
          author: post.author,
          minutes: readingMinutes(post.body),
          citations: citations(post.body),
          about: post.related
            .map(serviceLink)
            .filter((item) => item !== undefined)
            .map((item) => ({ name: item.title, path: item.path })),
        }),
        ...(post.faqs.length ? [faqPage(postPath(post), post.faqs)] : []),
      ],
    });
    return {
      ...head,
      meta: [
        ...head.meta,
        { property: "article:published_time", content: post.publishAt },
        { property: "article:modified_time", content: post.updatedAt },
        { property: "article:section", content: categoryLabel(post.category) },
        ...post.tags.map((tag) => ({ property: "article:tag", content: tag })),
        ...(post.seo.keyword
          ? [{ name: "keywords", content: [post.seo.keyword, ...post.tags].join(", ") }]
          : []),
      ],
      links: [
        ...head.links,
        ...SERIF_FONT_LINKS,
        {
          rel: "alternate",
          type: "application/rss+xml",
          title: `${BLOG_NAME} RSS`,
          href: "/blog/rss.xml",
        },
      ],
    };
  },
  component: function Article() {
    const data = Route.useLoaderData();
    return data.post ? (
      <BlogArticle post={data.post} more={data.more} />
    ) : (
      <ArticleUnavailable more={data.more} />
    );
  },
});

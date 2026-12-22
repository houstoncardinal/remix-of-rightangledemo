import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { BlogIndex } from "@/components/site/blog/BlogIndex";
import { BLOG_NAME, postPath } from "@/data/blog";
import { getPublicPosts } from "@/lib/blog-api";
import { SERIF_FONT_LINKS } from "@/lib/blog-head";
import { ids, itemList, webPage } from "@/lib/schema";
import { canonicalUrl, pageHead } from "@/lib/seo";

const title = "Insights: Facilities, Infrastructure & Emergency Response | RAS";
const description =
  "Practical guidance from Right Angle Solutions on emergency response, federal facilities, water and wastewater infrastructure, safety and facility operations.";

/** /blog — RAS Insights (linked from the footer). Articles are managed in /admin › Blog. */
export const Route = createFileRoute("/blog/")({
  validateSearch: z.object({ topic: z.string().max(40).optional().catch(undefined) }),
  loader: () => getPublicPosts(),
  staleTime: 0,
  head: ({ loaderData }) => {
    const head = pageHead({
      title,
      description,
      path: "/blog",
      image: loaderData?.posts[0]?.cover.src ?? "/images/field/crew-briefing-sunrise.jpg",
      schema: [
        ...webPage({
          path: "/blog",
          name: `${BLOG_NAME} | Right Angle Solutions`,
          description,
          type: "CollectionPage",
          trail: [{ name: "Insights", path: "/blog" }],
        }),
        {
          "@type": "Blog",
          "@id": `${canonicalUrl("/blog")}#blog`,
          name: BLOG_NAME,
          url: canonicalUrl("/blog"),
          description,
          publisher: { "@id": ids.organization },
        },
        ...(loaderData?.posts.length
          ? [
              itemList(
                "/blog",
                `${BLOG_NAME} articles`,
                loaderData.posts.map((post) => ({
                  name: post.title,
                  path: postPath(post),
                  description: post.excerpt,
                })),
              ),
            ]
          : []),
      ],
    });
    return {
      ...head,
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
  component: function Blog() {
    const { posts } = Route.useLoaderData();
    const { topic } = Route.useSearch();
    return <BlogIndex posts={posts} topic={topic ?? ""} />;
  },
});

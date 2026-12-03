import { SITE_URL } from "@/data/site";

export const SITE_NAME = "Right Angle Solutions, Inc.®";
const DEFAULT_IMAGE = "/images/hero-site-lead.jpg";

export const absoluteUrl = (path: string) =>
  path.startsWith("http") ? path : `${SITE_URL}${path}`;

/** Canonical URL for a route path (no trailing slash except the root). */
export const canonicalUrl = (path: string) =>
  absoluteUrl(path === "/" ? "/" : path.replace(/\/$/, ""));

type JsonLd = Record<string, unknown>;

/**
 * Builds a route's <head>: title, description, canonical, robots, Open Graph,
 * Twitter card and (optionally) a JSON-LD @graph for the page.
 */
export function pageHead({
  title,
  description,
  path,
  image = DEFAULT_IMAGE,
  imageAlt,
  type = "website",
  schema = [],
  noindex = false,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
  schema?: JsonLd[];
  noindex?: boolean;
}) {
  const url = canonicalUrl(path);
  const img = absoluteUrl(image);
  return {
    meta: [
      { title },
      { name: "description", content: description },
      {
        name: "robots",
        content: noindex
          ? "noindex, follow"
          : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: type },
      { property: "og:url", content: url },
      { property: "og:image", content: img },
      { property: "og:image:alt", content: imageAlt ?? title },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: img },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: schema.length
      ? [
          {
            type: "application/ld+json",
            children: JSON.stringify({ "@context": "https://schema.org", "@graph": schema }),
          },
        ]
      : [],
  };
}

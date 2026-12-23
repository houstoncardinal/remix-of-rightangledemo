/** The serif used for article text (self-hosted), loaded on /blog pages only. */
export const SERIF_FONT_LINKS = [
  {
    rel: "preload",
    href: "/fonts/source-serif-4-normal-400-600.woff2",
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous" as const,
  },
  { rel: "stylesheet", href: "/fonts/serif.css" },
];

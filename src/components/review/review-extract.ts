/**
 * Reads a page of the site the way a reviewer needs it: every piece of text
 * in reading order (grouped by section), every image and video, every link,
 * the search and sharing details, and the facts worth double-checking.
 * Runs in the browser on the server-rendered HTML, so it's always verbatim.
 */

export type BlockType =
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "p"
  | "li"
  | "quote"
  | "caption"
  | "label"
  | "button"
  | "link"
  | "field"
  | "options"
  | "cell"
  | "text"
  | "image";

export type Block = { type: BlockType; text: string; href?: string; srOnly?: boolean };
export type Section = { label: string; blocks: Block[] };
export type PageImage = {
  src: string;
  alt: string;
  kind: "photo" | "logo" | "icon";
  context: string;
};
export type PageLink = { text: string; href: string; kind: LinkKind };
export type LinkKind = "page" | "section" | "external" | "phone" | "email" | "file";
/** A detail worth confirming. `key` is the same on every page it appears on. */
export type Flag = { key: string; category: FlagCategory; value: string; context: string };
export type FlagCategory = (typeof FLAG_CATEGORIES)[number]["id"];

export type PageScan = {
  path: string;
  status: number;
  name: string;
  meta: {
    title: string;
    description: string;
    canonical: string;
    robots: string;
    ogImage: string;
    ogAlt: string;
    schema: string[];
  };
  sections: Section[];
  images: PageImage[];
  videos: { src: string; poster: string }[];
  links: PageLink[];
  flags: Flag[];
  words: number;
};

const BLOCK_TAGS: Record<string, BlockType> = {
  H1: "h1",
  H2: "h2",
  H3: "h3",
  H4: "h4",
  H5: "h4",
  H6: "h4",
  P: "p",
  LI: "li",
  BLOCKQUOTE: "quote",
  FIGCAPTION: "caption",
  CAPTION: "caption",
  DT: "label",
  DD: "p",
  TH: "cell",
  TD: "cell",
  LABEL: "label",
  LEGEND: "label",
  SUMMARY: "button",
  BUTTON: "button",
};
const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "SVG", "IFRAME", "HEAD"]);
const SECTION_TAGS = new Set(["SECTION", "ASIDE", "NAV", "FORM", "ARTICLE", "HEADER", "FOOTER"]);

const clean = (text: string) => text.replace(/\s+/g, " ").trim();

// Text is read as a desktop visitor sees it: phone-only variants are left out.
const DESKTOP_HIDDEN = /(?:^|\s)(?:sm|md|lg|xl):hidden(?:\s|$)/;
const INLINE = new Set([
  "SPAN",
  "A",
  "STRONG",
  "EM",
  "B",
  "I",
  "U",
  "SMALL",
  "MARK",
  "ABBR",
  "CODE",
  "SUP",
  "SUB",
  "TIME",
  "BDI",
  "Q",
]);

// Laid out as its own box (or inside a flex/grid row), so it reads as a separate phrase.
const BOXED = /(?:^|\s)(?:block|flex|grid|inline-flex|inline-block|inline-grid|table)(?:\s|$)/;

function isInline(el: Element) {
  if (!INLINE.has(el.tagName.toUpperCase())) return false;
  if (BOXED.test(el.getAttribute("class") ?? "")) return false;
  return !BOXED.test(el.parentElement?.getAttribute("class") ?? "");
}

function skipped(el: Element) {
  return (
    SKIP.has(el.tagName.toUpperCase()) ||
    el.getAttribute("aria-hidden") === "true" ||
    el.hasAttribute("hidden") ||
    DESKTOP_HIDDEN.test(el.getAttribute("class") ?? "")
  );
}

/** Visible text of an element: <br> becomes a space, hidden parts are left out. */
function textOf(node: Node, inline = false): string {
  let out = "";
  node.childNodes.forEach((child) => {
    if (child.nodeType === 3) out += child.textContent ?? "";
    else if (child.nodeType === 1) {
      const el = child as Element;
      if (el.tagName === "BR") out += " ";
      else if (el.tagName === "WBR" || skipped(el)) return;
      else if (isInline(el)) out += textOf(el, true);
      else out += ` ${textOf(el)} `;
    }
  });
  // Inline text keeps its edge spaces so neighbouring words don't merge.
  return inline ? out.replace(/\s+/g, " ") : clean(out);
}

const hasBlockInside = (el: Element) =>
  Boolean(el.querySelector(Object.keys(BLOCK_TAGS).join(",").toLowerCase()));

const ownText = (el: Element) =>
  Array.from(el.childNodes).some((child) => child.nodeType === 3 && clean(child.textContent ?? ""));

const isSrOnly = (el: Element) => Boolean(el.closest(".sr-only"));

function linkKind(href: string): LinkKind {
  if (href.startsWith("tel:")) return "phone";
  if (href.startsWith("mailto:")) return "email";
  if (href.startsWith("#")) return "section";
  if (/\.(pdf|docx?|xlsx?|zip)(\?|$)/i.test(href)) return "file";
  if (/^https?:\/\//.test(href) && !href.includes("rightanglesolutionsinc.com")) return "external";
  return "page";
}

function imageKind(src: string, alt: string): PageImage["kind"] {
  if (/\/(logos|badges|brand)\//.test(src) || /logo/i.test(src)) return "logo";
  if (src.endsWith(".svg") || /icon/i.test(src) || !alt) return "icon";
  return "photo";
}

/** The sections of a part of the page (main, header or footer), in reading order. */
export function readContent(root: Element) {
  const sections: Section[] = [];
  const images: PageImage[] = [];
  const videos: { src: string; poster: string }[] = [];
  const links: PageLink[] = [];
  let current: Section = { label: "Top of page", blocks: [] };
  sections.push(current);

  const push = (block: Block) => {
    if (!block.text) return;
    const last = current.blocks[current.blocks.length - 1];
    if (last && last.type === block.type && last.text === block.text) return;
    current.blocks.push(block);
  };

  const sectionLabel = (el: Element) => {
    const heading = el.querySelector("h1, h2, h3");
    return clean(
      el.getAttribute("aria-label") ||
        (el.getAttribute("aria-labelledby") &&
          el.ownerDocument.getElementById(el.getAttribute("aria-labelledby")!)?.textContent) ||
        (heading ? textOf(heading) : "") ||
        el.tagName.toLowerCase(),
    );
  };

  const walk = (el: Element) => {
    if (skipped(el)) return;
    const tag = el.tagName.toUpperCase();

    if (
      SECTION_TAGS.has(tag) &&
      el !== root &&
      el.parentElement?.closest("section, form") == null
    ) {
      current = { label: sectionLabel(el), blocks: [] };
      sections.push(current);
    }

    if (tag === "IMG") {
      const src = el.getAttribute("src") ?? "";
      const alt = el.getAttribute("alt") ?? "";
      if (src) {
        const kind = imageKind(src, alt);
        images.push({ src, alt, kind, context: current.label });
        push({ type: "image", text: alt || "(decorative image, no description)" });
      }
      return;
    }
    if (tag === "VIDEO") {
      const source =
        el.querySelector("source:last-of-type")?.getAttribute("src") ??
        el.getAttribute("src") ??
        "";
      videos.push({ src: source.split("#")[0] ?? source, poster: el.getAttribute("poster") ?? "" });
      return;
    }
    if (tag === "INPUT" || tag === "TEXTAREA") {
      const type = el.getAttribute("type") ?? "text";
      if (["hidden", "checkbox", "radio", "submit"].includes(type)) {
        if (type === "submit") push({ type: "button", text: el.getAttribute("value") ?? "" });
        return;
      }
      const placeholder = el.getAttribute("placeholder");
      if (placeholder) push({ type: "field", text: `Placeholder: “${placeholder}”` });
      return;
    }
    if (tag === "SELECT") {
      const options = Array.from(el.querySelectorAll("option"))
        .map((option) => clean(option.textContent ?? ""))
        .filter(Boolean);
      if (options.length) push({ type: "options", text: options.join(" · ") });
      return;
    }

    const blockType = BLOCK_TAGS[tag];
    if (tag === "A") {
      const href = el.getAttribute("href") ?? "";
      const text = textOf(el) || el.getAttribute("aria-label") || "";
      if (href) links.push({ text: clean(text) || href, href, kind: linkKind(href) });
      if (!hasBlockInside(el) && !el.querySelector("img")) {
        push({ type: "link", text, href, srOnly: isSrOnly(el) });
        return;
      }
    } else if (blockType && !hasBlockInside(el)) {
      // Links inside a paragraph or list item still count as links.
      el.querySelectorAll("a[href]").forEach((a) => {
        const href = a.getAttribute("href")!;
        links.push({ text: textOf(a) || href, href, kind: linkKind(href) });
      });
      el.querySelectorAll("img").forEach((img) => walk(img));
      push({ type: blockType, text: textOf(el), srOnly: isSrOnly(el) });
      return;
    } else if (!blockType && ownText(el) && !hasBlockInside(el) && !el.querySelector("img, a")) {
      push({ type: "text", text: textOf(el), srOnly: isSrOnly(el) });
      return;
    }

    // Inline background photos.
    const style = el.getAttribute("style") ?? "";
    const background = style.match(/background-image:\s*url\(["']?([^"')]+)/)?.[1];
    if (background)
      images.push({ src: background, alt: "", kind: "photo", context: current.label });

    Array.from(el.children).forEach(walk);
  };

  Array.from(root.children).forEach(walk);
  return { sections: sections.filter((section) => section.blocks.length), images, videos, links };
}

/* --------------------------------------------------------------- Flags -- */

export const FLAG_CATEGORIES = [
  {
    id: "contact",
    label: "Phone numbers & emails",
    hint: "Correct, current and answered.",
    pattern: /\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b|[\w.+-]+@[\w-]+\.[\w.]+/g,
  },
  {
    id: "address",
    label: "Addresses & locations",
    hint: "Correct and current.",
    pattern:
      /\b\d{2,5}\s+[A-Z][\w.]*(?:\s+[A-Z][\w.]*)*\s+(?:Street|St\.?|Road|Rd\.?|Avenue|Ave\.?|Boulevard|Blvd\.?|Drive|Dr\.?|Way|Lane|Ln\.?)\b(?:,?\s*Suite\s*\w+)?|\b(?:Anaheim|Twin Falls|Gainesville|Winter Haven|Dallas),?\s+(?:CA|ID|GA|FL|TX)\b/g,
  },
  {
    id: "registration",
    label: "Registration numbers & codes",
    hint: "Match your official records (SAM, CSLB, DOT, EPA).",
    pattern:
      /\b(?:UEI|CAGE(?: code)?|CSLB(?: Lic\.?)?|DOT|MC|EPA ID|NAICS)\b[\s#:]*[A-Z0-9]{4,12}\b|\bTZGZZKMX8T44\b|\b6BTA7\b|\bCAR000276337\b|\b946386\b|\b2810688\b|\b(?:5[0-9]{5}|2[0-9]{5})\b/g,
  },
  {
    id: "credential",
    label: "Certifications & credentials",
    hint: "Currently held, and worded accurately.",
    pattern:
      /\blicensed,? bonded,? (?:and|&) insured\b|\b(?:OSHA(?:\s?10|\s?30)?|HAZWOPER(?:\s?40)?|CMMC(?: Level 1)?|NIST 800-171|NMSDC|MBE|Minority Business Enterprise|TWIC|AWS|ASME|API|CWI|FEMA|ISNetworld|BCSP|SAM(?:-registered)?|PIEE|SPRS)\b/g,
  },
  {
    id: "stat",
    label: "Numbers & statistics",
    hint: "Accurate and provable if asked.",
    pattern:
      /\b\d[\d,.]*\s?(?:\+|%)|\b\d+\/\d+(?:\/\d+)?\b|\b[1-9]\d*\+?\s(?:years?|states|offices|hours?|minutes|industries|divisions|markets|clients|sites|locations)\b/gi,
  },
  {
    id: "claim",
    label: "Claims & promises",
    hint: "Something you’re comfortable standing behind.",
    pattern:
      /\b(?:Fortune \d+|trusted by[^.]{0,30}|industry leaders?|guarantee[sd]?|every time|best[- ]in[- ]class|unmatched|world[- ]class|the only|always|make it right)\b/gi,
  },
  {
    id: "reference",
    label: "Client references & past performance",
    hint: "Accurate, and nothing confidential or named without permission.",
    pattern:
      /\b(?:theme park(?: resort)?|military installation|food (?:&|and) beverage manufacturer|aerospace (?:clients?|manufacturer)|EV (?:vehicle )?manufactur\w*|defense contractor|amusement park\w*|longest-standing client)\b/gi,
  },
] as const;

/** The same detail written differently ((855) 218-0440 vs 855-218-0440) shares one key. */
export function factKey(category: FlagCategory, value: string) {
  const normalized =
    category === "contact" && /\d{3}.*\d{4}/.test(value)
      ? value.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "")
      : value.toLowerCase().replace(/\s+/g, " ").trim();
  return `${category}:${normalized}`;
}

const testimonialKey = (text: string) => {
  let hash = 0;
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return `reference:quote-${(hash >>> 0).toString(36)}`;
};

function findFlags(sections: Section[]): Flag[] {
  const flags: Flag[] = [];
  const seen = new Set<string>();
  for (const section of sections)
    for (const block of section.blocks) {
      if (block.type === "image") continue;
      if (
        block.type === "quote" ||
        (block.type === "p" && /^[“"]/.test(block.text) && block.text.length > 60)
      ) {
        const key = testimonialKey(block.text);
        if (!seen.has(key)) {
          seen.add(key);
          flags.push({ key, category: "reference", value: block.text, context: "Testimonial" });
        }
      }
      for (const category of FLAG_CATEGORIES) {
        for (const match of block.text.matchAll(category.pattern)) {
          const value = match[0].trim();
          const key = factKey(category.id, value);
          if (seen.has(key)) continue;
          seen.add(key);
          flags.push({ key, category: category.id, value, context: block.text });
        }
      }
    }
  return flags;
}

/** Splits text into plain and flagged parts, for highlighting. */
export function highlightParts(text: string) {
  const ranges: { start: number; end: number; category: FlagCategory }[] = [];
  for (const category of FLAG_CATEGORIES)
    for (const match of text.matchAll(category.pattern)) {
      const start = match.index ?? 0;
      const end = start + match[0].length;
      if (!ranges.some((range) => start < range.end && end > range.start))
        ranges.push({ start, end, category: category.id });
    }
  ranges.sort((a, b) => a.start - b.start);
  const parts: { text: string; category?: FlagCategory }[] = [];
  let at = 0;
  for (const range of ranges) {
    if (range.start > at) parts.push({ text: text.slice(at, range.start) });
    parts.push({ text: text.slice(range.start, range.end), category: range.category });
    at = range.end;
  }
  if (at < text.length) parts.push({ text: text.slice(at) });
  return parts;
}

/* ---------------------------------------------------------------- Scan -- */

const meta = (doc: Document, selector: string) =>
  doc.querySelector(selector)?.getAttribute("content") ?? "";

export async function scanPage(path: string): Promise<PageScan> {
  const response = await fetch(path, { headers: { Accept: "text/html" } });
  const html = await response.text();
  const doc = new DOMParser().parseFromString(html, "text/html");
  const main = doc.querySelector("main") ?? doc.body;
  const content = readContent(main);
  const schema = Array.from(doc.querySelectorAll('script[type="application/ld+json"]')).flatMap(
    (script) => {
      try {
        const graph = JSON.parse(script.textContent ?? "{}")["@graph"] ?? [];
        return (graph as { "@type"?: string | string[] }[]).flatMap((node) =>
          node["@type"] ? [node["@type"]].flat() : [],
        );
      } catch {
        return [];
      }
    },
  );
  const words = content.sections
    .flatMap((section) => section.blocks)
    .filter((block) => block.type !== "image")
    .reduce((sum, block) => sum + block.text.split(/\s+/).filter(Boolean).length, 0);
  // The page's name: the main heading's first line (not its subtitle).
  const h1 = main.querySelector("h1");
  const lead = h1?.querySelector(":scope > span");
  const name = clean((lead && textOf(lead)) || (h1 ? textOf(h1) : ""));
  const title = clean(doc.querySelector("title")?.textContent ?? "");
  return {
    path,
    status: response.status,
    name: name || title.split(" | ")[0] || path,
    meta: {
      title,
      description: meta(doc, 'meta[name="description"]'),
      canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? "",
      robots: meta(doc, 'meta[name="robots"]'),
      ogImage: meta(doc, 'meta[property="og:image"]').replace(/^https?:\/\/[^/]+/, ""),
      ogAlt: meta(doc, 'meta[property="og:image:alt"]'),
      schema: [...new Set(schema)],
    },
    ...content,
    flags: findFlags(content.sections),
    words,
  };
}

/** The site-wide header and footer, read from the home page. */
export async function scanChrome() {
  const html = await (await fetch("/")).text();
  const doc = new DOMParser().parseFromString(html, "text/html");
  const header = doc.querySelector("body header");
  const footer = doc.querySelector("body footer");
  return {
    header: header ? readContent(header) : null,
    footer: footer ? readContent(footer) : null,
  };
}

/** Every page to review: the sitemaps, live job postings and the not-found screen. */
export async function listPages(notFound: string) {
  const locs = async (url: string) => {
    try {
      const xml = await (await fetch(url)).text();
      return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]!).pathname);
    } catch {
      return [];
    }
  };
  const [main, blog] = await Promise.all([locs("/sitemap.xml"), locs("/blog/sitemap.xml")]);
  let jobs: string[] = [];
  try {
    const careers = new DOMParser().parseFromString(
      await (await fetch("/careers")).text(),
      "text/html",
    );
    jobs = Array.from(careers.querySelectorAll('a[href^="/careers/"]'))
      .map((a) => (a.getAttribute("href") ?? "").split(/[?#]/)[0]!)
      .filter((href) => /^\/careers\/[^/]+$/.test(href));
  } catch {
    /* no open positions */
  }
  return [...new Set([...main, ...blog, ...jobs, notFound])];
}

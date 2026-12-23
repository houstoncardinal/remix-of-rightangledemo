/**
 * Reads what's under a box drawn on the page (the live site, or the page in
 * the /site-review preview frame): which section it's in, the nearest
 * heading, what kind of thing it is, its text, images and links. Sent with
 * the edit so the team knows exactly where it is and what it covers.
 */
import type { ReviewContext } from "@/data/site-review";
import type { Box } from "./ReviewMarkup";

type Collected = Omit<ReviewContext, "where" | "summary">;

const HEADINGS = "h1,h2,h3,h4,h5,h6,[role=heading]";
const SKIP = "[data-review-skip],script,style,noscript,template,svg title";
const clean = (value: string | null | undefined, max = 200) =>
  (value ?? "").replace(/\s+/g, " ").trim().slice(0, max);

const overlap = (rect: DOMRect, box: Box) => {
  const w = Math.min(rect.right, box.x + box.w) - Math.max(rect.left, box.x);
  const h = Math.min(rect.bottom, box.y + box.h) - Math.max(rect.top, box.y);
  return w > 0 && h > 0 ? w * h : 0;
};
/** Share of an element's own area that's inside the box. */
const inside = (rect: DOMRect, box: Box) =>
  rect.width * rect.height > 0 ? overlap(rect, box) / (rect.width * rect.height) : 0;

const visible = (el: Element) => {
  const view = el.ownerDocument.defaultView;
  if (!view) return false;
  const style = view.getComputedStyle(el);
  return style.visibility !== "hidden" && style.display !== "none" && Number(style.opacity) > 0.05;
};

const humanize = (id: string) =>
  id
    .replace(/[-_]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^\w/, (char) => char.toUpperCase())
    .trim();

/** A readable name for a section-like element, or "" when it has none. */
function sectionLabel(el: Element): string {
  const tag = el.tagName.toLowerCase();
  const doc = el.ownerDocument;
  const labelled = el.getAttribute("aria-labelledby");
  if (labelled) {
    const text = labelled
      .split(/\s+/)
      .map((id) => clean(doc.getElementById(id)?.textContent))
      .join(" ")
      .trim();
    if (text) return clean(text, 80);
  }
  const aria = clean(el.getAttribute("aria-label"), 80);
  if (tag === "header" && el.closest("body > *, #root > *") && !el.closest("main"))
    return "Site header";
  if (tag === "footer" && !el.closest("main")) return "Site footer";
  if (aria) return aria;
  // The block holding the page's main heading is its hero banner.
  if (tag !== "header" && tag !== "footer" && el.querySelector("h1")) return "Hero banner";
  const heading = el.querySelector("h1,h2,h3");
  const text = clean(heading?.textContent, 80);
  if (text) return text;
  if (el.id && !/^(root|app|main|__)/.test(el.id)) return humanize(el.id);
  return "";
}

/** Short CSS path for whoever makes the change (ids, else tag:nth-of-type). */
function cssPath(el: Element): string {
  const parts: string[] = [];
  let node: Element | null = el;
  while (node && node.tagName.toLowerCase() !== "body" && parts.length < 5) {
    const tag = node.tagName.toLowerCase();
    if (node.id) {
      parts.unshift(`${tag}#${CSS.escape(node.id)}`);
      break;
    }
    const parent: Element | null = node.parentElement;
    const same = parent
      ? Array.from(parent.children).filter((child) => child.tagName === node!.tagName)
      : [];
    parts.unshift(same.length > 1 ? `${tag}:nth-of-type(${same.indexOf(node) + 1})` : tag);
    node = parent;
  }
  return parts.join(" > ");
}

function browserName(agent: string) {
  const browser =
    /Edg\/(\d+)/.exec(agent)?.[1] !== undefined
      ? `Edge ${/Edg\/(\d+)/.exec(agent)![1]}`
      : /Firefox\/(\d+)/.test(agent)
        ? `Firefox ${/Firefox\/(\d+)/.exec(agent)![1]}`
        : /Chrome\/(\d+)/.test(agent)
          ? `Chrome ${/Chrome\/(\d+)/.exec(agent)![1]}`
          : /Version\/(\d+).*Safari/.test(agent)
            ? `Safari ${/Version\/(\d+)/.exec(agent)![1]}`
            : "Browser";
  const os = /iPhone|iPad/.test(agent)
    ? "iOS"
    : /Android/.test(agent)
      ? "Android"
      : /Mac OS X/.test(agent)
        ? "macOS"
        : /Windows/.test(agent)
          ? "Windows"
          : /Linux/.test(agent)
            ? "Linux"
            : "";
  return os ? `${browser} on ${os}` : browser;
}

/** `box` is in the window's viewport pixels. */
export function collectEditContext(win: Window, box: Box): Collected {
  const doc = win.document;
  const empty: Collected = {
    url: "",
    pageTitle: "",
    section: "",
    sectionId: "",
    heading: "",
    element: "area",
    text: "",
    images: [],
    links: [],
    selector: "",
    viewport: `${Math.round(win.innerWidth)}×${Math.round(win.innerHeight)}`,
    browser: browserName(win.navigator.userAgent),
  };
  try {
    empty.url = `${win.location.origin}${win.location.pathname}${win.location.hash}`;
    empty.pageTitle = clean(doc.title, 160);

    // The element that holds the box: start at its centre and widen until it
    // covers most of the box.
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    let focus =
      doc.elementsFromPoint(cx, cy).find((el) => !el.closest(SKIP) && el !== doc.documentElement) ??
      doc.body;
    while (focus.parentElement && focus !== doc.body) {
      const rect = focus.getBoundingClientRect();
      if (overlap(rect, box) >= box.w * box.h * 0.75) break;
      focus = focus.parentElement;
    }

    // Visible text inside the box, in reading order.
    const pieces: string[] = [];
    const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
    const range = doc.createRange();
    let length = 0;
    for (let node = walker.nextNode(); node && length < 900; node = walker.nextNode()) {
      const value = clean(node.textContent, 400);
      const parent = node.parentElement;
      if (!value || !parent || parent.closest(SKIP)) continue;
      range.selectNodeContents(node);
      const rect = range.getBoundingClientRect();
      if (inside(rect, box) < 0.5 || !visible(parent)) continue;
      pieces.push(value);
      length += value.length + 1;
    }
    const text = clean(pieces.join(" "), 600);

    const within = (selector: string, share = 0.4) =>
      Array.from(doc.body.querySelectorAll(selector)).filter(
        (el) =>
          !el.closest(SKIP) && inside(el.getBoundingClientRect(), box) >= share && visible(el),
      );

    const images = within("img, picture > source + img, [role=img]", 0.3)
      .map((el) => ({
        src: clean(el instanceof HTMLImageElement ? el.currentSrc || el.src : "", 300).replace(
          win.location.origin,
          "",
        ),
        alt: clean(el.getAttribute("alt") ?? el.getAttribute("aria-label"), 160),
      }))
      .slice(0, 4);
    const links = within("a[href], button", 0.5)
      .map((el) => ({
        text: clean(el.textContent || el.getAttribute("aria-label"), 80),
        href: clean(el.getAttribute("href"), 300),
      }))
      .filter((link) => link.text || link.href)
      .slice(0, 6);
    const headingsIn = within(HEADINGS, 0.5);

    // What was boxed, in plain words.
    const headingText = clean(headingsIn.map((el) => el.textContent).join(" "));
    const linkText = clean(links.map((link) => link.text).join(" "));
    const element =
      within("iframe[src*='map'], .leaflet-container, [data-map]", 0.3).length > 0
        ? "map"
        : within("video, iframe[src*='youtube'], iframe[src*='vimeo']", 0.3).length > 0
          ? "video"
          : images.length && text.length < 24
            ? "image"
            : focus.closest("form") || within("input, textarea, select", 0.5).length > 1
              ? "form"
              : within("table", 0.5).length || focus.closest("table")
                ? "table"
                : headingsIn.length && headingText.length >= text.length * 0.8
                  ? "heading"
                  : links.length && linkText.length >= text.length * 0.8
                    ? links.some((link) => !link.href)
                      ? "button"
                      : "link"
                    : focus.closest("ul, ol") && within("li", 0.5).length > 1
                      ? "list"
                      : text
                        ? "text"
                        : images.length
                          ? "image"
                          : "area";

    // The section it sits in.
    let section = "";
    let sectionId = "";
    for (let node: Element | null = focus; node && node !== doc.body; node = node.parentElement) {
      if (
        !node.matches("section, header, footer, nav, aside, article, [aria-label], [data-section]")
      )
        continue;
      const label = sectionLabel(node);
      if (label) {
        section = label;
        sectionId = node.id ?? "";
        break;
      }
    }
    if (!sectionId) {
      const withId = focus.closest("section[id], [id][aria-label], [data-section][id]");
      sectionId = withId?.id ?? "";
    }

    // The nearest heading: one inside the box, else the last one above it.
    let heading = headingText ? clean(headingsIn[0]?.textContent, 160) : "";
    if (!heading) {
      const all = Array.from(doc.body.querySelectorAll(HEADINGS)).filter(
        (el) => !el.closest(SKIP) && visible(el),
      );
      const above = all.filter((el) => el.getBoundingClientRect().top <= box.y + box.h / 2);
      heading = clean((above.at(-1) ?? all[0])?.textContent, 160);
    }

    return {
      ...empty,
      section: clean(section, 80),
      sectionId: clean(sectionId, 80),
      heading,
      element,
      text,
      images,
      links,
      selector: clean(cssPath(focus), 240),
    };
  } catch {
    return empty;
  }
}

/**
 * A live SEO audit of the public site, run from the browser in /admin.
 *
 * It reads the sitemaps (the list of pages Google is told about), then loads
 * each page's server-rendered HTML — exactly what search engines receive —
 * and checks what they look at: status, title, description, canonical,
 * robots, headings, content length, image alt text, social preview and
 * structured data. Nothing is guessed from source files, so the numbers
 * always match the site as it is right now.
 */
import { keywordCoverage, sitePages } from "./seo-pages";

export type CheckLevel = "error" | "warning" | "pass";
export type Check = { id: string; level: CheckLevel; label: string; detail?: string | undefined };

export type PageAudit = {
  path: string;
  group: string;
  name: string;
  status: number;
  ms: number;
  bytes: number;
  title: string;
  description: string;
  canonical: string;
  robots: string;
  lang: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  schemaTypes: string[];
  h1: string[];
  h2: number;
  words: number;
  images: number;
  imagesNoAlt: number;
  internalLinks: number;
  keywords: { phrase: string; name: string; found: boolean }[];
  checks: Check[];
  score: number;
};

export type SiteCheck = { id: string; label: string; ok: boolean; detail: string; href: string };

export type AuditResult = {
  at: string;
  pages: PageAudit[];
  site: SiteCheck[];
  score: number;
};

export const GROUP_ORDER = ["Core", "Divisions", "Capabilities", "Markets", "Blog", "Careers"];

export function groupOf(path: string) {
  if (path.startsWith("/divisions/")) return "Divisions";
  if (path.startsWith("/capabilities/")) return "Capabilities";
  if (path.startsWith("/markets/")) return "Markets";
  if (path.startsWith("/blog")) return "Blog";
  if (path.startsWith("/careers")) return "Careers";
  return "Core";
}

const TITLE_MAX = 60;
const TITLE_MIN = 30;
const DESC_MAX = 160;
const DESC_MIN = 70;
const THIN = 250;

async function fetchText(path: string) {
  const started = performance.now();
  const response = await fetch(path, { cache: "no-store", headers: { accept: "text/html,*/*" } });
  const text = await response.text();
  return { status: response.status, text, ms: Math.round(performance.now() - started) };
}

const locs = (xml: string) =>
  [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((match) => {
    try {
      return new URL(match[1]!).pathname;
    } catch {
      return match[1]!;
    }
  });

/** Every page in the sitemaps, in sitemap order, plus the site-wide checks. */
async function discover(): Promise<{ paths: string[]; site: SiteCheck[] }> {
  const [main, blog, robots, llms] = await Promise.all(
    ["/sitemap.xml", "/blog/sitemap.xml", "/robots.txt", "/llms.txt"].map((path) =>
      fetchText(path).catch(() => ({ status: 0, text: "", ms: 0 })),
    ),
  );
  const mainPaths = main!.status === 200 ? locs(main!.text) : [];
  const blogPaths = blog!.status === 200 ? locs(blog!.text) : [];
  const paths = [...new Set([...mainPaths, ...blogPaths])];
  const robotsText = robots!.status === 200 ? robots!.text : "";
  const blocksAll = /^\s*Disallow:\s*\/\s*$/im.test(robotsText);
  const site: SiteCheck[] = [
    {
      id: "sitemap",
      label: "Sitemap",
      ok: mainPaths.length > 0,
      detail: mainPaths.length ? `${mainPaths.length} pages listed` : "Missing or empty",
      href: "/sitemap.xml",
    },
    {
      id: "blog-sitemap",
      label: "Blog sitemap",
      ok: blog!.status === 200,
      detail: blog!.status === 200 ? `${blogPaths.length} pages listed` : "Missing",
      href: "/blog/sitemap.xml",
    },
    {
      id: "robots",
      label: "robots.txt",
      ok: robots!.status === 200 && !blocksAll && /sitemap:/i.test(robotsText),
      detail:
        robots!.status !== 200
          ? "Missing"
          : blocksAll
            ? "Blocks every search engine"
            : /sitemap:/i.test(robotsText)
              ? "Open to search engines, points to the sitemaps"
              : "Doesn’t point to the sitemap",
      href: "/robots.txt",
    },
    {
      id: "llms",
      label: "AI profile (llms.txt)",
      ok: llms!.status === 200 && llms!.text.length > 200,
      detail:
        llms!.status === 200
          ? `${Math.round(llms!.text.length / 100) / 10}k characters for AI assistants`
          : "Missing",
      href: "/llms.txt",
    },
  ];
  return { paths, site };
}

const meta = (doc: Document, selector: string) =>
  doc.querySelector(selector)?.getAttribute("content")?.trim() ?? "";

function schemaTypesOf(doc: Document) {
  const types = new Set<string>();
  const visit = (node: unknown) => {
    if (Array.isArray(node)) return node.forEach(visit);
    if (!node || typeof node !== "object") return;
    const record = node as Record<string, unknown>;
    const type = record["@type"];
    if (typeof type === "string") types.add(type);
    else if (Array.isArray(type))
      type.forEach((value) => typeof value === "string" && types.add(value));
    if (record["@graph"]) visit(record["@graph"]);
  };
  doc.querySelectorAll('script[type="application/ld+json"]').forEach((script) => {
    try {
      visit(JSON.parse(script.textContent ?? ""));
    } catch {
      types.add("Invalid JSON-LD");
    }
  });
  return [...types];
}

const names = new Map(sitePages.map((page) => [page.path, page.title]));

function auditHtml(path: string, status: number, html: string, ms: number): PageAudit {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const title = doc.querySelector("title")?.textContent?.trim() ?? "";
  const description = meta(doc, 'meta[name="description"]');
  const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? "";
  const robots = meta(doc, 'meta[name="robots"]');
  const h1 = [...doc.querySelectorAll("h1")].map((node) =>
    (node.textContent ?? "").replace(/\s+/g, " ").trim(),
  );
  const images = [...doc.querySelectorAll("main img, body img")];
  const imagesNoAlt = images.filter((img) => !img.hasAttribute("alt")).length;
  const internalLinks = new Set(
    [...doc.querySelectorAll("a[href^='/']")].map((link) => link.getAttribute("href")),
  ).size;
  const main = (doc.querySelector("main") ?? doc.body)?.cloneNode(true) as HTMLElement | undefined;
  main
    ?.querySelectorAll("script, style, noscript, svg, nav, footer, header")
    .forEach((node) => node.remove());
  const words = (main?.textContent ?? "").split(/\s+/).filter((word) => /\w/.test(word)).length;
  const schemaTypes = schemaTypesOf(doc);
  const keywords = keywordCoverage({ group: "", title: "", path, metaTitle: title, description });
  const audit: PageAudit = {
    path,
    group: groupOf(path),
    name: names.get(path) ?? h1[0] ?? title.split("|")[0]?.trim() ?? path,
    status,
    ms,
    bytes: html.length,
    title,
    description,
    canonical,
    robots,
    lang: doc.documentElement.getAttribute("lang") ?? "",
    ogTitle: meta(doc, 'meta[property="og:title"]'),
    ogDescription: meta(doc, 'meta[property="og:description"]'),
    ogImage: meta(doc, 'meta[property="og:image"]'),
    schemaTypes,
    h1,
    h2: doc.querySelectorAll("h2").length,
    words,
    images: images.length,
    imagesNoAlt,
    internalLinks,
    keywords,
    checks: [],
    score: 0,
  };
  audit.checks = pageChecks(audit);
  return audit;
}

function pageChecks(page: PageAudit): Check[] {
  const checks: Check[] = [];
  const add = (id: string, level: CheckLevel, label: string, detail?: string) =>
    checks.push({ id, level, label, detail });

  if (page.status !== 200) {
    add(
      "status",
      "error",
      `Page returns ${page.status || "no response"}`,
      "Search engines drop pages that don’t load.",
    );
    return checks;
  }
  add("status", "pass", "Page loads (200 OK)");

  if (!page.title) add("title", "error", "No page title");
  else if (page.title.length > TITLE_MAX)
    add(
      "title",
      "warning",
      `Title is ${page.title.length} characters`,
      `Google shows about ${TITLE_MAX}; the end gets cut off.`,
    );
  else if (page.title.length < TITLE_MIN)
    add(
      "title",
      "warning",
      `Title is short (${page.title.length} characters)`,
      "Use the space to describe the service and place.",
    );
  else add("title", "pass", `Title length is good (${page.title.length})`);

  if (!page.description)
    add("description", "error", "No meta description", "Google will make up its own snippet.");
  else if (page.description.length > DESC_MAX)
    add(
      "description",
      "warning",
      `Description is ${page.description.length} characters`,
      `Google shows about ${DESC_MAX}.`,
    );
  else if (page.description.length < DESC_MIN)
    add(
      "description",
      "warning",
      `Description is short (${page.description.length} characters)`,
      `Aim for ${DESC_MIN}–${DESC_MAX}.`,
    );
  else add("description", "pass", `Description length is good (${page.description.length})`);

  if (/noindex/i.test(page.robots))
    add(
      "robots",
      "error",
      "Page is set to noindex",
      "It’s in the sitemap but tells Google not to list it.",
    );
  else add("robots", "pass", "Search engines may list it");

  let canonicalPath = "";
  try {
    canonicalPath = page.canonical ? new URL(page.canonical, "https://x").pathname : "";
  } catch {
    canonicalPath = "";
  }
  const trim = (value: string) => value.replace(/\/+$/, "") || "/";
  if (!page.canonical)
    add("canonical", "warning", "No canonical link", "Helps Google pick the right address.");
  else if (trim(canonicalPath) !== trim(page.path))
    add("canonical", "error", "Canonical points to another page", page.canonical);
  else add("canonical", "pass", "Canonical link is correct");

  if (!page.h1.length) add("h1", "error", "No main heading (H1)");
  else if (page.h1.length > 1)
    add("h1", "warning", `${page.h1.length} main headings (H1)`, "Use one H1 per page.");
  else add("h1", "pass", "One main heading (H1)", page.h1[0]);

  if (page.words < THIN)
    add(
      "words",
      "warning",
      `Thin content (${page.words} words)`,
      `Pages with ${THIN}+ words rank more reliably.`,
    );
  else add("words", "pass", `${page.words.toLocaleString()} words of content`);

  if (page.imagesNoAlt)
    add(
      "alt",
      "warning",
      `${page.imagesNoAlt} image${page.imagesNoAlt === 1 ? "" : "s"} without alt text`,
    );
  else if (page.images) add("alt", "pass", `All ${page.images} images have alt text`);

  if (!page.ogImage)
    add(
      "og",
      "warning",
      "No social share image",
      "Links shared on LinkedIn or texts show a blank card.",
    );
  else add("og", "pass", "Social share image set");

  if (!page.schemaTypes.length)
    add("schema", "warning", "No structured data", "Structured data earns rich results in Google.");
  else if (page.schemaTypes.includes("Invalid JSON-LD"))
    add("schema", "error", "Structured data has a syntax error");
  else
    add(
      "schema",
      "pass",
      `Structured data: ${page.schemaTypes.slice(0, 4).join(", ")}${page.schemaTypes.length > 4 ? "…" : ""}`,
    );

  const mainKeyword = page.keywords[0];
  if (mainKeyword && !mainKeyword.found)
    add(
      "keyword",
      "warning",
      `Main keyword “${mainKeyword.phrase}” isn’t in the title or description`,
    );
  else if (mainKeyword) add("keyword", "pass", `Main keyword “${mainKeyword.phrase}” is used`);

  if (!page.lang) add("lang", "warning", "Page language isn’t set");

  return checks;
}

const scoreOf = (checks: Check[]) =>
  Math.max(
    0,
    100 -
      checks.filter((check) => check.level === "error").length * 20 -
      checks.filter((check) => check.level === "warning").length * 6,
  );

/** Runs the audit, reporting progress as pages come back. */
export async function runAudit(
  onProgress: (done: number, total: number) => void,
): Promise<AuditResult> {
  const { paths, site } = await discover();
  const list = paths.length ? paths : sitePages.map((page) => page.path);
  const pages: PageAudit[] = new Array(list.length);
  let done = 0;
  let next = 0;
  onProgress(0, list.length);
  const worker = async () => {
    while (next < list.length) {
      const index = next++;
      const path = list[index]!;
      try {
        const { status, text, ms } = await fetchText(path);
        pages[index] = auditHtml(path, status, text, ms);
      } catch {
        pages[index] = auditHtml(path, 0, "", 0);
      }
      onProgress(++done, list.length);
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));

  // Duplicate titles and descriptions compete with each other in Google.
  const count = (pick: (page: PageAudit) => string) => {
    const seen = new Map<string, number>();
    for (const page of pages) {
      const value = pick(page).toLowerCase();
      if (value) seen.set(value, (seen.get(value) ?? 0) + 1);
    }
    return seen;
  };
  const titles = count((page) => page.title);
  const descriptions = count((page) => page.description);
  for (const page of pages) {
    if (page.status === 200 && (titles.get(page.title.toLowerCase()) ?? 0) > 1)
      page.checks.push({ id: "dup-title", level: "error", label: "Same title as another page" });
    if (page.status === 200 && (descriptions.get(page.description.toLowerCase()) ?? 0) > 1)
      page.checks.push({
        id: "dup-desc",
        level: "warning",
        label: "Same description as another page",
      });
    page.score = scoreOf(page.checks);
  }

  const score = pages.length
    ? Math.floor(pages.reduce((sum, page) => sum + page.score, 0) / pages.length)
    : 0;
  return { at: new Date().toISOString(), pages, site, score };
}

const CACHE = "ras-seo-audit";

export function cachedAudit(): AuditResult | null {
  try {
    const raw = window.sessionStorage.getItem(CACHE);
    return raw ? (JSON.parse(raw) as AuditResult) : null;
  } catch {
    return null;
  }
}

export function cacheAudit(result: AuditResult) {
  try {
    window.sessionStorage.setItem(CACHE, JSON.stringify(result));
  } catch {
    /* full or private mode */
  }
}

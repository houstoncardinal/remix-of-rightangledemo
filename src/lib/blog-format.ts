/**
 * RAS Markdown — the article format behind /blog — and the "intelligence"
 * that formats, checks and fills in articles in /admin › Blog.
 *
 *   ## Section heading          ### Sub-heading
 *   **bold**  *italic*  [link text](/capabilities/emergency-response)
 *   - bullet      1. numbered      - [ ] checklist item   - [x] done item
 *   > Pull quote
 *   > — Attribution
 *   :::takeaways Key takeaways      :::note Title   :::tip Title   :::warning Title
 *   - point                         Text…
 *   :::                             :::
 *   :::stats
 *   24/7/365 | Emergency response
 *   :::
 *   ![Alt text](/images/field/crew-huddle.jpg "Caption") {wide}
 *   | Column | Column |  (tables: header row, then |---| row, then rows)
 *   [[cta]]  or  [[cta:emergency]]   — the article's call to action
 *   ---                              — a divider
 *
 * Pure and dependency-light: the public article, the admin preview and the
 * tests all use this same parser, so what an editor previews is exactly what
 * the site publishes. Nothing here produces HTML strings — the renderer turns
 * blocks and inline tokens into React elements, so content can't inject
 * markup or scripts.
 */
import type { BlogPost, BlogCategory, CtaVariant } from "@/data/blog";

/* --------------------------------------------------------------- Blocks -- */

export type CalloutTone = "note" | "tip" | "warning";

export type Block =
  | { type: "h2" | "h3"; text: string; id: string }
  | { type: "p"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "checklist"; items: { text: string; done: boolean }[] }
  | { type: "quote"; text: string; cite: string }
  | { type: "callout"; tone: CalloutTone; title: string; paragraphs: string[]; items: string[] }
  | { type: "takeaways"; title: string; items: string[] }
  | { type: "stats"; items: { value: string; label: string }[] }
  | { type: "image"; src: string; alt: string; caption: string; wide: boolean }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "cta"; variant: CtaVariant | null }
  | { type: "hr" };

const CTA_IDS = ["service", "emergency", "contact", "federal"] as const;

const BULLET = /^[-*+]\s+(?!\[[ xX]\]\s)/;
const CHECK = /^[-*+]\s+\[([ xX])\]\s+/;
const ORDERED = /^\d{1,3}[.)]\s+/;
const IMAGE = /^!\[([^\]]*)\]\(\s*([^\s)]+)(?:\s+"([^"]*)")?\s*\)\s*(\{wide\})?\s*$/;
const CTA = /^\[\[cta(?::\s*([a-z]+))?\]\]$/i;
const FENCE = /^:::\s*([a-z]+)?\s*(.*)$/i;
const HR = /^(-{3,}|\*{3,}|_{3,})$/;
const TABLE_DIVIDER = /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?$/;

export const headingId = (text: string) =>
  plainInline(text)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "section";

const tableCells = (line: string) =>
  line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());

/** Parses RAS Markdown into blocks. Never throws: anything unrecognized is a paragraph. */
export function parseArticle(source: string): Block[] {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];
  const ids = new Map<string, number>();
  const uniqueId = (text: string) => {
    const base = headingId(text);
    const seen = ids.get(base) ?? 0;
    ids.set(base, seen + 1);
    return seen ? `${base}-${seen + 1}` : base;
  };
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) blocks.push({ type: "p", text: paragraph.join(" ") });
    paragraph = [];
  };
  /** The next non-blank line index from `from`. */
  const nextFilled = (from: number) => {
    let index = from;
    while (index < lines.length && !lines[index]!.trim()) index++;
    return index;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!.trim();
    if (!line) {
      flush();
      continue;
    }

    // Headings (a single "#" is treated as a section heading: the title is the page's H1).
    const heading = line.match(/^(#{1,4})\s+(.+?)\s*#*$/);
    if (heading) {
      flush();
      const level = heading[1]!.length <= 2 ? "h2" : "h3";
      const text = heading[2]!;
      blocks.push({ type: level, text, id: uniqueId(text) });
      continue;
    }

    if (HR.test(line)) {
      flush();
      blocks.push({ type: "hr" });
      continue;
    }

    const cta = line.match(CTA);
    if (cta) {
      flush();
      const variant = (cta[1] ?? "").toLowerCase();
      blocks.push({
        type: "cta",
        variant: (CTA_IDS as readonly string[]).includes(variant) ? (variant as CtaVariant) : null,
      });
      continue;
    }

    const image = line.match(IMAGE);
    if (image) {
      flush();
      blocks.push({
        type: "image",
        alt: image[1]!.trim(),
        src: image[2]!,
        caption: (image[3] ?? "").trim(),
        wide: Boolean(image[4]),
      });
      continue;
    }

    // ::: fenced blocks — takeaways, callouts, stats.
    const fence = line.match(FENCE);
    if (fence && line.startsWith(":::") && fence[1]) {
      flush();
      const kind = fence[1].toLowerCase();
      const title = fence[2]!.trim();
      const inner: string[] = [];
      i++;
      while (i < lines.length && lines[i]!.trim() !== ":::") inner.push(lines[i++]!.trim());
      const filled = inner.filter(Boolean);
      if (kind === "stats") {
        const items = filled
          .map((row) => row.split("|").map((part) => part.trim()))
          .filter((parts) => parts[0])
          .map(([value, ...label]) => ({ value: value!, label: label.join(" ").trim() }));
        if (items.length) blocks.push({ type: "stats", items: items.slice(0, 4) });
      } else if (kind === "takeaways" || kind === "summary") {
        blocks.push({
          type: "takeaways",
          title: title || "Key takeaways",
          items: filled.map((row) => row.replace(BULLET, "").replace(ORDERED, "")),
        });
      } else {
        const tone: CalloutTone =
          kind === "tip" ? "tip" : kind === "warning" || kind === "caution" ? "warning" : "note";
        const items = filled
          .filter((row) => BULLET.test(row))
          .map((row) => row.replace(BULLET, ""));
        const paragraphs: string[] = [];
        let current: string[] = [];
        for (const row of inner) {
          if (!row || BULLET.test(row)) {
            if (current.length) paragraphs.push(current.join(" "));
            current = [];
          } else current.push(row);
        }
        if (current.length) paragraphs.push(current.join(" "));
        blocks.push({ type: "callout", tone, title, paragraphs, items });
      }
      continue;
    }

    // Tables: a header row followed by a |---| divider.
    if (line.startsWith("|") && TABLE_DIVIDER.test(lines[i + 1]?.trim() ?? "")) {
      flush();
      const head = tableCells(line);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i]!.trim().startsWith("|"))
        rows.push(tableCells(lines[i++]!));
      i--;
      blocks.push({
        type: "table",
        head,
        rows: rows.map((row) => head.map((_, index) => row[index] ?? "")),
      });
      continue;
    }

    if (line.startsWith(">")) {
      flush();
      const quote: string[] = [];
      while (i < lines.length && lines[i]!.trim().startsWith(">"))
        quote.push(lines[i++]!.trim().replace(/^>\s?/, ""));
      i--;
      const last = quote.at(-1) ?? "";
      const citeMatch = last.match(/^(?:—|–|--|-)\s*(.+)$/);
      const cite = citeMatch && quote.length > 1 ? citeMatch[1]!.trim() : "";
      const text = (cite ? quote.slice(0, -1) : quote).join(" ").trim();
      if (text) blocks.push({ type: "quote", text: text.replace(/^["“]|["”]$/g, ""), cite });
      continue;
    }

    // Lists — items may be separated by single blank lines (pasted documents).
    const listKind = CHECK.test(line)
      ? "checklist"
      : BULLET.test(line)
        ? "ul"
        : ORDERED.test(line)
          ? "ol"
          : null;
    if (listKind) {
      flush();
      const test = listKind === "checklist" ? CHECK : listKind === "ul" ? BULLET : ORDERED;
      const raw: string[] = [];
      while (i < lines.length) {
        const row = lines[i]!.trim();
        if (test.test(row)) raw.push(row);
        else if (
          row &&
          raw.length &&
          !/^(#|>|:::|!\[|\[\[|\|)/.test(row) &&
          !BULLET.test(row) &&
          !ORDERED.test(row) &&
          !CHECK.test(row)
        )
          raw[raw.length - 1] += ` ${row}`; // a wrapped continuation line
        else if (!row) {
          const next = nextFilled(i);
          if (next < lines.length && test.test(lines[next]!.trim())) {
            i = next;
            continue;
          }
          break;
        } else break;
        i++;
      }
      i--;
      if (listKind === "checklist")
        blocks.push({
          type: "checklist",
          items: raw.map((row) => {
            const match = row.match(CHECK)!;
            return { text: row.replace(CHECK, ""), done: match[1]!.toLowerCase() === "x" };
          }),
        });
      else blocks.push({ type: listKind, items: raw.map((row) => row.replace(test, "")) });
      continue;
    }

    paragraph.push(line);
  }
  flush();
  return blocks;
}

/* --------------------------------------------------------------- Inline -- */

export type InlineToken =
  | { t: "text"; v: string }
  | { t: "b"; c: InlineToken[] }
  | { t: "i"; c: InlineToken[] }
  | { t: "a"; href: string; c: InlineToken[] };

/** Links may only go to web pages, email, phone or this site. */
export const safeHref = (href: string) =>
  /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(href.trim()) ? href.trim() : "";

const INLINE =
  /\[([^\]]+)\]\(([^)\s]+)\)|\*\*(.+?)\*\*|__(.+?)__|\*(?!\s)(.+?)\*(?!\*)|(?<![\w])_(?!\s)(.+?)_(?![\w])/;

export function parseInline(text: string): InlineToken[] {
  const out: InlineToken[] = [];
  let rest = text;
  while (rest) {
    const match = rest.match(INLINE);
    if (!match || match.index === undefined) {
      out.push({ t: "text", v: rest });
      break;
    }
    if (match.index) out.push({ t: "text", v: rest.slice(0, match.index) });
    const [whole, linkText, href, bold, bold2, italic, italic2] = match;
    if (linkText !== undefined && href !== undefined) {
      const safe = safeHref(href);
      if (safe) out.push({ t: "a", href: safe, c: parseInline(linkText) });
      else out.push({ t: "text", v: linkText });
    } else if (bold !== undefined || bold2 !== undefined)
      out.push({ t: "b", c: parseInline(bold ?? bold2 ?? "") });
    else out.push({ t: "i", c: parseInline(italic ?? italic2 ?? "") });
    rest = rest.slice(match.index + whole.length);
  }
  return out;
}

/** Inline markup removed: "**Bold** [link](/x)" → "Bold link". */
export function plainInline(text: string): string {
  return parseInline(text)
    .map((token) => (token.t === "text" ? token.v : plainInline(tokensText(token.c))))
    .join("");
}
const tokensText = (tokens: InlineToken[]): string =>
  tokens.map((token) => (token.t === "text" ? token.v : tokensText(token.c))).join("");

/* ---------------------------------------------------------------- Facts -- */

/** All readable text of an article, in order (for counts, search and analysis). */
export function articleText(blocks: Block[]): string[] {
  const out: string[] = [];
  for (const block of blocks) {
    switch (block.type) {
      case "h2":
      case "h3":
      case "p":
        out.push(plainInline(block.text));
        break;
      case "ul":
      case "ol":
      case "takeaways":
        out.push(...block.items.map(plainInline));
        break;
      case "checklist":
        out.push(...block.items.map((item) => plainInline(item.text)));
        break;
      case "quote":
        out.push(plainInline(block.text));
        break;
      case "callout":
        out.push(...block.paragraphs.map(plainInline), ...block.items.map(plainInline));
        break;
      case "stats":
        out.push(...block.items.map((item) => `${item.value} ${item.label}`));
        break;
      case "table":
        out.push(...[block.head, ...block.rows].map((row) => row.map(plainInline).join(" ")));
        break;
      case "image":
        if (block.caption) out.push(block.caption);
        break;
    }
  }
  return out;
}

const words = (text: string) => text.match(/[A-Za-z0-9’'&/-]+/g) ?? [];

export function wordCount(body: string) {
  return words(articleText(parseArticle(body)).join(" ")).length;
}

/** Minutes to read at 230 words a minute (never under one). */
export function readingMinutes(body: string) {
  return Math.max(1, Math.round(wordCount(body) / 230));
}

export type OutlineItem = { id: string; text: string; level: 2 | 3 };

export function outline(blocks: Block[]): OutlineItem[] {
  return blocks.flatMap((block) =>
    block.type === "h2" || block.type === "h3"
      ? [
          {
            id: block.id,
            text: plainInline(block.text),
            level: block.type === "h2" ? 2 : 3,
          } as const,
        ]
      : [],
  );
}

/** Every link in the body. */
export function bodyLinks(body: string): string[] {
  return [...body.matchAll(/(?<!!)\[[^\]]+\]\(([^)\s]+)\)/g)].map((match) => match[1]!);
}

/* -------------------------------------------------- Service vocabulary -- */

/**
 * What each RAS service page is about: used to suggest a category, related
 * services and tags, and to link the first mention of a service to its page.
 */
export const SERVICE_TERMS: {
  path: string;
  category: BlogCategory;
  terms: string[];
  link: RegExp;
}[] = [
  {
    path: "/capabilities/emergency-response",
    category: "emergency-response",
    terms: [
      "emergency response",
      "emergency",
      "disaster recovery",
      "24/7",
      "infrastructure failure",
      "storm damage",
      "disaster response",
    ],
    link: /\bemergency response\b/i,
  },
  {
    path: "/capabilities/stormwater-water-systems",
    category: "water-infrastructure",
    terms: [
      "stormwater",
      "wastewater",
      "water system",
      "pump station",
      "treatment plant",
      "pipeline",
      "water reuse",
      "lift station",
    ],
    link: /\b(?:wastewater|stormwater) (?:systems?|infrastructure|treatment)\b/i,
  },
  {
    path: "/capabilities/operations-maintenance",
    category: "facility-operations",
    terms: [
      "preventive maintenance",
      "operations and maintenance",
      "o&m",
      "reliability",
      "reactive maintenance",
      "maintenance",
      " mro ",
      "maintenance, repair and operations",
      "infrastructure maintenance",
      "facility engineering",
    ],
    link: /\b(?:preventive maintenance|operations (?:and|&) maintenance)\b/i,
  },
  {
    path: "/capabilities/facility-support-services",
    category: "facility-operations",
    terms: [
      "facility support",
      "facility maintenance",
      "sustainment",
      "repairs",
      "facility operations",
      "base operations support",
      "facility sustainment",
      "range maintenance",
    ],
    link: /\bfacility (?:support|maintenance) services\b|\bfacility support\b/i,
  },
  {
    path: "/capabilities/construction-renovation",
    category: "construction",
    terms: [
      "construction",
      "renovation",
      "design-build",
      "tenant improvement",
      "new building",
      "general construction",
      "engineering, procurement and construction",
      " epc ",
    ],
    link: /\b(?:design-build|tenant improvements?|renovation projects?)\b/i,
  },
  {
    path: "/capabilities/civil-utility-infrastructure",
    category: "water-infrastructure",
    terms: [
      "underground utilities",
      "utility",
      "earthwork",
      "grading",
      "site work",
      "civil",
      "site development",
      "utility maintenance",
      "civil infrastructure",
    ],
    link: /\b(?:underground utilities|utility systems|civil (?:and|&) utility)\b/i,
  },
  {
    path: "/capabilities/expeditionary-oconus-support",
    category: "government",
    terms: [
      "oconus",
      "expeditionary",
      "contingency",
      "remote site",
      "international",
      "range operations",
    ],
    link: /\b(?:OCONUS|expeditionary)\b/,
  },
  {
    path: "/capabilities/program-project-management",
    category: "facility-operations",
    terms: [
      "program management",
      "project management",
      "multi-site",
      "schedule control",
      "stakeholder",
      "construction management",
      "engineering services",
    ],
    link: /\b(?:program|project) management\b/i,
  },
  {
    path: "/markets/federal-defense",
    category: "government",
    terms: [
      "federal",
      "government",
      "military",
      "installation",
      "contracting officer",
      "dod",
      "cmmc",
      "sam.gov",
      "uei",
      "cage",
      "mission critical",
      "mission-critical",
    ],
    link: /\bfederal (?:facilities|agencies|clients|contracting|work)\b|\bmilitary installations?\b/i,
  },
  {
    path: "/markets/infrastructure",
    category: "water-infrastructure",
    terms: [
      "infrastructure",
      "municipal",
      "utilities",
      "public works",
      "agency",
      "critical infrastructure",
      "infrastructure support",
    ],
    link: /\b(?:critical|municipal|public) infrastructure\b/i,
  },
  {
    path: "/markets/commercial-industrial",
    category: "facility-operations",
    terms: [
      "manufacturing",
      "distribution center",
      "industrial",
      "warehouse",
      "commercial",
      "industrial services",
    ],
    link: /\b(?:manufacturing (?:facilities|plants)|distribution centers?|industrial facilities)\b/i,
  },
  {
    path: "/markets/sustainability",
    category: "sustainability",
    terms: [
      "sustainability",
      "sustainable",
      "environmental",
      "resilience",
      "resilient",
      "energy",
      "environmental services",
      "remediation",
    ],
    link: /\b(?:sustainability goals|sustainable operations|environmental compliance)\b/i,
  },
  {
    path: "/divisions/safety",
    category: "safety-compliance",
    terms: ["confined space", "rescue", "osha", "hazwoper", "safety", "fall protection"],
    link: /\bconfined[- ]space (?:rescue|entry|entries)\b/i,
  },
];

const count = (haystack: string, needle: string) => {
  let found = 0;
  let from = haystack.indexOf(needle);
  while (from !== -1) {
    found++;
    from = haystack.indexOf(needle, from + needle.length);
  }
  return found;
};

function scoreServices(text: string) {
  const lower = ` ${text.toLowerCase()} `;
  return SERVICE_TERMS.map((rule) => ({
    rule,
    score: rule.terms.reduce(
      (sum, term, index) => sum + count(lower, term) * (index === 0 ? 3 : 1),
      0,
    ),
  })).sort((a, b) => b.score - a.score);
}

const postText = (post: Pick<BlogPost, "title" | "dek" | "body">) =>
  `${post.title} ${post.title} ${post.dek} ${articleText(parseArticle(post.body)).join(" ")}`;

export function suggestRelated(post: Pick<BlogPost, "title" | "dek" | "body">, max = 3) {
  return scoreServices(postText(post))
    .filter((entry) => entry.score >= 2)
    .slice(0, max)
    .map((entry) => entry.rule.path);
}

export function suggestCategory(post: Pick<BlogPost, "title" | "dek" | "body">): BlogCategory {
  const totals = new Map<BlogCategory, number>();
  for (const entry of scoreServices(postText(post)))
    totals.set(entry.rule.category, (totals.get(entry.rule.category) ?? 0) + entry.score);
  return [...totals.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "facility-operations";
}

const TAG_VOCABULARY = [
  "Emergency response",
  "Disaster response",
  "Disaster recovery",
  "Business continuity",
  "Federal contracting",
  "CMMC",
  "SAM registration",
  "Government contracting",
  "Military installations",
  "OCONUS",
  "Wastewater",
  "Stormwater",
  "Water treatment",
  "Pump stations",
  "Critical infrastructure",
  "Facility maintenance",
  "Facility support services",
  "Base operations support",
  "Facility sustainment",
  "MRO",
  "Lift stations",
  "Site development",
  "Civil infrastructure",
  "Utility maintenance",
  "General construction",
  "EPC",
  "Construction management",
  "Engineering services",
  "Environmental services",
  "Environmental remediation",
  "Range operations",
  "Mission-critical facilities",
  "Industrial services",
  "Preventive maintenance",
  "Operations & maintenance",
  "Construction",
  "Renovation",
  "Design-build",
  "Confined space",
  "OSHA",
  "HAZWOPER",
  "Safety",
  "Environmental compliance",
  "Sustainability",
  "Program management",
  "Project management",
  "Manufacturing",
  "Distribution centers",
  "Self-performance",
  "Mobilization",
  "Risk management",
  "Procurement",
  "Asset management",
  "Shutdown planning",
];

export function suggestTags(post: Pick<BlogPost, "title" | "dek" | "body">, max = 6) {
  const lower = postText(post).toLowerCase();
  return TAG_VOCABULARY.map((tag) => {
    const needle = tag.toLowerCase().replace(" & ", " and ");
    const singular = needle.replace(/s$/, "");
    return { tag, score: count(lower, singular) + count(lower, tag.toLowerCase()) };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, max)
    .map((entry) => entry.tag);
}

/**
 * A focus keyword the headline already uses: the strongest topic phrase whose
 * words all appear in the title (singular, lowercase), e.g. "pump station".
 */
export function suggestKeyword(post: Pick<BlogPost, "title" | "dek" | "body">) {
  const stem = (word: string) =>
    word
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .replace(/(?<=[a-z]{3})s$/, "");
  const title = new Set(post.title.split(/\s+/).map(stem));
  const tag = suggestTags(post, 20).find((candidate) =>
    candidate
      .replace(/ & /g, " ")
      .split(/\s+/)
      .every((word) => title.has(stem(word))),
  );
  return tag
    ? tag
        .replace(/ & /g, " and ")
        .replace(/(?<=[a-z]{3})s$/i, "")
        .toLowerCase()
    : "";
}

/* ------------------------------------------------------- Text helpers -- */

const sentences = (text: string) =>
  text
    .replace(/\s+/g, " ")
    .match(/[^.!?]+[.!?]+["”’)]*|[^.!?]+$/g)
    ?.map((part) => part.trim())
    .filter(Boolean) ?? [];

/** Cuts text at a word boundary, adding an ellipsis when shortened. */
export function clip(text: string, max: number) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max * 0.6)).replace(/[\s,;:—–-]+$/, "")}…`;
}

/** Whole sentences up to `max` characters. */
function leadSentences(text: string, max: number) {
  let out = "";
  for (const sentence of sentences(text)) {
    if ((out + " " + sentence).trim().length > max) break;
    out = `${out} ${sentence}`.trim();
  }
  return out || clip(text, max);
}

const firstParagraph = (body: string) => {
  const block = parseArticle(body).find((item) => item.type === "p");
  return block && block.type === "p" ? plainInline(block.text) : "";
};

export function suggestExcerpt(post: Pick<BlogPost, "dek" | "body">) {
  return leadSentences(post.dek || firstParagraph(post.body), 220);
}

export function suggestSeoTitle(title: string) {
  const clean = title.replace(/\s+/g, " ").trim();
  if (!clean) return "";
  if (clean.length + 6 <= 60) return `${clean} | RAS`;
  if (clean.length <= 60) return clean;
  const short = clean.split(/[:—–|]/)[0]!.trim();
  return short.length >= 25 && short.length <= 60 ? short : clip(clean, 60);
}

export function suggestMetaDescription(post: Pick<BlogPost, "dek" | "excerpt" | "body" | "seo">) {
  const source = post.excerpt || post.dek || firstParagraph(post.body);
  let text = leadSentences(source, 158);
  if (text.length < 110) text = clip(`${source} ${firstParagraph(post.body)}`, 158);
  return text;
}

/* -------------------------------------------------------- Auto-format -- */

const ACRONYMS = new Set(
  "RAS OSHA FEMA CMMC SAM UEI CAGE HAZWOPER TWIC NIST PIEE SPRS OCONUS CONUS EPA DOT CPR AED HVAC MEP US USA DOD FAR DFARS NAICS MBE NMSDC O&M PPE SOP GC QA QC KPI ROI ADA LEED RFP RFQ IDIQ MATOC SATOC POC FCI CUI".split(
    " ",
  ),
);
const SMALL_WORDS = new Set(
  "a an and as at but by for in nor of on or the to vs via with".split(" "),
);

/** "EMERGENCY RESPONSE FOR OSHA SITES" → "Emergency Response for OSHA Sites". */
export function titleCase(text: string) {
  return text
    .toLowerCase()
    .split(/(\s+)/)
    .map((word, index, all) => {
      if (/^\s+$/.test(word)) return word;
      const bare = word.replace(/[^a-z0-9&]/gi, "").toUpperCase();
      if (ACRONYMS.has(bare)) return word.toUpperCase();
      if (index !== 0 && index !== all.length - 1 && SMALL_WORDS.has(word)) return word;
      return word.replace(
        /^([^a-z]*)([a-z])/,
        (_, pre: string, char: string) => pre + char.toUpperCase(),
      );
    })
    .join("");
}

/** Curly quotes, dashes and ellipses — outside link targets and image paths. */
export function smartTypography(text: string) {
  return text
    .split(/(\]\([^)]*\)|\{wide\}|\[\[[^\]]*\]\]|https?:\/\/\S+)/)
    .map((part, index) => {
      if (index % 2) return part;
      return part
        .replace(/ ?-- ?/g, "—")
        .replace(/([A-Za-z]) [-–] ([A-Za-z])/g, "$1—$2")
        .replace(/(\d) ?- ?(\d)/g, (whole, a: string, b: string) =>
          whole.includes(" ") ? `${a}–${b}` : whole,
        )
        .replace(/\.\.\./g, "…")
        .replace(/(^|[\s([{—–*_-])"(?=\S)/g, "$1“")
        .replace(/"/g, "”")
        .replace(/(^|[\s([{—–*_-])'(?=\S)/g, "$1‘")
        .replace(/'/g, "’")
        .replace(/ {2,}/g, " ")
        .replace(/\s+([,.;:!?])(?=\s|$)/g, "$1");
    })
    .join("");
}

const isSpecial = (line: string) =>
  /^(#{1,4}\s|>|:::|!\[|\[\[cta|\||[-*+]\s|\d{1,3}[.)]\s)/i.test(line) || HR.test(line);

const looksLikeHeading = (line: string) => {
  const bold = line.match(/^\*\*(.+?)\*\*:?$/);
  const text = (bold ? bold[1]!.replace(/:$/, "") : line).trim();
  const wordTotal = text.split(/\s+/).length;
  return (
    !isSpecial(line) &&
    text.length >= 3 &&
    text.length <= 80 &&
    wordTotal <= 12 &&
    !/[.,;!:]$/.test(text) &&
    !/^\d+$/.test(text) &&
    !/^["“‘']/.test(text) &&
    /[A-Za-z]/.test(text)
  );
};

const TAKEAWAY_HEADING =
  /^(?:#{1,4}\s+)?(?:key takeaways?|takeaways|tl;?dr|in brief|at a glance|the bottom line|summary|in summary|quick summary)\s*:?$/i;
const CALLOUT_LEAD =
  /^(?:\*\*)?(pro tip|tip|note|important|warning|caution|remember|key point)(?:\*\*)?\s*[:—–-]\s*(?:\*\*)?\s*/i;

export type FormatResult = { text: string; changes: string[] };

/**
 * Turns pasted or rough text into a professionally structured article:
 * section headings, lists, callouts, pull quotes, key takeaways, readable
 * paragraph lengths, clean typography, links to the matching RAS service
 * pages and a mid-article call to action. Safe to run repeatedly.
 */
export function autoFormat(
  input: string,
  options: { links?: boolean; cta?: boolean } = {},
): FormatResult {
  const { links = true, cta = true } = options;
  const tally = new Map<string, number>();
  const note = (key: string, by = 1) => tally.set(key, (tally.get(key) ?? 0) + by);

  // 1. Normalize characters and line endings.
  let text = input
    .replace(/\r\n?/g, "\n")
    .replace(/\u200b|\u200c|\u200d|\ufeff/g, "")
    .replace(/\u00a0/g, " ")
    .replace(/\t/g, "  ");

  // 2. Line by line: bullets, numbers, checkboxes, heading levels.
  const lines = text.split("\n").map((raw) => {
    let line = raw.replace(/\s+$/, "");
    const trimmed = line.trim();
    if (!trimmed) return "";
    if (/^[•●◦▪▫‣⁃∙·–—]\s*/.test(trimmed) && !HR.test(trimmed)) {
      note("bullets");
      return `- ${trimmed.replace(/^[•●◦▪▫‣⁃∙·–—]\s*/, "")}`;
    }
    if (/^[*+]\s+/.test(trimmed) && !HR.test(trimmed))
      return `- ${trimmed.replace(/^[*+]\s+/, "")}`;
    if (/^[☐□]\s*/.test(trimmed)) {
      note("checklist");
      return `- [ ] ${trimmed.replace(/^[☐□]\s*/, "")}`;
    }
    if (/^[☑✓✔✅]\s*/.test(trimmed)) {
      note("checklist");
      return `- [x] ${trimmed.replace(/^[☑✓✔✅]\s*/, "")}`;
    }
    if (/^\(?\d{1,2}[.)]\s+/.test(trimmed) && !/^\d{1,2}\.\d/.test(trimmed)) {
      const fixed = trimmed.replace(/^\(?(\d{1,2})[.)]\s+/, "$1. ");
      if (fixed !== trimmed) note("numbers");
      return fixed;
    }
    if (/^#\s+/.test(trimmed)) {
      note("h1");
      return `## ${trimmed.replace(/^#\s+/, "")}`;
    }
    if (/^#{5,}\s+/.test(trimmed)) return `### ${trimmed.replace(/^#+\s+/, "")}`;
    line = trimmed;
    return line;
  });

  // 3. Group into blocks (blank-line separated; fences and tables stay whole).
  type Group = string[];
  const groups: Group[] = [];
  let current: Group = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    if (line.startsWith(":::") && line.length > 3) {
      if (current.length) groups.push(current);
      current = [line];
      i++;
      while (i < lines.length && lines[i]!.trim() !== ":::") current.push(lines[i++]!);
      current.push(":::");
      groups.push(current);
      current = [];
      continue;
    }
    if (!line) {
      if (current.length) groups.push(current);
      current = [];
    } else current.push(line);
  }
  if (current.length) groups.push(current);

  // 4. Pasted documents often use single line breaks: separate list runs from
  //    text runs, headings from the paragraph under them, and one-sentence-
  //    per-line paragraphs from each other.
  const LIST_LINE = /^([-*+]\s|\d{1,3}\.\s)/;
  const endsSentence = (line: string) => /[.!?:”"’)]$/.test(line);
  const splitText = (run: string[]): Group[] => {
    if (run.length < 2) return [run];
    const longest = Math.max(...run.map((line) => line.length));
    // A heading sits between sentences, isn't last, and is clearly shorter
    // than the prose around it (so hard-wrapped lines aren't mistaken for one).
    const isHeading = (line: string, index: number) =>
      index < run.length - 1 &&
      (index === 0 || endsSentence(run[index - 1]!)) &&
      looksLikeHeading(line) &&
      line.length <= Math.max(40, longest * 0.6);
    const prose = run.filter((line, index) => !isHeading(line, index));
    // One paragraph per line when every line (but the last) ends a sentence.
    const perLine = prose.length > 1 && prose.slice(0, -1).every(endsSentence);
    const result: Group[] = [];
    let paragraph: string[] = [];
    const flush = () => {
      if (paragraph.length) result.push(paragraph);
      paragraph = [];
    };
    run.forEach((line, index) => {
      if (isHeading(line, index)) {
        flush();
        result.push([line]);
        return;
      }
      paragraph.push(line);
      if (perLine) flush();
    });
    flush();
    if (result.length > 1) note("paragraphs");
    return result;
  };
  const split: Group[] = [];
  for (const group of groups) {
    const first = group[0]!;
    if (group.length < 2 || /^(:::|\||>)/.test(first)) {
      split.push(group);
      continue;
    }
    let run: string[] = [];
    let runIsList = LIST_LINE.test(first);
    const close = () => {
      if (run.length) split.push(...(runIsList ? [run] : splitText(run)));
      run = [];
    };
    for (const line of group) {
      const isList = LIST_LINE.test(line);
      if (isList !== runIsList) {
        close();
        runIsList = isList;
      }
      run.push(line);
    }
    close();
  }

  // 5. Recognize headings, takeaways, callouts and pull quotes.
  const out: Group[] = [];
  for (let i = 0; i < split.length; i++) {
    const group = split[i]!;
    const line = group[0]!;
    const next = split[i + 1];
    const nextIsList = Boolean(next && /^([-*+]\s|\d{1,3}\.\s)/.test(next[0]!));

    if (group.length === 1 && TAKEAWAY_HEADING.test(line) && nextIsList) {
      out.push([
        ":::takeaways Key takeaways",
        ...next!.map((item) => `- ${item.replace(/^([-*+]\s+(\[[ xX]\]\s+)?|\d{1,3}\.\s+)/, "")}`),
        ":::",
      ]);
      note("takeaways");
      i++;
      continue;
    }

    if (group.length === 1 && /^#{2,4}\s/.test(line)) {
      const [, hashes, rest] = line.match(/^(#{2,4})\s+(.+)$/)!;
      let heading = rest!.replace(/[:.]\s*$/, "").replace(/^\*\*(.+)\*\*$/, "$1");
      if (heading === heading.toUpperCase() && /[A-Z]{3}/.test(heading)) {
        heading = titleCase(heading);
        note("caps");
      }
      out.push([`${hashes!.length >= 3 ? "###" : "##"} ${heading}`]);
      continue;
    }

    if (group.length === 1 && next && looksLikeHeading(line) && !CALLOUT_LEAD.test(line)) {
      const boldOnly = /^\*\*(.+?)\*\*:?$/.test(line);
      let heading = line
        .replace(/^\*\*(.+?)\*\*:?$/, "$1")
        .replace(/:$/, "")
        .trim();
      if (heading === heading.toUpperCase() && /[A-Z]{3}/.test(heading)) {
        heading = titleCase(heading);
        note("caps");
      }
      const minor = boldOnly || (line.endsWith(":") && nextIsList) || /^\d+[.)]?\s/.test(heading);
      out.push([`${minor ? "###" : "##"} ${heading}`]);
      note("headings");
      continue;
    }

    const callout = line.match(CALLOUT_LEAD);
    if (callout && !isSpecial(line)) {
      const kind = callout[1]!.toLowerCase();
      const tone = kind.includes("tip")
        ? "tip"
        : kind === "warning" || kind === "caution" || kind === "important"
          ? "warning"
          : "note";
      const title = callout[1]!.replace(/\b\w/g, (char) => char.toUpperCase());
      out.push([`:::${tone} ${title}`, line.replace(CALLOUT_LEAD, ""), ...group.slice(1), ":::"]);
      note("callouts");
      continue;
    }

    const joined = group.join(" ");
    const quoted = joined.match(/^["“](.{20,400})["”]\s*(?:[—–-]{1,2}\s*(.+))?$/);
    if (quoted && !isSpecial(line)) {
      out.push([`> ${quoted[1]!.trim()}`, ...(quoted[2] ? [`> — ${quoted[2].trim()}`] : [])]);
      note("quotes");
      continue;
    }

    // Very long paragraphs: split near the middle sentence.
    if (!isSpecial(line) && !line.startsWith(":::") && !line.startsWith("|")) {
      const all = sentences(joined);
      const total = words(joined).length;
      if (total > 120 && all.length >= 4) {
        let running = 0;
        let cut = 0;
        for (let s = 0; s < all.length; s++) {
          running += words(all[s]!).length;
          if (running >= total / 2) {
            cut = s + 1;
            break;
          }
        }
        out.push([all.slice(0, cut).join(" ")], [all.slice(cut).join(" ")]);
        note("long");
        continue;
      }
    }
    out.push(group);
  }

  // 6. Typography on every non-structural line.
  let typography = 0;
  const polished = out.map((group) =>
    group.map((line) => {
      if (line.startsWith(":::") || HR.test(line) || /^\|?\s*:?-{2,}/.test(line)) return line;
      const prefix =
        line.match(/^(#{2,4}\s+|>\s?(?:—\s)?|[-*+]\s+(?:\[[ xX]\]\s+)?|\d{1,3}\.\s+)/)?.[0] ?? "";
      if (line.startsWith("![")) {
        const fixed = line.replace(
          /^!\[([^\]]*)\]/,
          (_, alt: string) => `![${smartTypography(alt)}]`,
        );
        return fixed;
      }
      const body = line.slice(prefix.length);
      const fixed = prefix + smartTypography(body);
      if (fixed !== line) typography++;
      return fixed;
    }),
  );
  if (typography) note("typography", typography);

  text = polished.map((group) => group.join("\n")).join("\n\n");

  // 7. Link the first mention of each RAS service (not in headings, quotes or existing links).
  if (links) {
    const linked = new Set(bodyLinks(text));
    let added = 0;
    const blocksOut = text.split("\n\n").map((group) => {
      if (added >= 6 || /^(#|>|:::|!\[|\[\[|\|)/.test(group)) return group;
      let next = group;
      for (const rule of SERVICE_TERMS) {
        if (added >= 6 || linked.has(rule.path)) continue;
        const segments = next.split(/(\[[^\]]*\]\([^)]*\)|\*\*[^*]+\*\*)/);
        let done = false;
        next = segments
          .map((segment, index) => {
            if (done || index % 2) return segment;
            const match = segment.match(rule.link);
            if (!match || match.index === undefined) return segment;
            done = true;
            return `${segment.slice(0, match.index)}[${match[0]}](${rule.path})${segment.slice(match.index + match[0].length)}`;
          })
          .join("");
        if (done) {
          linked.add(rule.path);
          added++;
        }
      }
      return next;
    });
    if (added) {
      text = blocksOut.join("\n\n");
      note("links", added);
    }
  }

  // 8. A mid-article call to action, when the article has none.
  if (cta && !/\[\[cta/i.test(text)) {
    const parts = text.split("\n\n");
    const h2s = parts
      .map((part, index) => (/^##\s/.test(part) ? index : -1))
      .filter((index) => index > 0);
    if (h2s.length >= 3) {
      const at = h2s[Math.floor(h2s.length / 2)]!;
      parts.splice(at, 0, "[[cta]]");
      text = parts.join("\n\n");
      note("cta");
    }
  }

  text = text.replace(/\n{3,}/g, "\n\n").trim() + "\n";

  const labels: Record<string, (n: number) => string> = {
    headings: (n) => `Created ${n} section heading${n === 1 ? "" : "s"}`,
    h1: (n) =>
      `Changed ${n} top-level heading${n === 1 ? "" : "s"} to section headings (the title is the page heading)`,
    caps: (n) => `Converted ${n} all-caps heading${n === 1 ? "" : "s"} to title case`,
    bullets: (n) => `Standardized ${n} bullet${n === 1 ? "" : "s"}`,
    numbers: (n) => `Standardized ${n} numbered item${n === 1 ? "" : "s"}`,
    checklist: (n) => `Turned ${n} checkbox line${n === 1 ? "" : "s"} into a checklist`,
    paragraphs: () => "Separated single-line paragraphs",
    takeaways: () => "Built a “Key takeaways” box",
    callouts: (n) => `Styled ${n} tip/note${n === 1 ? "" : "s"} as callout${n === 1 ? "" : "s"}`,
    quotes: (n) => `Styled ${n} quotation${n === 1 ? "" : "s"} as pull quote${n === 1 ? "" : "s"}`,
    long: (n) => `Split ${n} long paragraph${n === 1 ? "" : "s"} for readability`,
    typography: (n) =>
      `Polished typography (curly quotes, dashes) on ${n} line${n === 1 ? "" : "s"}`,
    links: (n) => `Linked ${n} service mention${n === 1 ? "" : "s"} to RAS pages`,
    cta: () => "Added a mid-article call to action",
  };
  const changes = [...tally.entries()].map(([key, n]) => labels[key]?.(n) ?? key);
  return { text, changes };
}

/* ------------------------------------------------------ Quality check -- */

export type CheckStatus = "pass" | "warn" | "fail";
export type QualityCheck = {
  id: string;
  group: "SEO" | "Content" | "Conversion" | "Media";
  label: string;
  status: CheckStatus;
  tip: string;
  weight: number;
};

const syllables = (word: string) => {
  const clean = word.toLowerCase().replace(/[^a-z]/g, "");
  if (clean.length <= 3) return 1;
  const groups = clean
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "")
    .replace(/^y/, "")
    .match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups?.length ?? 1);
};

export type Analysis = {
  score: number;
  grade: "Excellent" | "Good" | "Needs work" | "Draft";
  checks: QualityCheck[];
  stats: {
    words: number;
    minutes: number;
    sections: number;
    internalLinks: number;
    externalLinks: number;
    images: number;
    avgSentence: number;
    readingEase: number;
    readingLabel: string;
  };
};

export function analyzePost(post: Omit<BlogPost, "id" | "createdAt" | "updatedAt">): Analysis {
  const blocks = parseArticle(post.body);
  const text = articleText(blocks);
  const allWords = words(text.join(" "));
  const prose = blocks.flatMap((block) => (block.type === "p" ? [plainInline(block.text)] : []));
  const proseSentences = prose.flatMap(sentences);
  const proseWords = words(prose.join(" "));
  const avgSentence = proseSentences.length ? proseWords.length / proseSentences.length : 0;
  const syllableTotal = proseWords.reduce((sum, word) => sum + syllables(word), 0);
  const readingEase = proseWords.length
    ? Math.round(206.835 - 1.015 * avgSentence - 84.6 * (syllableTotal / proseWords.length))
    : 0;
  const links = bodyLinks(post.body);
  const internal = links.filter((href) => href.startsWith("/"));
  const sections = blocks.filter((block) => block.type === "h2").length;
  const images = blocks.filter(
    (block): block is Extract<Block, { type: "image" }> => block.type === "image",
  );
  const longest = Math.max(0, ...prose.map((paragraph) => words(paragraph).length));
  const seoTitle = post.seo.title || post.title;
  const description = post.seo.description;
  const keyword = post.seo.keyword.trim().toLowerCase();
  const first = (prose[0] ?? "").toLowerCase();
  const has = (value: string) => keyword && value.toLowerCase().includes(keyword);
  const keywordSlug = keyword.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  const checks: QualityCheck[] = [];
  const add = (check: Omit<QualityCheck, "status"> & { pass: boolean; warn?: boolean }) => {
    const { pass, warn, ...rest } = check;
    checks.push({ ...rest, status: pass ? "pass" : warn ? "warn" : "fail" });
  };

  add({
    id: "title",
    group: "SEO",
    label: "Search title is 30–60 characters",
    tip: `Search results show about 60 characters. Yours is ${seoTitle.length}.`,
    weight: 8,
    pass: seoTitle.length >= 30 && seoTitle.length <= 60,
    warn: seoTitle.length > 60 && seoTitle.length <= 70,
  });
  add({
    id: "description",
    group: "SEO",
    label: "Meta description is 120–160 characters",
    tip: description
      ? `Yours is ${description.length}. Aim for one or two persuasive sentences.`
      : "Write one, or use Suggest.",
    weight: 8,
    pass: description.length >= 120 && description.length <= 160,
    warn: description.length >= 80 && description.length <= 175,
  });
  add({
    id: "keyword",
    group: "SEO",
    label: "Focus keyword is set",
    tip: "The phrase a prospect would search for, e.g. “emergency pump station repair”.",
    weight: 4,
    pass: Boolean(keyword),
  });
  if (keyword) {
    add({
      id: "kw-title",
      group: "SEO",
      label: "Keyword in the title",
      tip: "Use the phrase (or close to it) in the headline.",
      weight: 6,
      pass: Boolean(has(post.title) || has(seoTitle)),
    });
    add({
      id: "kw-desc",
      group: "SEO",
      label: "Keyword in the meta description",
      tip: "Search engines bold it in results.",
      weight: 4,
      pass: Boolean(has(description)),
    });
    add({
      id: "kw-intro",
      group: "SEO",
      label: "Keyword in the opening paragraph",
      tip: "Confirm the topic early for readers and search engines.",
      weight: 5,
      pass: Boolean(keyword && first.includes(keyword)),
      warn: Boolean(has(post.dek)),
    });
    add({
      id: "kw-heading",
      group: "SEO",
      label: "Keyword in a section heading",
      tip: "Use it naturally in at least one ## heading.",
      weight: 4,
      pass: blocks.some(
        (block) =>
          (block.type === "h2" || block.type === "h3") &&
          plainInline(block.text).toLowerCase().includes(keyword),
      ),
    });
    add({
      id: "kw-slug",
      group: "SEO",
      label: "Keyword in the URL",
      tip: "Short URLs with the keyword rank and share better.",
      weight: 3,
      pass: Boolean(keywordSlug) && post.slug.includes(keywordSlug),
      warn: keywordSlug
        .split("-")
        .filter((part) => part.length > 3)
        .some((part) => post.slug.includes(part)),
    });
  }
  add({
    id: "length",
    group: "Content",
    label: "900+ words of substance",
    tip: `${allWords.length.toLocaleString()} words. In-depth guides rank and convert best.`,
    weight: 10,
    pass: allWords.length >= 900,
    warn: allWords.length >= 600,
  });
  add({
    id: "sections",
    group: "Content",
    label: "At least 3 sections (## headings)",
    tip: `${sections} section${sections === 1 ? "" : "s"}. Headings make articles scannable and build the table of contents.`,
    weight: 6,
    pass: sections >= 3,
    warn: sections >= 2,
  });
  add({
    id: "sentences",
    group: "Content",
    label: "Sentences average 22 words or fewer",
    tip: `Average ${avgSentence.toFixed(1)} words.`,
    weight: 5,
    pass: avgSentence > 0 && avgSentence <= 22,
    warn: avgSentence <= 27,
  });
  add({
    id: "paragraphs",
    group: "Content",
    label: "No paragraph over 120 words",
    tip:
      longest > 120
        ? `The longest has ${longest}. Auto-format splits long paragraphs.`
        : "Short paragraphs read well on phones.",
    weight: 4,
    pass: longest <= 120,
    warn: longest <= 160,
  });
  add({
    id: "takeaways",
    group: "Content",
    label: "A “Key takeaways” box",
    tip: "Busy executives skim. Give them the answer up front.",
    weight: 3,
    pass: blocks.some((block) => block.type === "takeaways"),
  });
  add({
    id: "dek",
    group: "Content",
    label: "A standfirst under the headline",
    tip: "One sentence that sells the read.",
    weight: 2,
    pass: post.dek.trim().length >= 40,
  });
  add({
    id: "excerpt",
    group: "Content",
    label: "Card summary is 80–220 characters",
    tip: "Shown on the blog page and when shared.",
    weight: 4,
    pass: post.excerpt.length >= 80 && post.excerpt.length <= 220,
    warn: post.excerpt.length > 0,
  });
  add({
    id: "internal",
    group: "Conversion",
    label: "Links to 2+ RAS service pages",
    tip: `${internal.length} internal link${internal.length === 1 ? "" : "s"}. Auto-format links service mentions.`,
    weight: 8,
    pass: internal.length >= 2,
    warn: internal.length === 1,
  });
  add({
    id: "cta",
    group: "Conversion",
    label: "A call to action inside the article",
    tip: "Insert [[cta]] mid-article — readers who are ready shouldn’t have to scroll.",
    weight: 6,
    pass: /\[\[cta/i.test(post.body),
  });
  add({
    id: "related",
    group: "Conversion",
    label: "Related services selected",
    tip: "Shown beside and below the article.",
    weight: 5,
    pass: post.related.length >= 1,
  });
  add({
    id: "faqs",
    group: "Conversion",
    label: "3+ FAQs",
    tip: "FAQs answer objections and can appear in search results.",
    weight: 6,
    pass: post.faqs.length >= 3,
    warn: post.faqs.length >= 1,
  });
  add({
    id: "cover",
    group: "Media",
    label: "Cover image with alt text",
    tip: "Describe the photo for screen readers and image search.",
    weight: 6,
    pass: Boolean(post.cover.src && post.cover.alt.trim().length >= 10),
    warn: Boolean(post.cover.src),
  });
  add({
    id: "images",
    group: "Media",
    label: "Every inline image has alt text",
    tip: images.length
      ? `${images.filter((image) => !image.alt).length} missing.`
      : "Add a photo every 400–600 words to break up long reads.",
    weight: 4,
    pass: images.length > 0 && images.every((image) => image.alt.trim()),
    warn: images.length === 0,
  });

  const total = checks.reduce((sum, check) => sum + check.weight, 0);
  const earned = checks.reduce(
    (sum, check) =>
      sum + check.weight * (check.status === "pass" ? 1 : check.status === "warn" ? 0.5 : 0),
    0,
  );
  const score = Math.round((earned / total) * 100);
  const readingLabel =
    readingEase >= 60
      ? "Easy"
      : readingEase >= 45
        ? "Professional"
        : readingEase >= 30
          ? "Technical"
          : "Dense";
  return {
    score,
    grade: score >= 90 ? "Excellent" : score >= 75 ? "Good" : score >= 50 ? "Needs work" : "Draft",
    checks,
    stats: {
      words: allWords.length,
      minutes: Math.max(1, Math.round(allWords.length / 230)),
      sections,
      internalLinks: internal.length,
      externalLinks: links.length - internal.length,
      images: images.length,
      avgSentence: Math.round(avgSentence * 10) / 10,
      readingEase,
      readingLabel,
    },
  };
}

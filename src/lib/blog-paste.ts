/**
 * Turns HTML pasted from Word, Google Docs or a web page into the blog's
 * markdown, keeping headings, bold/italic, links, lists, quotes and tables
 * and dropping fonts, colors and other clutter.
 */

/** True when pasted HTML carries structure worth converting (not just plain text). */
export function hasRichStructure(html: string) {
  return /<(h[1-6]|li|table|blockquote|strong|b|em|i|a)\b/i.test(html);
}

type Options = {
  /** The site's own origin, so links to it become relative (/contact). */
  origin?: string;
};

export function htmlToMarkdown(html: string, options: Options = {}): string {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("style, script, meta, title, head, o\\:p, xml").forEach((node) => {
    node.remove();
  });
  const blocks: string[] = [];
  walkBlocks(doc.body, blocks, options);
  return (
    blocks
      .map((block) => block.replace(/[ \t]+$/gm, ""))
      .filter((block) => block.trim())
      .join("\n\n")
      // Tidy spacing around inline marks and collapse leftovers.
      .replace(/\*\*\s*\*\*/g, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim()
  );
}

const BLOCK = new Set([
  "P",
  "DIV",
  "SECTION",
  "ARTICLE",
  "MAIN",
  "HEADER",
  "FOOTER",
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "UL",
  "OL",
  "BLOCKQUOTE",
  "TABLE",
  "HR",
  "PRE",
  "FIGURE",
]);

function walkBlocks(root: Element, out: string[], options: Options) {
  let inline = "";
  const flush = () => {
    const text = inline.replace(/\s+\n/g, "\n").trim();
    if (text) out.push(text);
    inline = "";
  };
  for (const node of Array.from(root.childNodes)) {
    if (node.nodeType === Node.TEXT_NODE) {
      inline += collapse(node.textContent ?? "");
      continue;
    }
    if (!(node instanceof Element)) continue;
    const tag = node.tagName;
    if (!BLOCK.has(tag)) {
      // Google Docs wraps the whole paste in <b style="font-weight:normal">.
      if (tag === "B" && isNormalWeight(node) && hasBlockChild(node)) {
        flush();
        walkBlocks(node, out, options);
        continue;
      }
      inline += inlineOf(node, options);
      continue;
    }
    flush();
    if (/^H[1-6]$/.test(tag)) {
      const text = plainInline(node, options);
      if (text) out.push(`${Number(tag[1]) <= 2 ? "##" : "###"} ${text}`);
    } else if (tag === "UL" || tag === "OL") {
      out.push(listOf(node, options, 0));
    } else if (tag === "BLOCKQUOTE") {
      const inner: string[] = [];
      walkBlocks(node, inner, options);
      out.push(
        inner
          .join("\n\n")
          .split("\n")
          .map((line) => `> ${line}`.trimEnd())
          .join("\n"),
      );
    } else if (tag === "TABLE") {
      out.push(tableOf(node, options));
    } else if (tag === "HR") {
      out.push("---");
    } else if (tag === "PRE") {
      out.push(node.textContent?.trim() ?? "");
    } else if (isWordListParagraph(node)) {
      out.push(
        `- ${inlineChildren(node, options)
          .replace(/^[·•§o\-\d.)\s]+/, "")
          .trim()}`,
      );
    } else if (hasBlockChild(node)) {
      walkBlocks(node, out, options);
    } else {
      const text = inlineChildren(node, options).trim();
      if (text) out.push(text);
    }
  }
  flush();
}

function hasBlockChild(node: Element) {
  return Array.from(node.children).some((child) => BLOCK.has(child.tagName));
}

const collapse = (text: string) => text.replace(/[\s\u00a0]+/g, " ");

function isNormalWeight(node: Element) {
  const weight = (node as HTMLElement).style?.fontWeight;
  return weight === "normal" || weight === "400";
}

function isWordListParagraph(node: Element) {
  return (
    /MsoListParagraph/i.test(node.className) || /mso-list/i.test(node.getAttribute("style") ?? "")
  );
}

function inlineChildren(node: Element, options: Options): string {
  return Array.from(node.childNodes)
    .map((child) =>
      child.nodeType === Node.TEXT_NODE
        ? collapse(child.textContent ?? "")
        : child instanceof Element
          ? inlineOf(child, options)
          : "",
    )
    .join("");
}

/** Inline text without bold/italic marks (for headings). */
function plainInline(node: Element, options: Options) {
  return inlineChildren(node, options)
    .replace(/\*\*|(?<![*\w])\*(?!\*)/g, "")
    .trim();
}

function mark(text: string, marker: string) {
  const match = /^(\s*)(.*?)(\s*)$/s.exec(text);
  if (!match || !match[2]) return text;
  return `${match[1]}${marker}${match[2]}${marker}${match[3]}`;
}

function inlineOf(node: Element, options: Options): string {
  const tag = node.tagName;
  if (tag === "BR") return "\n";
  if (tag === "IMG") return "";
  const inner = inlineChildren(node, options);
  const style = (node as HTMLElement).style;
  const bold =
    tag === "STRONG" ||
    (tag === "B" && !isNormalWeight(node)) ||
    (style && (style.fontWeight === "bold" || Number(style.fontWeight) >= 600));
  const italic = tag === "EM" || tag === "I" || style?.fontStyle === "italic";
  if (tag === "A") {
    const href = linkHref(node.getAttribute("href") ?? "", options);
    const text = inner.trim();
    return href && text ? `[${text}](${href})` : inner;
  }
  let text = inner;
  if (bold && text.trim()) text = mark(text, "**");
  if (italic && text.trim()) text = mark(text, "*");
  return text;
}

function linkHref(raw: string, options: Options) {
  const href = raw.trim();
  if (!href || href.startsWith("#") || /^javascript:/i.test(href)) return "";
  // Google Docs wraps links: https://www.google.com/url?q=<real>&sa=…
  try {
    const url = new URL(href, options.origin ?? "https://example.invalid");
    if (url.hostname.endsWith("google.com") && url.pathname === "/url" && url.searchParams.get("q"))
      return linkHref(url.searchParams.get("q") ?? "", options);
    if (options.origin && url.origin === new URL(options.origin).origin)
      return `${url.pathname}${url.search}${url.hash}` || "/";
  } catch {
    return "";
  }
  return /^(https?:|mailto:|tel:|\/)/i.test(href) ? href : "";
}

function listOf(node: Element, options: Options, depth: number): string {
  const ordered = node.tagName === "OL";
  const lines: string[] = [];
  let index = 1;
  for (const item of Array.from(node.children)) {
    if (item.tagName !== "LI") continue;
    const nested = Array.from(item.children).filter((child) => /^(UL|OL)$/.test(child.tagName));
    const clone = item.cloneNode(true) as Element;
    clone.querySelectorAll(":scope > ul, :scope > ol").forEach((child) => {
      child.remove();
    });
    const text = flattenItem(clone, options);
    const indent = "  ".repeat(depth);
    lines.push(`${indent}${ordered ? `${index++}.` : "-"} ${text}`);
    for (const child of nested) lines.push(listOf(child, options, depth + 1));
  }
  return lines.join("\n");
}

function flattenItem(node: Element, options: Options) {
  const parts: string[] = [];
  walkBlocks(node, parts, options);
  return parts.join(" ").replace(/\s+/g, " ").trim();
}

function tableOf(node: Element, options: Options) {
  const rows = Array.from(node.querySelectorAll("tr"))
    .map((row) =>
      Array.from(row.querySelectorAll("th, td")).map((cell) =>
        flattenItem(cell, options).replace(/\|/g, "/"),
      ),
    )
    .filter((cells) => cells.some(Boolean));
  if (!rows.length) return "";
  const width = Math.max(...rows.map((cells) => cells.length));
  const pad = (cells: string[]) => [...cells, ...Array(width - cells.length).fill("")];
  const [head, ...body] = rows;
  return [
    `| ${pad(head!).join(" | ")} |`,
    `|${Array(width).fill("---").join("|")}|`,
    ...body.map((cells) => `| ${pad(cells).join(" | ")} |`),
  ].join("\n");
}

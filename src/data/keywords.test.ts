import { describe, expect, it } from "vitest";

import { capabilities } from "./capabilities";
import { capabilitiesFaqs, marketFaqs } from "./faqs";
import { PAGE_KEYWORDS, SBA_KEYWORDS } from "./keywords";
import { markets } from "./markets";
import { divisions } from "./site";
import { publicPages } from "./site-index";

const normalize = (text: string) =>
  ` ${text.toLowerCase().replace(/&/g, " and ").replace(/\s+/g, " ")} `;

/** Everything a page shows for its own topic: titles, copy, scope and FAQs. */
function pageText(path: string): string {
  const capability = capabilities.find((item) => item.path === path);
  if (capability) return JSON.stringify(capability);
  const market = markets.find((item) => item.path === path);
  if (market) return JSON.stringify([market, marketFaqs(market, [])]);
  const division = divisions.find((item) => item.path === path);
  if (division) return JSON.stringify(division);
  if (path === "/capabilities")
    return JSON.stringify([capabilities.map((item) => item.scope), capabilitiesFaqs]);
  return "";
}

const has = (text: string, phrase: string) => {
  const keyword = SBA_KEYWORDS.find((item) => item.phrase === phrase);
  return [phrase, ...(keyword?.also ?? [])].some((word) =>
    normalize(text).includes(normalize(word).trim()),
  );
};

describe("SBA profile keywords", () => {
  it("covers all 36 keywords on the profile, each with a real page", () => {
    expect(SBA_KEYWORDS).toHaveLength(36);
    const paths = new Set(publicPages.map((page) => page.path as string));
    for (const keyword of SBA_KEYWORDS) expect(paths.has(keyword.page), keyword.phrase).toBe(true);
    for (const path of Object.keys(PAGE_KEYWORDS)) expect(paths.has(path), path).toBe(true);
  });

  it("only targets known keywords", () => {
    const known = new Set(SBA_KEYWORDS.map((keyword) => keyword.phrase));
    for (const [path, phrases] of Object.entries(PAGE_KEYWORDS))
      for (const phrase of phrases ?? [])
        expect(known.has(phrase), `${path}: ${phrase}`).toBe(true);
  });

  it("uses every keyword on the page that should rank for it", () => {
    for (const keyword of SBA_KEYWORDS) {
      const text = pageText(keyword.page);
      if (!text) continue; // pages built outside the data files
      expect(has(text, keyword.phrase), `${keyword.phrase} on ${keyword.page}`).toBe(true);
    }
  });

  it("uses every targeted keyword in that page's copy", () => {
    for (const [path, phrases] of Object.entries(PAGE_KEYWORDS)) {
      const text = pageText(path);
      if (!text) continue;
      for (const phrase of phrases ?? [])
        expect(has(text, phrase), `${phrase} on ${path}`).toBe(true);
    }
  });

  it("puts each page's main keyword in its Google title or description", () => {
    for (const page of [...capabilities, ...markets]) {
      const main = PAGE_KEYWORDS[page.path as keyof typeof PAGE_KEYWORDS]?.[0];
      if (!main) continue;
      expect(has(`${page.metaTitle} ${page.metaDescription}`, main), page.path).toBe(true);
      expect(page.metaTitle.length, page.path).toBeLessThanOrEqual(60);
      expect(page.metaDescription.length, page.path).toBeLessThanOrEqual(160);
    }
  });
});

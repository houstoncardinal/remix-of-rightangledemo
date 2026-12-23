import { describe, expect, it } from "vitest";

import { fillPost } from "@/lib/blog-store";
import { phrases, visible } from "@/lib/credentials/model";
import { seedAsAdmin } from "@/lib/credentials/seed";
import { SHIPPED_REVISIONS, seedPosts } from "./blog-posts";
import { CTA_VARIANTS } from "./blog";

const values = phrases(
  visible(seedAsAdmin("2026-12-23T12:00:00.000Z").filter((item) => item.isPublished)),
);

describe("shipped blog articles", () => {
  it("leave no unfilled credential tokens", () => {
    for (const post of seedPosts) {
      const filled = fillPost(post, values);
      expect(JSON.stringify(filled), post.slug).not.toContain("{{");
    }
  });

  it("drop credential lines, not whole articles, when records are missing", () => {
    for (const post of seedPosts) {
      const filled = fillPost(post, {});
      expect(JSON.stringify(filled), post.slug).not.toContain("{{");
      expect(filled.body.length, post.slug).toBeGreaterThan(post.body.length * 0.85);
    }
  });

  it("cite official sources and use one H1 (the title) with H2 sections", () => {
    for (const post of seedPosts) {
      expect(post.body, post.slug).toContain("## Sources and standards");
      expect(post.body, post.slug).not.toMatch(/^# /m);
      expect(post.seo.title.length, post.slug).toBeLessThanOrEqual(60);
      expect(post.seo.description.length, post.slug).toBeLessThanOrEqual(160);
      expect(post.faqs.length, post.slug).toBeGreaterThanOrEqual(4);
    }
  });

  it("can replace earlier unedited versions", () => {
    for (const post of seedPosts) {
      expect(SHIPPED_REVISIONS[post.id], post.id).toBeDefined();
      expect(SHIPPED_REVISIONS[post.id], post.id).not.toContain(post.updatedAt);
    }
  });

  it("make no unsupported claims", () => {
    const text = seedPosts.map((post) => JSON.stringify(post)).join(" ");
    expect(text).not.toMatch(/17\+|EPA certified|SBA[- ]certified|8\(a\)|HUBZone/i);
    expect(text).not.toMatch(/\$\s?\d/);
  });

  it("take every credential fact from the live records, never typed-in values", () => {
    const seed = seedAsAdmin("2026-12-23T12:00:00.000Z");
    const numbers = seed
      .filter((item) => item.category !== "naics" && item.number.trim().length >= 4)
      .map((item) => item.number.trim());
    const shipped = [
      ...seedPosts.map((post) => JSON.stringify(post)),
      ...CTA_VARIANTS.map((variant) => variant.text),
    ].join(" ");
    for (const number of numbers) expect(shipped, number).not.toContain(number);
    expect(shipped).not.toMatch(/\bsince (19|20)\d\d\b/);
    expect(shipped).not.toMatch(/\bNAICS \d{6}\b/);
  });

  it("show the live values once filled", () => {
    const text = seedPosts.map((post) => JSON.stringify(fillPost(post, values))).join(" ");
    expect(text).toContain("since 2010");
    expect(text).toContain("CSLB #946386");
    expect(text).toContain("UEI TZGZZKMX8T44");
    expect(text).toContain("Confined Space training");
  });
});

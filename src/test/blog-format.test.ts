import { describe, expect, it } from "vitest";

import { emptyPost } from "@/data/blog";
import { seedPosts } from "@/data/blog-posts";
import {
  analyzePost,
  autoFormat,
  outline,
  parseArticle,
  parseInline,
  readingMinutes,
  smartTypography,
  suggestCategory,
  suggestKeyword,
  suggestMetaDescription,
  suggestRelated,
  suggestSeoTitle,
  titleCase,
} from "@/lib/blog-format";

describe("parseArticle", () => {
  it("reads every block type", () => {
    const blocks = parseArticle(
      [
        "# Big heading",
        "Intro **bold** and *italic* with a [link](/contact).",
        "",
        "### Sub",
        "- one",
        "",
        "- two",
        "1. first",
        "2) second",
        "- [ ] open",
        "- [x] done",
        "> Quoted words.",
        "> — Jane Doe, Facilities Director",
        ":::takeaways",
        "- Point A",
        ":::",
        ":::warning Heads up",
        "Careful.",
        "- risk",
        ":::",
        ":::stats",
        "24/7/365 | Response",
        "17+ | Years",
        ":::",
        '![A crew](/images/field/crew-huddle.jpg "Caption here") {wide}',
        "| A | B |",
        "|---|---|",
        "| 1 | 2 |",
        "[[cta:emergency]]",
        "---",
      ].join("\n"),
    );
    expect(blocks.map((block) => block.type)).toEqual([
      "h2",
      "p",
      "h3",
      "ul",
      "ol",
      "checklist",
      "quote",
      "takeaways",
      "callout",
      "stats",
      "image",
      "table",
      "cta",
      "hr",
    ]);
    expect(blocks[3]).toEqual({ type: "ul", items: ["one", "two"] });
    expect(blocks[6]).toMatchObject({
      text: "Quoted words.",
      cite: "Jane Doe, Facilities Director",
    });
    expect(blocks[8]).toMatchObject({
      tone: "warning",
      title: "Heads up",
      paragraphs: ["Careful."],
      items: ["risk"],
    });
    expect(blocks[10]).toMatchObject({
      src: "/images/field/crew-huddle.jpg",
      caption: "Caption here",
      wide: true,
    });
    expect(blocks[11]).toMatchObject({ head: ["A", "B"], rows: [["1", "2"]] });
    expect(blocks[12]).toEqual({ type: "cta", variant: "emergency" });
  });

  it("gives headings unique ids for the table of contents", () => {
    const items = outline(parseArticle("## Plan ahead\n\ntext\n\n## Plan ahead"));
    expect(items.map((item) => item.id)).toEqual(["plan-ahead", "plan-ahead-2"]);
  });
});

describe("parseInline", () => {
  it("drops unsafe link targets", () => {
    expect(parseInline("[x](javascript:alert(1))")).toEqual([
      { t: "text", v: "x" },
      { t: "text", v: ")" },
    ]);
    expect(parseInline("[x](//evil.com)")[0]).toEqual({ t: "text", v: "x" });
    expect(parseInline("[RAS](/contact)")[0]).toMatchObject({ t: "a", href: "/contact" });
  });
});

describe("autoFormat", () => {
  const messy = [
    "EMERGENCY PLANNING FOR FACILITIES",
    "When a main breaks at 2 a.m., the first hour decides everything. Facility teams that plan ahead recover faster and spend less.",
    "Key takeaways:",
    "• Know your shutoffs",
    "• Keep a 24/7 contact list",
    "Tip: Walk the site with your emergency response partner before you need them.",
    "",
    "Who to call",
    "",
    '"We were back online before the morning shift arrived." -- Plant manager',
    "",
    "Build the team",
    "Pick an emergency response partner that self-performs... It matters -- a lot.",
    "",
    "Document everything",
    "Photos, logs and wastewater systems readings support insurance claims.",
    "",
    "Review and improve",
    "After-action reviews turn one bad night into a better plan.",
  ].join("\n");

  it("structures pasted text", () => {
    const { text, changes } = autoFormat(messy);
    expect(text).toContain("## Emergency Planning for Facilities");
    expect(text).toContain(
      ":::takeaways Key takeaways\n- Know your shutoffs\n- Keep a 24/7 contact list\n:::",
    );
    expect(text).toContain(":::tip Tip\nWalk the site");
    expect(text).toContain(
      "> We were back online before the morning shift arrived.\n> — Plant manager",
    );
    expect(text).toContain("## Who to call");
    expect(text).toContain("self-performs… It matters—a lot.");
    expect(text).toContain("## Build the team");
    expect(text).toContain("[emergency response](/capabilities/emergency-response)");
    expect(text).toContain("[wastewater systems](/capabilities/stormwater-water-systems)");
    expect(text).toContain("[[cta]]");
    expect(changes.length).toBeGreaterThan(4);
  });

  it("is stable when run again", () => {
    const once = autoFormat(messy).text;
    expect(autoFormat(once).text).toBe(once);
  });

  it("splits text pasted with single line breaks", () => {
    const pasted = [
      "Storm season puts pump stations under the most stress of the year. A failed pump can flood streets.",
      "Why preparation matters",
      "Most failures are preventable. Clogged intakes and untested backup power are the usual causes.",
      "Key steps",
      "• Inspect and clean wet wells",
      "• Test generators under load",
      "Tip: Write down your shutdown procedure before the first storm.",
      "Getting help",
      "If you need support, RAS can mobilize crews and equipment quickly.",
    ].join("\n");
    const { text } = autoFormat(pasted, { links: false, cta: false });
    expect(text).toContain("\n\n## Why preparation matters\n\n");
    expect(text).toContain(
      "\n\n## Key steps\n\n- Inspect and clean wet wells\n- Test generators under load\n\n",
    );
    expect(text).toContain(
      ":::tip Tip\nWrite down your shutdown procedure before the first storm.\n:::",
    );
    expect(text).toContain(":::\n\n## Getting help\n\nIf you need support");
  });

  it("keeps hard-wrapped prose together", () => {
    const wrapped =
      "Plants cannot stop treating water while they are rebuilt, so every\nupgrade is planned around flow, redundancy and the operators who run\nthe plant every day.";
    const { text } = autoFormat(wrapped, { links: false, cta: false });
    expect(text.trim().split("\n\n")).toHaveLength(1);
  });

  it("leaves the shipped articles unchanged", () => {
    for (const post of seedPosts) expect(autoFormat(post.body).text.trim()).toBe(post.body.trim());
  });
});

describe("helpers", () => {
  it("title-cases and keeps acronyms", () => {
    expect(titleCase("OSHA AND HAZWOPER FOR THE FIELD")).toBe("OSHA and HAZWOPER for the Field");
  });
  it("uses curly quotes but leaves links alone", () => {
    expect(smartTypography(`He said "go" -- it's [here](/a-b"c)`)).toBe(
      'He said “go”—it’s [here](/a-b"c)',
    );
  });
  it("picks a focus keyword the title already uses", () => {
    const post = {
      title: "How to Prepare Your Pump Station for Storm Season",
      dek: "",
      body: "Emergency response teams and pump stations. Emergency response matters. Pump station checks.",
    };
    expect(suggestKeyword(post)).toBe("pump station");
    expect(
      suggestKeyword({ title: "A note from the team", dek: "", body: "Emergency response." }),
    ).toBe("");
  });

  it("suggests search fields", () => {
    expect(suggestSeoTitle("Emergency planning")).toBe("Emergency planning | RAS");
    expect(suggestSeoTitle("x".repeat(70)).length).toBeLessThanOrEqual(60);
    const description = suggestMetaDescription({
      ...emptyPost(),
      dek: "A ".repeat(10) + "short dek. " + "More words here. ".repeat(12),
    });
    expect(description.length).toBeLessThanOrEqual(160);
  });
});

describe("shipped articles", () => {
  it("are complete, polished landing pages", () => {
    expect(seedPosts).toHaveLength(3);
    for (const post of seedPosts) {
      const analysis = analyzePost(post);
      const failing = analysis.checks
        .filter((check) => check.status !== "pass")
        .map((check) => check.id);
      expect(failing, post.slug).toEqual([]);
      expect(analysis.score).toBe(100);
      expect(readingMinutes(post.body)).toBeGreaterThanOrEqual(4);
      expect(analysis.stats.words).toBeGreaterThanOrEqual(1000);
      expect(suggestRelated(post).length).toBeGreaterThan(0);
      expect(suggestCategory(post)).toBe(post.category);
    }
  });
});

import { describe, expect, it } from "vitest";

import { hasRichStructure, htmlToMarkdown } from "./blog-paste";

const origin = "https://www.rightanglesolutionsinc.com";

describe("htmlToMarkdown", () => {
  it("keeps headings, emphasis and links", () => {
    const md = htmlToMarkdown(
      `<h1>Big title</h1><p>Some <strong>bold</strong> and <em>soft</em> words with a <a href="${origin}/contact">link</a>.</p><h3>Smaller</h3>`,
      { origin },
    );
    expect(md).toBe(
      "## Big title\n\nSome **bold** and *soft* words with a [link](/contact).\n\n### Smaller",
    );
  });

  it("unwraps Google Docs markup", () => {
    const md = htmlToMarkdown(
      `<b style="font-weight:normal;" id="docs-internal-guid-1"><p><span style="font-weight:700">Lead</span><span> then text</span></p><ul><li><p><span>One</span></p></li><li><p><span>Two</span></p></li></ul><p><a href="https://www.google.com/url?q=https://example.com/page&amp;sa=D">Ref</a></p></b>`,
      { origin },
    );
    expect(md).toBe("**Lead** then text\n\n- One\n- Two\n\n[Ref](https://example.com/page)");
  });

  it("converts nested and ordered lists, quotes and tables", () => {
    const md = htmlToMarkdown(
      `<ol><li>First<ul><li>Inner</li></ul></li><li>Second</li></ol><blockquote><p>Quoted</p></blockquote><table><tr><th>A</th><th>B</th></tr><tr><td>1</td><td>2</td></tr></table><hr>`,
    );
    expect(md).toBe(
      "1. First\n  - Inner\n2. Second\n\n> Quoted\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\n---",
    );
  });

  it("drops scripts, styles and unsafe links", () => {
    const md = htmlToMarkdown(
      `<style>p{color:red}</style><p>Safe <a href="javascript:alert(1)">click</a></p><script>bad()</script>`,
    );
    expect(md).toBe("Safe click");
  });

  it("turns Word list paragraphs into bullets", () => {
    const md = htmlToMarkdown(
      `<p class="MsoListParagraph">·&nbsp;&nbsp;Check the pumps</p><p class="MsoNormal">After</p>`,
    );
    expect(md).toBe("- Check the pumps\n\nAfter");
  });
});

describe("hasRichStructure", () => {
  it("detects structured HTML", () => {
    expect(hasRichStructure("<p>plain</p>")).toBe(false);
    expect(hasRichStructure("<h2>x</h2>")).toBe(true);
    expect(hasRichStructure("<li>x</li>")).toBe(true);
  });
});

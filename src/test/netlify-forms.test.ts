import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { NETLIFY_FORMS, NETLIFY_HONEYPOT } from "@/lib/netlify-forms";

const html = readFileSync(resolve(__dirname, "../../public/__forms.html"), "utf8");

/** Each <form name="…"> in the static file, with the names of its fields. */
const declared = new Map(
  [...html.matchAll(/<form\b([^>]*)>([\s\S]*?)<\/form>/g)].map(([, attrs = "", body = ""]) => [
    /name="([^"]+)"/.exec(attrs)?.[1] ?? "",
    {
      attrs,
      fields: [...body.matchAll(/<(?:input|textarea|select)\b[^>]*\bname="([^"]+)"/g)].map(
        ([, name]) => name,
      ),
    },
  ]),
);

describe("Netlify Forms definitions (public/__forms.html)", () => {
  it("declares exactly the forms the app posts", () => {
    expect([...declared.keys()].sort()).toEqual(Object.keys(NETLIFY_FORMS).sort());
  });

  for (const [form, fields] of Object.entries(NETLIFY_FORMS)) {
    it(`${form}: is detectable and declares every field`, () => {
      const definition = declared.get(form);
      expect(definition?.attrs).toContain('data-netlify="true"');
      expect(definition?.attrs).toContain(`netlify-honeypot="${NETLIFY_HONEYPOT}"`);
      expect(definition?.fields.filter((name) => name !== "form-name").sort()).toEqual(
        [NETLIFY_HONEYPOT, ...fields].sort(),
      );
    });
  }
});

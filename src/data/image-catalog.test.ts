import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { IMAGE_ALT, altFor, srcSetFor } from "./image-catalog";
import responsiveWidths from "./responsive-images.json";

const PHOTO_DIRS = ["field", "ras"];
const photos = PHOTO_DIRS.flatMap((dir) =>
  readdirSync(join(process.cwd(), "public/images", dir))
    .filter((file) => /\.(jpe?g|png|webp|avif)$/i.test(file))
    .map((file) => `/images/${dir}/${file}`),
);

describe("image catalog", () => {
  it("describes every photo in public/images/field and public/images/ras", () => {
    const missing = photos.filter((src) => !IMAGE_ALT[src]);
    expect(missing, "Add a description for each new photo in src/data/image-catalog.ts").toEqual(
      [],
    );
  });

  it("writes useful alt text (one sentence, no filler)", () => {
    for (const [src, alt] of Object.entries(IMAGE_ALT)) {
      expect(alt.length, src).toBeGreaterThan(15);
      expect(alt.length, src).toBeLessThanOrEqual(150);
      expect(alt, src).not.toMatch(/^(image|photo|picture) of/i);
      expect(alt, src).not.toMatch(/\.(jpe?g|png)$/i);
    }
  });

  it("looks photos up by path or absolute URL", () => {
    expect(altFor("https://www.rightanglesolutionsinc.com/images/field/ras-fleet.jpg")).toMatch(
      /RAS pickup/,
    );
    expect(altFor("/brand/ras-logo.svg", "fallback")).toBe("fallback");
  });

  it("has phone-sized WebP copies of every JPEG photo", () => {
    const jpegs = photos.filter((src) => /\.jpe?g$/i.test(src));
    const listed = responsiveWidths as Record<string, number[]>;
    const unlisted = jpegs.filter((src) => !listed[src]);
    expect(unlisted, "Run: python3 scripts/responsive-images.py").toEqual([]);
    for (const src of jpegs) {
      const set = srcSetFor(src);
      if (!set) continue;
      for (const candidate of set.split(", ")) {
        const file = candidate.split(" ")[0]!;
        expect(existsSync(join(process.cwd(), "public", file)), file).toBe(true);
      }
    }
    expect(srcSetFor("/images/field/crane-lift-wide.jpg")).toMatch(
      /^\/images\/r\/field\/crane-lift-wide-480\.webp 480w, .* \/images\/field\/crane-lift-wide\.jpg 1600w$/,
    );
    expect(srcSetFor("/brand/ras-logo.svg")).toBeUndefined();
  });
});

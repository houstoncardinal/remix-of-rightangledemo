#!/usr/bin/env node
/**
 * Fails the build if the site references an image or video that isn't in public/.
 *
 * It scans every source file for image paths ("/images/…", "/brand/…") and for
 * the shorthand helpers used in the data files — img("name") and ras("name")
 * (public/images/ras/name.jpg) and field("name") (public/images/field/name.jpg)
 * — plus the image URLs in public/sitemap.xml. It also refuses any reference to
 * the original photo library, which is never published.
 *
 * Run it on its own with `npm run check:images`; it also runs before every build.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const publicDir = join(root, "public");
const sourceDir = join(root, "src");

const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (/\.(tsx?|css)$/.test(name) && !name.endsWith(".gen.ts")) files.push(path);
  }
};
walk(sourceDir);

const refs = new Map(); // public path -> first file that uses it
const add = (path, file) => {
  if (!refs.has(path)) refs.set(path, relative(root, file));
};
const forbidden = [];

for (const file of files) {
  const text = readFileSync(file, "utf8");
  for (const [match] of text.matchAll(/\/(?:images|brand)\/[\w./-]+\.(?:jpe?g|png|webp|svg|gif|avif)/g)) add(match, file);
  for (const [, match] of text.matchAll(/"(\/[\w./-]+\.(?:mp4|webm|mov))"/g)) add(match, file);
  for (const [, name] of text.matchAll(/\b(?:img|ras)\(\s*"([\w-]+)"/g)) add(`/images/ras/${name}.jpg`, file);
  for (const [, name] of text.matchAll(/\bfield\(\s*"([\w-]+)"/g)) add(`/images/field/${name}.jpg`, file);
  if (/Master Folder|Master%20Folder|photo-library/.test(text)) forbidden.push(relative(root, file));
}

const sitemap = join(publicDir, "sitemap.xml");
if (existsSync(sitemap)) {
  for (const [, path] of readFileSync(sitemap, "utf8").matchAll(/<image:loc>https?:\/\/[^/]+(\/[^<]+)<\/image:loc>/g)) {
    add(decodeURI(path), sitemap);
  }
}

const missing = [...refs].filter(([path]) => !existsSync(join(publicDir, decodeURI(path))));

if (missing.length || forbidden.length) {
  console.error("\n✖ Image check failed\n");
  for (const [path, file] of missing) console.error(`  missing  public${path}   (used in ${file})`);
  for (const file of forbidden) console.error(`  ${file} points at the unpublished photo library — copy the image into public/images/ instead`);
  console.error("");
  process.exit(1);
}
console.log(`✓ All ${refs.size} referenced images and videos are present in public/`);

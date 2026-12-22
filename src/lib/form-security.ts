/**
 * Shared protections for every public form (contact, job applications).
 *
 * - cleanText: strips control, zero-width and bidi-override characters (used
 *   to disguise text or inject headers) and normalizes whitespace.
 * - checkOrigin: refuses submissions posted from other websites (CSRF).
 * - rateLimit: caps submissions per visitor per hour (visitors are identified
 *   by a salted hash of their network address, never the address itself).
 *
 * Pure helpers apart from rateLimit's store access; the request headers are
 * passed in by the server-function handler.
 */
import type { KV } from "./store";

// Matching control characters is the point here.
const INVISIBLE =
  // eslint-disable-next-line no-control-regex
  /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u2069\ufeff]/g;

/** Single-line text: invisible characters removed, whitespace collapsed. */
export const cleanLine = (value: unknown, max: number) =>
  String(value ?? "")
    .normalize("NFC")
    .replace(INVISIBLE, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

/** Multi-line text: invisible characters removed, line breaks kept (max 2 in a row). */
export const cleanText = (value: unknown, max: number) =>
  String(value ?? "")
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(INVISIBLE, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, max);

/** A link that's safe to show and open: http(s) only, no credentials. */
export function cleanUrl(value: unknown, max = 300) {
  const text = cleanLine(value, max);
  if (!text) return "";
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    if (!/^https?:$/.test(url.protocol) || url.username || url.password) return "";
    return url.toString().slice(0, max);
  } catch {
    return "";
  }
}

/**
 * True when the request came from this website. Browsers always send Origin
 * on cross-site POSTs, so a mismatch means another site is posting the form.
 */
export function checkOrigin(header: (name: string) => string | undefined) {
  const origin = header("origin");
  if (!origin) return true; // same-origin navigations and non-browser tools omit it
  const host = header("x-forwarded-host") ?? header("host");
  try {
    return Boolean(host) && new URL(origin).host === host;
  } catch {
    return false;
  }
}

/**
 * Fixed-window limit: at most `limit` actions per `windowMs` for this key.
 * Returns false when the limit is exceeded.
 */
export async function rateLimit(store: KV, key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const record = (await store.get<{ start: number; count: number }>(`limits/${key}`)) ?? {
    start: now,
    count: 0,
  };
  const current = now - record.start > windowMs ? { start: now, count: 0 } : record;
  current.count += 1;
  await store.set(`limits/${key}`, current);
  return current.count <= limit;
}

/** A salted, non-reversible id for the visitor's network address. */
export async function visitorKey(ip: string, salt: string) {
  const data = new TextEncoder().encode(`${salt}|${ip}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)]
    .slice(0, 12)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * The checks every public form runs first: posted from this website, and not
 * more than `limit` times an hour from the same visitor. Returns a message to
 * show the visitor, or null when the submission may continue.
 */
export async function guardSubmission(options: {
  store: KV;
  header: (name: string) => string | undefined;
  ip: string;
  form: string;
  limit: number;
}) {
  if (!checkOrigin(options.header))
    return "This form can only be sent from the Right Angle Solutions website.";
  let salt = await options.store.get<string>("forms/salt");
  if (!salt) {
    salt = crypto.randomUUID();
    await options.store.set("forms/salt", salt);
  }
  const visitor = await visitorKey(options.ip || "unknown", salt);
  const allowed = await rateLimit(
    options.store,
    `${options.form}/${visitor}`,
    options.limit,
    3_600_000,
  );
  return allowed
    ? null
    : "We’ve received several submissions from you in the last hour. Please try again later or call us.";
}

/** Errors meant for the visitor start with this, so the form can show them as-is. */
export const VISIBLE = "RAS: ";
export const visibleError = (message: string) => new Error(`${VISIBLE}${message}`);

/**
 * The small things that make the site's forms forgiving: plain-language
 * field errors, "did you mean …?" for mistyped email domains, phone
 * formatting, and a draft that survives a refresh.
 */

/* ---------------------------------------------------------- Validation -- */

const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

/** US area codes never start with 0 or 1, so a leading 1 is the country code. */
const usDigits = (value: string) => value.replace(/\D/g, "").replace(/^1/, "");

/** A plain-language problem with a field's value, or "" when it's fine. */
export function fieldError(name: string, raw: string): string {
  const value = raw.trim();
  switch (name) {
    case "firstName":
      return value ? "" : "Enter your first name.";
    case "lastName":
      return value ? "" : "Enter your last name.";
    case "business":
      return value ? "" : "Enter your company or organization.";
    case "email":
      if (!value) return "Enter your email so we can reply.";
      return EMAIL.test(value) ? "" : "Enter a complete email address, like name@company.com.";
    case "phone": {
      if (!value) return "Enter a phone number so we can call you back.";
      const ok = value.startsWith("+")
        ? value.replace(/\D/g, "").length >= 8
        : usDigits(value).length === 10;
      return ok ? "" : "Enter a 10-digit phone number, like (555) 555-5555.";
    }
    case "location":
      return value.length >= 2 ? "" : "Enter the project location, like Anaheim, CA.";
    case "message":
      if (!value) return "Tell us a little about the project so we can route it.";
      return value.length >= MESSAGE_MIN
        ? ""
        : `Add a few more details (at least ${MESSAGE_MIN} characters).`;
    default:
      return "";
  }
}

/** Project details: enough to understand the request. */
export const MESSAGE_MIN = 20;

/** Formats a US phone number as it's typed: (555) 555-5555. International (+…) is left alone. */
export function formatPhone(raw: string) {
  if (raw.trim().startsWith("+")) return raw;
  const digits = usDigits(raw).slice(0, 10);
  if (digits.length < 4) return digits;
  if (digits.length < 7) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

/* ------------------------------------------------------ Email typos -- */

const COMMON_DOMAINS = [
  "gmail.com",
  "yahoo.com",
  "hotmail.com",
  "outlook.com",
  "icloud.com",
  "aol.com",
  "live.com",
  "msn.com",
  "comcast.net",
  "att.net",
  "sbcglobal.net",
  "verizon.net",
  "cox.net",
  "charter.net",
  "protonmail.com",
  // Real providers a letter away from the ones above, so they're never "corrected".
  "ymail.com",
  "mail.com",
  "email.com",
  "gmx.com",
  "me.com",
  "mac.com",
  "rocketmail.com",
  "fastmail.com",
  "zoho.com",
  "proton.me",
];

const TLD_TYPOS: [RegExp, string][] = [
  [/\.(con|cmo|ocm|vom|xom|comm|cpm)$/, ".com"],
  [/\.(ent|nte|nett)$/, ".net"],
  [/\.(ogr|rog|orgg)$/, ".org"],
  [/\.(gvo|ogv)$/, ".gov"],
  [/\.(mli|iml)$/, ".mil"],
];

function distance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0]!;
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const current = row[j]!;
      row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = current;
    }
  }
  return row[b.length]!;
}

/** "jane@gmial.com" → "jane@gmail.com"; null when nothing looks wrong. */
export function suggestEmail(raw: string): string | null {
  const value = raw.trim();
  const at = value.lastIndexOf("@");
  if (at < 1) return null;
  const local = value.slice(0, at);
  const domain = value.slice(at + 1).toLowerCase();
  if (!domain.includes(".") || COMMON_DOMAINS.includes(domain)) return null;

  let best: string | null = null;
  let bestDistance = Infinity;
  for (const candidate of COMMON_DOMAINS) {
    const d = distance(domain, candidate);
    const allowed = candidate.length > 8 ? 2 : 1;
    if (d > 0 && d <= allowed && d < bestDistance) {
      best = candidate;
      bestDistance = d;
    }
  }
  if (best) return `${local}@${best}`;

  for (const [typo, fix] of TLD_TYPOS) {
    if (typo.test(domain)) return `${local}@${domain.replace(typo, fix)}`;
  }
  return null;
}

/* ------------------------------------------------------------ Drafts -- */

/** Drafts live in this tab only (sessionStorage) and expire after a day. */
const DRAFT_TTL_MS = 24 * 3_600_000;

export type Draft = {
  values: Record<string, string>;
  choices: Record<string, string[]>;
  /** When the visitor first touched the form, so a restored draft keeps its timing. */
  startedAt?: number;
  savedAt: number;
};

export function loadDraft(key: string): Draft | null {
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return null;
    const draft = JSON.parse(raw) as Draft;
    if (Date.now() - draft.savedAt > DRAFT_TTL_MS) {
      window.sessionStorage.removeItem(key);
      return null;
    }
    const filled =
      Object.values(draft.values).some((value) => value.trim()) ||
      Object.values(draft.choices).some((list) => list.length);
    return filled ? draft : null;
  } catch {
    return null;
  }
}

export function saveDraft(key: string, draft: Omit<Draft, "savedAt">) {
  try {
    window.sessionStorage.setItem(key, JSON.stringify({ ...draft, savedAt: Date.now() }));
  } catch {
    /* private mode or storage full: drafts are a convenience */
  }
}

export function clearDraft(key: string) {
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

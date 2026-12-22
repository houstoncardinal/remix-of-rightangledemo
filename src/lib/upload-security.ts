/**
 * Upload security for files people send through the website (resumes).
 *
 * Every file is treated as hostile until proven otherwise, and every check is
 * aimed at a real attack technique, so legitimate documents and photos pass:
 *
 *  1. Size: within limits, not empty.
 *  2. Name: no path tricks, control or bidi-override characters (the
 *     "resume‮fdp.exe" trick) or hidden executable double extensions
 *     (resume.exe.pdf). The extension must be an accepted type.
 *  3. Content: the real format is identified from the file's bytes ("magic
 *     numbers"); the browser's name and MIME type are never trusted. Harmless
 *     mix-ups (a .docx saved as .doc, a phone photo labeled .jpg that is really
 *     PNG) are accepted and stored under the correct extension.
 *  4. Malware signatures: the EICAR test file, Windows / Linux / macOS
 *     executables, and script or PHP payloads smuggled into documents and
 *     images (polyglot "web shell" uploads).
 *  5. Format-specific inspection:
 *     - PDF: the document structure (dictionaries, with binary image and font
 *       data set aside, so random bytes can't cause false alarms) and every
 *       compressed object stream are checked for JavaScript, launch actions,
 *       embedded files, XFA forms, rich media and remote actions. Hex-escaped
 *       names (/J#61vaScript) are decoded first. Permission-locked PDFs are
 *       accepted when their structure can still be fully inspected.
 *     - Word (.docx): the ZIP is opened (never extracted) and checked for
 *       macros, ActiveX, OLE/package objects, executables, remote template /
 *       frame / object links, DDE fields, path traversal, encryption and ZIP
 *       bombs. Icons (SVG), charts and their embedded workbooks are allowed —
 *       embedded workbooks are opened and checked for macros too.
 *     - Word 97–2003 (.doc): the OLE directory is parsed and rejected only for
 *       macros, Equation Editor objects or packaged files — the streams real
 *       attacks need — not for the empty object folders most .doc files have.
 *     - Text: UTF-8, UTF-16 or Windows text with no binary content.
 *     - Photos (JPG, PNG, WebP, HEIC): container structure verified.
 *  6. Optional: when the VIRUSTOTAL_API_KEY secret is set, the file's SHA-256
 *     is checked against 70+ antivirus engines (only the hash is sent, never
 *     the file, so applicants' resumes stay private).
 *
 * Accepted files are stored under a random key, never executed or rendered by
 * the site, and only ever downloaded (as an attachment) from /admin.
 */

import {
  IMAGE_TYPES,
  UPLOAD_EXTENSIONS,
  UPLOAD_MIME,
  compatible,
  sniffType,
  typeFromName,
  type UploadType,
} from "./file-types";

export type AllowedType = UploadType;

export type ScanResult =
  | {
      ok: true;
      type: AllowedType;
      mime: string;
      ext: string;
      name: string;
      sha256: string;
      checks: string[];
    }
  | { ok: false; reason: string; detail: string };

/** Extensions that make a hidden "double extension" dangerous (resume.exe.pdf). */
const EXECUTABLE_EXT =
  /^(exe|com|scr|pif|bat|cmd|msi|msp|dll|cpl|jar|js|jse|vbs|vbe|wsf|wsh|ps1|hta|lnk|reg|scf|docm|dotm|xlsm|pptm)$/i;

const FRIENDLY = {
  size: "Please attach a file between 1 KB and 5 MB.",
  name: "That file name isn’t allowed. Please rename it (for example, resume.pdf) and try again.",
  type: "Please attach a PDF, Word (.doc or .docx), text file or a photo (JPG, PNG, HEIC or WebP).",
  mismatch:
    "We couldn’t read that file—it may be damaged or saved in an unusual format. Please save it again as a PDF and try again.",
  unsafe:
    "For security, we couldn’t accept that file—it contains active content (like macros, scripts or embedded programs). Please save it as a plain PDF and try again.",
  encrypted:
    "Password-protected files can’t be opened by our team. Please attach an unlocked copy.",
  malware: "That file didn’t pass our security scan, so it wasn’t uploaded.",
} as const;

const fail = (reason: keyof typeof FRIENDLY, detail: string): ScanResult => ({
  ok: false,
  reason: FRIENDLY[reason],
  detail,
});

/* ---------------------------------------------------------------- Names -- */

/** A safe display name: no paths, control or bidi characters, limited charset. */
export function sanitizeFileName(raw: string, ext: string) {
  const base = raw
    .split(/[\\/]/)
    .pop()!
    .normalize("NFKC")
    // control chars, bidi overrides/isolates, zero-width characters
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "")
    .trim()
    .replace(/\.[^.]*$/, "")
    .replace(/[^\w\- ()]+/g, "_")
    .replace(/_+/g, "_")
    .trim()
    .slice(0, 80);
  return `${base || "resume"}.${ext}`;
}

function checkName(name: string): ScanResult | null {
  if (!name || name.length > 255) return fail("name", "missing or overlong name");
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(name))
    return fail("name", "control or bidi-override characters in name");
  if (/(^|[\\/])\.\.([\\/]|$)/.test(name) || /^[\\/]/.test(name) || /^[a-z]:/i.test(name))
    return fail("name", "path traversal in name");
  const parts = name.trim().toLowerCase().split(".");
  if (parts.length >= 3 && EXECUTABLE_EXT.test(parts.at(-2) ?? ""))
    return fail("name", "dangerous extension in name");
  if (!typeFromName(name)) {
    const ext = parts.length > 1 ? parts.at(-1)! : "";
    return EXECUTABLE_EXT.test(ext)
      ? fail("name", "dangerous extension in name")
      : fail("type", `extension .${ext} not accepted`);
  }
  return null;
}

/* ------------------------------------------------------------- Helpers -- */

/** Latin-1 view of the bytes: one char per byte, for signature searches. */
const latin1 = (bytes: Uint8Array) => {
  let out = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk)
    out += String.fromCharCode(...bytes.subarray(i, i + chunk));
  return out;
};

const utf16 = (text: string) => [...text].map((char) => `${char}\u0000`).join("");

export async function sha256Hex(data: ArrayBuffer) {
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const zlib = () => import("node:zlib");

/** The standard antivirus test file (harmless, but every scanner flags it). */
const EICAR = "X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*";

/** Script and server-side code that has no place in a resume or photo. */
const WEB_PAYLOAD = /<\s*(script|iframe|object|embed)\b|<\?php|javascript:|vbscript:/i;

/** Executables and malware signatures, searched in the raw bytes. */
function binaryThreats(raw: string): string | null {
  if (raw.includes(EICAR)) return "EICAR antivirus test signature";
  if (raw.includes("This program cannot be run in DOS mode")) return "embedded Windows executable";
  if (raw.includes("\u007fELF\u0001\u0001") || raw.includes("\u007fELF\u0002\u0001"))
    return "embedded Linux executable";
  if (/^(\xcf\xfa\xed\xfe|\xce\xfa\xed\xfe|\xca\xfe\xba\xbe)/.test(raw)) return "macOS executable";
  return null;
}

/* ----------------------------------------------------------------- PDF -- */

/** PDF names can hide letters as #xx hex escapes (/J#61vaScript): decode them. */
const decodeNames = (text: string) =>
  text.replace(/\/[A-Za-z0-9#]+/g, (name) =>
    name.replace(/#([0-9a-fA-F]{2})/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16))),
  );

const PDF_RULES: [RegExp, string][] = [
  [/\/JavaScript\b|\/JS\b/, "JavaScript"],
  [/\/Launch\b/, "launch action"],
  [/\/EmbeddedFiles?\b|\/FileAttachment\b/, "embedded file"],
  [/\/RichMedia\b|\/Flash\b/, "rich media"],
  [/\/XFA\b/, "XFA form"],
  [/\/SubmitForm\b|\/ImportData\b|\/GoToE\b|\/GoToR\b/, "remote action"],
];

const STREAM = /(?<![A-Za-z])stream\r?\n/g;

/**
 * The PDF's structure: everything except stream data. Image and font data is
 * binary, and searching it for short names like /JS would raise false alarms
 * on large, legitimate PDFs.
 */
function pdfStructure(raw: string) {
  return raw.replace(/(?<![A-Za-z])stream\r?\n[\s\S]*?endstream/g, "stream endstream");
}

/** Decompressed object streams (PDF 1.5+ packs dictionaries into these). */
async function pdfObjectStreams(raw: string, bytes: Uint8Array) {
  const { inflateSync, constants } = await zlib();
  const found: string[] = [];
  let budget = 40 * 1024 * 1024;
  let unreadable = 0;
  for (const match of raw.matchAll(STREAM)) {
    const start = match.index + match[0].length;
    const dictionary = raw.slice(Math.max(0, match.index - 2048), match.index);
    const object = dictionary.slice(dictionary.lastIndexOf(" obj") + 4);
    if (!/\/Type\s*\/ObjStm\b/.test(object)) continue;
    if (found.length >= 500 || budget <= 0) return { text: found.join("\n"), unreadable: 1 };
    const direct = object.match(/\/Length\s+(\d+)(?!\d)(?!\s+\d+\s+R)/);
    const end = direct ? start + Number(direct[1]) : raw.indexOf("endstream", start);
    if (end <= start || end > bytes.length) {
      unreadable++;
      continue;
    }
    if (!/\/FlateDecode\b/.test(object) || /\/DecodeParms\b/.test(object)) {
      // Other filters are rare in object streams; anything we can't read is noted.
      unreadable++;
      continue;
    }
    try {
      const out = inflateSync(bytes.subarray(start, end), {
        maxOutputLength: Math.min(budget, 10 * 1024 * 1024),
        finishFlush: constants.Z_SYNC_FLUSH,
      });
      budget -= out.length;
      found.push(latin1(new Uint8Array(out.buffer, out.byteOffset, out.byteLength)));
    } catch {
      unreadable++;
    }
  }
  return { text: found.join("\n"), unreadable };
}

async function scanPdf(raw: string, bytes: Uint8Array): Promise<string | null> {
  if (raw.lastIndexOf("%%EOF") < 8) return "damaged PDF (no end marker)";
  const structure = pdfStructure(raw);
  if (WEB_PAYLOAD.test(structure)) return "script or web content";
  const objects = await pdfObjectStreams(raw, bytes);
  const inspect = decodeNames(`${structure}\n${objects.text}`);
  for (const [pattern, label] of PDF_RULES) if (pattern.test(inspect)) return `PDF ${label}`;
  if (objects.unreadable)
    // Locked PDFs whose packed objects can't be decrypted for inspection, or
    // object streams that won't decompress (damaged or deliberately malformed).
    return /\/Encrypt\b/.test(structure) ? "encrypted PDF" : "damaged PDF (unreadable objects)";
  return null;
}

/* ---------------------------------------------------------------- DOCX -- */

type ZipEntry = {
  name: string;
  method: number;
  flags: number;
  compressed: number;
  size: number;
  offset: number;
};

/** Reads a ZIP's central directory (no extraction). Null if malformed. */
function readZip(bytes: Uint8Array): ZipEntry[] | null {
  if (bytes.length < 22) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  // End of central directory: last 22..65557 bytes.
  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65_557); i--)
    if (view.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  if (eocd < 0) return null;
  const count = view.getUint16(eocd + 10, true);
  let offset = view.getUint32(eocd + 16, true);
  if (count > 2000 || offset >= bytes.length) return null;
  const entries: ZipEntry[] = [];
  const decoder = new TextDecoder();
  for (let i = 0; i < count; i++) {
    if (offset + 46 > bytes.length || view.getUint32(offset, true) !== 0x02014b50) return null;
    const flags = view.getUint16(offset + 8, true);
    const method = view.getUint16(offset + 10, true);
    const compressed = view.getUint32(offset + 20, true);
    const size = view.getUint32(offset + 24, true);
    const nameLength = view.getUint16(offset + 28, true);
    const extra = view.getUint16(offset + 30, true);
    const comment = view.getUint16(offset + 32, true);
    const local = view.getUint32(offset + 42, true);
    const name = decoder.decode(bytes.subarray(offset + 46, offset + 46 + nameLength));
    entries.push({ name, method, flags, compressed, size, offset: local });
    offset += 46 + nameLength + extra + comment;
  }
  return entries;
}

async function entryBytes(bytes: Uint8Array, entry: ZipEntry): Promise<Uint8Array | null> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (entry.offset + 30 > bytes.length || view.getUint32(entry.offset, true) !== 0x04034b50)
    return null;
  const start =
    entry.offset +
    30 +
    view.getUint16(entry.offset + 26, true) +
    view.getUint16(entry.offset + 28, true);
  const body = bytes.subarray(start, start + entry.compressed);
  if (entry.method === 0) return body;
  if (entry.method !== 8) return null;
  const { inflateRawSync } = await zlib();
  // Capped, so a crafted entry can't exhaust memory.
  const out = inflateRawSync(body, { maxOutputLength: 20 * 1024 * 1024 });
  return new Uint8Array(out.buffer, out.byteOffset, out.byteLength);
}

const entryText = async (bytes: Uint8Array, entry: ZipEntry) => {
  const data = await entryBytes(bytes, entry);
  return data ? new TextDecoder().decode(data) : null;
};

/** Parts Word itself adds as binary: printer settings only. */
const ALLOWED_BIN = /^word\/printersettings\/printersettings\d*\.bin$/;
/** Workbooks and decks behind charts and pasted tables (macro-free formats only). */
const ALLOWED_EMBEDDING = /^word\/embeddings\/[^/]+\.(xlsx|docx|pptx)$/;
/** Remote targets: web, FTP, network shares (local template paths are normal). */
const REMOTE = /^(https?:|ftp:|\\\\|\/\/|file:\/\/(?!\/))/i;

/** Names-only check of an embedded Office file (a chart's workbook). */
async function scanEmbeddedPackage(data: Uint8Array): Promise<string | null> {
  const entries = readZip(data);
  if (!entries) return "damaged embedded workbook";
  for (const entry of entries) {
    const lower = entry.name.toLowerCase();
    if (entry.flags & 0x1) return "encrypted embedded workbook";
    if (/vbaproject|vbadata|\/activex\/|\.bin$|\/embeddings\/|\/externallinks\//.test(lower))
      return "embedded workbook with macros, objects or external links";
  }
  const types = entries.find((entry) => entry.name === "[Content_Types].xml");
  const text = types ? ((await entryText(data, types)) ?? "") : "";
  return /macroEnabled|vbaProject/i.test(text) ? "macro-enabled embedded workbook" : null;
}

async function scanDocx(bytes: Uint8Array): Promise<string | null> {
  const entries = readZip(bytes);
  if (!entries) return "damaged or disguised ZIP structure";
  const byName = new Map(entries.map((entry) => [entry.name, entry]));
  const types = byName.get("[Content_Types].xml");
  if (!types) return "not a Word document";
  const contentTypes = (await entryText(bytes, types)) ?? "";
  // The main document part (usually word/document.xml; Office Online may use document2.xml).
  const mainOverride = (contentTypes.match(/<Override\b[^>]*>/g) ?? []).find((tag) =>
    /ContentType\s*=\s*"[^"]*\.document(\.macroEnabled)?\.main\+xml"/i.test(tag),
  );
  const mainPart = mainOverride?.match(/PartName\s*=\s*"\/?([^"]+)"/)?.[1] ?? "word/document.xml";
  if (!byName.has(mainPart)) return "not a Word document";
  if (/macroEnabled|vbaProject|activeX/i.test(contentTypes)) return "macro-enabled content type";

  let total = 0;
  for (const entry of entries) {
    const lower = entry.name.toLowerCase();
    if (entry.flags & 0x1) return "encrypted ZIP entry";
    if (lower.includes("..") || lower.startsWith("/") || lower.includes("\\"))
      return "path traversal in ZIP";
    if (/vbaproject\.bin|vbadata\.xml|\/activex\//.test(lower)) return "macros or ActiveX";
    if (/\/embeddings\//.test(lower) && !ALLOWED_EMBEDDING.test(lower)) return "embedded object";
    if (lower.endsWith(".bin") && !ALLOWED_BIN.test(lower)) return "binary object";
    if (/\.(exe|dll|scr|com|bat|cmd|ps1|vbs|js|jar|hta|msi|lnk)$/.test(lower))
      return "embedded executable or script";
    total += entry.size;
    // ZIP bomb: huge expansion overall or from a single tiny entry.
    if (total > 80 * 1024 * 1024) return "ZIP bomb (expands too large)";
    if (entry.compressed > 0 && entry.size / entry.compressed > 200 && entry.size > 5 * 1024 * 1024)
      return "ZIP bomb (extreme compression ratio)";
  }

  // Embedded workbooks (charts) must be macro-free too.
  for (const entry of entries.filter((item) => ALLOWED_EMBEDDING.test(item.name.toLowerCase()))) {
    const data = await entryBytes(bytes, entry);
    const problem = data ? await scanEmbeddedPackage(data) : "unreadable embedded workbook";
    if (problem) return problem;
  }

  // Relationships pointing outside the file: links and linked pictures are
  // fine; remote templates, frames and objects are how documents fetch payloads.
  for (const entry of entries.filter((item) => item.name.endsWith(".rels"))) {
    const rels = (await entryText(bytes, entry)) ?? "";
    for (const rel of rels.match(/<Relationship\b[^>]*>/g) ?? []) {
      if (!/TargetMode\s*=\s*"External"/i.test(rel)) continue;
      const kind = rel.match(/Type\s*=\s*"[^"]*\/([A-Za-z]+)"/)?.[1] ?? "";
      const target = rel.match(/Target\s*=\s*"([^"]*)"/)?.[1] ?? "";
      if (kind === "hyperlink" || kind === "image") continue;
      if (kind === "attachedTemplate" && !REMOTE.test(target)) continue;
      return `external ${kind || "object"} link`;
    }
  }

  // Body, headers, footers and notes: DDE fields, linked/packaged objects, SVG scripts.
  for (const entry of entries) {
    const lower = entry.name.toLowerCase();
    const isPart = /^word\/[^/]+\.xml$/.test(lower);
    const isSvg = /^word\/media\/[^/]+\.svg$/.test(lower);
    if ((!isPart && !isSvg) || entry.size > 30 * 1024 * 1024) continue;
    const text = (await entryText(bytes, entry)) ?? "";
    if (isSvg) {
      if (WEB_PAYLOAD.test(text) || /\son[a-z]+\s*=/i.test(text)) return "script in SVG image";
      continue;
    }
    if (/instr(Text[^>]*>|\s*=\s*")\s*DDE(AUTO)?\b/i.test(text)) return "DDE field";
    if (/<o:OLEObject\b[^>]*\bType\s*=\s*"Link"/i.test(text)) return "linked object";
    if (/<o:OLEObject\b[^>]*\bProgID\s*=\s*"Package"/i.test(text)) return "packaged file object";
  }
  return null;
}

/* ----------------------------------------------------------------- DOC -- */

/**
 * Stream and storage names from a Word 97–2003 (OLE2 / compound file)
 * directory. Null when the structure can't be followed.
 */
function oleNames(bytes: Uint8Array): string[] | null {
  if (bytes.length < 512) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const shift = view.getUint16(0x1e, true);
  if (shift !== 9 && shift !== 12) return null;
  const size = 1 << shift;
  const fatCount = view.getUint32(0x2c, true);
  if (fatCount > 20_000) return null;
  const sector = (n: number) => (n + 1) * size;
  const END = 0xfffffffa;

  // Sectors holding the allocation table: 109 in the header, the rest chained.
  const fatSectors: number[] = [];
  for (let i = 0; i < 109 && fatSectors.length < fatCount; i++)
    fatSectors.push(view.getUint32(0x4c + i * 4, true));
  let next = view.getUint32(0x44, true);
  for (let guard = 0; fatSectors.length < fatCount && next < END && guard < 2000; guard++) {
    const offset = sector(next);
    if (offset + size > bytes.length) return null;
    for (let i = 0; i < size / 4 - 1 && fatSectors.length < fatCount; i++)
      fatSectors.push(view.getUint32(offset + i * 4, true));
    next = view.getUint32(offset + size - 4, true);
  }
  const fat = (n: number) => {
    const perSector = size / 4;
    const where = fatSectors[Math.floor(n / perSector)];
    if (where === undefined) return null;
    const offset = sector(where) + (n % perSector) * 4;
    return offset + 4 <= bytes.length ? view.getUint32(offset, true) : null;
  };

  const names: string[] = [];
  let current = view.getUint32(0x30, true);
  for (let guard = 0; current < END; guard++) {
    if (guard > 10_000) return null;
    const offset = sector(current);
    if (offset + size > bytes.length) return null;
    for (let entry = offset; entry < offset + size; entry += 128) {
      const length = view.getUint16(entry + 64, true);
      const kind = bytes[entry + 66];
      if (!kind || length < 2 || length > 64) continue;
      let name = "";
      for (let i = 0; i < length - 2; i += 2)
        name += String.fromCharCode(view.getUint16(entry + i, true));
      names.push(name);
    }
    const following = fat(current);
    if (following === null) return null;
    current = following;
  }
  return names;
}

function scanDoc(bytes: Uint8Array, raw: string): string | null {
  const parsed = oleNames(bytes);
  // Fallback for unusual files: directory names are null-terminated UTF-16.
  const has = (name: string) =>
    parsed
      ? parsed.some((item) => item.toLowerCase() === name.toLowerCase())
      : raw.includes(`${utf16(name)}\u0000\u0000`);
  if (has("EncryptedPackage") || has("EncryptionInfo")) return "encrypted";
  if (!has("WordDocument")) return "not a Word document";
  if (["_VBA_PROJECT_CUR", "_VBA_PROJECT", "VBA", "Macros", "PROJECTwm"].some(has))
    return "VBA macros";
  if (has("Equation Native")) return "Equation Editor object";
  if (has("\u0001Ole10Native")) return "packaged file object";
  if (/DDEAUTO/.test(raw) || raw.includes(utf16("DDEAUTO"))) return "DDE field";
  return null;
}

/* ----------------------------------------------------------------- TXT -- */

function scanText(bytes: Uint8Array): string | null {
  let text: string;
  const bom16 = bytes[0] === 0xff && bytes[1] === 0xfe ? "utf-16le" : null;
  const bom16be = bytes[0] === 0xfe && bytes[1] === 0xff ? "utf-16be" : null;
  try {
    if (bom16 || bom16be)
      text = new TextDecoder(bom16 ?? bom16be!, { fatal: true }).decode(bytes.subarray(2));
    else {
      if (bytes.includes(0)) return "binary data in text file";
      try {
        text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      } catch {
        text = new TextDecoder("windows-1252").decode(bytes); // older Windows text files
      }
    }
  } catch {
    return "not valid text";
  }
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u0008\u000e-\u0019\u001b-\u001f]/.test(text)) return "binary data in text file";
  // A web page or script saved as .txt (the content itself is harmless as text).
  if (/^\s*(<!doctype\s+html|<html\b|<svg\b|<script\b|<\?php)/i.test(text))
    return "web page or script, not a resume";
  return null;
}

/* -------------------------------------------------------------- Images -- */

function scanImage(type: UploadType, bytes: Uint8Array, raw: string): string | null {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (type === "jpg") {
    // The first segment after the start marker must be a real JPEG marker.
    if (bytes[3] === undefined || bytes[3] < 0xc0 || bytes[3] === 0xff) return "damaged JPEG";
  } else if (type === "png") {
    if (raw.slice(12, 16) !== "IHDR" || !raw.includes("IEND")) return "damaged PNG";
  } else if (type === "webp") {
    if (!/^VP8[ LX]$/.test(raw.slice(12, 16))) return "damaged WebP";
    if (view.getUint32(4, true) + 8 > bytes.length + 1) return "truncated WebP";
  }
  // Web shells hide PHP or script in photo metadata (polyglot uploads).
  if (WEB_PAYLOAD.test(raw)) return "script hidden in image";
  return null;
}

/* --------------------------------------------------------------- Scan -- */

export async function scanUpload(
  file: { name: string; size: number; data: ArrayBuffer },
  limits: { min: number; max: number },
): Promise<ScanResult> {
  if (file.size < limits.min || file.size > limits.max || file.data.byteLength !== file.size)
    return fail("size", `size ${file.size}`);
  const badName = checkName(file.name);
  if (badName) return badName;

  const bytes = new Uint8Array(file.data);
  const raw = latin1(bytes);
  // Executables and test signatures first, whatever the file claims to be.
  const binary = binaryThreats(raw);
  if (binary) return fail(binary.includes("EICAR") ? "malware" : "unsafe", binary);

  const type = sniffType(bytes.subarray(0, 4096));
  if (!type) return fail("type", "unrecognized content");
  const claimed = typeFromName(file.name)!;
  if (!compatible(type, claimed))
    return fail("mismatch", `content is ${type}, name says ${claimed}`);

  let problem: string | null = null;
  if (type === "pdf") problem = await scanPdf(raw, bytes);
  else if (type === "docx") problem = await scanDocx(bytes);
  else if (type === "doc") problem = scanDoc(bytes, raw);
  else if (type === "txt") problem = scanText(bytes);
  else problem = scanImage(type, bytes, raw);

  if (problem === "encrypted" || problem === "encrypted PDF") return fail("encrypted", problem);
  if (problem)
    return fail(
      /^(not a Word document|damaged|truncated|unrecognized)/.test(problem) ? "mismatch" : "unsafe",
      problem,
    );

  // Saved under the extension that matches what the file really is.
  const ext =
    type === claimed
      ? (file.name.trim().match(/\.([a-z0-9]+)$/i)?.[1] ?? "").toLowerCase()
      : UPLOAD_EXTENSIONS[type][0]!;
  const sha256 = await sha256Hex(file.data);
  const checks = [
    "size",
    "name",
    "content type",
    "signatures",
    IMAGE_TYPES.includes(type) ? `${type} image structure` : `${type} structure`,
  ];
  return {
    ok: true,
    type,
    mime: UPLOAD_MIME[type],
    ext,
    name: sanitizeFileName(file.name, ext),
    sha256,
    checks,
  };
}

/**
 * Optional second opinion from 70+ antivirus engines (VirusTotal), by hash
 * only. Returns "malicious", "clean", "unknown" (never seen) or "skipped".
 */
export async function reputationCheck(sha256: string, apiKey: string | undefined) {
  if (!apiKey) return "skipped" as const;
  try {
    const response = await fetch(`https://www.virustotal.com/api/v3/files/${sha256}`, {
      headers: { "x-apikey": apiKey },
      signal: AbortSignal.timeout(4000),
    });
    if (response.status === 404) return "unknown" as const;
    if (!response.ok) return "skipped" as const;
    const body = (await response.json()) as {
      data?: { attributes?: { last_analysis_stats?: { malicious?: number; suspicious?: number } } };
    };
    const stats = body.data?.attributes?.last_analysis_stats;
    // Two or more engines agreeing avoids single-engine false positives.
    return (stats?.malicious ?? 0) >= 2 || (stats?.malicious ?? 0) + (stats?.suspicious ?? 0) >= 3
      ? ("malicious" as const)
      : ("clean" as const);
  } catch {
    return "skipped" as const;
  }
}

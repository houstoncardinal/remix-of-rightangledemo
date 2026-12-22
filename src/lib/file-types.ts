/**
 * Upload file types: what's accepted and how each is recognized from its
 * bytes ("magic numbers"). Pure and dependency-free, so the browser (a quick
 * check while picking a file) and the server (the real scan) agree exactly.
 */

export type UploadType = "pdf" | "docx" | "doc" | "txt" | "jpg" | "png" | "webp" | "heic";

export const UPLOAD_MIME: Record<UploadType, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  doc: "application/msword",
  txt: "text/plain",
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
};

/** File-name extensions for each type (the first is the one files are saved with). */
export const UPLOAD_EXTENSIONS: Record<UploadType, string[]> = {
  pdf: ["pdf"],
  docx: ["docx"],
  doc: ["doc"],
  txt: ["txt"],
  jpg: ["jpg", "jpeg"],
  png: ["png"],
  webp: ["webp"],
  heic: ["heic", "heif"],
};

export const IMAGE_TYPES: UploadType[] = ["jpg", "png", "webp", "heic"];

const HEIF_BRANDS = /^(heic|heix|hevc|hevx|heim|heis|hevm|hevs|mif1|msf1)$/;

const at = (bytes: Uint8Array, signature: number[], offset = 0) =>
  signature.every((byte, index) => bytes[offset + index] === byte);
const ascii = (bytes: Uint8Array, from: number, to: number) =>
  String.fromCharCode(...bytes.subarray(from, to));

/** True when the bytes look like readable text (any encoding, no binary control codes). */
export function looksLikeText(bytes: Uint8Array) {
  if (!bytes.length) return false;
  // UTF-16 with a byte-order mark (Notepad's "Unicode" option).
  if (at(bytes, [0xff, 0xfe]) || at(bytes, [0xfe, 0xff])) return true;
  return bytes.every(
    // Tab, line breaks, form feed, DOS end-of-file, printable ASCII and any 8-bit text.
    (byte) => (byte >= 0x20 && byte !== 0x7f) || [9, 10, 11, 12, 13, 26].includes(byte),
  );
}

/**
 * The file's real type from its first bytes (pass at least 64), or null.
 * Text is reported only when nothing else matches.
 */
export function sniffType(head: Uint8Array): UploadType | null {
  if (at(head, [0x25, 0x50, 0x44, 0x46, 0x2d])) return "pdf"; // %PDF-
  if (at(head, [0x50, 0x4b, 0x03, 0x04])) return "docx"; // ZIP (confirmed as Word by the scan)
  if (at(head, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) return "doc"; // OLE2
  if (at(head, [0xff, 0xd8, 0xff])) return "jpg";
  if (at(head, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
  if (ascii(head, 0, 4) === "RIFF" && ascii(head, 8, 12) === "WEBP") return "webp";
  if (ascii(head, 4, 8) === "ftyp") {
    // ISO media: HEIC/HEIF photos list a HEIF brand as major or compatible brand.
    const boxSize = new DataView(head.buffer, head.byteOffset, head.byteLength).getUint32(0);
    const end = Math.min(boxSize || 32, head.length);
    for (let offset = 8; offset + 4 <= end; offset += 4)
      if (offset !== 12 && HEIF_BRANDS.test(ascii(head, offset, offset + 4))) return "heic";
    return null;
  }
  return looksLikeText(head.subarray(0, 4096)) ? "txt" : null;
}

/** The type a file name claims, from its extension. */
export function typeFromName(name: string): UploadType | null {
  const ext = (name.trim().match(/\.([a-z0-9]+)$/i)?.[1] ?? "").toLowerCase();
  for (const [type, list] of Object.entries(UPLOAD_EXTENSIONS))
    if (list.includes(ext)) return type as UploadType;
  return null;
}

/**
 * Whether content of one type may arrive under another type's name. Common,
 * harmless mix-ups are accepted and saved under the correct extension:
 * a Word file saved as .doc/.docx the "wrong" way, a PDF named .doc, or a
 * phone photo whose extension doesn't match its format. Text is never
 * accepted under a document or image name (it can't be what the name says).
 */
export function compatible(actual: UploadType, claimed: UploadType) {
  if (actual === claimed) return true;
  if (actual === "txt" || claimed === "txt") return false;
  return true;
}

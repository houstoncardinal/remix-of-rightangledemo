/**
 * Server-side storage for /admin, the forms and careers.
 *
 * Records live in a Netlify Blobs store ("ras-admin"), which needs no
 * database: it is emulated by the Netlify Vite plugin during `npm run dev` and
 * provided by Netlify in production. Where Blobs is unavailable (e.g. other
 * preview hosts) it falls back to process memory and the dashboard says so.
 *
 * Only call these from server-function handlers: @netlify/blobs is imported
 * dynamically so nothing server-side reaches the browser bundle.
 */
import type { StorageMode } from "@/data/admin";

export type KV = {
  mode: StorageMode;
  get: <T>(key: string) => Promise<T | null>;
  set: (key: string, value: unknown) => Promise<void>;
  remove: (key: string) => Promise<void>;
  keys: (prefix: string) => Promise<string[]>;
  /** Files (e.g. resumes), with a small metadata record. */
  getFile: (key: string) => Promise<{ data: ArrayBuffer; meta: Record<string, string> } | null>;
  setFile: (key: string, data: ArrayBuffer, meta: Record<string, string>) => Promise<void>;
};

const memory = new Map<string, string>();
const memoryFiles = new Map<string, { data: ArrayBuffer; meta: Record<string, string> }>();
const memoryKV: KV = {
  mode: "memory",
  get: async <T>(key: string) => {
    const raw = memory.get(key);
    return raw ? (JSON.parse(raw) as T) : null;
  },
  set: async (key, value) => void memory.set(key, JSON.stringify(value)),
  remove: async (key) => {
    memory.delete(key);
    memoryFiles.delete(key);
  },
  keys: async (prefix) => [...memory.keys()].filter((key) => key.startsWith(prefix)),
  getFile: async (key) => memoryFiles.get(key) ?? null,
  setFile: async (key, data, meta) => void memoryFiles.set(key, { data, meta }),
};

let kvPromise: Promise<KV> | undefined;

export function kv(): Promise<KV> {
  kvPromise ??= (async () => {
    try {
      const { getStore } = await import("@netlify/blobs");
      const store = getStore({ name: "ras-admin", consistency: "strong" });
      await store.get("settings"); // probe: falls back cleanly when Blobs is missing
      return {
        mode: "netlify-blobs",
        get: async <T>(key: string) => ((await store.get(key, { type: "json" })) as T) ?? null,
        set: async (key, value) => void (await store.setJSON(key, value)),
        remove: async (key) => void (await store.delete(key)),
        keys: async (prefix) => (await store.list({ prefix })).blobs.map((blob) => blob.key),
        getFile: async (key) => {
          const found = await store.getWithMetadata(key, { type: "arrayBuffer" });
          return found
            ? { data: found.data, meta: (found.metadata ?? {}) as Record<string, string> }
            : null;
        },
        setFile: async (key, data, meta) => void (await store.set(key, data, { metadata: meta })),
      } satisfies KV;
    } catch (error) {
      console.warn("[admin] Netlify Blobs unavailable — using in-memory storage.", error);
      return memoryKV;
    }
  })();
  return kvPromise;
}

/** Every record under a key prefix, e.g. all("jobs/"). */
export async function all<T>(prefix: string): Promise<T[]> {
  const store = await kv();
  const keys = await store.keys(prefix);
  const items = await Promise.all(keys.map((key) => store.get<T>(key)));
  return items.filter((item): item is Awaited<T> & T => item !== null);
}

/** Next number of a counter (tickets, submissions, applications). */
export async function nextNumber(counter: string, start = 1000) {
  const store = await kv();
  const number = ((await store.get<number>(counter)) ?? start) + 1;
  await store.set(counter, number);
  return number;
}

export async function sha(value: string) {
  const { createHash } = await import("node:crypto");
  return createHash("sha256").update(value).digest("hex").slice(0, 24);
}

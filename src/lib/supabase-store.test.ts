/**
 * The Supabase storage adapter against an in-memory stand-in for the
 * Supabase client: key → table mapping, listing, optimistic updates, files.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

type Row = Record<string, unknown>;
const tables = new Map<string, Row[]>();
const bucket = new Map<string, ArrayBuffer>();
const table = (name: string) => {
  if (!tables.has(name)) tables.set(name, []);
  return tables.get(name)!;
};

/** Just enough of the PostgREST query builder for the adapter. */
function query(name: string) {
  const filters: ((row: Row) => boolean)[] = [];
  let op: "select" | "update" | "delete" = "select";
  let patch: Row = {};
  let range: [number, number] | null = null;
  let order: string | null = null;
  const run = () => {
    const rows = table(name);
    const hit = rows.filter((row) => filters.every((filter) => filter(row)));
    if (op === "delete") {
      tables.set(
        name,
        rows.filter((row) => !hit.includes(row)),
      );
      return { data: null, error: null };
    }
    if (op === "update") {
      hit.forEach((row) => Object.assign(row, patch));
      return { data: hit, error: null };
    }
    let out = [...hit];
    if (order) out.sort((a, b) => String(a[order!]).localeCompare(String(b[order!])));
    if (range) out = out.slice(range[0], range[1] + 1);
    return { data: out, error: null };
  };
  const builder = {
    select: () => builder,
    eq: (column: string, value: unknown) => {
      filters.push((row) => row[column] === value);
      return builder;
    },
    like: (column: string, pattern: string) => {
      const prefix = pattern.replace(/%$/, "").replace(/\\(.)/g, "$1");
      filters.push((row) => String(row[column]).startsWith(prefix));
      return builder;
    },
    order: (column: string) => {
      order = column;
      return builder;
    },
    range: (from: number, to: number) => {
      range = [from, to];
      return builder;
    },
    update: (values: Row) => {
      op = "update";
      patch = values;
      return builder;
    },
    delete: () => {
      op = "delete";
      return builder;
    },
    maybeSingle: async () => {
      const { data } = run();
      return { data: (data as Row[])[0] ?? null, error: null };
    },
    then: (resolve: (value: unknown) => void) => resolve(run()),
  };
  return builder;
}

const client = {
  from: (name: string) => ({
    ...query(name),
    select: (...args: unknown[]) => {
      const options = args[1] as { head?: boolean } | undefined;
      if (options?.head) return Promise.resolve({ count: table(name).length, error: null });
      return query(name).select();
    },
    update: (values: Row) => query(name).update(values),
    delete: () => query(name).delete(),
    upsert: async (row: Row, { onConflict }: { onConflict: string }) => {
      const rows = table(name);
      const found = rows.find((entry) => entry[onConflict] === row[onConflict]);
      if (found) Object.assign(found, row);
      else rows.push({ ...row });
      return { error: null };
    },
    insert: async (row: Row) => {
      const key = "id" in row ? "id" : "key";
      if (table(name).some((entry) => entry[key] === row[key]))
        return { error: { code: "23505", message: "duplicate" } };
      table(name).push({ ...row });
      return { error: null };
    },
  }),
  storage: {
    getBucket: async () => ({ data: {}, error: null }),
    createBucket: async () => ({ data: {}, error: null }),
    from: () => ({
      upload: async (key: string, data: ArrayBuffer) => {
        bucket.set(key, data);
        return { error: null };
      },
      download: async (key: string) =>
        bucket.has(key)
          ? { data: { arrayBuffer: async () => bucket.get(key)! }, error: null }
          : { data: null, error: { message: "not found" } },
      remove: async (keys: string[]) => {
        keys.forEach((key) => bucket.delete(key));
        return { error: null };
      },
    }),
  },
};

vi.mock("@supabase/supabase-js", () => ({ createClient: () => client }));

const { checkSupabaseSchema, supabaseConfig, supabaseKV } = await import("./supabase-store");

beforeEach(() => {
  tables.clear();
  bucket.clear();
});

describe("supabase storage", () => {
  it("normalizes the project URL and needs the secret key", () => {
    vi.stubEnv("SUPABASE_URL", "https://abc.supabase.co/rest/v1/");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    expect(supabaseConfig()).toMatchObject({
      url: "https://abc.supabase.co",
      configured: true,
      ready: false,
    });
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "sb_secret_x");
    expect(supabaseConfig().ready).toBe(true);
    vi.unstubAllEnvs();
  });

  it("finds every table", async () => {
    expect(await checkSupabaseSchema()).toEqual({ ok: true, missing: [] });
  });

  it("stores each kind of record in its own table", async () => {
    const kv = await supabaseKV();
    await kv.set("review/feedback/a1", { id: "a1", body: "Fix" });
    await kv.set("submissions/s1", { id: "s1" });
    await kv.set("settings", { reviewMode: true });
    expect(table("review_edits")).toHaveLength(1);
    expect(table("review_edits")[0]).toMatchObject({ id: "a1", data: { body: "Fix" } });
    expect(table("form_submissions")[0]).toMatchObject({ id: "s1" });
    expect(table("app_state")[0]).toMatchObject({ key: "settings", value: { reviewMode: true } });
    expect(await kv.get("review/feedback/a1")).toEqual({ id: "a1", body: "Fix" });
    expect(await kv.get("review/feedback/missing")).toBeNull();
  });

  it("lists keys by prefix", async () => {
    const kv = await supabaseKV();
    await kv.set("blog/posts/p1", {});
    await kv.set("blog/media-index/m1", {});
    await kv.set("blog/seeded", true);
    await kv.set("review/feedback/a1", {});
    expect((await kv.keys("blog/posts/")).sort()).toEqual(["blog/posts/p1"]);
    expect((await kv.keys("blog/")).sort()).toEqual([
      "blog/media-index/m1",
      "blog/posts/p1",
      "blog/seeded",
    ]);
    expect(await kv.keys("review/feedback/")).toEqual(["review/feedback/a1"]);
  });

  it("counts with update and removes records", async () => {
    const kv = await supabaseKV();
    const next = (current: number | null) => (current ?? 1000) + 1;
    expect(await kv.update<number>("tickets-counter", next)).toBe(1001);
    expect(await kv.update<number>("tickets-counter", next)).toBe(1002);
    await kv.set("jobs/j1", { id: "j1" });
    await kv.remove("jobs/j1");
    expect(await kv.get("jobs/j1")).toBeNull();
  });

  it("keeps files in the private bucket with their details", async () => {
    const kv = await supabaseKV();
    const bytes = new TextEncoder().encode("hello").buffer as ArrayBuffer;
    await kv.setFile("review/shots/x1", bytes, { type: "image/jpeg" });
    const file = await kv.getFile("review/shots/x1");
    expect(new TextDecoder().decode(file!.data)).toBe("hello");
    expect(file!.meta).toEqual({ type: "image/jpeg" });
    expect(await kv.keys("review/shots/")).toEqual(["review/shots/x1"]);
    await kv.remove("review/shots/x1");
    expect(await kv.getFile("review/shots/x1")).toBeNull();
  });
});

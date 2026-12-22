/**
 * Server functions behind /admin, the contact form and site analytics.
 *
 * Records are stored in a Netlify Blobs store ("ras-admin"), which needs no
 * database: it is emulated by the Netlify Vite plugin during `npm run dev` and
 * provided by Netlify in production. Where Blobs is unavailable (e.g. other
 * preview hosts) it falls back to process memory and the dashboard says so.
 *
 * Server-only modules are imported dynamically inside handlers so nothing
 * server-side reaches the browser bundle.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import {
  EVENTS,
  TICKET_CATEGORIES,
  defaultSettings,
  MAX_CONTACTS_PER_DAY,
  emptyDay,
  pacificDate,
  pacificHour,
  uid,
  type ContactClick,
  type DayStats,
  type SiteSettings,
  type StorageMode,
  type Submission,
  type Ticket,
} from "@/data/admin";
import { demoDay, demoSubmissions, demoTickets, isDemoId } from "@/data/demo";

/* ------------------------------------------------------------ Storage -- */

type KV = {
  mode: StorageMode;
  get: <T>(key: string) => Promise<T | null>;
  set: (key: string, value: unknown) => Promise<void>;
  remove: (key: string) => Promise<void>;
  keys: (prefix: string) => Promise<string[]>;
};

const memory = new Map<string, string>();
const memoryKV: KV = {
  mode: "memory",
  get: async <T>(key: string) => {
    const raw = memory.get(key);
    return raw ? (JSON.parse(raw) as T) : null;
  },
  set: async (key, value) => void memory.set(key, JSON.stringify(value)),
  remove: async (key) => void memory.delete(key),
  keys: async (prefix) => [...memory.keys()].filter((key) => key.startsWith(prefix)),
};

let kvPromise: Promise<KV> | undefined;

function kv(): Promise<KV> {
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
      } satisfies KV;
    } catch (error) {
      console.warn("[admin] Netlify Blobs unavailable — using in-memory storage.", error);
      return memoryKV;
    }
  })();
  return kvPromise;
}

async function all<T>(prefix: string): Promise<T[]> {
  const store = await kv();
  const keys = await store.keys(prefix);
  const items = await Promise.all(keys.map((key) => store.get<T>(key)));
  return items.filter((item): item is Awaited<T> & T => item !== null);
}

async function readSettings(): Promise<SiteSettings> {
  const stored = await (await kv()).get<Partial<SiteSettings>>("settings");
  return {
    demo: stored?.demo ?? defaultSettings.demo,
    announcement: { ...defaultSettings.announcement, ...stored?.announcement },
  };
}

/** Writes the sample requests and tickets once (ids start with "demo-"). */
async function seedDemo() {
  const store = await kv();
  if (await store.get<boolean>("demo-seeded")) return;
  const now = Date.now();
  await Promise.all([
    ...demoSubmissions(now).map((item) => store.set(`submissions/${item.id}`, item)),
    ...demoTickets(now).map((ticket) => store.set(`tickets/${ticket.id}`, ticket)),
  ]);
  const counter = (await store.get<number>("tickets-counter")) ?? 1000;
  if (counter < 1005) await store.set("tickets-counter", 1005);
  await store.set("demo-seeded", true);
}

async function removeDemo() {
  const store = await kv();
  const keys = [...(await store.keys("submissions/")), ...(await store.keys("tickets/"))];
  await Promise.all(
    keys.filter((key) => isDemoId(key.split("/").pop() ?? "")).map((key) => store.remove(key)),
  );
}

const text = (max = 5000) => z.string().max(max).default("");

/* -------------------------------------------------------- Dashboard -- */

export const getAdminData = createServerFn({ method: "GET" }).handler(async () => {
  const store = await kv();
  if ((await readSettings()).demo) await seedDemo();
  const [submissions, tickets, settings] = await Promise.all([
    all<Submission>("submissions/"),
    all<Ticket>("tickets/"),
    readSettings(),
  ]);
  submissions.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  tickets.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  // Records saved before statuses existed.
  for (const item of submissions) {
    item.status ??= "new";
    item.notes ??= "";
  }
  return { submissions, tickets, settings, storage: store.mode };
});

/* -------------------------------------------------------- Submissions -- */

export const updateSubmission = createServerFn({ method: "POST" })
  .validator(
    z.object({
      id: z.string().min(1).max(64),
      status: z.enum(["new", "in_progress", "closed"]).optional(),
      read: z.boolean().optional(),
      spam: z.boolean().optional(),
      notes: z.string().max(5000).optional(),
    }),
  )
  .handler(async ({ data }) => {
    const store = await kv();
    const current = await store.get<Submission>(`submissions/${data.id}`);
    if (!current) throw new Error("Submission not found");
    const { id: _id, ...patch } = data;
    const next = {
      ...current,
      ...Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined)),
    } as Submission;
    await store.set(`submissions/${data.id}`, next);
    return next;
  });

export const deleteSubmission = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string().min(1).max(64) }))
  .handler(async ({ data }) => {
    await (await kv()).remove(`submissions/${data.id}`);
    return { ok: true };
  });

/* ------------------------------------------------------------ Settings -- */

export const saveSettings = createServerFn({ method: "POST" })
  .validator(
    z.object({
      demo: z.boolean().optional(),
      announcement: z.object({
        enabled: z.boolean(),
        text: text(240),
        linkLabel: text(60),
        linkUrl: text(300),
        tone: z.enum(["info", "alert"]),
      }),
    }),
  )
  .handler(async ({ data }) => {
    // The sample-data flag is only changed through setDemoMode.
    const next: SiteSettings = { ...data, demo: (await readSettings()).demo };
    await (await kv()).set("settings", next);
    return next;
  });

/** The public part of the settings, read by the site header. */
export const getPublicSettings = createServerFn({ method: "GET" }).handler(async () => {
  try {
    return { announcement: (await readSettings()).announcement };
  } catch {
    return { announcement: defaultSettings.announcement };
  }
});

/** Turns the sample data on (re-seeding it) or off (deleting every sample record). */
export const setDemoMode = createServerFn({ method: "POST" })
  .validator(z.object({ enabled: z.boolean() }))
  .handler(async ({ data }) => {
    const store = await kv();
    const settings = await readSettings();
    if (data.enabled) {
      await store.remove("demo-seeded");
      await store.set("settings", { ...settings, demo: true });
      await seedDemo();
    } else {
      await removeDemo();
      await store.set("settings", { ...settings, demo: false });
    }
    return { demo: data.enabled };
  });

/* ------------------------------------------------------- Support desk -- */

const ticketInput = z.object({
  subject: z.string().trim().min(3).max(160),
  category: z.enum(TICKET_CATEGORIES),
  priority: z.enum(["low", "normal", "high", "urgent"]),
  page: text(300),
  description: z.string().trim().min(5).max(8000),
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
});

export const createTicket = createServerFn({ method: "POST" })
  .validator(ticketInput)
  .handler(async ({ data }) => {
    const store = await kv();
    const number = ((await store.get<number>("tickets-counter")) ?? 1000) + 1;
    await store.set("tickets-counter", number);
    const now = new Date().toISOString();
    const ticket: Ticket = {
      ...data,
      id: uid(),
      number,
      createdAt: now,
      updatedAt: now,
      status: "open",
      replies: [],
    };
    await store.set(`tickets/${ticket.id}`, ticket);
    return ticket;
  });

export const updateTicket = createServerFn({ method: "POST" })
  .validator(
    z.object({
      id: z.string().min(1).max(64),
      status: z.enum(["open", "in_progress", "resolved"]).optional(),
      reply: z
        .object({
          author: z.string().trim().min(1).max(120),
          text: z.string().trim().min(1).max(8000),
        })
        .optional(),
    }),
  )
  .handler(async ({ data }) => {
    const store = await kv();
    const ticket = await store.get<Ticket>(`tickets/${data.id}`);
    if (!ticket) throw new Error("Ticket not found");
    const now = new Date().toISOString();
    const next: Ticket = {
      ...ticket,
      ...(data.status ? { status: data.status } : {}),
      replies: data.reply
        ? [...ticket.replies, { id: uid(), at: now, ...data.reply }]
        : ticket.replies,
      updatedAt: now,
    };
    await store.set(`tickets/${data.id}`, next);
    return next;
  });

export const deleteTicket = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string().min(1).max(64) }))
  .handler(async ({ data }) => {
    await (await kv()).remove(`tickets/${data.id}`);
    return { ok: true };
  });

/* ---------------------------------------------------- Website contact -- */

export const submitContactForm = createServerFn({ method: "POST" })
  .validator(
    z.object({
      firstName: z.string().trim().min(1).max(100),
      lastName: z.string().trim().min(1).max(100),
      email: z.string().trim().email().max(200),
      phone: z.string().trim().max(60).default(""),
      business: z.string().trim().max(200).default(""),
      location: z.string().trim().max(200).default(""),
      interest: z.string().trim().max(200).default(""),
      timeline: z.string().trim().max(60).default(""),
      message: z.string().trim().max(8000).default(""),
      page: z.string().max(300).default("/contact"),
      /** Honeypot: real visitors never fill it in. */
      website: z.string().max(300).default(""),
    }),
  )
  .handler(async ({ data }) => {
    const { website, page, ...fields } = data;
    const submission: Submission = {
      id: uid(),
      createdAt: new Date().toISOString(),
      form: "contact",
      fields,
      status: "new",
      read: false,
      spam: website.length > 0,
      notes: "",
      page,
    };
    await (await kv()).set(`submissions/${submission.id}`, submission);
    if (!submission.spam) await recordEvent("form_submit");
    return { ok: true };
  });

/* ----------------------------------------------------------- Analytics -- */

const BOT =
  /bot|crawl|spider|slurp|headless|lighthouse|preview|curl|wget|python|axios|fetch|monitor|uptime/i;

const deviceOf = (ua: string) =>
  /iPad|Tablet/i.test(ua) ? "Tablet" : /Mobi|Android|iPhone/i.test(ua) ? "Mobile" : "Desktop";
const browserOf = (ua: string) =>
  /Edg\//.test(ua)
    ? "Edge"
    : /OPR\//.test(ua)
      ? "Opera"
      : /Firefox\//.test(ua)
        ? "Firefox"
        : /Chrome\//.test(ua)
          ? "Chrome"
          : /Safari\//.test(ua)
            ? "Safari"
            : "Other";

const osOf = (ua: string) =>
  /iPhone|iPad|iPod/.test(ua)
    ? "iOS"
    : /Android/.test(ua)
      ? "Android"
      : /CrOS/.test(ua)
        ? "ChromeOS"
        : /Windows/.test(ua)
          ? "Windows"
          : /Mac OS X|Macintosh/.test(ua)
            ? "macOS"
            : /Linux/.test(ua)
              ? "Linux"
              : "Other";

type Geo = { country: string; region: string; city: string };

/** City-level location from Netlify's edge (never the IP address itself). */
function geoOf(header: (name: string) => string | undefined): Geo {
  const fallback = (header("x-country") ?? "").toUpperCase() || "Unknown";
  const raw = header("x-nf-geo");
  if (!raw) return { country: fallback, region: "", city: "" };
  try {
    const json = JSON.parse(
      typeof atob === "function" ? atob(raw) : Buffer.from(raw, "base64").toString("utf8"),
    ) as {
      city?: string;
      country?: { code?: string };
      subdivision?: { code?: string; name?: string };
    };
    return {
      country: (json.country?.code ?? fallback).toUpperCase(),
      region: json.subdivision?.code ?? json.subdivision?.name ?? "",
      city: json.city ?? "",
    };
  } catch {
    return { country: fallback, region: "", city: "" };
  }
}

async function dayKey(date: string) {
  return `analytics/days/${date}`;
}

async function updateDay(mutate: (day: DayStats) => void) {
  const store = await kv();
  const date = pacificDate();
  const key = await dayKey(date);
  const day = (await store.get<DayStats>(key)) ?? emptyDay(date);
  mutate(day);
  await store.set(key, day);
}

async function recordEvent(name: string, contact?: ContactClick) {
  await updateDay((day) => {
    day.events[name] = (day.events[name] ?? 0) + 1;
    if (contact) day.contacts = [contact, ...(day.contacts ?? [])].slice(0, MAX_CONTACTS_PER_DAY);
  });
}

async function visitorId(ip: string, ua: string, date: string) {
  const { createHash } = await import("node:crypto");
  return createHash("sha256")
    .update(`${await salt()}|${date}|${ip}|${ua}`)
    .digest("hex")
    .slice(0, 16);
}

const detailSchema = z.object({
  kind: z.enum(["call", "email", "map"]),
  target: z.string().max(120),
  line: z.string().max(120),
  title: z.string().max(160).default(""),
  placement: z.string().max(110).default(""),
  section: z.string().max(110).default(""),
  label: z.string().max(130).default(""),
  viewport: z.string().max(20).default(""),
  scroll: z.number().int().min(0).max(100).default(0),
  seconds: z.number().int().min(0).max(86_400).default(0),
  pages: z.number().int().min(0).max(1000).default(0),
  landing: z.string().max(200).default(""),
  visitSource: z.string().max(120).default(""),
  campaign: z.string().max(120).default(""),
  language: z.string().max(20).default(""),
  input: z.enum(["touch", "mouse"]).default("mouse"),
});

async function salt() {
  const store = await kv();
  let value = await store.get<string>("analytics/salt");
  if (!value) {
    value = crypto.randomUUID();
    await store.set("analytics/salt", value);
  }
  return value;
}

export const track = createServerFn({ method: "POST" })
  .validator(
    z.object({
      kind: z.enum(["view", "event"]),
      path: z.string().max(300),
      referrer: z.string().max(500).default(""),
      source: z.string().max(100).default(""),
      event: z.string().max(40).optional(),
      detail: detailSchema.optional(),
    }),
  )
  .handler(async ({ data }) => {
    try {
      const { getRequestHeader, getRequestIP } = await import("@tanstack/react-start/server");
      const ua = getRequestHeader("user-agent") ?? "";
      if (!ua || BOT.test(ua)) return { ok: true };
      const path = (data.path.split(/[?#]/)[0] || "/").slice(0, 200);
      if (path.startsWith("/admin")) return { ok: true };

      const ip =
        getRequestHeader("x-nf-client-connection-ip") ??
        getRequestIP({ xForwardedFor: true }) ??
        "";
      const geo = geoOf((name) => getRequestHeader(name) ?? undefined);
      const date = pacificDate();

      if (data.kind === "event") {
        if (!data.event || !(data.event in EVENTS) || data.event === "form_submit")
          return { ok: true };
        const detail = data.detail;
        const contact: ContactClick | undefined = detail
          ? {
              t: new Date().toISOString(),
              kind: detail.kind,
              event: data.event,
              target: detail.target,
              line: detail.line,
              path,
              title: detail.title,
              placement: detail.placement,
              section: detail.section,
              label: detail.label,
              device: deviceOf(ua),
              browser: browserOf(ua),
              os: osOf(ua),
              country: geo.country,
              region: geo.region,
              city: geo.city,
              viewport: detail.viewport,
              scroll: detail.scroll,
              seconds: detail.seconds,
              pages: detail.pages,
              landing: detail.landing,
              source: detail.visitSource,
              campaign: detail.campaign,
              language: detail.language,
              input: detail.input,
              hour: pacificHour(),
              visitor: await visitorId(ip, ua, date),
            }
          : undefined;
        await recordEvent(data.event, contact);
        return { ok: true };
      }

      const country = geo.country;
      const host = getRequestHeader("host") ?? "";
      const visitor = await visitorId(ip, ua, date);

      let referrer = data.source ? `utm: ${data.source}` : "Direct";
      if (!data.source && data.referrer) {
        try {
          const refHost = new URL(data.referrer).hostname.replace(/^www\./, "");
          if (refHost && refHost !== host.replace(/^www\./, "").split(":")[0]) referrer = refHost;
        } catch {
          /* malformed referrer — count as direct */
        }
      }
      const device = deviceOf(ua);

      await updateDay((day) => {
        day.views += 1;
        if (!day.visitors.includes(visitor)) day.visitors.push(visitor);
        day.pages[path] = (day.pages[path] ?? 0) + 1;
        day.referrers[referrer] = (day.referrers[referrer] ?? 0) + 1;
        day.devices[device] = (day.devices[device] ?? 0) + 1;
        const browser = browserOf(ua);
        day.browsers[browser] = (day.browsers[browser] ?? 0) + 1;
        day.countries[country] = (day.countries[country] ?? 0) + 1;
        const hour = pacificHour();
        day.hours[hour] = (day.hours[hour] ?? 0) + 1;
        day.recent = [{ t: new Date().toISOString(), path, device, country }, ...day.recent].slice(
          0,
          60,
        );
      });
    } catch (error) {
      console.warn("[analytics] track failed", error);
    }
    return { ok: true };
  });

export type DaySummary = Omit<DayStats, "visitors"> & { visitorCount: number };

export const getAnalytics = createServerFn({ method: "GET" })
  .validator(z.object({ days: z.number().int().min(1).max(365) }))
  .handler(async ({ data }) => {
    const store = await kv();
    const dates = Array.from({ length: data.days * 2 }, (_, index) =>
      pacificDate(new Date(Date.now() - index * 86_400_000)),
    ).reverse();
    const rows = await Promise.all(
      dates.map(
        async (date) => (await store.get<DayStats>(`analytics/days/${date}`)) ?? emptyDay(date),
      ),
    );
    const demo = (await readSettings()).demo;
    const add = (a: Record<string, number>, b: Record<string, number>) => {
      const out = { ...a };
      for (const [key, value] of Object.entries(b)) out[key] = (out[key] ?? 0) + value;
      return out;
    };
    const summarize = (day: DayStats): DaySummary => {
      const { visitors, ...rest } = day;
      if (!demo) return { ...rest, visitorCount: visitors.length };
      // Sample traffic is layered on top of real traffic while demo mode is on.
      const sample = demoDay(day.date);
      return {
        ...rest,
        views: rest.views + sample.day.views,
        pages: add(rest.pages, sample.day.pages),
        referrers: add(rest.referrers, sample.day.referrers),
        devices: add(rest.devices, sample.day.devices),
        browsers: add(rest.browsers, sample.day.browsers),
        countries: add(rest.countries, sample.day.countries),
        events: add(rest.events, sample.day.events),
        contacts: [...(rest.contacts ?? []), ...(sample.day.contacts ?? [])].sort((a, b) =>
          b.t.localeCompare(a.t),
        ),
        hours: rest.hours.map((value, hour) => value + (sample.day.hours[hour] ?? 0)),
        recent: [...rest.recent, ...sample.day.recent]
          .sort((a, b) => b.t.localeCompare(a.t))
          .slice(0, 60),
        visitorCount: visitors.length + sample.visitorCount,
      };
    };
    return {
      current: rows.slice(data.days).map(summarize),
      previous: rows.slice(0, data.days).map(summarize),
      storage: store.mode,
    };
  });

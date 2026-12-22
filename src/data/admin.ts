/**
 * Shared model for the /admin dashboard: website form submissions, support
 * tickets, site settings and visitor analytics. Used by the server functions
 * (src/lib/admin-api.ts) and the dashboard UI (src/components/admin).
 */

/* --------------------------------------------------------- Submissions -- */

export type ContactFields = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  business: string;
  /** "City, State" of the project (added to the form later; older records lack it). */
  location?: string;
  interest: string;
  /** How soon the work is needed (optional). */
  timeline?: string;
  message: string;
};

export const SUBMISSION_STATUSES = [
  { id: "new", label: "New" },
  { id: "in_progress", label: "In progress" },
  { id: "closed", label: "Closed" },
] as const;
export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number]["id"];

export type Submission = {
  id: string;
  createdAt: string;
  form: "contact";
  fields: ContactFields;
  status: SubmissionStatus;
  read: boolean;
  spam: boolean;
  notes: string;
  page?: string;
};

/* ------------------------------------------------------------- Tickets -- */

export const TICKET_CATEGORIES = [
  "Content update",
  "Bug or broken page",
  "New page or feature",
  "Photos & media",
  "SEO & search",
  "Forms & email",
  "Other",
] as const;
export type TicketCategory = (typeof TICKET_CATEGORIES)[number];

export const TICKET_PRIORITIES = [
  { id: "low", label: "Low", hint: "Whenever convenient" },
  { id: "normal", label: "Normal", hint: "Within a few business days" },
  { id: "high", label: "High", hint: "Affects customers — this week" },
  { id: "urgent", label: "Urgent", hint: "Site down or broken — ASAP" },
] as const;
export type TicketPriority = (typeof TICKET_PRIORITIES)[number]["id"];

export const TICKET_STATUSES = [
  { id: "open", label: "Open" },
  { id: "in_progress", label: "In progress" },
  { id: "resolved", label: "Resolved" },
] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number]["id"];

export type TicketReply = { id: string; at: string; author: string; text: string };

export type Ticket = {
  id: string;
  number: number;
  createdAt: string;
  updatedAt: string;
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  page: string;
  description: string;
  name: string;
  email: string;
  replies: TicketReply[];
};

export const ticketRef = (number: number) => `RAS-${number}`;

/* ------------------------------------------------------------ Settings -- */

export type SiteSettings = {
  /** Show sample requests, tickets and traffic in the portal (for demos). */
  demo: boolean;
  announcement: {
    enabled: boolean;
    text: string;
    linkLabel: string;
    linkUrl: string;
    tone: "info" | "alert";
  };
};

export const defaultSettings: SiteSettings = {
  demo: true,
  announcement: {
    enabled: false,
    text: "Now accepting bids for 2027 facility maintenance programs.",
    linkLabel: "Talk to our team",
    linkUrl: "/contact",
    tone: "info",
  },
};

export type StorageMode = "netlify-blobs" | "memory";

/** Default requester for support tickets raised from the portal (editable per ticket). */
export const PORTAL_OWNER = { name: "Duane E. Cook", email: "info@rightanglesolutionsinc.com" };

/* ----------------------------------------------------------- Analytics -- */

/** Conversion events tracked on the public site. */
export const EVENTS = {
  call_emergency: "Emergency line calls",
  call_office: "Office calls",
  request_service: "Request Service clicks",
  form_submit: "Contact form submissions",
  email: "Email clicks",
  directions: "Map & directions clicks",
  careers: "Careers clicks",
} as const;
export type EventName = keyof typeof EVENTS;

/** One day of aggregated, anonymous traffic (no cookies, no IP addresses stored). */
export type DayStats = {
  date: string;
  views: number;
  /** Salted, daily-rotating hashes — a count of distinct visitors, not identities. */
  visitors: string[];
  pages: Record<string, number>;
  referrers: Record<string, number>;
  devices: Record<string, number>;
  browsers: Record<string, number>;
  countries: Record<string, number>;
  events: Record<string, number>;
  /** Page views by hour of day (Pacific time). */
  hours: number[];
  /** Latest page views, for the live feed. */
  recent: { t: string; path: string; device: string; country: string }[];
  /** Every phone, email and directions click, newest first (no IP or identity). */
  contacts?: ContactClick[];
};

/**
 * One click on a phone number, email address or map link. Location is
 * city-level from the visitor's network; the visitor id is a salted hash that
 * rotates daily, so a visitor can't be followed across days.
 */
export type ContactClick = {
  t: string;
  kind: "call" | "email" | "map";
  event: string;
  /** "+18552180440", an email address, or "map". */
  target: string;
  /** "24/7 Emergency", "Office", or the address. */
  line: string;
  path: string;
  title: string;
  /** Where on the page: "Header · Emergency bar", "Footer · Contact"… */
  placement: string;
  /** The nearest heading or section label. */
  section: string;
  /** The link's own text. */
  label: string;
  device: string;
  browser: string;
  os: string;
  country: string;
  region: string;
  city: string;
  viewport: string;
  /** How far down the page (0–100). */
  scroll: number;
  /** Seconds on the page before the click. */
  seconds: number;
  /** Pages viewed in this visit so far. */
  pages: number;
  /** First page of the visit. */
  landing: string;
  /** Referrer host or utm source for the visit. */
  source: string;
  campaign: string;
  language: string;
  input: "touch" | "mouse";
  /** Pacific-time hour, 0–23. */
  hour: number;
  visitor: string;
};

export const MAX_CONTACTS_PER_DAY = 400;

export const emptyDay = (date: string): DayStats => ({
  date,
  views: 0,
  visitors: [],
  pages: {},
  referrers: {},
  devices: {},
  browsers: {},
  countries: {},
  events: {},
  hours: Array.from({ length: 24 }, () => 0),
  recent: [],
});

/* -------------------------------------------------------------- Helpers -- */

export const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export const csvEscape = (value: unknown) => {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/** "YYYY-MM-DD" in Pacific time — RAS is headquartered in Anaheim. */
export const pacificDate = (date = new Date()) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

export const pacificHour = (date = new Date()) =>
  Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles",
      hour: "numeric",
      hourCycle: "h23",
    }).format(date),
  );

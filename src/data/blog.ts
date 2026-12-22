/**
 * RAS Insights — the blog. Articles are landing pages for prospective
 * clients: each one answers a real question a facility, government or
 * infrastructure decision-maker searches for, then routes the reader to the
 * matching RAS service and a call to action.
 *
 * Articles are written in "RAS Markdown" (see src/lib/blog-format.ts), stored
 * with the rest of the portal's data (Netlify Blobs) and managed in
 * /admin › Blog. The first articles ship in ./blog-posts.ts and are copied
 * into storage the first time the blog is read.
 */
import { capabilities } from "./capabilities";
import { markets } from "./markets";
import { divisions } from "./site";

export const BLOG_PATH = "/blog";
export const BLOG_NAME = "RAS Insights";

export const BLOG_CATEGORIES = [
  { id: "emergency-response", label: "Emergency Response" },
  { id: "government", label: "Government & Defense" },
  { id: "water-infrastructure", label: "Water & Infrastructure" },
  { id: "facility-operations", label: "Facility Operations" },
  { id: "safety-compliance", label: "Safety & Compliance" },
  { id: "construction", label: "Construction" },
  { id: "sustainability", label: "Sustainability" },
  { id: "company", label: "Company News" },
] as const;
export type BlogCategory = (typeof BLOG_CATEGORIES)[number]["id"];
export const categoryLabel = (id: string) =>
  BLOG_CATEGORIES.find((item) => item.id === id)?.label ?? "Insights";

export const POST_STATUSES = [
  { id: "draft", label: "Draft" },
  { id: "published", label: "Published" },
] as const;
export type PostStatus = (typeof POST_STATUSES)[number]["id"];

/** The call to action an article closes with (and repeats mid-article). */
export const CTA_VARIANTS = [
  {
    id: "service",
    label: "Request service",
    hint: "Opens the Request Service form",
    headline: "Have a project like this?",
    text: "Tell us what you need. A project lead reviews every request and responds with a clear plan, schedule and next steps.",
  },
  {
    id: "emergency",
    label: "24/7 emergency",
    hint: "Leads with the 24/7 emergency line",
    headline: "Facing an emergency right now?",
    text: "Our 24/7/365 line reaches a live response coordinator who can mobilize crews, equipment and materials—day or night.",
  },
  {
    id: "contact",
    label: "Talk to a project lead",
    hint: "Sends readers to the contact form",
    headline: "Let’s talk about your next project.",
    text: "Share the scope, location and timeline. We’ll route it to the right division and follow up with a plan.",
  },
  {
    id: "federal",
    label: "Government contracting",
    hint: "Contracting POC, UEI and CAGE",
    headline: "Contracting officers and primes: let’s connect.",
    text: "RAS is SAM-registered and contract-ready, with certified crews and the registrations federal work requires.",
  },
] as const;
export type CtaVariant = (typeof CTA_VARIANTS)[number]["id"];
export const ctaInfo = (id: string) =>
  CTA_VARIANTS.find((item) => item.id === id) ?? CTA_VARIANTS[0];

export type BlogFaq = { question: string; answer: string };

export type BlogPost = {
  id: string;
  /** The URL: /blog/<slug>. */
  slug: string;
  /** Earlier slugs, permanently redirected to the current one. */
  previousSlugs?: string[];
  title: string;
  /** The standfirst under the headline. */
  dek: string;
  /** Card and search-result summary. */
  excerpt: string;
  category: BlogCategory;
  tags: string[];
  cover: {
    src: string;
    alt: string;
    caption: string;
    /** CSS object-position, e.g. "50% 40%". */ focus: string;
  };
  author: { name: string; role: string };
  /** RAS Markdown. */
  body: string;
  faqs: BlogFaq[];
  /** Service pages this article supports (capabilities, markets, divisions). */
  related: string[];
  cta: { variant: CtaVariant; headline: string; text: string };
  seo: { title: string; description: string; keyword: string };
  status: PostStatus;
  /** When it goes (or went) live — a future date schedules it. ISO date-time. */
  publishAt: string;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
};

export type PostInput = Omit<BlogPost, "id" | "createdAt" | "updatedAt" | "previousSlugs">;

export const DEFAULT_AUTHOR = { name: "RAS Editorial Team", role: "Right Angle Solutions" };

export const emptyPost = (): PostInput => ({
  slug: "",
  title: "",
  dek: "",
  excerpt: "",
  category: "facility-operations",
  tags: [],
  cover: { src: "/images/field/crew-briefing-sunrise.jpg", alt: "", caption: "", focus: "50% 50%" },
  author: { ...DEFAULT_AUTHOR },
  body: "",
  faqs: [],
  related: [],
  cta: { variant: "service", headline: "", text: "" },
  seo: { title: "", description: "", keyword: "" },
  status: "draft",
  publishAt: new Date().toISOString(),
  featured: false,
});

/** Live on the site: published, and its publish time has arrived. */
export const isLivePost = (post: Pick<BlogPost, "status" | "publishAt">, now = Date.now()) =>
  post.status === "published" && Date.parse(post.publishAt) <= now;

export const isScheduled = (post: Pick<BlogPost, "status" | "publishAt">, now = Date.now()) =>
  post.status === "published" && Date.parse(post.publishAt) > now;

export const postPath = (post: Pick<BlogPost, "slug">) => `${BLOG_PATH}/${post.slug}`;

export const postDate = (iso: string, style: "long" | "short" = "long") =>
  new Date(iso).toLocaleDateString("en-US", {
    month: style === "long" ? "long" : "short",
    day: "numeric",
    year: "numeric",
    timeZone: "America/Los_Angeles",
  });

/** Newest first, featured stories ahead of the rest. */
export const byPublished = (a: BlogPost, b: BlogPost) => b.publishAt.localeCompare(a.publishAt);

/* ---------------------------------------------------- Related services -- */

export type ServiceLink = {
  path: string;
  title: string;
  kind: "Capability" | "Market" | "Division";
  summary: string;
  image: string;
};

export const SERVICE_LINKS: ServiceLink[] = [
  ...capabilities.map((item) => ({
    path: item.path,
    title: item.title,
    kind: "Capability" as const,
    summary: item.summary,
    image: item.images.hero.src,
  })),
  ...markets.map((item) => ({
    path: item.path,
    title: item.title,
    kind: "Market" as const,
    summary: item.tagline,
    image: item.image,
  })),
  ...divisions.map((item) => ({
    path: item.path,
    title: `RAS ${item.title}`,
    kind: "Division" as const,
    summary: item.tagline,
    image: item.images.card,
  })),
];

export const serviceLink = (path: string) => SERVICE_LINKS.find((item) => item.path === path);

/* ------------------------------------------------------- Image library -- */

/** Project photos offered in the admin image picker (all in public/images). */
const photo = (folder: "field" | "ras", name: string, alt: string) => ({
  src: `/images/${folder}/${name}.jpg`,
  alt,
});

export const IMAGE_LIBRARY: { src: string; alt: string }[] = [
  photo(
    "field",
    "bypass-pump-night",
    "Emergency bypass pump running at night during a utility response",
  ),
  photo("field", "night-utility-work", "RAS crew performing night utility work with a crane truck"),
  photo("field", "night-crew-perimeter", "RAS crew establishing a secure perimeter at night"),
  photo("field", "crew-mobilization-walk", "RAS crew walking a site during mobilization"),
  photo("field", "crew-huddle", "RAS crew huddle before starting work"),
  photo(
    "field",
    "crew-briefing-sunrise",
    "RAS supervisors briefing at sunrise beside pump equipment",
  ),
  photo("field", "crew-sunrise-equipment", "Equipment staged at sunrise on an active RAS site"),
  photo("field", "crew-trio-golden-hour", "Three RAS team members on site at golden hour"),
  photo(
    "field",
    "golden-hour-walkthrough",
    "RAS project leads walking a treatment site at golden hour",
  ),
  photo("field", "site-briefing-team", "RAS team in a site safety briefing"),
  photo("field", "site-plan-review", "RAS supervisors reviewing site plans"),
  photo("field", "secured-site-trailer", "Secured RAS site trailer and safety vehicle"),
  photo("field", "operator-briefing", "RAS supervisor briefing an equipment operator"),
  photo("field", "hazmat-entry-team", "Hazmat entry team in protective suits"),
  photo("field", "hazmat-suits", "Crew in protective suits during environmental cleanup"),
  photo("field", "treatment-plant-crane-lift", "Crane lift at a water treatment plant"),
  photo("field", "wastewater-plant-wide", "Wide view of a wastewater plant upgrade"),
  photo("field", "wastewater-plant-crane", "Crane staged at a wastewater treatment plant"),
  photo("field", "plant-panorama", "Panorama of a treatment plant project"),
  photo("field", "plant-walkthrough", "Technician walking through a treatment plant gallery"),
  photo("field", "membrane-cassette", "Technician installing a membrane cassette"),
  photo("field", "membrane-module-lift", "Membrane module lifted into place"),
  photo("field", "membrane-lift-sky", "Membrane module rigged against a blue sky"),
  photo("field", "pump-install-crew", "RAS crew installing a pump"),
  photo("field", "pump-crew-rigging", "RAS crew rigging a pump assembly"),
  photo("field", "pump-alignment", "Technician aligning a pump"),
  photo("field", "pump-skid-crew", "RAS crew with a pump skid"),
  photo("field", "pump-containment", "Pump set inside secondary containment"),
  photo("field", "tank-catwalk", "Tank catwalk and process piping"),
  photo("field", "catwalk-work-at-height", "Technician working at height on a catwalk"),
  photo("field", "storm-drain-inlet", "New storm drain inlet"),
  photo("field", "crane-lift-wide", "Crane lift on an active facility site"),
  photo("field", "crane-mobilization", "Crane mobilized for a heavy lift"),
  photo("field", "crane-truck-arrival", "Crane truck arriving on site"),
  photo("field", "crate-rigging-team", "RAS team rigging crated equipment"),
  photo("field", "concrete-crew", "RAS concrete crew"),
  photo("field", "grader-sitework", "Grader performing site work"),
  photo("field", "new-building-docks", "New building with loading docks"),
  photo("field", "new-parking-lot", "Newly paved and striped parking lot"),
  photo("field", "warehouse-striping", "Warehouse floor striping"),
  photo("field", "safety-guardrails", "Safety guardrails installed in a facility"),
  photo("field", "forklift-charging", "Forklift charging station with guardrails"),
  photo("field", "aerial-lift-ceiling", "Technicians working from an aerial lift"),
  photo("field", "telehandler-operator", "Telehandler operator on site"),
  photo("field", "welding-fabrication", "Welder fabricating steel"),
  photo("field", "welding-steel", "Welding structural steel"),
  photo("field", "venue-night-washdown", "Night washdown at a venue"),
  photo("field", "ras-fleet", "RAS service fleet"),
  photo("field", "ras-truck-crew", "RAS crew member beside a service truck"),
  photo("field", "ras-truck-sunrise", "RAS service truck at sunrise"),
  photo("ras", "safety-rescue", "Confined space rescue team in action"),
  photo("ras", "safety-environmental-team", "RAS safety and environmental team"),
  photo("ras", "div-safety-card", "Technician entering a confined space"),
  photo("ras", "environment-crew", "Environmental crew and vacuum trucks at night"),
  photo("ras", "environmental-hero", "Technician inspecting a large culvert"),
  photo("ras", "water-stormwater", "Stormwater piping in a facility"),
  photo("ras", "water-specialty", "Technician at a pump station"),
  photo("ras", "warehouse-construction", "Completed warehouse interior"),
  photo("ras", "construction-tall", "New building and site work"),
  photo("ras", "facility-maintenance-6", "Facility maintenance crew and equipment"),
  photo("ras", "fabrication-detail", "Fabrication detail with sparks"),
  photo("ras", "coast-to-coast", "RAS crews working along a roadway"),
];

/* ------------------------------------------------------------ Helpers -- */

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");

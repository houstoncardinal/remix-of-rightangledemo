/**
 * Markets served by Right Angle Solutions, Inc.® — the four markets from the
 * RAS landing page.
 *
 * Every division ↔ market link carries evidence: a verbatim line from the RAS
 * Capability Statement (or the landing page) and why it applies, shown in the
 * coverage matrix on /markets.
 */
import { testimonials } from "./content";
import type { DivisionPath, MarketPath } from "./site";

export type Evidence = {
  basis:
    | "Past performance"
    | "Core capability"
    | "Federal registration"
    | "Operating environment"
    | "Client base"
    | "Brand positioning"
    | "Safety services";
  quote: string;
  source: { label: string; url?: string };
  /** Client-facing services, listed instead of a quote (used for Safety). */
  services?: string[];
  /** What this division does for this market, in one sentence. */
  role: string;
  /** What it delivers here — drawn from the division's published services. */
  delivers: string[];
};

/** The Safety credentials from the RAS Capability Statement. */
export const SAFETY_CREDENTIALS = [
  "OSHA 10 & 30",
  "HAZWOPER 40",
  "Confined space",
  "CPR / First Aid / AED",
  "FEMA incident management",
  "TWIC credential holders",
];

export type MarketImage = { src: string; alt: string };

export type Market = {
  slug: string;
  path: MarketPath;
  title: string;
  tagline: string;
  /** One-line summary used on cards. */
  description: string;
  /** Homepage market card: one-line summary and one highly relevant photo. */
  card: { summary: string; image: MarketImage };
  image: string;
  imageAlt: string;
  /** A second photo for the page's overview — never the same as the hero. */
  overview: MarketImage;
  metaTitle: string;
  metaDescription: string;
  intro: string[];
  highlights: string[];
  /** Sector names — a subset of the published "Industries we serve". */
  sectors: string[];
  /** Divisions that deliver for this market, in order of relevance. */
  divisions: DivisionPath[];
  evidence: Partial<Record<DivisionPath, Evidence>>;
  /** Capabilities drawn from the divisions above. */
  capabilities: string[];
  /** Past performance ids (see company.ts) that prove this market. */
  proof: string[];
  testimonial?: (typeof testimonials)[number] | undefined;
  showRegistrations?: boolean;
};

const CAPABILITY: Evidence["source"] = { label: "RAS Capability Statement" };

const byName = (name: string) => testimonials.find((testimonial) => testimonial.name === name);

const SAFETY: Evidence["source"] = { label: "RAS Safety division" };

/** The Safety division as the services clients hire it for, tailored per market. */
const safetyServices = (role: string, services: string[]): Evidence => ({
  basis: "Safety services",
  quote: services.join(" · "),
  source: SAFETY,
  services,
  role,
  delivers: services,
});

export const markets: Market[] = [
  {
    slug: "commercial-industrial",
    path: "/markets/commercial-industrial",
    title: "Commercial & Industrial",
    tagline: "Keeping operations moving.",
    description: "Integrated facility solutions for demanding, always-on operations.",
    card: {
      summary: "Manufacturing, processing and industrial facility solutions.",
      image: {
        src: "/images/field/ras-truck-sunrise.jpg",
        alt: "An RAS service truck at an industrial processing facility at sunrise",
      },
    },
    image: "/images/field/ras-truck-sunrise.jpg",
    imageAlt: "An RAS service truck at an industrial processing facility at sunrise",
    overview: {
      src: "/images/field/plant-walkthrough.jpg",
      alt: "An RAS technician walking through an active industrial process facility",
    },
    metaTitle: "Commercial & Industrial Facility Services | RAS",
    metaDescription:
      "Facility operations, maintenance, construction and multi-site programs for manufacturing, distribution, aerospace and venues—trusted by Fortune 50 clients.",
    intro: [
      "Downtime isn’t an option for manufacturing plants, distribution centers, aerospace facilities, and live venues. RAS keeps them safe, compliant, and productive—working inside active operations where the line keeps running while the work gets done.",
      "Our record speaks for itself: nationwide facility operations, maintenance, and construction programs for a global food and beverage manufacturer; more than 13 years of continuous support at a major theme park resort; design-build improvements for an aerospace manufacturer; and a multi-site EV charging program across manufacturing plants.",
    ],
    highlights: ["Fortune 50 clients.", "Multi-site programs.", "Active facilities."],
    sectors: [
      "Warehousing & Logistics",
      "Automotive Manufacturing",
      "Commercial & Industrial",
      "Aerospace & Defense",
      "Retail Facilities",
      "Hospitality",
      "Amusement & Novel Venues",
      "Commercial Fleet Repair & Service Centers",
    ],
    divisions: [
      "/divisions/services",
      "/divisions/specialty",
      "/divisions/strategic",
      "/divisions/support",
      "/divisions/safety",
    ],
    evidence: {
      "/divisions/services": {
        basis: "Past performance",
        role: "Keeps production plants, distribution centers and industrial campuses running\u2014maintenance, repairs and construction from one self-performing team.",
        delivers: [
          "Preventive & reactive maintenance programs",
          "Multi-site facility programs",
          "Tenant improvements & renovations",
          "Self-performed facility trades",
        ],
        quote:
          "Global food & beverage manufacturer — Nationwide Facility Operations, Maintenance, Construction Services & Multi-Site Programs",
        source: CAPABILITY,
      },
      "/divisions/specialty": {
        basis: "Past performance",
        role: "Takes on the complex, high-consequence projects inside active plants\u2014design-build improvements, phased work and certified welding.",
        delivers: [
          "Design-build facility improvements",
          "Phased work around live operations",
          "AWS, ASME & API certified welding",
          "Aerospace & industrial environments",
        ],
        quote:
          "Aerospace manufacturer — Design-Build Facility Improvements, Tenant Improvements & Construction Management Services",
        source: CAPABILITY,
      },
      "/divisions/strategic": {
        basis: "Past performance",
        role: "Plans and controls multi-site capital programs so every location stays on schedule and on budget.",
        delivers: [
          "Multi-site program management",
          "Schedule & budget control",
          "Lifecycle & capital planning",
          "Executive-level reporting",
        ],
        quote:
          "National snack food manufacturer — Design-Build EV Charging Infrastructure Program Across Multiple Manufacturing Sites",
        source: CAPABILITY,
      },
      "/divisions/support": {
        basis: "Operating environment",
        role: "Puts skilled, credentialed people on site fast\u2014for compressed timelines, ongoing support and emergencies.",
        delivers: [
          "Rapid labor & equipment mobilization",
          "On-call facility staff",
          "Skilled facility technicians",
          "Nationwide deployment capability",
        ],
        quote:
          "Our teams routinely perform work in active manufacturing facilities, distribution centers, utility systems, government installations, and mission-critical environments where operations must continue while work is performed.",
        source: CAPABILITY,
      },
      "/divisions/safety": safetyServices(
        "Protects your workforce and your operation while work happens around live production.",
        [
          "Confined space entry supervision & rescue standby",
          "Facility safety audits & inspections",
          "Fall protection systems, railings & platforms",
          "Hazardous material spill response",
          "Safety training programs for your teams",
          "24/7/365 emergency response",
        ],
      ),
    },
    capabilities: [
      "Facility operations & maintenance",
      "Construction, renovation & tenant improvements",
      "Design-build facility improvements",
      "Multi-site program management",
      "Live-venue & attraction projects",
      "24/7/365 emergency response",
    ],
    proof: [
      "food-beverage-programs",
      "theme-park-resort",
      "aerospace-design-build",
      "ev-charging-program",
    ],
    testimonial: byName("Rudy P."),
  },
  {
    slug: "federal-defense",
    path: "/markets/federal-defense",
    title: "Government & Defense",
    tagline: "Mission-critical capability.",
    description: "Accountable execution for mission-critical public-sector facilities.",
    card: {
      summary: "Supporting public infrastructure and mission-critical operations.",
      image: {
        src: "/images/field/night-crew-perimeter.jpg",
        alt: "An RAS crew reviewing work at night along a secured perimeter fence",
      },
    },
    image: "/images/field/crew-mobilization-walk.jpg",
    imageAlt: "An RAS crew in hard hats and RAS safety vests mobilizing on site",
    overview: {
      src: "/images/field/night-crew-perimeter.jpg",
      alt: "RAS crew members coordinating a night operation at a secured perimeter",
    },
    metaTitle: "Government & Defense Contractor | SAM, CAGE 6BTA7 | RAS",
    metaDescription:
      "Facility support, construction, emergency response and OCONUS support for government and military clients. Active SAM, CAGE 6BTA7, CMMC Level 1, MBE.",
    intro: [
      "Federal, state, and local agencies and military installations need a contractor that understands the mission. RAS supports government, military, and defense clients with facility support, construction, emergency response, and expeditionary and OCONUS capability—delivered through a single point of accountability.",
      "We are contract-ready: active SAM registration (UEI TZGZZKMX8T44, CAGE 6BTA7), PIEE and SPRS registered, CMMC Level 1 with NIST 800-171 compliance planning, and an NMSDC-certified Minority Business Enterprise. Our past performance includes a stormwater infrastructure program for a federal military installation.",
    ],
    highlights: ["SAM active.", "CAGE 6BTA7.", "CMMC Level 1.", "NMSDC MBE."],
    sectors: ["Local, State and Federal Government", "Aerospace & Defense"],
    divisions: [
      "/divisions/services",
      "/divisions/safety",
      "/divisions/strategic",
      "/divisions/support",
      "/divisions/sustainables",
    ],
    evidence: {
      "/divisions/services": {
        basis: "Core capability",
        role: "Keeps installations and federal facilities mission-ready with operations, maintenance, repairs and sustainment.",
        delivers: [
          "Facility operations support",
          "Preventive & reactive maintenance",
          "Repairs, renovations & sustainment",
          "Planned or emergency service, 24/7/365",
        ],
        quote:
          "Facility Support Services — O&M, repairs, renovations, sustainment & facility operations support",
        source: CAPABILITY,
      },
      "/divisions/safety": safetyServices(
        "Credentialed safety personnel and response capability for secure, high-consequence federal sites.",
        [
          "Credentialed safety personnel for secure sites (TWIC holders)",
          "Confined space entry supervision & rescue standby",
          "Safety audits & regulatory compliance support",
          "Emergency response & disaster recovery",
          "FEMA incident management–trained leadership",
          "Safety training programs for your workforce",
        ],
      ),
      "/divisions/strategic": {
        basis: "Federal registration",
        role: "Contract-ready from day one\u2014registrations in place, and programs planned from asset inventory to closeout.",
        delivers: [
          "Federal contracting readiness",
          "Master planning & asset inventory",
          "Program & project management",
          "Lifecycle & capital planning",
        ],
        quote:
          "Active SAM Registration · PIEE Registered · SPRS Registered · NIST 800-171 Compliance Planning · CMMC Level 1",
        source: CAPABILITY,
      },
      "/divisions/support": {
        basis: "Core capability",
        role: "Mobilizes people and equipment for remote, contingency and expeditionary missions\u2014across the U.S. or OCONUS.",
        delivers: [
          "Rapid mobilization",
          "Contingency & expeditionary support",
          "International (OCONUS) deployment",
          "Installation operations support",
        ],
        quote:
          "Expeditionary & OCONUS Support — Remote, contingency, expeditionary and international support",
        source: CAPABILITY,
      },
      "/divisions/sustainables": {
        basis: "Past performance",
        role: "Plans and maintains the stormwater and water systems installations depend on\u2014and keeps them compliant.",
        delivers: [
          "Stormwater infrastructure programs",
          "Drainage, pump stations & pipelines",
          "SWPPP & NPDES stormwater compliance",
          "Water & wastewater systems",
        ],
        quote:
          "Federal military installation — Stormwater Infrastructure Program, Asset Inventory, Master Planning & Design",
        source: CAPABILITY,
      },
    },
    capabilities: [
      "Facility support services & sustainment",
      "Construction & renovation",
      "Emergency response & disaster recovery",
      "Expeditionary & OCONUS support",
      "Stormwater infrastructure & master planning",
      "Program & project management",
    ],
    proof: ["federal-stormwater", "aerospace-design-build"],
    testimonial: byName("Tom J."),
    showRegistrations: true,
  },
  {
    slug: "infrastructure",
    path: "/markets/infrastructure",
    title: "Infrastructure",
    tagline: "Building stronger communities.",
    description: "Resilient water systems, civil work, and rapid field response.",
    card: {
      summary: "Building and maintaining the essential systems that power our communities.",
      image: {
        src: "/images/field/grader-sitework.jpg",
        alt: "A motor grader shaping the subgrade for new site infrastructure",
      },
    },
    image: "/images/field/treatment-plant-crane-lift.jpg",
    imageAlt:
      "A crane lift at a treatment plant as RAS crews stage equipment beside a clarifier tank",
    overview: {
      src: "/images/field/night-utility-work.jpg",
      alt: "An RAS utility crew working a roadway infrastructure job at night behind traffic control",
    },
    metaTitle: "Civil, Utility & Water Infrastructure | Right Angle Solutions",
    metaDescription:
      "Civil and utility infrastructure, water and wastewater systems, stormwater, pump stations, pipelines and infrastructure failure response—site work to repair.",
    intro: [
      "Water and wastewater systems, stormwater networks, water and sewer lines, pump stations, and underground utilities are the backbone of every community and installation. RAS builds, inspects, maintains, and restores them—from site work and grading to CCTV pipeline inspection and repair.",
      "When infrastructure fails, our 24/7/365 emergency response team mobilizes for infrastructure failure response and disaster recovery, with confined space–qualified crews for vaults, lift stations, and stormwater systems.",
    ],
    highlights: ["Civil & utility.", "Water & wastewater.", "Pipelines.", "Rapid response."],
    sectors: [
      "Local, State and Federal Government",
      "Commercial & Industrial",
      "Warehousing & Logistics",
    ],
    divisions: ["/divisions/sustainables", "/divisions/specialty", "/divisions/safety"],
    evidence: {
      "/divisions/sustainables": {
        basis: "Core capability",
        role: "Builds, inspects and restores the water, wastewater and stormwater systems communities rely on.",
        delivers: [
          "Pump & lift stations",
          "CCTV pipeline inspection & repair",
          "Water & sewer line construction",
          "SWPPP & NPDES stormwater compliance",
        ],
        quote:
          "Stormwater & Water Systems — Drainage, stormwater management, pump stations, pipelines",
        source: CAPABILITY,
      },
      "/divisions/specialty": {
        basis: "Core capability",
        role: "Self-performs the civil and utility work beneath every site\u2014earthwork, grading and underground utilities.",
        delivers: [
          "Site work & site preparation",
          "Underground utilities",
          "Earthwork, grading & excavation",
          "Paving, streets & parking",
        ],
        quote:
          "Civil & Utility Infrastructure — Site work, utility systems, underground utilities, earthwork, grading",
        source: CAPABILITY,
      },
      "/divisions/safety": safetyServices(
        "Confined space, rescue and response capability for vaults, lift stations and underground systems.",
        [
          "Confined space entry & rescue for vaults, lift stations & stormwater systems",
          "Non-entry, high-angle & technical rescue",
          "Infrastructure failure & disaster response",
          "Flood response & water / mold mitigation",
          "Site safety audits & fall protection",
        ],
      ),
    },
    capabilities: [
      "Site work, earthwork & grading",
      "Underground utilities & utility systems",
      "Water & wastewater systems",
      "Drainage, stormwater & pump stations",
      "CCTV pipeline inspection & repair",
      "Confined space entry & rescue",
      "Infrastructure failure response",
    ],
    proof: ["federal-stormwater", "theme-park-resort"],
    testimonial: byName("Glenn R."),
  },
  {
    slug: "sustainability",
    path: "/markets/sustainability",
    title: "Sustainability",
    tagline: "Resilient solutions for the future.",
    description: "Water reuse, wastewater management, cleaner energy, and compliance that lasts.",
    card: {
      summary: "Water, energy and resource solutions for a more resilient future.",
      image: {
        src: "/images/field/crew-sunrise-equipment.jpg",
        alt: "RAS crew members reviewing pump equipment at a treatment plant at sunrise",
      },
    },
    image: "/images/field/tank-catwalk.jpg",
    imageAlt: "An RAS technician on the catwalk of a treatment tank",
    overview: {
      src: "/images/field/membrane-lift-sky.jpg",
      alt: "A membrane filtration module lifted into place for a water reuse system",
    },
    metaTitle: "Water Reuse, Wastewater & EV Charging Services | RAS",
    metaDescription:
      "Wastewater management, water reuse and conservation, stormwater, design-build EV charging, remediation and environmental compliance for resilient operations.",
    intro: [
      "Resilience starts with protecting critical resources—and water comes first. RAS helps organizations manage wastewater, put water reuse to work, and conserve what they draw, alongside stormwater programs that protect watersheds and a design-build EV charging program delivered across multiple manufacturing sites.",
      "Paired with program management and lifecycle planning, we help clients reduce waste, extend asset life, and build operations ready for what’s next.",
    ],
    highlights: ["Water reuse.", "Wastewater.", "EV charging.", "Compliance."],
    sectors: [
      "Commercial & Industrial",
      "Automotive Manufacturing",
      "Local, State and Federal Government",
      "Amusement & Novel Venues",
    ],
    divisions: ["/divisions/sustainables", "/divisions/strategic"],
    evidence: {
      "/divisions/sustainables": {
        basis: "Past performance",
        role: "Delivers the water, energy and environmental programs that make facilities more resilient.",
        delivers: [
          "Design-build EV charging programs",
          "Water reuse & conservation",
          "Remediation & waste management",
          "Clean Water Act / NPDES compliance",
        ],
        quote:
          "National snack food manufacturer — Design-Build EV Charging Infrastructure Program Across Multiple Manufacturing Sites",
        source: CAPABILITY,
      },
      "/divisions/strategic": {
        basis: "Past performance",
        role: "Turns resilience goals into planned, funded programs\u2014with lifecycle data behind every decision.",
        delivers: [
          "Master planning & asset inventory",
          "Lifecycle & predictive failure analysis",
          "Capital investment strategies",
          "Multi-site program management",
        ],
        quote:
          "Federal military installation — Stormwater Infrastructure Program, Asset Inventory, Master Planning & Design",
        source: CAPABILITY,
      },
    },
    capabilities: [
      "Wastewater management & discharge compliance",
      "Water reuse, recycling & conservation",
      "Design-build EV charging programs",
      "Clean Water Act / NPDES compliance",
      "Remediation & waste management",
      "Lifecycle & capital planning",
    ],
    proof: ["ev-charging-program", "federal-stormwater"],
  },
];

export const marketBySlug = Object.fromEntries(
  markets.map((market) => [market.slug, market]),
) as Record<string, Market>;

export function getMarket(slug: string): Market {
  const market = marketBySlug[slug];
  if (!market) throw new Error(`Unknown market slug: ${slug}`);
  return market;
}

/** Markets a division serves — the inverse of `market.divisions`. */
export function marketsForDivision(path: DivisionPath): Market[] {
  return markets.filter((market) => market.divisions.includes(path));
}

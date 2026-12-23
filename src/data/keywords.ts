/**
 * Search keywords from the RAS profile in the SBA Small Business Search
 * (Service information › Keywords), in the order the profile lists them, and
 * the page that should rank for each one.
 *
 * One source for: the Organization's `knowsAbout` and each page's `keywords`
 * in structured data, site search (header and /admin), llms.txt, the blog
 * editor's topic and internal-link suggestions, and the keyword check in
 * /admin › Website & SEO. Page copy uses the same phrases in titles,
 * descriptions, headings and FAQs (src/data/capabilities.ts, markets.ts).
 */
import type { SitePath } from "./site";

export type ServiceKeyword = {
  /** As people search it, lower case ("lift stations"). */
  phrase: string;
  /** Display name for structured data ("Lift Stations"). */
  name: string;
  /** The page that should rank for it. */
  page: SitePath;
  /** Other words that mean the same thing in a search ("bos", "o&m"). */
  also?: string[];
};

export const SBA_KEYWORDS: ServiceKeyword[] = [
  {
    phrase: "facility maintenance",
    name: "Facility Maintenance",
    page: "/capabilities/operations-maintenance",
  },
  {
    phrase: "facility support services",
    name: "Facility Support Services",
    page: "/capabilities/facility-support-services",
  },
  {
    phrase: "facility sustainment",
    name: "Facility Sustainment",
    page: "/capabilities/facility-support-services",
    also: ["sustainment", "srm"],
  },
  {
    phrase: "operations and maintenance",
    name: "Operations and Maintenance (O&M)",
    page: "/capabilities/operations-maintenance",
    also: ["o&m", "operations & maintenance"],
  },
  {
    phrase: "base operations support",
    name: "Base Operations Support (BOS)",
    page: "/capabilities/facility-support-services",
    also: ["bos", "base support", "base operating support"],
  },
  {
    phrase: "facility operations",
    name: "Facility Operations",
    page: "/capabilities/facility-support-services",
  },
  {
    phrase: "infrastructure maintenance",
    name: "Infrastructure Maintenance",
    page: "/capabilities/operations-maintenance",
  },
  {
    phrase: "infrastructure support",
    name: "Infrastructure Support",
    page: "/markets/infrastructure",
  },
  {
    phrase: "general construction",
    name: "General Construction",
    page: "/capabilities/construction-renovation",
    also: ["general contractor"],
  },
  {
    phrase: "construction services",
    name: "Construction Services",
    page: "/capabilities/construction-renovation",
  },
  {
    phrase: "design-build",
    name: "Design-Build",
    page: "/capabilities/construction-renovation",
    also: ["design build"],
  },
  {
    phrase: "construction management",
    name: "Construction Management",
    page: "/capabilities/program-project-management",
    also: ["cm"],
  },
  {
    phrase: "utility maintenance",
    name: "Utility Maintenance",
    page: "/capabilities/civil-utility-infrastructure",
  },
  {
    phrase: "utility infrastructure",
    name: "Utility Infrastructure",
    page: "/capabilities/civil-utility-infrastructure",
    also: ["underground utilities"],
  },
  {
    phrase: "water systems",
    name: "Water Systems",
    page: "/capabilities/stormwater-water-systems",
    also: ["water"],
  },
  {
    phrase: "wastewater systems",
    name: "Wastewater Systems",
    page: "/capabilities/stormwater-water-systems",
    also: ["wastewater", "sewer"],
  },
  {
    phrase: "stormwater systems",
    name: "Stormwater Systems",
    page: "/capabilities/stormwater-water-systems",
    also: ["stormwater", "storm drain"],
  },
  {
    phrase: "pump stations",
    name: "Pump Stations",
    page: "/capabilities/stormwater-water-systems",
    also: ["pump station", "pumps"],
  },
  {
    phrase: "lift stations",
    name: "Lift Stations",
    page: "/capabilities/stormwater-water-systems",
    also: ["lift station"],
  },
  {
    phrase: "environmental services",
    name: "Environmental Services",
    page: "/markets/sustainability",
    also: ["environmental"],
  },
  {
    phrase: "environmental remediation",
    name: "Environmental Remediation",
    page: "/divisions/sustainables",
    also: ["remediation", "cleanup"],
  },
  {
    phrase: "emergency response",
    name: "Emergency Response",
    page: "/capabilities/emergency-response",
    also: ["emergency", "24/7"],
  },
  {
    phrase: "disaster response",
    name: "Disaster Response",
    page: "/capabilities/emergency-response",
    also: ["disaster recovery"],
  },
  {
    phrase: "engineering services",
    name: "Engineering Services",
    page: "/capabilities/program-project-management",
    also: ["engineering"],
  },
  {
    phrase: "facility engineering",
    name: "Facility Engineering",
    page: "/capabilities/operations-maintenance",
  },
  {
    phrase: "site development",
    name: "Site Development",
    page: "/capabilities/civil-utility-infrastructure",
    also: ["site work", "sitework"],
  },
  {
    phrase: "critical infrastructure",
    name: "Critical Infrastructure",
    page: "/markets/infrastructure",
  },
  {
    phrase: "epc",
    name: "Engineering, Procurement and Construction (EPC)",
    page: "/capabilities/construction-renovation",
    also: ["engineering procurement construction", "engineering, procurement and construction"],
  },
  {
    phrase: "industrial facilities",
    name: "Industrial Facilities",
    page: "/markets/commercial-industrial",
    also: ["industrial"],
  },
  {
    phrase: "commercial facilities",
    name: "Commercial Facilities",
    page: "/markets/commercial-industrial",
    also: ["commercial"],
  },
  {
    phrase: "civil infrastructure",
    name: "Civil Infrastructure",
    page: "/capabilities/civil-utility-infrastructure",
    also: ["civil"],
  },
  {
    phrase: "mission critical facilities",
    name: "Mission-Critical Facilities",
    page: "/markets/federal-defense",
    also: ["mission-critical"],
  },
  {
    phrase: "industrial services",
    name: "Industrial Services",
    page: "/markets/commercial-industrial",
  },
  {
    phrase: "range maintenance",
    name: "Range Maintenance",
    page: "/capabilities/facility-support-services",
    also: ["range"],
  },
  {
    phrase: "range operations",
    name: "Range Operations",
    page: "/capabilities/expeditionary-oconus-support",
    also: ["range"],
  },
  {
    phrase: "mro",
    name: "Maintenance, Repair and Operations (MRO)",
    page: "/capabilities/operations-maintenance",
    also: ["maintenance repair operations", "maintenance, repair and operations"],
  },
];

/**
 * Keywords each page targets: the ones it should rank for first, then related
 * ones it supports. Hubs (home, capabilities) cover the broad terms.
 */
export const PAGE_KEYWORDS: Partial<Record<SitePath, string[]>> = {
  "/": [
    "facility support services",
    "general construction",
    "operations and maintenance",
    "emergency response",
    "critical infrastructure",
    "mission critical facilities",
  ],
  "/capabilities": SBA_KEYWORDS.map((keyword) => keyword.phrase),
  "/capabilities/facility-support-services": [
    "facility support services",
    "base operations support",
    "facility sustainment",
    "facility operations",
    "range maintenance",
    "facility maintenance",
    "mission critical facilities",
  ],
  "/capabilities/construction-renovation": [
    "general construction",
    "construction services",
    "design-build",
    "epc",
    "construction management",
    "commercial facilities",
    "industrial facilities",
  ],
  "/capabilities/civil-utility-infrastructure": [
    "civil infrastructure",
    "site development",
    "utility infrastructure",
    "utility maintenance",
    "infrastructure support",
  ],
  "/capabilities/stormwater-water-systems": [
    "water systems",
    "wastewater systems",
    "stormwater systems",
    "pump stations",
    "lift stations",
    "environmental services",
  ],
  "/capabilities/emergency-response": [
    "emergency response",
    "disaster response",
    "environmental remediation",
    "critical infrastructure",
  ],
  "/capabilities/operations-maintenance": [
    "operations and maintenance",
    "facility maintenance",
    "mro",
    "infrastructure maintenance",
    "facility engineering",
    "utility maintenance",
  ],
  "/capabilities/expeditionary-oconus-support": [
    "base operations support",
    "range operations",
    "range maintenance",
    "mission critical facilities",
    "critical infrastructure",
  ],
  "/capabilities/program-project-management": [
    "construction management",
    "engineering services",
    "facility engineering",
    "epc",
  ],
  "/markets/commercial-industrial": [
    "industrial facilities",
    "commercial facilities",
    "industrial services",
    "mro",
    "facility maintenance",
  ],
  "/markets/federal-defense": [
    "base operations support",
    "facility sustainment",
    "mission critical facilities",
    "range maintenance",
    "range operations",
  ],
  "/markets/infrastructure": [
    "critical infrastructure",
    "civil infrastructure",
    "infrastructure support",
    "infrastructure maintenance",
    "utility infrastructure",
    "water systems",
    "wastewater systems",
  ],
  "/markets/sustainability": [
    "environmental services",
    "environmental remediation",
    "stormwater systems",
    "wastewater systems",
  ],
  "/divisions/sustainables": ["environmental remediation", "environmental services"],
};

const byPhrase = new Map(SBA_KEYWORDS.map((keyword) => [keyword.phrase, keyword]));

/** The keywords a page targets, as display names (for structured data). */
export function keywordNames(path: string): string[] {
  return (PAGE_KEYWORDS[path as SitePath] ?? []).map(
    (phrase) => byPhrase.get(phrase)?.name ?? phrase,
  );
}

/** Words site search should match a page on (phrases plus their synonyms). */
export function searchTerms(path: string): string {
  return (PAGE_KEYWORDS[path as SitePath] ?? [])
    .flatMap((phrase) => [phrase, ...(byPhrase.get(phrase)?.also ?? [])])
    .join(" ");
}

/** Every keyword's display name, for the Organization's `knowsAbout`. */
export const KEYWORD_NAMES = SBA_KEYWORDS.map((keyword) => keyword.name);

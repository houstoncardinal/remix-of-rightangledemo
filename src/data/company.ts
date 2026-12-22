/**
 * Facts from the RAS Capability Statement (RAS_Final_Capability_Statement.pdf),
 * supplied by Right Angle Solutions. Every figure, code and registration here
 * is transcribed from that document — edit it here and it updates sitewide.
 */

import { HQ_ADDRESS, INFO_EMAIL, OFFICE_PHONE, OFFICE_TEL } from "./contact";
import type { DivisionPath } from "./site";

export const capabilityStatement = {
  headline: "Mission-critical facilities, infrastructure & operational support",
  disciplines: [
    "Construction",
    "Operations & Maintenance",
    "Emergency Response",
    "OCONUS Capability",
  ],
  supporting:
    "Supporting federal agencies, military installations, critical infrastructure, industrial facilities, and high-consequence operational environments.",
  motto: [
    "Understand the mission.",
    "Remove obstacles.",
    "Execute with precision.",
    "Deliver results.",
  ],
  introduction: [
    "Right Angle Solutions, Inc. (RAS) is a mission-focused facilities, infrastructure, construction, and operational support contractor specializing in high-trust, high-consequence environments where operational continuity, responsiveness, and execution are critical.",
    "RAS supports federal, military, utility, industrial, and commercial clients through a combination of self-performed services, broad technical expertise, and disciplined project execution. We are structured to rapidly assess complex challenges, mobilize resources, and execute solutions in active operational environments where safety, schedule, and mission success cannot be compromised.",
    "Built for environments where timelines are compressed, information is incomplete, and failure carries real consequences, RAS excels in the assessment, coordination, and execution of complex facility, infrastructure, maintenance, construction, and operational requirements. Our teams routinely perform work in active manufacturing facilities, distribution centers, utility systems, government installations, and mission-critical environments where operations must continue while work is performed.",
    "Unlike traditional contractors focused on a single trade, RAS approaches every challenge from a mission perspective. We evaluate operational impacts, stakeholder requirements, safety considerations, schedule constraints, regulatory obligations, and long-term consequences to identify root causes and execute lasting solutions.",
    "Whether restoring critical infrastructure, supporting installation operations, managing multi-site programs, responding to emergency events, or executing complex construction projects, RAS remains focused on one objective: understand the mission, remove obstacles, execute with precision, and deliver results.",
  ],
} as const;

/** Company information block. */
export const companyInfo = {
  uei: "TZGZZKMX8T44",
  cage: "6BTA7",
  sam: "Active",
  classification: "Minority Business Enterprise (MBE)",
  cmmc: "Level 1",
  address: HQ_ADDRESS,
  /**
   * Government contracting point of contact ("POC") — the company's direct
   * lines, not an individual (per the client: "remove Duane's information;
   * put POC direct"). Always spelled out on the site, with "POC" in brackets
   * for contracting officers who look for it.
   */
  pointOfContact: {
    title: "Government Contracting",
    label: "Direct point of contact (POC)",
    email: INFO_EMAIL,
    phone: OFFICE_PHONE,
    tel: OFFICE_TEL,
  },
  website: "www.rightanglesolutionsinc.com",
} as const;

export const governmentIdentifiers = [
  { label: "UEI", value: companyInfo.uei },
  { label: "CAGE Code", value: companyInfo.cage },
  { label: "SAM Registration", value: companyInfo.sam },
  { label: "Business Classification", value: companyInfo.classification },
  { label: "CMMC Level", value: companyInfo.cmmc },
] as const;

/** The eight core capabilities, in capability-statement order (full pages in ./capabilities). */
export {
  capabilities as coreCapabilities,
  type Capability as CoreCapability,
} from "./capabilities";

/** "Why federal clients choose RAS." */
export const federalReasons = [
  "Mission-First Execution",
  "Rapid Mobilization of Labor, Equipment & Resources",
  "Self-Performed Work & Single-Team Coordination",
  "Active Facility & High-Consequence Environment Expertise",
  "Single Point of Accountability",
  "Safety-Driven Operations",
  "24/7/365 Response Capability",
  "OCONUS & Nationwide Deployment Capability",
] as const;

export type PastPerformance = {
  id: string;
  client: string;
  scope: string;
  metric: { value: string; label: string };
  image: string;
  /** Divisions whose work this engagement demonstrates. */
  divisions: DivisionPath[];
};

/**
 * Past performance — proven results from the capability statement. Client
 * names and contract values are intentionally not published on the website.
 */
export const pastPerformance: PastPerformance[] = [
  {
    id: "theme-park-resort",
    client: "Major Theme Park & Resort",
    scope:
      "Facility Operations, Infrastructure Management, Emergency Response, Water Systems & Special Projects",
    metric: { value: "13+", label: "Years of continuous support" },
    image: "/images/field/venue-night-washdown.jpg",
    divisions: [
      "/divisions/specialty",
      "/divisions/services",
      "/divisions/safety",
      "/divisions/sustainables",
      "/divisions/support",
    ],
  },
  {
    id: "food-beverage-programs",
    client: "Global Food & Beverage Manufacturer",
    scope:
      "Nationwide Facility Operations, Maintenance, Construction Services & Multi-Site Programs",
    metric: { value: "Nationwide", label: "Multi-site program" },
    image: "/images/field/pump-skid-crew.jpg",
    divisions: ["/divisions/services", "/divisions/strategic", "/divisions/support"],
  },
  {
    id: "federal-stormwater",
    client: "Federal Military Installation",
    scope: "Stormwater Infrastructure Program, Asset Inventory, Master Planning & Design",
    metric: { value: "Federal", label: "Government experience" },
    image: "/images/ras/water-stormwater.jpg",
    divisions: ["/divisions/sustainables", "/divisions/strategic"],
  },
  {
    id: "ev-charging-program",
    client: "National Snack Food Manufacturer",
    scope: "Design-Build EV Charging Infrastructure Program Across Multiple Manufacturing Sites",
    metric: { value: "Multi-site", label: "Design-build program" },
    image: "/images/field/forklift-charging.jpg",
    divisions: ["/divisions/sustainables", "/divisions/strategic", "/divisions/specialty"],
  },
  {
    id: "aerospace-design-build",
    client: "Aerospace Manufacturer",
    scope:
      "Design-Build Facility Improvements, Tenant Improvements & Construction Management Services",
    metric: { value: "Trusted", label: "Aerospace partner" },
    image: "/images/field/warehouse-striping.jpg",
    divisions: ["/divisions/services", "/divisions/specialty"],
  },
];

export const getPastPerformance = (id: string) => {
  const item = pastPerformance.find((entry) => entry.id === id);
  if (!item) throw new Error(`Unknown past performance: ${id}`);
  return item;
};

export const pastPerformanceFor = (path: DivisionPath) =>
  pastPerformance.filter((item) => item.divisions.includes(path));

export type Naics = { code: string; title: string; division: DivisionPath };

export const naicsCodes: Naics[] = [
  { code: "561210", title: "Facility Support Services", division: "/divisions/services" },
  {
    code: "237110",
    title: "Water & Sewer Line and Related Structures",
    division: "/divisions/sustainables",
  },
  {
    code: "238990",
    title: "All Other Specialty Trade Contractors",
    division: "/divisions/specialty",
  },
  {
    code: "236220",
    title: "Commercial & Institutional Building Construction",
    division: "/divisions/services",
  },
  { code: "562910", title: "Remediation Services", division: "/divisions/sustainables" },
  {
    code: "237990",
    title: "Other Heavy & Civil Engineering Construction",
    division: "/divisions/specialty",
  },
  { code: "561990", title: "All Other Support Services", division: "/divisions/support" },
  {
    code: "237310",
    title: "Highway, Street & Bridge Construction",
    division: "/divisions/specialty",
  },
  {
    code: "562998",
    title: "All Other Miscellaneous Waste Management Services",
    division: "/divisions/sustainables",
  },
  {
    code: "541990",
    title: "All Other Professional, Scientific & Technical Services",
    division: "/divisions/strategic",
  },
];

export const naicsFor = (path: DivisionPath) =>
  naicsCodes.filter((naics) => naics.division === path);

/** Certifications & compliance. */
export const credentials = [
  { short: "NMSDC", title: "MBE Certified" },
  { short: "OSHA", title: "10 & 30" },
  { short: "HAZWOPER", title: "40" },
  { short: "Confined", title: "Space" },
  { short: "TWIC", title: "Credential Holders" },
  { short: "CPR /", title: "First Aid AED" },
  { short: "FEMA", title: "Incident Mgmt Training" },
] as const;

/** Readable credential names, e.g. "OSHA 10 & 30". */
export const credentialNames = [
  "NMSDC MBE Certified",
  "OSHA 10 & 30",
  "HAZWOPER 40",
  "Confined Space",
  "TWIC Credential Holders",
  "CPR / First Aid AED",
  "FEMA Incident Management Training",
] as const;

/** Additional government registrations. */
export const governmentRegistrations = [
  "Active SAM Registration",
  "PIEE Registered",
  "SPRS Registered",
  "NIST 800-171 Compliance Planning",
  "CMMC Level 1",
] as const;

/** The capability statement's closing figures. */
export const headlineFigures = [
  { value: "17+", label: "Years of proven performance" },
  { value: "13+", label: "Years with our longest-standing client" },
  { value: "Nationwide", label: "Deployment capability" },
  { value: "24/7/365", label: "Emergency response & support" },
] as const;

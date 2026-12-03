/**
 * Markets served by Right Angle Solutions, Inc.®
 *
 * Each market page is assembled from facts published on the original site
 * (division services, client types, registrations, testimonials). Market
 * introductions are new copy written from those facts.
 */
import { testimonials } from "./content";
import type { DivisionPath, MarketPath } from "./site";

export type Market = {
  slug: string;
  path: MarketPath;
  title: string;
  tagline: string;
  /** One-line summary used on cards and in meta descriptions. */
  description: string;
  image: string;
  imageAlt: string;
  metaTitle: string;
  metaDescription: string;
  intro: string[];
  highlights: string[];
  /** Sector names — a subset of the published "Industries we serve". */
  sectors: string[];
  /** Divisions that deliver for this market, in order of relevance. */
  divisions: DivisionPath[];
  /**
   * Why each division appears in this market — a verbatim quote from that
   * division's page on the original site (rightanglesolutionsinc.com).
   */
  evidence: Partial<Record<DivisionPath, Evidence>>;
  /** Capabilities quoted from the division pages. */
  capabilities: string[];
  testimonial?: (typeof testimonials)[number] | undefined;
  showRegistrations?: boolean;
};

export type Evidence = {
  basis: "Client sector" | "Service scope" | "Regulatory compliance";
  quote: string;
};

/** Page on the original site each division's evidence quote comes from. */
export const sourceUrl = (path: DivisionPath) => `https://www.rightanglesolutionsinc.com${path}/`;

const byName = (name: string) => testimonials.find((testimonial) => testimonial.name === name);

export const markets: Market[] = [
  {
    slug: "commercial-industrial",
    path: "/markets/commercial-industrial",
    title: "Commercial & Industrial",
    tagline: "Keeping operations moving.",
    description: "Integrated facility solutions for demanding, always-on operations.",
    image: "/images/market-industrial.jpg",
    imageAlt: "Industrial processing facility at sunset",
    metaTitle: "Commercial & Industrial Facility Services | RAS",
    metaDescription:
      "Turnkey maintenance, construction, and 24/7 emergency response for warehouses, manufacturing plants, retail, and hospitality facilities nationwide.",
    intro: [
      "From distribution centers and manufacturing plants to retail and hospitality properties, Right Angle Solutions Inc.® keeps commercial and industrial facilities safe, compliant, and productive. As a full-service, multi-faceted contractor serving select Fortune 50, 100, and 500 clients, RAS delivers turnkey maintenance, construction, and emergency response through one accountable partner.",
      "Our teams cover plumbing, electrical, HVAC, roofing, parking lots, concrete, dock equipment, and more—with customized plans built around your site’s needs, budget, and operational requirements, available on a planned or emergency basis.",
    ],
    highlights: [
      "Fortune 50, 100 & 500 clients",
      "24/7 emergency response",
      "Self-performing service lines",
    ],
    sectors: [
      "Warehousing & Logistics",
      "Automotive Manufacturing",
      "Commercial & Industrial",
      "Retail Facilities",
      "Hospitality",
      "Commercial Fleet Repair & Service Centers",
    ],
    divisions: [
      "/divisions/facility-maintenance-and-construction",
      "/divisions/environmental-services",
      "/divisions/fabrication-welding-and-erection",
    ],
    evidence: {
      "/divisions/facility-maintenance-and-construction": {
        basis: "Client sector",
        quote:
          "We provide a full range of tenant improvement construction services for commercial, industrial, and retail spaces.",
      },
      "/divisions/environmental-services": {
        basis: "Service scope",
        quote:
          "From biohazard remediation and industrial waste disposal to wastewater system maintenance, RAS offers tailored solutions that keep facilities safe, efficient, and fully compliant with environmental standards.",
      },
      "/divisions/fabrication-welding-and-erection": {
        basis: "Service scope",
        quote: "Heavy equipment and machinery support fabrication",
      },
    },
    capabilities: [
      "Plumbing, Electrical, HVAC, Millworks, Roofing, Parking Lots, Concrete",
      "Turnkey facility construction and improvements",
      "Dock equipment (doors, shelters, levelers)",
      "Asphalt / Parking lot services (new, maintenance, repair, re-stripe, ADA)",
      "Structural welding and fabrication",
      "Emergency and disaster response",
    ],
    testimonial: byName("Rudy P."),
  },
  {
    slug: "federal-defense",
    path: "/markets/federal-defense",
    title: "Federal & Defense",
    tagline: "Mission-critical capability.",
    description: "Accountable execution for mission-critical public-sector facilities.",
    image: "/images/market-federal.webp",
    imageAlt: "The U.S. Capitol at sunrise reflected in the Capitol Reflecting Pool",
    metaTitle: "Federal, Government & Defense Contractor | RAS",
    metaDescription:
      "Facility, safety, and environmental compliance services for local, state, and federal agencies and defense contractors. DOT, EPA & MC registered.",
    intro: [
      "Right Angle Solutions Inc.® supports local, state, and federal government agencies and defense contractors with the safety discipline, documentation, and accountability that public-sector work demands. We are licensed, bonded and insured more than all regulatory requirements, with federal DOT, EPA, and MC registrations on file.",
      "From EPA, MSHA, DOT, and DOD environmental compliance projects to OSHA-regulated confined space work, facility maintenance, and emergency response, RAS delivers dependable results for mission-critical facilities nationwide.",
    ],
    highlights: [
      "DOT · EPA · MC registered",
      "Licensed, bonded & insured",
      "Local, state & federal agencies",
    ],
    sectors: ["Local, State and Federal Government", "Aerospace & Defense"],
    divisions: [
      "/divisions/facility-maintenance-and-construction",
      "/divisions/environmental-services",
      "/divisions/safety-rescue",
    ],
    evidence: {
      "/divisions/facility-maintenance-and-construction": {
        basis: "Client sector",
        quote:
          "Right Angle Solutions Inc.® (RAS) is a full-service, multi-faceted contractor offering nationwide services to select Fortune 50, 100, and 500 clients, as well as local, state, and federal government agencies.",
      },
      "/divisions/environmental-services": {
        basis: "Regulatory compliance",
        quote:
          "Right Angle Solutions, Inc.®’s Environmental Services provide comprehensive support for facilities managing complex regulatory requirements including state and federal regulations as it pertains to the management of, transportation and spill response mitigation for all types of materials.",
      },
      "/divisions/safety-rescue": {
        basis: "Regulatory compliance",
        quote: "Our team is trained to perform technical rescues in compliance with OSHA standards",
      },
    },
    capabilities: [
      "EPA, MSHA, DOT, DOD Environmental compliance projects",
      "OSHA regulated Confined Space projects",
      "Facility Audits and Inspections",
      "Confined Space Rescue (Non-Entry and High Angle/Technical)",
      "Hazardous Material Spill Response and Mitigation",
      "Emergency and disaster response",
    ],
    testimonial: byName("Tom J."),
    showRegistrations: true,
  },
  {
    slug: "infrastructure",
    path: "/markets/infrastructure",
    title: "Infrastructure",
    tagline: "Building stronger communities.",
    description: "Resilient water systems, regulatory expertise, and rapid field response.",
    image: "/images/market-infrastructure.jpg",
    imageAlt: "Aerial view of a hydroelectric dam releasing water through its spillway",
    metaTitle: "Water & Infrastructure Services | Right Angle Solutions",
    metaDescription:
      "Stormwater, wastewater, pipeline, and lift station services with CCTV inspection, hydro-jetting, and Clean Water Act / NPDES compliance.",
    intro: [
      "Stormwater networks, wastewater systems, pipelines, and lift stations are the backbone of every community and facility. RAS supports the construction, inspection, and operation of a wide range of water systems—from stormwater and potable water to process water and treatment facilities.",
      "Using advanced inspection technologies such as CCTV pipeline inspection and hydro-jetting, our teams identify and resolve issues before they escalate—keeping facilities in compliance with the Clean Water Act, NPDES, and local permits while minimizing costly disruptions.",
    ],
    highlights: ["CCTV pipeline inspection", "Clean Water Act / NPDES", "Confined space capable"],
    sectors: [
      "Local, State and Federal Government",
      "Commercial & Industrial",
      "Warehousing & Logistics",
    ],
    divisions: [
      "/divisions/water-infrastructure",
      "/divisions/environmental-services",
      "/divisions/facility-maintenance-and-construction",
      "/divisions/safety-rescue",
      "/divisions/fabrication-welding-and-erection",
    ],
    evidence: {
      "/divisions/water-infrastructure": {
        basis: "Service scope",
        quote:
          "Right Angle Solutions Inc.® (RAS) offers a full spectrum of water infrastructure services designed to help facilities manage, maintain, and optimize their essential systems for reliable operation and regulatory compliance.",
      },
      "/divisions/environmental-services": {
        basis: "Service scope",
        quote: "Helping facilities maintain full compliance with evolving regulations by providing expert solutions in wastewater management, stormwater systems, and sustainable practices.",
      },
      "/divisions/facility-maintenance-and-construction": {
        basis: "Service scope",
        quote: "Water-related infrastructure (domestic, sanitary, storm, natural waterways)",
      },
      "/divisions/safety-rescue": {
        basis: "Service scope",
        quote:
          "Our Confined Space Rescue services are designed to provide fast, reliable support for workers in high-risk, restricted spaces such as tanks, silos, lift stations, and stormwater systems.",
      },
      "/divisions/fabrication-welding-and-erection": {
        basis: "Service scope",
        quote: "Underwater welding and repairs",
      },
    },
    capabilities: [
      "Clean Water Act / NPDES Stormwater Compliance (SWPPP)",
      "Fats, Oil, Grease (FOG) Compliance",
      "Water-related infrastructure (domestic, sanitary, storm, natural waterways)",
      "Underwater welding and repairs",
      "Industrial Wastewater Discharge",
      "Confined Space Rescue (Non-Entry and High Angle/Technical)",
    ],
    testimonial: byName("Glenn R."),
  },
  {
    slug: "sustainability",
    path: "/markets/sustainability",
    title: "Sustainability",
    tagline: "Resilient solutions for the future.",
    description: "Environmental compliance and resource stewardship that lasts.",
    image: "/images/market-sustainability.jpg",
    imageAlt: "Rows of solar panels across a utility-scale photovoltaic array",
    metaTitle: "Environmental Compliance & Sustainability | RAS",
    metaDescription:
      "Environmental compliance, water use and reuse, air compliance programs, and hazardous material response for facilities nationwide.",
    intro: [
      "Sustainability starts with compliance and smart resource management. RAS helps facilities navigate evolving state and federal environmental regulations while advancing sustainable practices—optimizing water use, promoting reuse, and enhancing conservation efforts.",
      "Our environmental teams manage hazardous and non-hazardous materials and wastes, industrial wastewater discharge, air compliance programs, and spill response—protecting personnel, operations, and the environment.",
    ],
    highlights: [
      "Water use, reuse & conservation",
      "Air compliance programs",
      "Hazardous material response",
    ],
    sectors: [
      "Commercial & Industrial",
      "Local, State and Federal Government",
      "Hospitality",
      "Amusement & Novel Venues",
    ],
    divisions: [
      "/divisions/environmental-services",
      "/divisions/water-infrastructure",
      "/divisions/amusement-park-novel-venue-services",
    ],
    evidence: {
      "/divisions/environmental-services": {
        basis: "Service scope",
        quote:
          "With expertise in sustainable practices and regulatory guidance, we help clients navigate the complexities of environmental management with confidence.",
      },
      "/divisions/water-infrastructure": {
        basis: "Service scope",
        quote:
          "From stormwater and wastewater management to pipeline maintenance, drainage systems, and lift station repair, our team provides end-to-end support for both immediate challenges and long-term sustainability goals.",
      },
      "/divisions/amusement-park-novel-venue-services": {
        basis: "Service scope",
        quote: "Environmental program formatting, planning and execution",
      },
    },
    capabilities: [
      "Water Use, Reuse and Conservation",
      "Air Compliance Programs",
      "Industrial Wastewater Discharge",
      "Clean Water Act NPDES (Stormwater)",
      "Hazardous Material Spill Response and Mitigation",
      "Environmental program formatting, planning and execution",
    ],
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

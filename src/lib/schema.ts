/**
 * schema.org structured data for Right Angle Solutions, Inc.®
 *
 * The site-wide graph (Organization/GeneralContractor, WebSite, logo, CEO) is
 * emitted once from the root route; page-level graphs reference those nodes by
 * @id so search engines see one connected entity.
 */
import { about, offices } from "@/data/content";
import type { Faq } from "@/data/faqs";
import type { Market } from "@/data/markets";
import {
  CAREERS_URL,
  CONTACT_EMAIL,
  MAP_URL,
  SERVICE_REQUEST_URL,
  SITE_URL,
  divisions,
  registrations,
  type Division,
} from "@/data/site";
import { absoluteUrl, canonicalUrl, SITE_NAME } from "./seo";

type Node = Record<string, unknown>;

export const ids = {
  organization: `${SITE_URL}/#organization`,
  website: `${SITE_URL}/#website`,
  logo: `${SITE_URL}/#logo`,
  ceo: `${SITE_URL}/#duane-e-cook`,
  emergency: `${SITE_URL}/#emergency-contact`,
};

const STATE_NAMES: Record<string, string> = {
  GA: "Georgia",
  FL: "Florida",
  SC: "South Carolina",
  TN: "Tennessee",
  KY: "Kentucky",
  VA: "Virginia",
  AR: "Arkansas",
  LA: "Louisiana",
  WA: "Washington",
  OR: "Oregon",
  CA: "California",
  NV: "Nevada",
  UT: "Utah",
  ID: "Idaho",
  MT: "Montana",
  NM: "New Mexico",
  TX: "Texas",
  NE: "Nebraska",
  MD: "Maryland",
  PA: "Pennsylvania",
};

const state = (code: string): Node => ({
  "@type": "State",
  name: STATE_NAMES[code] ?? code,
  identifier: code,
});

const address: Node = {
  "@type": "PostalAddress",
  streetAddress: "3818 E Coronado Street, Ste 100",
  addressLocality: "Anaheim",
  addressRegion: "CA",
  postalCode: "92807",
  addressCountry: "US",
};

const ref = (id: string) => ({ "@id": id });

const emergencyContact: Node = {
  "@type": "ContactPoint",
  "@id": ids.emergency,
  contactType: "emergency",
  name: "24/7 Emergency Service",
  telephone: "+1-855-218-0440",
  areaServed: "US",
  availableLanguage: "English",
  hoursAvailable: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    opens: "00:00",
    closes: "23:59",
  },
};

const serviceOffer = (name: string, divisionTitle?: string): Node => ({
  "@type": "Offer",
  itemOffered: {
    "@type": "Service",
    name,
    ...(divisionTitle ? { category: divisionTitle } : {}),
    provider: ref(ids.organization),
  },
});

/** Every division and its published services, as a nested OfferCatalog. */
function offerCatalog(): Node {
  return {
    "@type": "OfferCatalog",
    name: "Right Angle Solutions services",
    itemListElement: divisions.map((division) => ({
      "@type": "OfferCatalog",
      name: division.title,
      url: canonicalUrl(division.path),
      itemListElement: division.serviceGroups.flatMap((group) =>
        group.items.map((item) => serviceOffer(item, division.title)),
      ),
    })),
  };
}

/* ------------------------------------------------------------ Site-wide -- */

export function siteGraph(): Node[] {
  const allStates = [...new Set(offices.flatMap((office) => office.states))];
  return [
    {
      "@type": "ImageObject",
      "@id": ids.logo,
      url: absoluteUrl("/brand/ras-logo.svg"),
      contentUrl: absoluteUrl("/brand/ras-logo.svg"),
      width: 176,
      height: 87,
      caption: SITE_NAME,
    },
    {
      "@type": ["Organization", "GeneralContractor"],
      "@id": ids.organization,
      name: SITE_NAME,
      legalName: "Right Angle Solutions, Inc.",
      alternateName: ["Right Angle Solutions", "RAS"],
      url: `${SITE_URL}/`,
      logo: ref(ids.logo),
      image: [
        absoluteUrl("/images/hero-site-lead.jpg"),
        absoluteUrl("/images/ras/safety-environmental-team.jpg"),
      ],
      description:
        "Right Angle Solutions, Inc.® is a full-service, multi-faceted contractor offering nationwide facility maintenance & construction, water infrastructure, environmental, safety & rescue, fabrication & welding, and amusement park & novel venue services to Fortune 50, 100, and 500 clients and local, state, and federal government agencies.",
      slogan: "People. Solutions. A stronger tomorrow.",
      email: CONTACT_EMAIL,
      telephone: "+1-951-934-3081",
      address,
      hasMap: MAP_URL,
      areaServed: [{ "@type": "Country", name: "United States" }, ...allStates.map(state)],
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: "00:00",
        closes: "23:59",
      },
      contactPoint: [
        emergencyContact,
        {
          "@type": "ContactPoint",
          contactType: "customer service",
          telephone: "+1-951-934-3081",
          email: CONTACT_EMAIL,
          areaServed: "US",
          availableLanguage: "English",
        },
        {
          "@type": "ContactPoint",
          contactType: "sales",
          name: "Become a Service Partner",
          telephone: "+1-951-934-3081",
          email: CONTACT_EMAIL,
          url: canonicalUrl("/contact"),
        },
      ],
      identifier: registrations.map((registration) => ({
        "@type": "PropertyValue",
        propertyID: { DOT: "USDOT Number", EPA: "EPA ID Number", MC: "FMCSA MC Number" }[
          registration.label
        ],
        value: registration.value,
      })),
      founder: ref(ids.ceo),
      knowsAbout: [
        ...divisions.map((division) => division.title),
        "Preventive maintenance programs",
        "Confined space entry and rescue",
        "Clean Water Act / NPDES stormwater compliance",
        "Biohazard remediation",
        "Structural welding and fabrication",
        "Emergency and disaster response",
      ],
      hasOfferCatalog: offerCatalog(),
      potentialAction: {
        "@type": "OrderAction",
        name: "Request Service",
        target: {
          "@type": "EntryPoint",
          urlTemplate: SERVICE_REQUEST_URL,
          actionPlatform: "https://schema.org/DesktopWebPlatform",
        },
      },
      sameAs: [CAREERS_URL],
    },
    {
      "@type": "WebSite",
      "@id": ids.website,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      alternateName: "Right Angle Solutions",
      description: "Turnkey Facility Maintenance Solutions",
      inLanguage: "en-US",
      publisher: ref(ids.organization),
    },
    {
      "@type": "Person",
      "@id": ids.ceo,
      name: about.leader.name,
      jobTitle: "Founder & CEO",
      worksFor: ref(ids.organization),
      description: about.leader.bio,
      knowsAbout: [
        "Facilities management",
        "Commercial and industrial construction",
        "Workplace safety",
      ],
    },
  ];
}

/* ---------------------------------------------------------- Page nodes -- */

export type Crumb = { name: string; path: string };

export function breadcrumbs(path: string, trail: Crumb[]): Node {
  const items = [{ name: "Home", path: "/" }, ...trail];
  return {
    "@type": "BreadcrumbList",
    "@id": `${canonicalUrl(path)}#breadcrumb`,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: canonicalUrl(item.path),
    })),
  };
}

export function webPage({
  path,
  name,
  description,
  type = "WebPage",
  image,
  trail,
  about: aboutId = ids.organization,
  mainEntity,
}: {
  path: string;
  name: string;
  description: string;
  type?: string;
  image?: string;
  trail?: Crumb[];
  about?: string;
  mainEntity?: string;
}): Node[] {
  const url = canonicalUrl(path);
  return [
    {
      "@type": type,
      "@id": `${url}#webpage`,
      url,
      name,
      description,
      inLanguage: "en-US",
      isPartOf: ref(ids.website),
      about: ref(
        aboutId.startsWith("/")
          ? `${canonicalUrl(aboutId.split("#")[0] ?? "/")}#${aboutId.split("#")[1] ?? ""}`
          : aboutId,
      ),
      publisher: ref(ids.organization),
      ...(mainEntity ? { mainEntity: ref(mainEntity) } : {}),
      ...(image ? { primaryImageOfPage: { "@type": "ImageObject", url: absoluteUrl(image) } } : {}),
      ...(trail ? { breadcrumb: ref(`${url}#breadcrumb`) } : {}),
    },
    ...(trail ? [breadcrumbs(path, trail)] : []),
  ];
}

export function faqPage(path: string, faqs: Faq[]): Node {
  return {
    "@type": "FAQPage",
    "@id": `${canonicalUrl(path)}#faq`,
    isPartOf: ref(`${canonicalUrl(path)}#webpage`),
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

export function divisionService(division: Division): Node {
  const url = canonicalUrl(division.path);
  return {
    "@type": "Service",
    "@id": `${url}#service`,
    name: division.title,
    serviceType: division.title,
    description: division.heroText,
    url,
    image: absoluteUrl(division.images.hero),
    provider: ref(ids.organization),
    brand: ref(ids.organization),
    areaServed: { "@type": "Country", name: "United States" },
    audience: {
      "@type": "BusinessAudience",
      audienceType: "Facility managers, corporate offices, government agencies",
    },
    availableChannel: {
      "@type": "ServiceChannel",
      serviceUrl: SERVICE_REQUEST_URL,
      servicePhone: ref(ids.emergency),
      availableLanguage: "English",
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `${division.title} services`,
      itemListElement: division.serviceGroups.map((group) => ({
        "@type": "OfferCatalog",
        name: group.title,
        itemListElement: group.items.map((item) => serviceOffer(item, division.title)),
      })),
    },
    subjectOf: ref(`${url}#webpage`),
  };
}

export function marketService(market: Market, divisionTitles: string[]): Node {
  const url = canonicalUrl(market.path);
  return {
    "@type": "Service",
    "@id": `${url}#service`,
    name: `${market.title} Services`,
    serviceType: market.title,
    description: market.description,
    url,
    image: absoluteUrl(market.image),
    provider: ref(ids.organization),
    areaServed: { "@type": "Country", name: "United States" },
    audience: { "@type": "BusinessAudience", audienceType: market.sectors.join(", ") },
    category: divisionTitles,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `${market.title} capabilities`,
      itemListElement: market.capabilities.map((item) => serviceOffer(item)),
    },
    subjectOf: ref(`${url}#webpage`),
  };
}

export function itemList(
  path: string,
  name: string,
  items: { name: string; path: string; description?: string }[],
): Node {
  return {
    "@type": "ItemList",
    "@id": `${canonicalUrl(path)}#list`,
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: canonicalUrl(item.path),
      name: item.name,
      ...(item.description ? { description: item.description } : {}),
    })),
  };
}

/** Regional offices as sub-organizations with the states they are licensed to serve. */
export function regionalOffices(): Node[] {
  return offices.slice(1).map((office) => ({
    "@type": "Organization",
    "@id": `${SITE_URL}/#${office.name.toLowerCase().replace(/[^a-z]+/g, "-")}`,
    name: `${SITE_NAME} — ${office.name}`,
    parentOrganization: ref(ids.organization),
    telephone: "+1-951-934-3081",
    areaServed: office.states.map(state),
    url: canonicalUrl("/contact"),
  }));
}

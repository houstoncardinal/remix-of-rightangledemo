/**
 * FAQs shown on division and market pages (and mirrored into FAQPage schema).
 * Every answer restates facts published elsewhere on the site.
 */
import type { Market } from "./markets";
import { offices } from "./content";
import { EMERGENCY_PHONE, OFFICE_PHONE, type Division } from "./site";

export type Faq = { question: string; answer: string };

const licensedStates = [...new Set(offices.flatMap((office) => office.states))];

const listSentence = (items: string[]) =>
  items.length > 1 ? `${items.slice(0, -1).join("; ")}; and ${items.at(-1)}` : (items[0] ?? "");

export const coverageFaq: Faq = {
  question: "Where does Right Angle Solutions provide services?",
  answer: `Right Angle Solutions, Inc.® offers nationwide, coast to coast services through a lean, qualified team renowned for agility and rapid response. Our corporate headquarters is in Anaheim, California, and our regional offices are licensed to serve ${licensedStates.join(", ")}.`,
};

export const emergencyFaq: Faq = {
  question: "Does Right Angle Solutions offer 24/7 emergency service?",
  answer: `Yes. Our services are available on a planned or emergency basis, backed by a 24/7 emergency response team. Call our 24-hour emergency line at ${EMERGENCY_PHONE} or submit a service request online through our client hub.`,
};

export const startFaq: Faq = {
  question: "How do I get started with Right Angle Solutions?",
  answer: `Send us a message through our contact form, call our office at ${OFFICE_PHONE}, or request service online. For urgent needs, call our 24-hour emergency line at ${EMERGENCY_PHONE}.`,
};

const divisionSpecific: Record<string, Faq> = {
  "facility-maintenance-and-construction": {
    question: "Who does the Facility Maintenance & Construction division serve?",
    answer:
      "Right Angle Solutions Inc.® (RAS) is a full-service, multi-faceted contractor offering nationwide services to select Fortune 50, 100, and 500 clients, as well as local, state, and federal government agencies.",
  },
  "water-infrastructure": {
    question: "What inspection technologies does RAS use for water infrastructure?",
    answer:
      "We utilize advanced inspection technologies such as CCTV pipeline inspection and hydro-jetting to proactively identify and resolve issues before they escalate—minimizing costly disruptions, downtime, and environmental compliance risks.",
  },
  "environmental-services": {
    question: "Does RAS handle hazardous materials?",
    answer:
      "Yes. Our team is equipped to handle both hazardous and non hazardous materials and wastes, ensuring safe and compliant programs and processes that protect both personnel and the environment—including hazardous material spill response and mitigation.",
  },
  "safety-rescue": {
    question: "What types of rescue services does RAS provide?",
    answer:
      "Our team is fully trained and equipped to handle confined space entry, technical rescues, and emergency response, with expertise in non-entry, high-angle, and technical rescues performed in compliance with OSHA standards.",
  },
  "fabrication-welding-and-erection": {
    question: "Does RAS provide certified welding?",
    answer:
      "Yes. Various certified (AWS, ASME, API) and non-certified welding is available, as well as AWS CWI inspectors. RAS offers both in-house and mobile services to suit the needs of each project.",
  },
  "amusement-park-novel-venue-services": {
    question: "How does RAS minimize disruption to guests?",
    answer:
      "We provide a tailored suite of services designed specifically for customer-centric amusement parks and venues, focused on mitigating the impact of projects and maintenance on your guests’ experience—backed by a 35-year track record in this capacity.",
  },
};

export function divisionFaqs(division: Division): Faq[] {
  const services = division.serviceGroups.flatMap((group) => group.items);
  return [
    {
      question: `What services does the ${division.title} division provide?`,
      answer: `Through our ${division.title} division, Right Angle Solutions, Inc.® provides ${listSentence(services.length > 8 ? [...services.slice(0, 7), `${services.length - 7} more capabilities`] : services)}.`,
    },
    ...(divisionSpecific[division.slug] ? [divisionSpecific[division.slug]!] : []),
    emergencyFaq,
    coverageFaq,
    startFaq,
  ];
}

export function marketFaqs(market: Market, divisionTitles: string[]): Faq[] {
  return [
    {
      question: `What ${market.title.toLowerCase()} services does Right Angle Solutions provide?`,
      answer: `For ${market.title.toLowerCase()} clients, RAS delivers ${listSentence(market.capabilities)}—through our ${listSentence(divisionTitles)} divisions.`,
    },
    {
      question: `Which sectors does RAS serve in the ${market.title.toLowerCase()} market?`,
      answer: `Our ${market.title.toLowerCase()} work spans ${listSentence(market.sectors)}.`,
    },
    emergencyFaq,
    coverageFaq,
  ];
}

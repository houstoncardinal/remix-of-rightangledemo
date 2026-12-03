/**
 * Company facts and division content for Right Angle Solutions, Inc.®
 *
 * Copy is transcribed verbatim from https://www.rightanglesolutionsinc.com/
 * (crawled Dec 2026). Only unambiguous typos were corrected; client
 * testimonials are reproduced exactly as published.
 */

export const COMPANY = "Right Angle Solutions, Inc.®";

/** Jobber client hub — "Request Service" everywhere on the site. */
export const SERVICE_REQUEST_URL =
  "https://clienthub.getjobber.com/hubs/8d2bd3bf-6d2b-4907-80a4-3cd808e2abe4/public/requests/61272/new?source=social_media";
export const CAREERS_URL = "https://www.indeed.com/cmp/Right-Angle-Solutions,-Inc";
export const REVIEW_URL = "https://www.google.com/search?q=Right+Angle+Solutions,+Inc+Reviews";
export const CONTACT_EMAIL = "service@rightanglesolutionsinc.com";

export const EMERGENCY_PHONE = "(855) 218-0440";
export const EMERGENCY_TEL = "tel:8552180440";
export const OFFICE_PHONE = "(951)-934-3081";
export const OFFICE_TEL = "tel:9519343081";

export const HEADQUARTERS_LINES = [
  "3818 E Coronado Street",
  "Ste 100",
  "Anaheim CA, 92807",
] as const;
export const HEADQUARTERS = "3818 E Coronado Street, Ste 100, Anaheim CA, 92807";
export const MAP_URL =
  "https://www.google.com/maps/place/3818+E+Coronado+StreetSte+100+Anaheim+CA%2C+92807";

/** Official RAS LinkedIn company page. Leave empty until confirmed — the footer icon only renders when set. */
export const LINKEDIN_URL = "";

/** Federal regulatory and compliance registrations (Why Choose Us). */
export const registrations = [
  { label: "DOT", value: "2810688" },
  { label: "EPA", value: "CAR000276337" },
  { label: "MC", value: "78899" },
] as const;

export type DivisionPath =
  | "/divisions/facility-maintenance-and-construction"
  | "/divisions/water-infrastructure"
  | "/divisions/environmental-services"
  | "/divisions/safety-rescue"
  | "/divisions/fabrication-welding-and-erection"
  | "/divisions/amusement-park-novel-venue-services";

export type SitePath =
  | "/"
  | "/about-us"
  | "/why-choose-us"
  | "/divisions"
  | "/contact"
  | "/privacy-policy"
  | "/terms-conditions"
  | "/site-map"
  | "/markets"
  | MarketPath
  | DivisionPath;

export type MarketPath =
  | "/markets/commercial-industrial"
  | "/markets/federal-defense"
  | "/markets/infrastructure"
  | "/markets/sustainability";

/** Canonical origin used for canonical URLs, Open Graph, sitemap and structured data. */
export const SITE_URL = "https://www.rightanglesolutionsinc.com";

export type ServiceGroup = {
  title: string;
  intro?: string;
  items: string[];
};

export type DivisionSection = {
  title: string;
  paragraphs: string[];
  itemsTitle?: string;
  items?: string[];
  image?: string;
};

export type Division = {
  slug: string;
  path: DivisionPath;
  /** Display title, as used in the original navigation. */
  title: string;
  shortTitle: string;
  /** Verbatim <title> of the original page. */
  metaTitle: string;
  /** Original meta description where the page had one; otherwise the hero copy is used. */
  metaDescription?: string;
  /** Hero sub-heading under "Your Partner In". */
  heroText: string;
  /** Card copy from the Divisions Overview page. */
  overview: string;
  specialty: string[];
  serviceGroups: ServiceGroup[];
  sections: DivisionSection[];
  cta: { text: string; label: string };
  images: { hero: string; specialty: string; card: string; gallery: string[] };
  /** Official RAS division icons (water-drop marks) from the original site. */
  icon: { light: string; dark: string };
  /** Short, scannable capability highlights for the division hero. */
  highlights: string[];
};

import { markets } from "./markets";

const img = (name: string) => `/images/ras/${name}.jpg`;

export const divisions: Division[] = [
  {
    slug: "facility-maintenance-and-construction",
    icon: { light: "/images/icons/facility-white.png", dark: "/images/icons/facility-blue.png" },
    path: "/divisions/facility-maintenance-and-construction",
    title: "Facility Maintenance & Construction",
    shortTitle: "Facility Maintenance",
    metaTitle: "Facility Maintenance & Construction | Right Angle Solutions",
    metaDescription:
      "Right Angle Solutions Inc.® provides turnkey facility maintenance solutions for commercial, industrial and retail spaces across the county.",
    heroText:
      "Your trusted resource for 24/7 emergency services, planned projects, facility maintenance, and preventive solutions—all backed by exceptional workmanship, strong business ethics, and a world-class safety program.",
    overview:
      "We are your single point of contact for 24/7 turnkey emergency services, planned projects, regulatory compliance and preventive maintenance, all backed by exceptional work quality, business ethics, and a world-class safety program",
    specialty: [
      "Right Angle Solutions Inc.® (RAS) is a full-service, multi-faceted contractor offering nationwide services to select Fortune 50, 100, and 500 clients, as well as local, state, and federal government agencies. RAS is dedicated to delivering high-quality projects on time, emphasizing attention to detail, operational efficiency, and safety. Each project is approached with a spirit of partnership, with RAS collaborating closely with project management teams to meet—and exceed—expectations in all aspects of execution.",
    ],
    serviceGroups: [
      {
        title: "Turnkey Facility Services",
        items: [
          "Plumbing, Electrical, HVAC, Millworks, Roofing, Parking Lots, Concrete",
          "Turnkey facility construction and improvements",
          "Water-related infrastructure (domestic, sanitary, storm, natural waterways)",
          "OSHA regulated Confined Space projects",
          "EPA, MSHA, DOT, DOD Environmental compliance projects",
          "Structural welding and fabrication",
          "Emergency and disaster response",
          "Numerous service line verticals for self-performing capabilities",
        ],
      },
      {
        title: "Facility Maintenance Programs",
        intro:
          "RAS works with you and your team to establish systems and procedures that better help in maximizing your facilities and assets. Our programs help establish key aspects of management such as:",
        items: [
          "Preventive Maintenance schedules and planning",
          "Life cycle analysis",
          "Predictive failure analysis",
          "Capital investment strategies",
          "Expense spend reduction",
          "Financial planning and forecasting",
          "Summaries and synopsis for executive level communications",
        ],
      },
    ],
    sections: [
      {
        title: "Preventive Maintenance Services",
        paragraphs: [
          "Our team provides your business with time proven, customized preventive maintenance programs and strategies that ensure your building will run efficiently, while proactively addressing areas such as plumbing, electrical, mechanical, and environmental needs before they become a problem. As your partner in facility maintenance, we are dedicated to supporting your building with on-call staff and a 24/7 emergency response team.",
        ],
        image: img("facility-maintenance-2"),
      },
      {
        title: "Confined Space Entry Projects",
        paragraphs: [
          "RAS offers comprehensive confined space entry services designed to meet the unique needs and strict safety requirements of hazardous work environments. Our trained professionals are equipped to handle all types of confined spaces, including tanks, silos, sewage lift stations, and stormwater systems, ensuring safe and efficient entry with full OSHA compliance. From cleaning and inspections to decontamination and repairs, RAS provides a complete range of confined space services, tailored to minimize risk and maximize operational safety. With both permit-required and non-permit-required entry capabilities, as well as on-site rescue support, our team delivers reliable solutions that allow facilities to operate securely and efficiently in even the most challenging spaces.",
        ],
        image: img("water-environment"),
      },
      {
        title: "Facility Repair Services",
        paragraphs: [
          "The RAS team is trained and specialized in keeping your facility in optimal condition through regular maintenance and repairs based on manufacturer and industry standards. Customized plans are available based on your site’s needs, budget and unique operational requirements, and since problems don’t arise on a schedule, all of our services are available on a planned or emergency basis.",
        ],
        itemsTitle: "Preventive Maintenance Programs:",
        items: [
          "Plumbing",
          "Electrical",
          "Mechanical (HVAC)",
          "Fire / Life Safety",
          "Engineering Services (Structural, Mechanical, Hydraulic, Civil, Electrical)",
          "Asphalt / Parking lot services (new, maintenance, repair, re-stripe, ADA)",
          "Civil (earthwork, grading, excavation)",
          "Concrete / Masonry",
          "Dock equipment (doors, shelters, levelers)",
          "Doors and windows",
          "Drywall and Paint",
          "Electrical (troubleshooting, addition and repair)",
          "Fencing and Gates",
          "Flood response / remediation (water/mold mitigation and repair)",
        ],
        image: img("facility-maintenance-6"),
      },
      {
        title: "Facility Operations",
        paragraphs: [
          "RAS Partners with you and your team to leverage the intimate knowledge of your facility within your organization with the programs and processes RAS implements on a daily basis across numerous business lines to assure that your facility operates at peak efficiency while maintaining financial viability and longevity. Working together, we can take your facility to new heights.",
        ],
        image: img("facility-maintenance-7"),
      },
      {
        title: "New Construction & Tenant Improvement Services",
        paragraphs: [
          "We provide a full range of tenant improvement construction services for commercial, industrial, and retail spaces. No matter the size of your project, our skilled team is equipped to support every phase—from entitlement and engineering to architecture, permitting, and construction. With a strong focus on safety, timeliness, and budget adherence, we ensure each project is delivered with excellence. As your partner, we are committed to delivering results that not only meet but exceed your expectations and operational requirements.",
        ],
        image: img("warehouse-construction"),
      },
    ],
    cta: {
      text: "Are you interested in partnering with Right Angle Solutions Inc.® as your turnkey facility maintenance resource? Click here to schedule a consultation with our team!",
      label: "Contact Us",
    },
    images: {
      hero: img("facility-hero"),
      specialty: img("facility-specialty"),
      card: img("div-facility-card"),
      gallery: [
        img("facility-maintenance-8"),
        img("facility-maintenance-6"),
        img("warehouse-construction"),
      ],
    },
    highlights: [
      "24/7 emergency response",
      "Fortune 50, 100 & 500 clients",
      "Local, state & federal agencies",
    ],
  },
  {
    slug: "water-infrastructure",
    icon: { light: "/images/icons/water-white.png", dark: "/images/icons/water-blue.png" },
    path: "/divisions/water-infrastructure",
    title: "Water Infrastructure",
    shortTitle: "Water Infrastructure",
    metaTitle: "Water Infrastructure Solutions | Right Angle Solutions",
    metaDescription:
      "Comprehensive water infrastructure services to ensure your facility remains compliant, efficient, and protected from costly disruptions.",
    heroText:
      "Delivering comprehensive water infrastructure services that ensure your facility remains compliant, efficient, and protected from costly disruptions.",
    overview:
      "We have the expertise to support the construction, inspection, and operation of a wide range of water systems—from stormwater and potable water to process water and treatment facilities. Our team holds numerous certifications and qualifications, enabling you to keep data flowing efficiently while reducing costs and minimizing risk.",
    specialty: [
      "Right Angle Solutions Inc.® (RAS) offers a full spectrum of water infrastructure services designed to help facilities manage, maintain, and optimize their essential systems for reliable operation and regulatory compliance. From stormwater and wastewater management to pipeline maintenance, drainage systems, and lift station repair, our team provides end-to-end support for both immediate challenges and long-term sustainability goals.",
      "Utilizing advanced inspection technologies such as CCTV pipeline inspection and hydro-jetting, we proactively identify and resolve issues before they escalate—minimizing costly disruptions, downtime, and environmental compliance risks. With proven expertise in water system optimization, infrastructure rehabilitation, and preventive maintenance, RAS empowers facilities to operate safely, efficiently, and with confidence in every drop.",
    ],
    serviceGroups: [
      {
        title: "Pipeline Maintenance and Repair",
        items: [
          "Clean Water Act / NPDES Stormwater Compliance (SWPPP)",
          "Fats, Oil, Grease (FOG) Compliance",
          "On-site welding repairs",
          "Metal reinforcement and retrofitting",
          "Assembly and erection of structural components",
          "Construction and installation of safety railings, barriers, staircases, and platforms",
          "Fabrication support for heavy equipment and machinery",
        ],
      },
    ],
    sections: [
      {
        title: "Pipe Repair Solutions",
        paragraphs: [
          "Right Angle Solutions Inc.® specializes in repairing and maintaining all types of pipe materials, including PVC, ABS, steel, stainless steel, transite, and cast iron. Our team expertly handles pipe fitting, welding, and advanced techniques such as epoxy coatings and slip lining (CIPP) to deliver durable, minimally disruptive repairs. By tailoring solutions to each system, we ensure long-lasting repairs that strengthen infrastructure and prevent future issues.",
        ],
        image: img("water-pipe"),
      },
      {
        title: "Stormwater and Wastewater Compliance Solutions",
        paragraphs: [
          "Proper management of stormwater and wastewater is essential for environmental compliance and operational safety. Right Angle Solutions Inc.® brings specialized expertise in wastewater discharge, stormwater system maintenance, and regulatory documentation to keep your facility in full compliance with standards like the Clean Water Act of 1972, NPDES, and local permits. Our services help you avoid costly penalties and ensure your water systems operate sustainably, securely, and in line with all regulatory requirements.",
        ],
        image: img("water-stormwater"),
      },
    ],
    cta: {
      text: "Are you in need of our expertise to support the construction, inspection, and operation of a wide range of water systems for your facility? Contact us today!",
      label: "Contact Us",
    },
    images: {
      hero: img("water-hero"),
      specialty: img("water-specialty"),
      card: img("div-water-card"),
      gallery: [img("water-pipe"), img("water-stormwater"), img("water-environment")],
    },
    highlights: ["CCTV pipeline inspection", "Hydro-jetting", "Clean Water Act / NPDES compliance"],
  },
  {
    slug: "environmental-services",
    icon: {
      light: "/images/icons/environmental-white.png",
      dark: "/images/icons/environmental-blue.png",
    },
    path: "/divisions/environmental-services",
    title: "Environmental Services",
    shortTitle: "Environmental Services",
    metaTitle: "Environmental Remediation & Compliance | Right Angle Solutions",
    metaDescription:
      "Environmental solutions for wastewater management, stormwater systems, mitigation of biohazardous risks and sustainable practices.",
    heroText:
      "Helping facilities maintain full compliance with evolving regulations by providing expert solutions in wastewater management, stormwater systems, and sustainable practices. Our environmental services also include proactive measures to identify, manage, and mitigate biohazardous risks—ensuring the safety of your workforce, the integrity of your operations, and the protection of the environment.",
    overview:
      "Helping facilities maintain full compliance with evolving regulations by providing expert solutions in wastewater management, stormwater systems, and sustainable practices. Our environmental services also include proactive measures to identify, manage, and mitigate biohazardous risks—ensuring the safety of your workforce, the integrity of your operations, and the protection of the environment.",
    specialty: [
      "Right Angle Solutions, Inc.®’s Environmental Services provide comprehensive support for facilities managing complex regulatory requirements including state and federal regulations as it pertains to the management of, transportation and spill response mitigation for all types of materials.",
      "Our team is equipped to handle both hazardous and non hazardous materials and wastes ensuring safe and compliant programs and processes that protect both personnel and the environment. From biohazard remediation and industrial waste disposal to wastewater system maintenance, RAS offers tailored solutions that keep facilities safe, efficient, and fully compliant with environmental standards. With expertise in sustainable practices and regulatory guidance, we help clients navigate the complexities of environmental management with confidence.",
    ],
    serviceGroups: [
      {
        title: "Environmental Services",
        items: [
          "Clean Water Act NPDES (Stormwater)",
          "Fats, Oils, Grease (FOG) Program",
          "Industrial Wastewater Discharge",
          "Site Surveys",
          "Water Use, Reuse and Conservation",
          "Emergency Response",
          "Air Compliance Programs",
          "Trauma Scene, Hoarding and Bio-Hazardous Response",
          "Hazardous Material Spill Response and Mitigation",
        ],
      },
    ],
    sections: [
      {
        title: "Biohazard Remediation",
        paragraphs: [
          "RAS provides essential support for facilities managing hazardous biological materials, ensuring safe, compliant cleanup processes. These services include trauma and crime scene cleanup, hoarding and mold remediation. Through comprehensive site surveys, our team assesses the type and extent of the hazard and then work to plan and safely remediate the site while effectively communicating with you, leadership and regulatory agencies.",
        ],
        image: img("safety-environmental-team"),
      },
      {
        title: "Wastewater Management",
        paragraphs: [
          "We provide dependable solutions to help facilities manage industrial wastewater discharge while maintaining compliance with Clean Water Act and NPDES (Stormwater) regulations. Our team conducts thorough site assessments to identify discharge sources and develop effective wastewater management strategies that align with environmental standards. We also support clients in optimizing water use, promoting reuse, and enhancing conservation efforts—reducing waste and advancing sustainable operations.",
        ],
        image: img("environment-crew"),
      },
    ],
    cta: {
      text: "Let us provide tailored solutions to mitigate your environmental disposal needs. Schedule a call with our team today!",
      label: "Schedule A Call",
    },
    images: {
      hero: img("environmental-hero"),
      specialty: img("environmental-specialty"),
      card: img("div-environmental-card"),
      gallery: [img("environment-crew"), img("coast-to-coast"), img("safety-environmental-team")],
    },
    highlights: [
      "Hazardous & non-hazardous materials",
      "Spill response & mitigation",
      "Biohazard remediation",
    ],
  },
  {
    slug: "safety-rescue",
    icon: { light: "/images/icons/safety-white.png", dark: "/images/icons/safety-blue.png" },
    path: "/divisions/safety-rescue",
    title: "Safety & Rescue",
    shortTitle: "Safety & Rescue",
    metaTitle: "Safety & Confined Space Rescue | Right Angle Solutions",
    metaDescription:
      "Confined space entry, technical and high-angle rescue, fall protection, facility audits, and safety training to keep your team compliant and safe.",
    heroText:
      "We proactively navigate ever-changing safety regulations, partnering with stakeholders to ensure compliance and drive practical, impactful changes that benefit your operation and bottom line.",
    overview:
      "We proactively navigate ever-changing safety regulations, partnering with stakeholders to ensure compliance while driving practical, impactful changes that benefit your operation and bottom line. Our Confined Space Rescue and Entry Supervisor services ensure that your team remains safe and compliant at all times when conducting high risk confined space entry projects",
    specialty: [
      "Right Angle Solutions Inc.® prioritizes safety and readiness in every aspect of our operations, offering specialized safety and rescue services to protect workers and facilities during high-risk projects. Our team is fully trained and equipped to handle confined space entry, technical rescues, and emergency response, ensuring that all tasks are conducted according to the highest safety standards. With expertise in non-entry, high-angle, and technical rescues, we support our clients in maintaining a secure work environment, giving them peace of mind and reliable support in even the most challenging conditions.",
    ],
    serviceGroups: [
      {
        title: "Safety is a Priority",
        items: [
          "Facility Audits and Inspections",
          "Fall Protection Systems and Implementation",
          "Non-Permit Required Confined Space Entry (NPRCS)",
          "General Training Programs",
          "Confined Space Rescue (Non-Entry and High Angle/Technical)",
        ],
      },
    ],
    sections: [
      {
        title: "Confined Space Rescue",
        paragraphs: [
          "Our Confined Space Rescue services are designed to provide fast, reliable support for workers in high-risk, restricted spaces such as tanks, silos, lift stations, and stormwater systems. Our team is trained to perform technical rescues in compliance with OSHA standards, ensuring that any incident within a confined space is handled with the utmost care and expertise. Equipped with specialized rescue equipment and experienced personnel, we’re prepared to respond quickly, minimizing risk and ensuring the safety of everyone involved. By offering on-site rescue support, RAS helps facilities maintain a secure work environment, providing peace of mind that expert help is immediately available when confined space challenges arise.",
        ],
        image: img("safety-rescue"),
      },
    ],
    cta: {
      text: "Choose Right Angle Solutions Inc.® to be your partner in safety operations for your facility. Schedule a consultation with our team to learn more about our expertise in safety and compliance.",
      label: "Schedule an Assessment",
    },
    images: {
      hero: img("safety-hero"),
      specialty: img("safety-specialty"),
      card: img("div-safety-card"),
      gallery: [img("safety-rescue"), img("div-safety-card"), img("safety-environmental-team")],
    },
    highlights: [
      "OSHA-compliant technical rescue",
      "Confined space entry supervision",
      "High-angle & non-entry rescue",
    ],
  },
  {
    slug: "fabrication-welding-and-erection",
    icon: {
      light: "/images/icons/fabrication-white.png",
      dark: "/images/icons/fabrication-blue.png",
    },
    path: "/divisions/fabrication-welding-and-erection",
    title: "Fabrication, Welding & Erection",
    shortTitle: "Fabrication & Welding",
    metaTitle: "Fabrication, Welding & Erection | Right Angle Solutions",
    metaDescription:
      "Full-service metal welding, fabrication, and erection building services to repair metal structures and assets.",
    heroText:
      "We offer reliable, precision-driven fabrication, welding, and erection services that scale from building and equipment erection to small scale prototyping, pipe fitting welding and beyond.",
    overview:
      "We offer full-service metal welding and fabrication services including building erection, prototyping, and general maintenance and repair of metal structures and assets. Various certified (AWS, ASME, API) and non-certified welding available as well as AWS CWI inspectors.",
    specialty: [
      "Right Angle Solutions Inc.® provides top-tier fabrication and welding services that embody our commitment to precision, safety, and adaptability. With expertise in custom metal fabrication, structural welding repairs and metal building erection. RAS offers both in-house and mobile services to better suit the needs of the project. Our team is uniquely suited to take on the most challenging of projects in the most challenging places!",
    ],
    serviceGroups: [
      {
        title: "Fabrication & Welding Services",
        items: [
          "Custom metal fabrication",
          "Structural steel, pipe and duct welding",
          "On-site welding repairs",
          "Underwater welding and repairs",
          "Metal reinforcement and retrofitting",
          "Assembly and erection of structural components",
          "Safety railing, barrier, staircase, and platform construction & installation",
          "CNC Plasma cutting",
          "Metal building erection",
          "Heavy equipment and machinery support fabrication",
        ],
      },
    ],
    sections: [
      {
        title: "Fabrication Services",
        paragraphs: [
          "We provide custom metalwork solutions designed to meet your unique structural and operational building needs. From creating specialized parts to reinforcing critical infrastructure, our team delivers high-quality, durable fabrication that can stand the test of time. We use top-grade materials and precise engineering to ensure each project meets stringent safety and performance standards, reducing long-term maintenance costs. With quick turnaround times and a commitment to excellence, our fabrication services offer reliable support for both planned projects and unexpected needs.",
        ],
        image: img("div-fabrication-card"),
      },
      {
        title: "Welding Services",
        paragraphs: [
          "We offer specialized, high-precision welding to support the structural integrity and functionality of critical facility components. Our skilled welders handle a wide range of projects, from minor repairs to complex installations, ensuring each weld meets rigorous safety and quality standards. We work with various materials and configurations to provide durable, reliable welding solutions that reduce the risk of future breakdowns and costly repairs. With a focus on safety and responsiveness, our team is equipped to address both scheduled maintenance and urgent welding needs, helping facilities run smoothly and efficiently.",
        ],
        image: img("fabrication-detail"),
      },
      {
        title: "Erection Services",
        paragraphs: [
          "Our erection services focus on safely and efficiently assembling and installing structural components to meet the specific needs of any facility project. Our team manages every phase of the erection process, from planning and material handling to precise assembly, ensuring that each structure is built to last and complies with all safety regulations. We understand the importance of timely and secure installations in minimizing disruption, which is why we prioritize streamlined processes and detailed oversight on every project. With our experience and commitment to quality, RAS provides dependable erection services that enhance structural stability and help facilities operate with confidence.",
        ],
        image: img("construction-tall"),
      },
    ],
    cta: {
      text: "Ensure the safety and integrity of your fabrication, welding and erection projects, partner with Right Angle Solutions Inc.®. Fill out our contact form to discuss your next project with us!",
      label: "Contact Us",
    },
    images: {
      hero: img("fabrication-hero"),
      specialty: img("fabrication-specialty"),
      card: img("div-fabrication-card"),
      gallery: [img("fabrication-detail"), img("div-fabrication-card"), img("construction-tall")],
    },
    highlights: [
      "AWS, ASME & API certified welding",
      "AWS CWI inspectors",
      "In-house & mobile services",
    ],
  },
  {
    slug: "amusement-park-novel-venue-services",
    icon: { light: "/images/icons/amusement-white.png", dark: "/images/icons/amusement-blue.png" },
    path: "/divisions/amusement-park-novel-venue-services",
    title: "Amusement Park & Novel Venue Services",
    shortTitle: "Amusement & Novel Venues",
    metaTitle: "Amusement Park & Venue Services | Right Angle Solutions",
    metaDescription:
      "Tailored maintenance, construction, and facility upgrades for amusement parks and venues—safe, attractive, functional spaces for guests and staff.",
    heroText:
      "Tailored maintenance, construction, and facility upgrades for amusement parks, ensuring safe, attractive, and functional spaces for guests and staff.",
    overview:
      "We provide a tailored suite of services designed specifically to meet the unique and challenging requirements of customer centric amusement parks and venues, focused on mitigating the impact of projects and maintenance on your guests’ experience. With a 35-year track record in this capacity, RAS remains the clear choice as a long-term partner.",
    specialty: [
      "Your park or venue is unique—and the programs and team that support it should be, too. Don’t settle for mediocrity when it comes to the level of service your facility deserves and your guests expect.",
      "Right Angle Solutions Inc.® (RAS) provides comprehensive services tailored specifically to the distinct needs of amusement parks and specialty venues. From large-scale facility refreshes and improvement projects to specialized trade work, RAS ensures that buildings and guest areas are safe, updated, compliant, and aligned with your venue’s standards. With a strong focus on safety, functionality, and visual appeal, we deliver reliable solutions that enhance the guest experience and help your operations run smoothly.",
    ],
    serviceGroups: [
      {
        title: "Our Services",
        items: [
          "Overall facility maintenance programs and execution",
          "Water attraction maintenance, safety and operations",
          "Facility and attraction construction, renovation and maintenance",
          "Parking lot engineering, construction and maintenance",
          "Environmental program formatting, planning and execution",
        ],
      },
    ],
    sections: [],
    cta: {
      text: "Ready to elevate your park or venue? Contact us today to discuss how Right Angle Solutions Inc.® can support your next project or on-going maintenance needs.",
      label: "Contact Us",
    },
    images: {
      hero: img("about-banner"),
      specialty: img("amusement-specialty"),
      card: img("div-amusement-card"),
      gallery: [img("amusement-specialty"), img("about-banner"), img("facility-maintenance-8")],
    },
    highlights: ["35-year track record", "Guest-first scheduling", "Water attractions & parking"],
  },
];

export const divisionBySlug = Object.fromEntries(
  divisions.map((division) => [division.slug, division]),
) as Record<string, Division>;

/** Looks up a division by slug; throws at module load if the slug is mistyped. */
export function getDivision(slug: string): Division {
  const division = divisionBySlug[slug];
  if (!division) throw new Error(`Unknown division slug: ${slug}`);
  return division;
}

export const certifications = [
  { name: "National Safety Council", image: "/images/logos/cert-nsc.png" },
  { name: "TWIC", image: "/images/logos/cert-twic.png" },
  { name: "ISN", image: "/images/logos/cert-isn.png" },
  { name: "BCSP", image: "/images/logos/cert-bcsp.png" },
];

export const searchItems: { title: string; description: string; path: SitePath }[] = [
  { title: "Home", description: "People. Solutions. A stronger tomorrow.", path: "/" },
  {
    title: "Who We Are",
    description: "Our mission, 15-year legacy, values, leadership, and community.",
    path: "/about-us",
  },
  {
    title: "Why Choose Us",
    description: "Coast to coast services, safety, registrations, industries, and testimonials.",
    path: "/why-choose-us",
  },
  {
    title: "Divisions Overview",
    description: "All six specialized RAS divisions.",
    path: "/divisions",
  },
  ...divisions.map((division) => ({
    title: division.title,
    description: division.heroText,
    path: division.path as SitePath,
  })),
  {
    title: "Contact",
    description:
      "Corporate headquarters, regional offices, 24-hour emergency service, and careers.",
    path: "/contact",
  },
  {
    title: "Privacy Policy",
    description: "How RAS handles your information.",
    path: "/privacy-policy",
  },
  {
    title: "Terms & Conditions",
    description: "Terms governing use of this website.",
    path: "/terms-conditions",
  },
  {
    title: "Site Map",
    description: "Every page on the Right Angle Solutions website.",
    path: "/site-map",
  },
];

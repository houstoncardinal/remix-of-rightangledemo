import governmentImage from "@/assets/ras-government.webp.asset.json";

export const SERVICE_REQUEST_URL =
  "https://clienthub.getjobber.com/client_hubs/8d2bd3bf-6d2b-4907-80a4-3cd808e2abe4/public/work_request/new?source=social_media";
export const CAREERS_URL = "https://www.indeed.com/cmp/Right-Angle-Solutions,-Inc";
export const REVIEW_URL =
  "https://www.google.com/search?q=Right+Angle+Solutions,+Inc+Reviews";
export const CONTACT_EMAIL = "service@rightanglesolutionsinc.com";
export const EMERGENCY_PHONE = "(855) 218-0440";
export const OFFICE_PHONE = "(951) 934-3081";
export const HEADQUARTERS = "3818 E Coronado Street, Ste 100, Anaheim, CA 92807";
export const MAP_URL =
  "https://www.google.com/maps/search/?api=1&query=3818+E+Coronado+Street+Ste+100+Anaheim+CA+92807";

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
  | DivisionPath;

export type DivisionSection = {
  title: string;
  paragraphs: string[];
  bullets?: string[];
};

export type Division = {
  slug: string;
  path: DivisionPath;
  title: string;
  shortTitle: string;
  summary: string;
  overview: string;
  specialty: string[];
  heroImage: string;
  cardImage: string;
  servicesTitle: string;
  services: string[];
  sections: DivisionSection[];
  cta: string;
  ctaLabel: string;
};

export const divisions: Division[] = [
  {
    slug: "facility-maintenance-and-construction",
    path: "/divisions/facility-maintenance-and-construction",
    title: "Facility Maintenance & Construction",
    shortTitle: "Facility Maintenance",
    summary:
      "Your trusted resource for 24/7 emergency services, planned projects, facility maintenance, and preventive solutions—all backed by exceptional workmanship, strong business ethics, and a world-class safety program.",
    overview:
      "One accountable partner for 24/7 turnkey emergency services, planned projects, regulatory compliance, and preventive maintenance.",
    specialty: [
      "Right Angle Solutions Inc.® (RAS) is a full-service, multi-faceted contractor offering nationwide services to select Fortune 50, 100, and 500 clients, as well as local, state, and federal government agencies.",
      "RAS is dedicated to delivering high-quality projects on time, emphasizing attention to detail, operational efficiency, and safety. Each project is approached with a spirit of partnership, with RAS collaborating closely with project management teams to meet—and exceed—expectations in all aspects of execution.",
    ],
    heroImage:
      "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/Ware-Construciton-2-scaled-1-1920x1440.webp",
    cardImage:
      "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/Division-Facility-Main-1.webp",
    servicesTitle: "Turnkey Facility Services",
    services: [
      "Plumbing, electrical, HVAC, millworks, roofing, parking lots, and concrete",
      "Turnkey facility construction and improvements",
      "Water-related infrastructure: domestic, sanitary, storm, and natural waterways",
      "OSHA-regulated confined space projects",
      "EPA, MSHA, DOT, and DOD environmental compliance projects",
      "Structural welding and fabrication",
      "Emergency and disaster response",
      "Numerous service-line verticals for self-performing capabilities",
    ],
    sections: [
      {
        title: "Facility Maintenance Programs",
        paragraphs: [
          "RAS works with you and your team to establish systems and procedures that maximize your facilities and assets.",
        ],
        bullets: [
          "Preventive maintenance schedules and planning",
          "Life cycle and predictive failure analysis",
          "Capital investment strategies",
          "Expense spend reduction",
          "Financial planning and forecasting",
          "Executive-level summaries and communications",
        ],
      },
      {
        title: "Preventive Maintenance Services",
        paragraphs: [
          "Our team provides customized, time-proven preventive maintenance programs that keep your building running efficiently while proactively addressing plumbing, electrical, mechanical, and environmental needs. On-call staff and a 24/7 emergency response team support your facility whenever needs arise.",
        ],
      },
      {
        title: "Confined Space Entry Projects",
        paragraphs: [
          "RAS offers comprehensive confined space entry services for hazardous work environments. Our trained professionals handle tanks, silos, sewage lift stations, and stormwater systems with full OSHA compliance. From cleaning and inspections to decontamination and repairs, we provide permit-required and non-permit-required entry capabilities as well as on-site rescue support.",
        ],
      },
      {
        title: "Facility Repair & Operations",
        paragraphs: [
          "The RAS team keeps your facility in optimal condition through maintenance and repairs based on manufacturer and industry standards. Customized plans reflect your site’s needs, budget, and operational requirements, with services available on a planned or emergency basis.",
          "RAS partners with your organization to combine your facility knowledge with the programs and processes we implement across numerous business lines, helping your facility operate at peak efficiency while maintaining financial viability and longevity.",
        ],
        bullets: [
          "Plumbing, electrical, mechanical (HVAC), and fire/life safety",
          "Structural, mechanical, hydraulic, civil, and electrical engineering",
          "Asphalt, parking lots, concrete, masonry, earthwork, and excavation",
          "Dock equipment, doors, windows, drywall, paint, fencing, and gates",
          "Flood response, remediation, and water/mold mitigation",
        ],
      },
      {
        title: "New Construction & Tenant Improvements",
        paragraphs: [
          "We provide a full range of tenant improvement construction services for commercial, industrial, and retail spaces. From entitlement and engineering to architecture, permitting, and construction, our skilled team supports every phase with a strong focus on safety, timeliness, and budget adherence.",
        ],
      },
    ],
    cta: "Interested in partnering with RAS as your turnkey facility maintenance resource? Schedule a consultation with our team.",
    ctaLabel: "Schedule a consultation",
  },
  {
    slug: "water-infrastructure",
    path: "/divisions/water-infrastructure",
    title: "Water Infrastructure",
    shortTitle: "Water Infrastructure",
    summary:
      "Comprehensive water infrastructure services that keep your facility compliant, efficient, and protected from costly disruptions.",
    overview:
      "Construction, inspection, operation, maintenance, and rehabilitation for essential water systems.",
    specialty: [
      "Right Angle Solutions Inc.® (RAS) offers a full spectrum of water infrastructure services designed to help facilities manage, maintain, and optimize essential systems for reliable operation and regulatory compliance. From stormwater and wastewater management to pipeline maintenance, drainage systems, and lift station repair, our team provides end-to-end support for immediate challenges and long-term sustainability goals.",
      "Using advanced inspection technologies such as CCTV pipeline inspection and hydro-jetting, we proactively identify and resolve issues before they escalate—minimizing costly disruptions, downtime, and environmental compliance risks.",
    ],
    heroImage:
      "https://www.rightanglesolutionsinc.com/wp-content/uploads/2025/05/water-3.png",
    cardImage:
      "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/water-construction-1-scaled-1.webp",
    servicesTitle: "Pipeline Maintenance & Repair",
    services: [
      "Clean Water Act / NPDES stormwater compliance (SWPPP)",
      "Fats, oil, and grease (FOG) compliance",
      "CCTV pipeline inspection and hydro-jetting",
      "Drainage systems and lift station repair",
      "Pipe fitting, welding, epoxy coatings, and slip lining (CIPP)",
      "Infrastructure rehabilitation and preventive maintenance",
    ],
    sections: [
      {
        title: "Pipe Repair Solutions",
        paragraphs: [
          "RAS specializes in repairing and maintaining PVC, ABS, steel, stainless steel, transite, and cast iron pipe. Our team handles pipe fitting, welding, epoxy coatings, and slip lining (CIPP) to deliver durable, minimally disruptive repairs tailored to each system.",
        ],
      },
      {
        title: "Stormwater & Wastewater Compliance",
        paragraphs: [
          "Proper management of stormwater and wastewater is essential for environmental compliance and operational safety. RAS brings specialized expertise in wastewater discharge, stormwater system maintenance, and regulatory documentation to keep your facility aligned with the Clean Water Act, NPDES, and local permits. Our services help avoid costly penalties and keep water systems operating sustainably and securely.",
        ],
      },
    ],
    cta: "Need expertise to support the construction, inspection, or operation of your facility’s water systems? Talk with our team.",
    ctaLabel: "Discuss your water systems",
  },
  {
    slug: "environmental-services",
    path: "/divisions/environmental-services",
    title: "Environmental Services",
    shortTitle: "Environmental Services",
    summary:
      "Expert solutions in wastewater management, stormwater systems, sustainable practices, and biohazardous risk mitigation that help facilities maintain compliance with evolving regulations.",
    overview:
      "Environmental compliance, wastewater and stormwater expertise, emergency response, and biohazard remediation.",
    specialty: [
      "Right Angle Solutions, Inc.®’s Environmental Services provides comprehensive support for facilities managing complex state and federal regulatory requirements for material management, transportation, and spill-response mitigation.",
      "Our team handles hazardous and non-hazardous materials and wastes, ensuring safe and compliant programs that protect personnel and the environment. From biohazard remediation and industrial waste disposal to wastewater system maintenance, RAS offers tailored solutions that keep facilities safe, efficient, and compliant.",
    ],
    heroImage:
      "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/Enviroment-1-scaled-1-1920x1440.webp",
    cardImage:
      "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/iStock-1711393043-scaled.jpg",
    servicesTitle: "Environmental Services",
    services: [
      "Clean Water Act NPDES (stormwater)",
      "Fats, oils, and grease (FOG) programs",
      "Industrial wastewater discharge",
      "Site surveys",
      "Water use, reuse, and conservation",
      "Emergency response",
      "Air compliance programs",
      "Trauma scene, hoarding, and biohazardous response",
      "Hazardous material spill response and mitigation",
    ],
    sections: [
      {
        title: "Biohazard Remediation",
        paragraphs: [
          "RAS provides essential support for facilities managing hazardous biological materials, including trauma and crime scene cleanup, hoarding, and mold remediation. Through comprehensive site surveys, our team assesses the hazard, plans safe remediation, and communicates effectively with your leadership and regulatory agencies.",
        ],
      },
      {
        title: "Wastewater Management",
        paragraphs: [
          "We help facilities manage industrial wastewater discharge while maintaining compliance with Clean Water Act and NPDES stormwater regulations. Our team identifies discharge sources, develops effective management strategies, and supports water use optimization, reuse, and conservation—reducing waste and advancing sustainable operations.",
        ],
      },
    ],
    cta: "Let us provide tailored solutions for your environmental and disposal needs. Schedule a call with our team today.",
    ctaLabel: "Schedule a call",
  },
  {
    slug: "safety-rescue",
    path: "/divisions/safety-rescue",
    title: "Safety & Rescue",
    shortTitle: "Safety & Rescue",
    summary:
      "We proactively navigate ever-changing safety regulations, partnering with stakeholders to ensure compliance and drive practical, impactful changes that benefit your operation and bottom line.",
    overview:
      "Confined space rescue, facility audits, fall protection, training, and emergency readiness for high-risk work.",
    specialty: [
      "Right Angle Solutions Inc.® prioritizes safety and readiness in every aspect of our operations, offering specialized safety and rescue services to protect workers and facilities during high-risk projects.",
      "Our fully trained and equipped team handles confined space entry, technical rescues, and emergency response according to exacting safety standards. With expertise in non-entry, high-angle, and technical rescues, we help clients maintain a secure work environment in challenging conditions.",
    ],
    heroImage:
      "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/Facility-Main-4-scaled-1-1920x1440.webp",
    cardImage:
      "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/Safety-5.webp",
    servicesTitle: "Safety Is a Priority",
    services: [
      "Facility audits and inspections",
      "Fall protection systems and implementation",
      "Non-permit-required confined space entry (NPRCS)",
      "General training programs",
      "Confined space rescue: non-entry and high-angle/technical",
    ],
    sections: [
      {
        title: "Confined Space Rescue",
        paragraphs: [
          "Our confined space rescue services provide fast, reliable support for workers in tanks, silos, lift stations, stormwater systems, and other restricted spaces. Our team performs technical rescues in compliance with OSHA standards, using specialized equipment and experienced personnel to minimize risk. On-site rescue support gives facilities peace of mind that expert help is immediately available.",
        ],
      },
    ],
    cta: "Choose RAS as your partner in facility safety operations. Schedule a consultation to learn more about our safety and compliance expertise.",
    ctaLabel: "Schedule an assessment",
  },
  {
    slug: "fabrication-welding-and-erection",
    path: "/divisions/fabrication-welding-and-erection",
    title: "Fabrication, Welding & Erection",
    shortTitle: "Fabrication & Welding",
    summary:
      "Reliable, precision-driven fabrication, welding, and erection services that scale from building and equipment erection to prototyping, pipe fitting, welding, and beyond.",
    overview:
      "Custom metal fabrication, structural welding, repairs, and erection—in-house, mobile, and in challenging environments.",
    specialty: [
      "Right Angle Solutions Inc.® provides top-tier fabrication and welding services that embody our commitment to precision, safety, and adaptability. With expertise in custom metal fabrication, structural welding repairs, and metal building erection, RAS offers both in-house and mobile services to suit the project.",
      "Our team is uniquely suited to take on challenging projects in challenging places.",
    ],
    heroImage:
      "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/welding-1-scaled-1.webp",
    cardImage:
      "https://www.rightanglesolutionsinc.com/wp-content/uploads/2025/05/Welding-1-scaled.jpg",
    servicesTitle: "Fabrication & Welding Services",
    services: [
      "Custom metal fabrication",
      "Structural steel, pipe, and duct welding",
      "On-site and underwater welding repairs",
      "Metal reinforcement and retrofitting",
      "Assembly and erection of structural components",
      "Safety railings, barriers, staircases, and platforms",
      "CNC plasma cutting and metal building erection",
      "Heavy equipment and machinery support fabrication",
    ],
    sections: [
      {
        title: "Fabrication Services",
        paragraphs: [
          "We provide custom metalwork designed for your structural and operational needs, from specialized parts to critical infrastructure reinforcement. Top-grade materials and precise engineering help each project meet stringent safety and performance standards while reducing long-term maintenance costs.",
        ],
      },
      {
        title: "Welding Services",
        paragraphs: [
          "Our skilled welders handle projects ranging from minor repairs to complex installations across various materials and configurations. Durable, reliable welding solutions reduce the risk of future breakdowns and costly repairs, with support for both scheduled maintenance and urgent needs.",
        ],
      },
      {
        title: "Erection Services",
        paragraphs: [
          "Our team manages every phase of erection, from planning and material handling to precise assembly. Streamlined processes and detailed oversight support timely, secure installations that minimize disruption, enhance structural stability, and comply with safety regulations.",
        ],
      },
    ],
    cta: "Ensure the safety and integrity of your next fabrication, welding, or erection project by partnering with RAS.",
    ctaLabel: "Discuss your next project",
  },
  {
    slug: "amusement-park-novel-venue-services",
    path: "/divisions/amusement-park-novel-venue-services",
    title: "Amusement Park & Novel Venue Services",
    shortTitle: "Amusement & Novel Venues",
    summary:
      "Tailored maintenance, construction, and facility upgrades for amusement parks, ensuring safe, attractive, and functional spaces for guests and staff.",
    overview:
      "Specialized facility programs and project execution that protect the guest experience at parks and unique venues.",
    specialty: [
      "Your park or venue is unique—and the programs and team that support it should be, too. Don’t settle for mediocrity when it comes to the service your facility deserves and your guests expect.",
      "Right Angle Solutions Inc.® (RAS) provides comprehensive services tailored to the distinct needs of amusement parks and specialty venues. From large-scale facility refreshes and improvements to specialized trade work, RAS keeps buildings and guest areas safe, updated, compliant, and aligned with your venue’s standards. Our focus on safety, functionality, and visual appeal enhances the guest experience and supports smooth operations.",
    ],
    heroImage:
      "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/iStock-2167364663-1920x1438.jpg",
    cardImage:
      "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/iStock-1350411129-scaled.jpg",
    servicesTitle: "Our Services",
    services: [
      "Overall facility maintenance programs and execution",
      "Water attraction maintenance, safety, and operations",
      "Facility and attraction construction, renovation, and maintenance",
      "Parking lot engineering, construction, and maintenance",
      "Environmental program formatting, planning, and execution",
    ],
    sections: [],
    cta: "Ready to elevate your park or venue? Contact us to discuss support for your next project or ongoing maintenance needs.",
    ctaLabel: "Elevate your venue",
  },
];

export const divisionBySlug = Object.fromEntries(
  divisions.map((division) => [division.slug, division]),
) as Record<string, Division>;

export const markets = [
  {
    title: "Commercial & Industrial",
    description: "Integrated facility solutions for demanding, always-on operations.",
    image:
      "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/iStock-1711393043-scaled.jpg",
  },
  {
    title: "Government & Defense",
    description: "Accountable execution for mission-critical public-sector facilities.",
    image: governmentImage.url,
  },
  {
    title: "Infrastructure & Utilities",
    description: "Resilient systems, regulatory expertise, and rapid field response.",
    image:
      "https://www.rightanglesolutionsinc.com/wp-content/uploads/2025/05/water-3.png",
  },
];

export const values = [
  {
    title: "Serve with Consistency",
    text: "Dependable, high-quality service every time. We stand behind our work, complete projects right the first time, and give our partners the confidence that comes from consistent performance.",
  },
  {
    title: "Act with Integrity",
    text: "Honesty, transparency, and fair, accurate pricing create a no-surprises experience. We focus on exceptional value and trust that lasts beyond a single project.",
  },
  {
    title: "Deliver with Assurance of Safety",
    text: "The safety of our team, partners, and the public is paramount. Through training, education, communication, and reinforcement, our professional teams work to reduce risk every day.",
  },
  {
    title: "Cultivate Lasting Relationships",
    text: "We build common connections and goals, learn your organization, and work toward lasting partnerships that span careers—not just projects.",
  },
];

export const industries = [
  "Warehousing & Logistics",
  "Local, State & Federal Government",
  "Automotive Manufacturing",
  "Commercial & Industrial",
  "Aerospace & Defense",
  "Retail Facilities",
  "Hospitality",
  "Amusement & Novel Venues",
  "Commercial Fleet Repair & Service Centers",
];

export const testimonials = [
  {
    quote:
      "RAS has been a vital partner to our business for over 15 years. There hasn’t been an instance that they have not performed to the highest degree possible.",
    name: "Tom J.",
    role: "VP of Operations | Defense Contractor",
  },
  {
    quote:
      "Working with Right Angle Solutions has become like working with an internal department of our company, except they function with an agility and efficiency that we do not possess. They continue to innovate and provide solutions to problems almost daily.",
    name: "Rudy P.",
    role: "Director of Facilities | EV Vehicle Manufacturing",
  },
  {
    quote:
      "Not the cheapest, but by far the most professional and dedicated team we have found to date. The services they provide far outweigh the direct costs. They operate as partners and not simply contractors. A++.",
    name: "William A.",
    role: "Senior Sourcing Specialist III | North American Amusement Parks",
  },
  {
    quote:
      "I wholeheartedly recommend RAS for their 25 years of exceptional service, consistently delivering innovative, cost-effective solutions and a comprehensive approach to stormwater, wastewater, and infrastructure challenges.",
    name: "Glenn R.",
    role: "President / CEO | Environmental Technologies",
  },
];

export const certifications = [
  {
    name: "National Safety Council",
    image:
      "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/National-Safety-Councal.png",
  },
  {
    name: "TWIC",
    image: "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/TWIC.png",
  },
  {
    name: "ISN",
    image: "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/ISN.png",
  },
  {
    name: "BCSP",
    image: "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/BCSP.png",
  },
];

export const offices = [
  {
    name: "Corporate Headquarters",
    detail: HEADQUARTERS,
    href: MAP_URL,
  },
  {
    name: "Southeast Regional Office",
    detail: "Licensed to serve GA, FL, SC, TN, KY, VA, AR, and LA",
  },
  {
    name: "West Regional Office",
    detail: "Licensed to serve WA, OR, CA, NV, UT, ID, and MT",
  },
  { name: "Southwest Regional Office", detail: "Licensed to serve NM and TX" },
  { name: "Midwest Regional Office", detail: "Licensed to serve NE" },
  { name: "Northeast Regional Office", detail: "Licensed to serve MD and PA" },
];

export const searchItems: { title: string; description: string; path: SitePath }[] = [
  {
    title: "Home",
    description: "Integrated facility, construction, technical, and workforce solutions.",
    path: "/",
  },
  {
    title: "Who We Are",
    description: "Our mission, values, leadership, and community involvement.",
    path: "/about-us",
  },
  {
    title: "Why Choose Us",
    description: "Nationwide coverage, safety credentials, industries, and testimonials.",
    path: "/why-choose-us",
  },
  {
    title: "Divisions Overview",
    description: "Explore all six specialized RAS divisions.",
    path: "/divisions",
  },
  ...divisions.map((division) => ({
    title: division.title,
    description: division.overview,
    path: division.path as SitePath,
  })),
  {
    title: "Contact",
    description: "Regional offices, emergency service, and service requests.",
    path: "/contact",
  },
  {
    title: "Privacy Policy",
    description: "How RAS handles website and personal information.",
    path: "/privacy-policy",
  },
  {
    title: "Terms & Conditions",
    description: "Terms governing use of the RAS website.",
    path: "/terms-conditions",
  },
];

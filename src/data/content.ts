/**
 * Page copy transcribed verbatim from https://www.rightanglesolutionsinc.com/
 * (Home, About Us, Why Choose Us, Contact, Privacy Policy, Terms & Conditions).
 */
import {
  CONTACT_EMAIL,
  EMERGENCY_PHONE,
  EMERGENCY_TEL,
  HEADQUARTERS_LINES,
  INFO_EMAIL,
  MAP_URL,
  OFFICE_PHONE,
  OFFICE_TEL,
  mapsUrl,
} from "./contact";

const img = (name: string) => `/images/ras/${name}.jpg`;

/* ----------------------------------------------------------------- Home -- */

export const servicePartnerCta = {
  title: "Partner with RAS.",
  home: "Complex challenges deserve one accountable partner. Let’s talk about what your operation needs next.",
  about:
    "Ready for a partner that shows up? Let’s talk about your facilities, your goals, and what’s next.",
  why: "Licensed, bonded, insured—and built for the long term. Let’s talk about what your operation needs next.",
  divisions:
    "Six divisions. One relationship. Let’s talk about the capabilities your operation needs.",
};

/* ---------------------------------------------------------------- About -- */

export const about = {
  eyebrow: "About RAS",
  title: "More than a contractor. A long-term partner.",
  mission:
    "Right Angle Solutions delivers integrated construction, technical services, and workforce solutions to the most demanding commercial, industrial, and government organizations—with one accountable partner behind every result.",
  legacy: {
    title: "Built for the long haul.",
    paragraphs: [
      "In a world driven by short-term gains, RAS stands apart. For more than two decades we’ve invested in long-term stability—in our team, our finances, and our operations—so we’re here for you today, tomorrow, and well into the future.",
      "Challenging environments. High expectations. Critical outcomes. That’s where we deliver—and why our partners stay with us across careers, not just projects.",
    ],
  },
  leader: {
    eyebrow: "CEO",
    name: "Duane E. Cook",
    bio: "Duane Cook, founder of Right Angle Solutions Inc.®, is a seasoned leader in facilities management who established the company with a steadfast commitment to integrity, safety, and practical solutions. Beginning with a hands-on approach, Duane developed RAS into the trusted “easy button” for clients, emphasizing long-term partnerships over quick transactions. Known for his transparency and dedication, he ensures every project meets the highest standards without overcharging, positioning RAS as a reliable partner in the commercial and industrial sectors. His commitment to understanding and aligning with partners’ goals has earned him respect in the industry for his straightforward, results-driven approach and dedication to fostering lasting collaborations.",
  },
  community: {
    eyebrow: "Giving back",
    title: "A stronger tomorrow, together.",
    paragraphs: [
      "There is no greater duty than supporting the people and organizations who enrich our communities. RAS reinvests in our hometowns—financially and with our time and energy—and salutes those on the front line making our world a little better and a lot more hopeful.",
      "We encourage our partners, employees, suppliers, friends, and families to get involved with the organizations they care about.",
    ],
    closing: "Together, we make a difference.",
  },
  images: {
    hero: "/images/field/site-briefing-team.jpg",
    legacy: img("footer-partner"),
    leadership: img("about-dark"),
  },
};

export const values = [
  {
    title: "Serve with Consistency",
    text: "Dependable, high-quality work every time—done right the first time. And if we ever fall short, we make it right and stand behind our work. Consistency builds trust, and there is no substitute for quality.",
  },
  {
    title: "Act with Integrity",
    text: "Honesty and transparency in everything we do, including fair, accurate pricing. We may not always be the lowest cost, but we always deliver exceptional value and a “no surprises” experience.",
  },
  {
    title: "Deliver with Assurance of Safety",
    text: "The safety of our team, our partners, and the public is paramount. Through training, communication, and reinforcement, we reduce risk in everything we do—because our goal is for everyone to go home healthy and safe.",
  },
  {
    title: "Cultivate Lasting Relationships",
    text: "People make everything possible. We take the time to understand you, your goals, and your organization—then work toward them together. We build partnerships that last across careers, not just projects.",
  },
];

export const communityPartners = [
  {
    name: "Disney VoluntEARS",
    image: "/images/logos/community-disney-voluntears.png",
    href: "https://disneyconnect.com/disneyland/our-impact/disney-voluntears/",
  },
  {
    name: "Feeding America",
    image: "/images/logos/community-feeding-america.png",
    href: "https://www.feedingamerica.org/",
  },
  {
    name: "Habitat for Humanity of Hall County",
    image: "/images/logos/community-habitat-hall-county.png",
    href: "https://www.habitat.org/",
  },
  {
    name: "St. Jude Children’s Research Hospital",
    image: "/images/logos/community-st-jude.png",
    href: "https://www.stjude.org/",
  },
  {
    name: "Waterkeeper Alliance",
    image: "/images/logos/community-waterkeeper.png",
    href: "https://waterkeeper.org/",
  },
  { name: "KUSC", image: "/images/logos/community-kusc.png", href: "https://www.kusc.org/" },
  {
    name: "Wounded Warrior Project",
    image: "/images/logos/community-wounded-warrior.png",
    href: "https://www.woundedwarriorproject.org/",
  },
];

/* -------------------------------------------------------- Why Choose Us -- */

export const why = {
  eyebrow: "Why choose RAS",
  title: "One accountable partner.",
  text: "Licensed, bonded, and insured beyond regulatory requirements—with the people, expertise, and execution to deliver complex work anywhere in the country.",
  label: "Partner with RAS",
  coast: {
    title: "Nationwide reach. Rapid response.",
    text: "A skilled, agile team with field offices across the country—known for rapid response and unwavering reliability wherever our partners need us.",
  },
  safety: {
    eyebrow: "Safety first",
    title: "Everyone goes home safe.",
    text: "We are licensed, bonded, and insured beyond all regulatory requirements. As our partner, you can always expect professional, uniformed, trained team members on site with modern equipment—every day.",
    registrationsTitle: "Regulatory and Compliance Registration Numbers",
    promise: "Delivered with assurance of safety.",
  },
  industries: {
    title: "Industries we serve",
    text: "From logistics hubs to government facilities, our trained teams deliver high-quality results across nine industries—whatever the task at hand.",
  },
  testimonials: {
    eyebrow: "Partner perspectives",
    title: "Trusted by industry leaders.",
    text: "We act with integrity, honesty, and transparency—and our partners notice. Here’s what they say.",
  },
  images: {
    hero: "/images/field/crew-sunrise-equipment.jpg",
    map: "/images/ras/ras-coverage-map.png",
    safety: img("safety-priority"),
    industries: img("warehouse-construction"),
  },
};

export const industries = [
  "Warehousing & Logistics",
  "Local, State and Federal Government",
  "Automotive Manufacturing",
  "Commercial & Industrial",
  "Aerospace & Defense",
  "Retail Facilities",
  "Hospitality",
  "Amusement & Novel Venues",
  "Commercial Fleet Repair & Service Centers",
];

/** Reproduced exactly as published on the original site. */
export const testimonials = [
  {
    name: "Tom J.",
    role: "VP of Operations | Defense Contractor",
    quote:
      "RAS has been a vital partner to our business for over 15 years. There hasn’t been an instance that they have not performed to the highest degree possible.",
  },
  {
    name: "Rudy P.",
    role: "Director of Facilities | EV Vehicle Manufacturing",
    quote:
      "Working with Right Angle Solutions has become like working with an internal department of our company, except the function with agility and an efficiency that we do not possess. They continue to innovate and provide solutions to problems almost daily.",
  },
  {
    name: "William A.",
    role: "Senior Sourcing Specialist III | North American Amusement Park(s)",
    quote:
      "Not the cheapest, but by far the most professional and dedicated team we have found to date. The services they provide far outweigh the direct costs. They operate as Partners and not simply contractors. A++.",
  },
  {
    name: "Glenn R.",
    role: "President / CEO | Environmental Technologies",
    quote:
      "I wholeheartedly recommend RAS for their 25 years of exceptional service, consistently delivering innovative, cost-effective solutions and a comprehensive approach to stormwater, wastewater, and infrastructure challenges.",
  },
];

export const supplierPartners = [
  { name: "LVT", image: "/images/logos/partner-lvt.svg", href: "https://www.lvt.com/" },
  {
    name: "Renegade Steel Buildings",
    image: "/images/logos/partner-renegade-steel.png",
    href: "https://renegadesteelbuildings.com/",
  },
  {
    name: "Fire Research",
    image: "/images/logos/partner-fire-research.png",
    href: "https://fireresearch.com/",
    dark: true,
  },
  {
    name: "Rite-Hite",
    image: "/images/logos/partner-rite-hite.png",
    href: "https://www.ritehite.com/en/am",
  },
  {
    name: "Beacon Technology",
    image: "/images/logos/partner-beacon.png",
    href: "http://www.beacontechnology.com/",
  },
  {
    name: "Patterson Fans",
    image: "/images/logos/partner-patterson-fans.png",
    href: "https://www.pattersonfan.com/",
    dark: true,
  },
  {
    name: "Bluff Manufacturing",
    image: "/images/logos/partner-bluff-manufacturing.png",
    href: "https://bluffmanufacturing.com/",
  },
];

/* -------------------------------------------------------------- Contact -- */

export const contact = {
  eyebrow: "Contact",
  title: "How can we help you?",
  emergency: {
    kicker: `Get help now: ${EMERGENCY_PHONE}`,
    title: "24-Hour Emergency Service",
    label: "Request Service",
  },
  careers: {
    title: "Join Our Team",
    text: "If you’re interested in joining our team, explore our current job openings.",
    label: "Apply Now",
  },
  images: {
    hero: "/images/field/ras-fleet.jpg",
    map: "/images/ras/ras-coverage-map.png",
    emergency: img("environment-crew"),
    careers: "/images/field/crew-briefing-sunrise.jpg",
  },
};

export type Office = {
  name: string;
  /** "Corporate office", "Southeast field office", … */
  region: string;
  city: string;
  state: string;
  stateName: string;
  lines: string[];
  href: string;
  /** Marker position on the coverage map (percent of the map image). */
  map: { x: number; y: number };
};

const mapsSearch = mapsUrl;

/** RAS offices: the California corporate office and the field offices, in client-supplied order. */
export const offices: Office[] = [
  {
    name: "Corporate Office",
    region: "Corporate office",
    city: "Anaheim",
    state: "CA",
    stateName: "California",
    lines: [...HEADQUARTERS_LINES],
    href: MAP_URL,
    map: { x: 10.5, y: 64.3 },
  },
  {
    name: "Twin Falls, ID",
    region: "West field office",
    city: "Twin Falls",
    state: "ID",
    stateName: "Idaho",
    lines: ["Twin Falls, ID"],
    href: mapsSearch("Twin Falls, ID"),
    map: { x: 19.1, y: 30.4 },
  },
  {
    name: "Gainesville, GA",
    region: "Southeast field office",
    city: "Gainesville",
    state: "GA",
    stateName: "Georgia",
    lines: ["Gainesville, GA"],
    href: mapsSearch("Gainesville, GA"),
    map: { x: 76.8, y: 64.5 },
  },
  {
    name: "Winter Haven, FL",
    region: "Southeast field office",
    city: "Winter Haven",
    state: "FL",
    stateName: "Florida",
    lines: ["Winter Haven, FL"],
    href: mapsSearch("Winter Haven, FL"),
    map: { x: 83.3, y: 86.3 },
  },
  {
    name: "Dallas, TX",
    region: "Southwest field office",
    city: "Dallas",
    state: "TX",
    stateName: "Texas",
    lines: ["Dallas, TX"],
    href: mapsSearch("Dallas, TX"),
    map: { x: 51.2, y: 71.2 },
  },
];

export const fieldOffices = offices.slice(1);

export type ServiceRegion = {
  id: string;
  /** As published, e.g. "West Regional Office". */
  name: string;
  short: string;
  /** States the region serves. */
  states: string[];
  /** Offices (by `Office.name`) located in the region. */
  offices: string[];
};

/**
 * The corporate headquarters and the five regional offices with the states
 * each serves (as published on rightanglesolutionsinc.com),
 * merged with the client's field offices — each placed in the region its
 * state belongs to.
 */
export const serviceRegions: ServiceRegion[] = [
  {
    id: "corporate",
    name: "Corporate Headquarters",
    short: "Corporate",
    states: ["CA"],
    offices: ["Corporate Office"],
  },
  {
    id: "west",
    name: "West Regional Office",
    short: "West",
    states: ["WA", "OR", "CA", "NV", "UT", "ID", "MT"],
    offices: ["Twin Falls, ID"],
  },
  {
    id: "southwest",
    name: "Southwest Regional Office",
    short: "Southwest",
    states: ["NM", "TX"],
    offices: ["Dallas, TX"],
  },
  {
    id: "midwest",
    name: "Midwest Regional Office",
    short: "Midwest",
    states: ["NE"],
    offices: [],
  },
  {
    id: "southeast",
    name: "Southeast Regional Office",
    short: "Southeast",
    states: ["GA", "FL", "SC", "TN", "KY", "VA", "AR", "LA"],
    offices: ["Gainesville, GA", "Winter Haven, FL"],
  },
  {
    id: "northeast",
    name: "Northeast Regional Office",
    short: "Northeast",
    states: ["MD", "PA"],
    offices: [],
  },
];

/**
 * States RAS’s regional teams serve (company-wide). Not a licensing claim —
 * only the California license (CSLB) is published; crews deploy nationwide.
 */
export const servedStates = [
  "AR",
  "CA",
  "FL",
  "GA",
  "ID",
  "KY",
  "LA",
  "MD",
  "MT",
  "NE",
  "NM",
  "NV",
  "OR",
  "PA",
  "SC",
  "TN",
  "TX",
  "UT",
  "VA",
  "WA",
];

/** Contact form fields, as on the original Gravity Form. */
export const contactForm = {
  fields: {
    firstName: "First Name",
    lastName: "Last Name",
    email: "Email",
    business: "Business",
    phone: "Phone",
    interest: "Interested in?",
    message: "Message",
  },
};

/* ---------------------------------------------------------------- Legal -- */

export type LegalBlock =
  | { type: "p"; text: string; href?: string }
  | { type: "h"; text: string }
  | { type: "ul"; items: string[] };

export type LegalSection = { title: string; blocks: LegalBlock[] };

export type LegalDocument = {
  eyebrow: string;
  title: string;
  effectiveDate: string;
  sections: LegalSection[];
};

const legalContact: LegalBlock[] = [
  { type: "p", text: "Right Angle Solutions, Inc.®" },
  { type: "p", text: "6315 Pedley Road" },
  {
    type: "p",
    text: "Jurupa Valley, CA 92509",
    href: "https://www.google.com/maps/place/6315+Pedley+Road++Jurupa+Valley%2C+CA+92509",
  },
  { type: "p", text: `Email: ${CONTACT_EMAIL}`, href: `mailto:${CONTACT_EMAIL}` },
  { type: "p", text: `Phone: ${OFFICE_PHONE}`, href: OFFICE_TEL },
];

export const privacyPolicy: LegalDocument = {
  eyebrow: "Right Angle Solutions, Inc.®",
  title: "Privacy Policy",
  effectiveDate: "May 21, 2025",
  sections: [
    {
      title: "Who we are",
      blocks: [
        {
          type: "p",
          text: "Right Angle Solutions, Inc.® (“we,” “us,” or “our”) respects your privacy and is committed to protecting it through this Privacy Policy. This Policy explains how we collect, use, disclose, and safeguard your information when you visit our website [https://www.rightanglesolutions.com] (the “Site”).",
        },
        {
          type: "p",
          text: "By using the Site, you agree to the practices described in this Privacy Policy. If you do not agree, please do not use the Site.",
        },
      ],
    },
    {
      title: "1. Information We Collect",
      blocks: [
        { type: "p", text: "We may collect the following types of information:" },
        { type: "h", text: "a. Personal Information" },
        { type: "p", text: "Information you voluntarily provide to us when you:" },
        {
          type: "ul",
          items: [
            "Fill out a contact form",
            "Subscribe to a newsletter",
            "Request information or support",
          ],
        },
        { type: "p", text: "This may include:" },
        {
          type: "ul",
          items: [
            "Name",
            "Email address",
            "Phone number",
            "Company name",
            "Any other information you provide",
          ],
        },
        { type: "h", text: "b. Non-Personal Information" },
        {
          type: "p",
          text: "We may automatically collect certain information when you visit our Site, including:",
        },
        {
          type: "ul",
          items: [
            "IP address",
            "Browser type and version",
            "Device type",
            "Pages visited and time spent",
            "Referring website addresses",
          ],
        },
        {
          type: "p",
          text: "This information is used for analytics and to improve user experience.",
        },
      ],
    },
    {
      title: "2. How We Use Your Information",
      blocks: [
        { type: "p", text: "We use the information we collect for the following purposes:" },
        {
          type: "ul",
          items: [
            "To respond to your inquiries and provide customer service",
            "To send you newsletters, updates, or marketing communications (if opted in)",
            "To improve the functionality and performance of our Site",
            "To comply with legal obligations",
          ],
        },
      ],
    },
    {
      title: "3. Sharing of Information",
      blocks: [
        {
          type: "p",
          text: "We do not sell, rent, or trade your personal information. We may share your information with:",
        },
        {
          type: "ul",
          items: [
            "Trusted service providers who assist with business operations (e.g., email platforms, analytics services)",
            "Legal authorities if required by law or to protect our rights and safety",
          ],
        },
      ],
    },
    {
      title: "4. Cookies and Tracking Technologies",
      blocks: [
        {
          type: "p",
          text: "We use cookies and similar technologies to enhance your experience on our Site. Cookies may be used to:",
        },
        {
          type: "ul",
          items: [
            "Remember your preferences",
            "Understand usage patterns through analytics tools (e.g., Google Analytics)",
          ],
        },
        {
          type: "p",
          text: "You can manage your cookie preferences through your browser settings.",
        },
      ],
    },
    {
      title: "5. Data Security",
      blocks: [
        {
          type: "p",
          text: "We implement reasonable security measures to protect your personal information from unauthorized access, alteration, disclosure, or destruction. However, no internet transmission is completely secure. Use the Site at your own risk.",
        },
      ],
    },
    {
      title: "6. Your Choices and Rights",
      blocks: [
        {
          type: "p",
          text: "Depending on your location, you may have certain rights regarding your personal data, including:",
        },
        {
          type: "ul",
          items: [
            "Accessing the personal information we hold about you",
            "Requesting corrections or deletion of your information",
            "Withdrawing consent for communications at any time",
          ],
        },
        { type: "p", text: "To exercise your rights, contact us using the information below." },
      ],
    },
    {
      title: "7. Third-Party Links",
      blocks: [
        {
          type: "p",
          text: "Our Site may contain links to third-party websites. We are not responsible for the content or privacy practices of those sites. Please review their privacy policies before providing personal information.",
        },
      ],
    },
    {
      title: "8. Children’s Privacy",
      blocks: [
        {
          type: "p",
          text: "Our Site is not intended for use by children under the age of 13, and we do not knowingly collect personal information from children.",
        },
      ],
    },
    {
      title: "9. Changes to This Policy",
      blocks: [
        {
          type: "p",
          text: "We may update this Privacy Policy from time to time. When we do, we will revise the “Effective Date” at the top. Continued use of the Site after changes are posted means you accept the updated Policy.",
        },
      ],
    },
    {
      title: "10. Contact Us",
      blocks: [
        {
          type: "p",
          text: "If you have any questions or concerns about this Privacy Policy or your personal data, please contact us:",
        },
        ...legalContact,
      ],
    },
  ],
};

export const termsConditions: LegalDocument = {
  eyebrow: "Right Angle Solutions, Inc.®",
  title: "Terms & Conditions",
  effectiveDate: "May 21, 2025",
  sections: [
    {
      title: "Who we are",
      blocks: [
        {
          type: "p",
          text: "Welcome to Right Angle Solutions, Inc.® (“we,” “our,” “us”). These Terms and Conditions (“Terms”) govern your use of our website located at [https://www.rightanglesolutions.com] (the “Site”) and any related services provided by Right Angle Solutions.",
        },
        {
          type: "p",
          text: "By accessing or using the Site, you agree to be bound by these Terms. If you do not agree with these Terms, you may not access or use the Site.",
        },
      ],
    },
    {
      title: "1. Use of the Site",
      blocks: [
        {
          type: "p",
          text: "You agree to use the Site only for lawful purposes and in accordance with these Terms. You must not:",
        },
        {
          type: "ul",
          items: [
            "Use the Site in any way that violates any applicable local, national, or international law.",
            "Engage in any activity that could damage, disable, overburden, or impair the functionality of the Site.",
            "Attempt to gain unauthorized access to any part of the Site, user accounts, or systems connected to the Site.",
          ],
        },
      ],
    },
    {
      title: "2. Intellectual Property",
      blocks: [
        {
          type: "p",
          text: "All content on this Site, including but not limited to text, images, graphics, logos, and software, is the property of Right Angle Solutions, Inc.® or its licensors and is protected by intellectual property laws. You may not reproduce, distribute, or otherwise use any content without our prior written permission.",
        },
      ],
    },
    {
      title: "3. User Content",
      blocks: [
        {
          type: "p",
          text: "If you submit any content (e.g., messages, feedback, or materials) to the Site, you grant us a non-exclusive, royalty-free, perpetual, and worldwide license to use, reproduce, and display such content in connection with the Site and our services.",
        },
        {
          type: "p",
          text: "You are solely responsible for the content you submit and agree not to submit any material that is unlawful, defamatory, or infringing on any third party’s rights.",
        },
      ],
    },
    {
      title: "4. Third-Party Links",
      blocks: [
        {
          type: "p",
          text: "The Site may contain links to third-party websites or services. We are not responsible for the content, privacy practices, or terms of these third-party sites and do not endorse or make any representations about them. Accessing third-party websites is at your own risk.",
        },
      ],
    },
    {
      title: "5. Disclaimer of Warranties",
      blocks: [
        {
          type: "p",
          text: "The Site is provided “as is” and “as available,” without warranties of any kind, either express or implied. We do not guarantee that the Site will be uninterrupted, error-free, or free from viruses or other harmful components.",
        },
      ],
    },
    {
      title: "6. Limitation of Liability",
      blocks: [
        {
          type: "p",
          text: "To the maximum extent permitted by law, Right Angle Solutions shall not be liable for any direct, indirect, incidental, special, or consequential damages arising out of or in connection with your use or inability to use the Site.",
        },
      ],
    },
    {
      title: "7. Indemnification",
      blocks: [
        {
          type: "p",
          text: "You agree to indemnify and hold harmless Right Angle Solutions, its affiliates, and its officers, directors, employees, and agents from any claims, liabilities, damages, losses, and expenses, including reasonable attorneys’ fees, arising out of your violation of these Terms or your use of the Site.",
        },
      ],
    },
    {
      title: "8. Changes to These Terms",
      blocks: [
        {
          type: "p",
          text: "We reserve the right to update or modify these Terms at any time. Changes will become effective immediately upon posting to the Site. Your continued use of the Site after changes are posted constitutes your acceptance of the updated Terms.",
        },
      ],
    },
    {
      title: "9. Governing Law",
      blocks: [
        {
          type: "p",
          text: "These Terms are governed by and construed in accordance with the laws of the State of California, without regard to its conflict of law provisions.",
        },
      ],
    },
    {
      title: "10. Contact Us",
      blocks: [
        { type: "p", text: "If you have any questions about these Terms, please contact us at:" },
        ...legalContact,
      ],
    },
  ],
};

export const accessibilityStatement: LegalDocument = {
  eyebrow: "Right Angle Solutions, Inc.®",
  title: "Accessibility",
  effectiveDate: "December 21, 2026",
  sections: [
    {
      title: "Our commitment",
      blocks: [
        {
          type: "p",
          text: "Right Angle Solutions is committed to making this website usable by everyone, including people with visual, hearing, motor, cognitive, and neurological disabilities. We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.1, Level AA, and we review the site as it grows.",
        },
      ],
    },
    {
      title: "Accessibility options",
      blocks: [
        {
          type: "p",
          text: "Select “Accessibility” in the red bar at the top of any page—or press Alt + A—to adjust the site to your needs. Your choices are saved on your device and apply on every page.",
        },
        {
          type: "ul",
          items: [
            "Text size up to 160%, a highly legible typeface (Atkinson Hyperlegible) and roomier text spacing",
            "High contrast, grayscale, highlighted links and a text-only (hide images) view",
            "Stop all animation and motion, a large cursor, strong keyboard focus outlines and a reading guide",
            "One-tap profiles for low vision, dyslexia, motion sensitivity, focus and keyboard navigation",
          ],
        },
      ],
    },
    {
      title: "Built-in features",
      blocks: [
        {
          type: "ul",
          items: [
            "A “Skip to content” link and full keyboard navigation, including menus and dialogs",
            "Semantic headings, landmarks and labels for screen readers such as JAWS, NVDA, VoiceOver and TalkBack",
            "Text alternatives for meaningful images",
            "Color contrast designed to meet WCAG AA, and layouts that reflow on phones and at 400% zoom",
            "Respect for your device’s “reduce motion” setting",
            "Phone, email and online request options, so you can reach us the way that works for you",
          ],
        },
      ],
    },
    {
      title: "Known limitations",
      blocks: [
        {
          type: "p",
          text: "Third-party services we link to—our online service-request hub and job listings—are provided by other platforms and may not fully meet the same standards. If you need any of this content in another format, we’ll provide it.",
        },
      ],
    },
    {
      title: "Get help or give feedback",
      blocks: [
        {
          type: "p",
          text: "If anything on this site is difficult to use, please tell us. We’ll help you get the information or service you need and work to fix the problem.",
        },
        { type: "p", text: `Email: ${INFO_EMAIL}`, href: `mailto:${INFO_EMAIL}` },
        { type: "p", text: `Phone: ${OFFICE_PHONE}`, href: OFFICE_TEL },
        {
          type: "p",
          text: `24/7 emergency line: ${EMERGENCY_PHONE}`,
          href: EMERGENCY_TEL,
        },
      ],
    },
  ],
};

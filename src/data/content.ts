/**
 * Page copy transcribed verbatim from https://www.rightanglesolutionsinc.com/
 * (Home, About Us, Why Choose Us, Contact, Privacy Policy, Terms & Conditions).
 */
import type { DivisionPath, SitePath } from "./site";

const img = (name: string) => `/images/ras/${name}.jpg`;

/* ----------------------------------------------------------------- Home -- */

export const homeSlides: {
  eyebrow: string;
  title: string;
  text: string;
  label: string;
  path: DivisionPath;
  image: string;
}[] = [
  {
    eyebrow: "Your Partner in",
    title: "Facility maintenance solutions",
    text: "Turnkey emergency services, regulatory compliance and preventive maintenance solutions, all backed by exceptional workmanship, integrity, and safety programs.",
    label: "facility maintenance & construction",
    path: "/divisions/facility-maintenance-and-construction",
    image: img("warehouse-construction"),
  },
  {
    eyebrow: "Your Partner in",
    title: "Environmental Services",
    text: "Our trained technicians maintain full compliance with evolving regulation, providing expertise in wastewater management, stormwater systems, and sustainable practices.",
    label: "Environmental Services",
    path: "/divisions/environmental-services",
    image: img("coast-to-coast"),
  },
  {
    eyebrow: "Your Partner in",
    title: "Amusement Park Maintenance",
    text: "Tailored maintenance, construction, and facility upgrades for amusement parks, ensuring safe, attractive, and functional spaces for guests and staff.",
    label: "Amusement Park Solutions",
    path: "/divisions/amusement-park-novel-venue-services",
    image: img("amusement-specialty"),
  },
];

export const homeIntro: {
  title: string;
  text: string;
  label: string;
  path: SitePath;
  image: string;
}[] = [
  {
    title: "About",
    text: "We deliver exceptional service and build lasting relationships based on trust and integrity.",
    label: "About Us",
    path: "/about-us",
    image: img("safety-environmental-team"),
  },
  {
    title: "Divisions",
    text: "With 30 years of expertise, we deliver proactive facility improvement services across industries.",
    label: "Our Specialties",
    path: "/divisions",
    image: img("facility-maintenance-7"),
  },
];

export const coastToCoast = {
  title: "Coast to Coast Services",
  text: "Right Angle Solutions, Inc.® offers nationwide services through a lean, qualified team renowned for agility and rapid response to our partners' challenges. Our compact yet highly efficient team delivers exceptional results with minimal resources, ensuring optimal performance and adaptability across the United States.",
  label: "Let's Chat",
};

export const servicePartnerCta = {
  title: "Become A Service Partner",
  home: "Interested in becoming a service partner? Schedule a call with our team today!",
  about:
    "Are you interested in becoming a service partner with Right Angle Solutions Inc.®, schedule a call with our team to learn about our tailored turn-key solutions.",
  why: "Should you be interested in partnering with Right Angle Solutions, Inc.®, please click here.",
  divisions:
    "Interested in becoming a service partner with Right Angle Solutions Inc.®? Schedule a call with our team today!",
};

/* ---------------------------------------------------------------- About -- */

export const about = {
  eyebrow: "Who We Serve",
  title: "Our mission",
  mission:
    "Right Angle Solutions Inc.® (“RAS”) strives to provide reliable, best in class, consistent professional services that assist our partners in meeting their business goals. We are committed to delivering exceptional service, sustaining thoroughness in our deliverables, and cultivating lasting partnerships built on trust and integrity.",
  legacy: {
    title: "15-Year Legacy",
    paragraphs: [
      "In a world driven by instant gratification and short-term gains, RAS stands apart. With nearly two decades of experience in this industry, we are committed to long-term stability—in our team, our finances, and our operations. That’s how we ensure we’re here for you—not just today, but tomorrow, next year, and well into the future.",
      "We want to assure you that we are in this for the long haul, and looking to the future through the lens of long term partnership.",
    ],
  },
  leader: {
    eyebrow: "CEO",
    name: "Duane E. Cook",
    bio: "Duane Cook, founder of Right Angle Solutions Inc.®, is a seasoned leader in facilities management who established the company with a steadfast commitment to integrity, safety, and practical solutions. Beginning with a hands-on approach, Duane developed RAS into the trusted “easy button” for clients, emphasizing long-term partnerships over quick transactions. Known for his transparency and dedication, he ensures every project meets the highest standards without overcharging, positioning RAS as a reliable partner in the commercial and industrial sectors. His commitment to understanding and aligning with partners’ goals has earned him respect in the industry for his straightforward, results-driven approach and dedication to fostering lasting collaborations.",
  },
  community: {
    eyebrow: "Giving back",
    title: "to our Community",
    paragraphs: [
      "Right Angle Solutions, Inc. believes that there is no greater duty than to support those who help enrich our communities and serve as resources to those in need and less fortunate. RAS continues to reinvest financially in our hometowns as well as committing time and energy where needed. We salute those on the front line serving daily to make our world a little better, a little brighter and a whole lot more hopeful!",
      "We encourage all of our partners, employees, suppliers, friends and family to support and get involved with any organization of your choice.",
    ],
    closing: "Together we can and do make a difference!",
  },
  images: {
    hero: img("about-environment"),
    legacy: img("footer-partner"),
    leadership: img("about-dark"),
  },
};

export const values = [
  {
    title: "Serve with Consistency",
    text: "We deliver dependable, high-quality service every time, providing peace of mind that projects are completed right the first time, and should we fall short of this goal, we will always strive to do what is right and stand behind our work. We believe that consistent performance fosters trust and comfort, ensuring our partners always know they can rely on us. There is no substitute for quality, and our unwavering commitment to it makes all the difference.",
  },
  {
    title: "Act with Integrity",
    text: "We uphold honesty and transparency in every aspect of our work, including fair and accurate pricing. While we may not always offer the lowest cost, we are committed to delivering exceptional value and ensuring a “no surprises” experience for our customers. By maintaining this standard, we build trust and foster strong, lasting relationships with our partners.",
  },
  {
    title: "Deliver with Assurance of Safety",
    text: "We believe that the safety of our team members, partners, and the public is paramount. Through diligent training, education, communication, and reinforcement, risks can be reduced and minimized in all aspects of our business and professional activities. No one has the right to place others at risk; at RAS, such behavior is unacceptable. You can always expect a professional, trained, and safety-conscious team on your projects—every day. Our goal is for everyone to go home healthy and safe.",
  },
  {
    title: "Cultivate Lasting Relationships",
    text: "People. Individuals. The key to everything that is possible. At RAS, we strive to build common connection and goals that allow for the achievement of great things and the fact that is, great things aren’t built overnight. Working to get to know you, your goals, the goals of your organization and then working towards those goals together builds rapport, confidence, trust and ultimately empires! We strive for partners that will last over the span of careers, not just projects.",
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
  eyebrow: "Why Choose us",
  title: "Your Partner for Success",
  text: "We're here to make facility management easier, building lasting partnerships through reliable, tailored solutions and a commitment to your success.",
  label: "Go Now",
  coast: {
    title: "Coast to Coast Services",
    text: "Right Angle Solutions Inc.® delivers nationwide coverage with a skilled, agile team known for rapid response and unwavering reliability. Our highly efficient professionals consistently achieve exceptional results by maximizing available resources, ensuring top-tier performance and adaptability across the country.",
  },
  safety: {
    eyebrow: "Our Values",
    title: "Safety is our priority",
    text: "We are licensed, bonded and insured more than all regulatory requirements. We guarantee as a partner, you can always expect a professional, uniformed, trained team member onsite with modernized equipment to deliver superior service to your business.",
    registrationsTitle: "Regulatory and Compliance Registration Numbers",
    promise: "We Promise to Deliver with Assurance of Safety.",
  },
  industries: {
    title: "Industries we serve",
    text: "Our team of trained technicians can deliver a wide array of services to our partners nationwide. We are highly efficient, and collaborate to deliver high quality results, regardless of the task at hand.",
  },
  testimonials: {
    eyebrow: "Why Choose Us",
    title: "Testimonials",
    text: "We believe in cultivating lasting relationships with our partners is a priority. We act with integrity, honesty and transparency, just see what our partners have to say!",
  },
  images: {
    hero: img("why-hero"),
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
    kicker: "Get help now: 855-218-0440",
    title: "24-Hour Emergency Service",
    label: "Request Service",
  },
  careers: {
    title: "Join Our Team",
    text: "If you’re interested in joining our team, explore our current job openings.",
    label: "Apply Now",
  },
  images: {
    hero: img("contact-hero"),
    map: "/images/ras/ras-coverage-map.png",
    emergency: img("environment-crew"),
    careers: img("safety-environmental-team"),
  },
};

export const offices = [
  {
    name: "Corporate Headquarters",
    lines: ["3818 E Coronado Street", "Ste 100", "Anaheim CA, 92807"],
    href: "https://www.google.com/maps/place/3818+E+Coronado+StreetSte+100+Anaheim+CA%2C+92807",
    states: [] as string[],
  },
  {
    name: "Southeast Regional Office",
    lines: ["Licensed to Serve: GA, FL, SC, TN, KY, VA, AR, LA"],
    href: "https://www.google.com/maps/place/Licensed+to+Serve%3A+GA%2C+FL%2C+SC%2C+TN%2C+KY%2C+VA%2C+AR%2C+LA",
    states: ["GA", "FL", "SC", "TN", "KY", "VA", "AR", "LA"],
  },
  {
    name: "West Regional Office",
    lines: ["Licensed to Serve: WA, OR, CA, NV, UT, ID, MT"],
    href: "https://www.google.com/maps/place/Licensed+to+Serve%3A+WA%2C+OR%2C+CA%2C+NV%2C+UT%2C+ID%2C+MT",
    states: ["WA", "OR", "CA", "NV", "UT", "ID", "MT"],
  },
  {
    name: "Southwest Regional Office",
    lines: ["Licensed to Serve: NM, TX"],
    href: "https://www.google.com/maps/place/Licensed+to+Serve%3A+NM%2C+TX",
    states: ["NM", "TX"],
  },
  {
    name: "Midwest Regional Office",
    lines: ["Licensed to Serve: NE"],
    href: "https://www.google.com/maps/place/Licensed+to+Serve%3A+NE",
    states: ["NE"],
  },
  {
    name: "Northeast Regional Office",
    lines: ["Licensed to Serve: MD, PA"],
    href: "https://www.google.com/maps/place/Licensed+to+Serve%3A+MD%2C+PA",
    states: ["MD", "PA"],
  },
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
  {
    type: "p",
    text: "Email: service@rightanglesolutionsinc.com",
    href: "mailto:service@rightanglesolutionsinc.com",
  },
  { type: "p", text: "Phone: (951)-934-3081", href: "tel:9519343081" },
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

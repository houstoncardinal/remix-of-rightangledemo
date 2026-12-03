import { CONTACT_EMAIL, HEADQUARTERS, MAP_URL, OFFICE_PHONE } from "@/data/site";
import { PageHero } from "./Shared";

type LegalSection = { title: string; paragraphs?: string[]; bullets?: string[] };

const privacySections: LegalSection[] = [
  {
    title: "1. Information We Collect",
    paragraphs: [
      "We may collect personal information you voluntarily provide when you fill out a contact form, subscribe to updates, or request information or support. This may include your name, email address, phone number, company name, and any other information you provide.",
      "We may also automatically collect non-personal information such as IP address, browser and device type, pages visited, time spent on the site, and referring website addresses. This information helps us understand usage and improve the website experience.",
    ],
  },
  {
    title: "2. How We Use Your Information",
    bullets: [
      "To respond to enquiries and provide customer service",
      "To send updates or marketing communications when you have opted in",
      "To improve website functionality and performance",
      "To comply with legal obligations",
    ],
  },
  {
    title: "3. Sharing of Information",
    paragraphs: [
      "We do not sell, rent, or trade your personal information. We may share it with trusted service providers who assist with business operations, or with legal authorities when required by law or to protect rights and safety.",
    ],
  },
  {
    title: "4. Cookies and Tracking Technologies",
    paragraphs: [
      "We may use cookies and similar technologies to remember preferences and understand usage patterns through analytics tools. You can manage cookie preferences through your browser settings.",
    ],
  },
  {
    title: "5. Data Security",
    paragraphs: [
      "We implement reasonable security measures to protect personal information from unauthorized access, alteration, disclosure, or destruction. However, no internet transmission is completely secure.",
    ],
  },
  {
    title: "6. Your Choices and Rights",
    paragraphs: [
      "Depending on your location, you may have rights to access, correct, or delete personal information, or to withdraw consent for communications. Contact us using the information below to exercise those rights.",
    ],
  },
  {
    title: "7. Third-Party Links",
    paragraphs: [
      "Our site may contain links to third-party websites. We are not responsible for their content or privacy practices. Review their privacy policies before providing personal information.",
    ],
  },
  {
    title: "8. Children’s Privacy",
    paragraphs: [
      "Our site is not intended for children under 13, and we do not knowingly collect personal information from children.",
    ],
  },
  {
    title: "9. Changes to This Policy",
    paragraphs: [
      "We may update this Privacy Policy from time to time. The effective date will be revised when changes are posted. Continued use of the site after changes are posted means you accept the updated policy.",
    ],
  },
];

const termsSections: LegalSection[] = [
  {
    title: "1. Use of the Site",
    paragraphs: ["You agree to use the site only for lawful purposes and in accordance with these Terms. You must not:"],
    bullets: [
      "Use the site in a way that violates applicable local, national, or international law",
      "Damage, disable, overburden, or impair the site’s functionality",
      "Attempt unauthorized access to the site, accounts, or connected systems",
    ],
  },
  {
    title: "2. Intellectual Property",
    paragraphs: [
      "All site content, including text, images, graphics, logos, and software, is the property of Right Angle Solutions, Inc.® or its licensors and is protected by intellectual property laws. You may not reproduce, distribute, or use this content without prior written permission.",
    ],
  },
  {
    title: "3. User Content",
    paragraphs: [
      "If you submit messages, feedback, or materials, you grant us a non-exclusive, royalty-free, perpetual, worldwide license to use, reproduce, and display that content in connection with the site and our services. You are responsible for your submissions and must not submit unlawful, defamatory, or infringing material.",
    ],
  },
  {
    title: "4. Third-Party Links",
    paragraphs: [
      "The site may link to third-party websites or services. We are not responsible for their content, privacy practices, or terms and do not endorse or make representations about them. Access third-party websites at your own risk.",
    ],
  },
  {
    title: "5. Disclaimer of Warranties",
    paragraphs: [
      "The site is provided “as is” and “as available,” without warranties of any kind. We do not guarantee that it will be uninterrupted, error-free, or free from harmful components.",
    ],
  },
  {
    title: "6. Limitation of Liability",
    paragraphs: [
      "To the maximum extent permitted by law, Right Angle Solutions shall not be liable for direct, indirect, incidental, special, or consequential damages arising from your use or inability to use the site.",
    ],
  },
  {
    title: "7. Indemnification",
    paragraphs: [
      "You agree to indemnify and hold harmless Right Angle Solutions, its affiliates, officers, directors, employees, and agents from claims, liabilities, damages, losses, and expenses arising from your violation of these Terms or use of the site.",
    ],
  },
  {
    title: "8. Changes to These Terms",
    paragraphs: [
      "We may update these Terms at any time. Changes become effective when posted. Continued use of the site constitutes acceptance of the updated Terms.",
    ],
  },
  {
    title: "9. Governing Law",
    paragraphs: [
      "These Terms are governed by the laws of the State of California, without regard to conflict-of-law provisions.",
    ],
  },
];

export function LegalPage({ type }: { type: "privacy" | "terms" }) {
  const privacy = type === "privacy";
  const title = privacy ? "Privacy Policy" : "Terms & Conditions";
  const sections = privacy ? privacySections : termsSections;

  return (
    <>
      <PageHero
        eyebrow="Right Angle Solutions, Inc.®"
        title={title}
        description="Effective date: May 21, 2025"
        image="https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/iStock-1174965989-1920x1281.jpg"
        current={title}
      />
      <section className="section-space bg-background">
        <div className="site-container grid gap-10 lg:grid-cols-[0.45fr_1.55fr]">
          <aside className="h-fit border-t-4 border-primary bg-steel p-6 lg:sticky lg:top-32">
            <h2 className="font-display text-2xl font-semibold uppercase">Who we are</h2>
            <p className="mt-4 text-muted-foreground">
              {privacy
                ? "Right Angle Solutions, Inc.® respects your privacy and is committed to protecting it. This policy explains how we collect, use, disclose, and safeguard information when you visit our website."
                : "These Terms govern your use of the Right Angle Solutions, Inc.® website. By accessing or using the site, you agree to these Terms. If you do not agree, please do not use the site."}
            </p>
            <a href="https://www.rightanglesolutionsinc.com/" className="mt-5 block break-all text-sm font-semibold text-primary hover:underline">
              rightanglesolutionsinc.com
            </a>
          </aside>
          <div>
            {sections.map((section) => (
              <article key={section.title} className="border-b border-border py-8 first:pt-0 last:border-b-0">
                <h2 className="font-display text-3xl font-semibold uppercase">{section.title}</h2>
                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph} className="mt-4 leading-relaxed text-muted-foreground">{paragraph}</p>
                ))}
                {section.bullets ? (
                  <ul className="mt-4 list-disc space-y-2 pl-6 text-muted-foreground">
                    {section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                  </ul>
                ) : null}
              </article>
            ))}
            <article className="mt-4 bg-navy p-7 text-on-dark">
              <h2 className="font-display text-3xl font-semibold uppercase">10. Contact Us</h2>
              <p className="mt-4 text-on-dark-muted">Questions about this {privacy ? "policy or your personal data" : "document"}? Contact Right Angle Solutions, Inc.®</p>
              <address className="mt-5 space-y-2 not-italic text-on-dark-muted">
                <a href={MAP_URL} target="_blank" rel="noreferrer" className="block hover:text-on-dark">{HEADQUARTERS}</a>
                <a href={`mailto:${CONTACT_EMAIL}`} className="block hover:text-on-dark">{CONTACT_EMAIL}</a>
                <a href="tel:9519343081" className="block hover:text-on-dark">{OFFICE_PHONE}</a>
              </address>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}

import { ArrowUpRight, Building2, Check, Quote, ShieldCheck } from "lucide-react";

import { certifications, industries, testimonials } from "@/data/site";
import { ButtonLink, PageHero, PartnerCta, SectionHeading } from "./Shared";

const partnerLogos = [
  { name: "LVT", image: "https://www.rightanglesolutionsinc.com/wp-content/uploads/2025/05/lvt.svg", href: "https://www.lvt.com/" },
  { name: "Renegade Steel Buildings", image: "https://www.rightanglesolutionsinc.com/wp-content/uploads/2025/05/RenegadeSteelBuildings.png", href: "https://renegadesteelbuildings.com/" },
  { name: "Fire Research", image: "https://www.rightanglesolutionsinc.com/wp-content/uploads/2025/05/FireResearch.png", href: "https://fireresearch.com/" },
  { name: "Rite-Hite", image: "https://www.rightanglesolutionsinc.com/wp-content/uploads/2025/05/RiteHiteEquipment.png", href: "https://www.ritehite.com/en/am" },
  { name: "Patterson Fans", image: "https://www.rightanglesolutionsinc.com/wp-content/uploads/2025/05/PattersonFans.png", href: "https://www.pattersonfan.com/" },
  { name: "Bluff Manufacturing", image: "https://www.rightanglesolutionsinc.com/wp-content/uploads/2025/05/BluffManufacturing.png", href: "https://bluffmanufacturing.com/" },
];

export function WhyChoosePage() {
  return (
    <>
      <PageHero
        eyebrow="Why choose us"
        title="Your partner for success"
        description="We make facility management easier, building lasting partnerships through reliable, tailored solutions and a commitment to your success."
        image="https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/iStock-1174965989-1920x1281.jpg"
        current="Why Choose Us"
      />

      <section className="section-space bg-background">
        <div className="site-container grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <div>
            <p className="eyebrow">Nationwide coverage</p>
            <h2 className="display-title mt-3 text-5xl sm:text-6xl">Coast-to-coast services</h2>
            <p className="mt-6 text-lg text-muted-foreground">
              RAS delivers nationwide coverage with a skilled, agile team known for rapid response and unwavering reliability. Our highly efficient professionals achieve exceptional results by maximizing available resources, ensuring top-tier performance and adaptability across the country.
            </p>
            <ButtonLink to="/contact" className="mt-8">Talk with our team</ButtonLink>
          </div>
          <img
            src="https://www.rightanglesolutionsinc.com/wp-content/uploads/2025/07/RAS-Map2-scaled-1-1920x1246.png"
            alt="RAS nationwide service coverage map"
            className="w-full border border-border bg-card shadow-card"
          />
        </div>
      </section>

      <section className="section-space bg-navy text-on-dark">
        <div className="site-container grid gap-12 lg:grid-cols-2">
          <div>
            <ShieldCheck className="size-12 text-primary" strokeWidth={1.4} aria-hidden="true" />
            <p className="eyebrow mt-7">Our values</p>
            <h2 className="display-title mt-3 text-5xl sm:text-6xl">Safety is our priority</h2>
            <p className="mt-6 text-lg text-on-dark-muted">
              We are licensed, bonded, and insured beyond regulatory requirements. You can always expect a professional, uniformed, trained team member onsite with modernized equipment to deliver superior service. We promise to deliver with assurance of safety.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-3 lg:content-center">
            {[
              { label: "DOT", value: "2810688" },
              { label: "EPA", value: "CAR000276337" },
              { label: "MC", value: "78899" },
            ].map((registration) => (
              <div key={registration.label} className="border border-on-dark/20 bg-on-dark/5 p-5">
                <p className="font-display text-lg font-semibold uppercase tracking-wider text-primary">{registration.label}</p>
                <p className="mt-2 break-words font-display text-xl text-on-dark">{registration.value}</p>
                <p className="mt-2 text-xs uppercase tracking-wide text-on-dark-muted">Registration number</p>
              </div>
            ))}
          </div>
        </div>
        <div className="site-container mt-14 grid grid-cols-2 items-center gap-8 border-t border-on-dark/15 pt-10 md:grid-cols-4">
          {certifications.map((certification) => (
            <div key={certification.name} className="flex h-24 items-center justify-center bg-on-dark p-4">
              <img src={certification.image} alt={certification.name} className="max-h-16 w-auto object-contain" loading="lazy" />
            </div>
          ))}
        </div>
      </section>

      <section id="industries" className="section-space scroll-mt-24 bg-steel">
        <div className="site-container grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <Building2 className="size-11 text-primary" strokeWidth={1.4} aria-hidden="true" />
            <p className="eyebrow mt-6">Who we serve</p>
            <h2 className="display-title mt-3 text-5xl sm:text-6xl">Industries we serve</h2>
            <p className="mt-6 text-lg text-muted-foreground">
              Our trained technicians deliver a wide array of services to partners nationwide. We collaborate efficiently to deliver high-quality results, regardless of the task at hand.
            </p>
          </div>
          <div className="grid gap-px border border-border bg-border sm:grid-cols-2">
            {industries.map((industry) => (
              <div key={industry} className="flex min-h-28 items-center gap-4 bg-card p-5">
                <Check className="size-5 shrink-0 text-primary" aria-hidden="true" />
                <span className="font-display text-xl font-semibold uppercase leading-tight">{industry}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-space bg-background">
        <div className="site-container">
          <SectionHeading
            eyebrow="Testimonials"
            title="Partners, not simply contractors."
            description="We act with integrity, honesty, and transparency. Hear what our partners have to say."
          />
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {testimonials.map((testimonial) => (
              <blockquote key={testimonial.name} className="relative flex flex-col border-t-4 border-primary bg-card p-7 shadow-card sm:p-8">
                <Quote className="absolute right-7 top-7 size-9 text-accent" aria-hidden="true" />
                <p className="relative flex-1 text-lg leading-relaxed">“{testimonial.quote}”</p>
                <footer className="mt-7 border-t border-border pt-5">
                  <p className="font-display text-xl font-semibold uppercase">{testimonial.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{testimonial.role}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-steel py-14">
        <div className="site-container">
          <p className="eyebrow text-center">Trusted partners & suppliers</p>
          <div className="mt-8 grid grid-cols-2 items-center gap-px overflow-hidden border border-border bg-border md:grid-cols-3 lg:grid-cols-6">
            {partnerLogos.map((partner) => (
              <a key={partner.name} href={partner.href} target="_blank" rel="noreferrer" className="group flex h-28 items-center justify-center bg-card p-5 hover:bg-accent">
                <img src={partner.image} alt={partner.name} className="max-h-16 w-auto object-contain" loading="lazy" />
                <ArrowUpRight className="sr-only" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </section>

      <PartnerCta title="Experience a different kind of partnership." text="Bring your next facility challenge to a team committed to consistency, integrity, and safety." />
    </>
  );
}

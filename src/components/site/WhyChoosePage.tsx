import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Car,
  Factory,
  FerrisWheel,
  Hotel,
  Landmark,
  Plane,
  Quote,
  ShieldCheck,
  Store,
  Truck,
  Warehouse,
} from "lucide-react";

import {
  industries,
  offices,
  servicePartnerCta,
  supplierPartners,
  testimonials,
  why,
} from "@/data/content";
import { certifications, registrations } from "@/data/site";
import {
  ButtonLink,
  LogoWall,
  PageHero,
  Reveal,
  SectionHeading,
  ServicePartnerCta,
} from "./Shared";
import { SectionNav } from "./Enterprise";

const industryIcons = [Warehouse, Landmark, Car, Factory, Plane, Store, Hotel, FerrisWheel, Truck];

export function WhyChoosePage() {
  return (
    <>
      <PageHero
        eyebrow={why.eyebrow}
        title={why.title}
        description={why.text}
        image={why.images.hero}
        crumbs={[{ label: "About" }, { label: "Why Choose Us" }]}
        actions={
          <>
            <ButtonLink to="/contact">{why.label}</ButtonLink>
            <ButtonLink to="/divisions" variant="outline">
              Explore divisions
            </ButtonLink>
          </>
        }
        highlights={["Licensed, bonded & insured", "Coast to coast coverage", "Rapid response"]}
      />

      <SectionNav
        items={[
          { id: "coverage", label: "Coverage" },
          { id: "safety", label: "Safety" },
          { id: "industries", label: "Industries" },
          { id: "testimonials", label: "Testimonials" },
          { id: "partners", label: "Partners" },
        ]}
      />

      {/* Coast to coast */}
      <section
        id="coverage"
        aria-labelledby="coast-title"
        className="scroll-mt-[calc(var(--header-h,7.5rem)+4rem)] bg-background"
      >
        <div className="site-container grid gap-12 py-16 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-24">
          <Reveal className="relative overflow-hidden rounded-sm bg-navy-deep p-6 shadow-card sm:p-10">
            <div className="diagonal-lines absolute inset-0 opacity-40" aria-hidden="true" />
            <img
              src={why.images.map}
              alt="Map of the United States showing Right Angle Solutions coast to coast service coverage"
              loading="lazy"
              className="relative w-full"
            />
          </Reveal>
          <Reveal delay={120}>
            <SectionHeading
              id="coast-title"
              eyebrow="Nationwide"
              title={why.coast.title}
              description={why.coast.text}
            />
            <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {offices.map((office) => (
                <li key={office.name}>
                  <a
                    href={office.href}
                    target="_blank"
                    rel="noreferrer"
                    className="flex h-full flex-col rounded-sm border border-border bg-card px-4 py-3 transition-colors hover:border-brand"
                  >
                    <span className="font-display text-sm font-semibold uppercase leading-tight tracking-[0.04em] text-brand-ink">
                      {office.name.replace(" Regional Office", "").replace("Corporate ", "")}
                    </span>
                    <span className="mt-1 text-xs tracking-wide text-muted-foreground">
                      {office.states.length ? office.states.join(" · ") : "Anaheim, CA"}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Safety */}
      <section
        id="safety"
        aria-labelledby="safety-title"
        className="scroll-mt-[calc(var(--header-h,7.5rem)+4rem)] surface-dark relative isolate overflow-hidden bg-navy-deep"
      >
        <div className="diagonal-lines absolute inset-0 -z-10 opacity-40" aria-hidden="true" />
        <div className="site-container grid gap-12 py-16 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-24">
          <Reveal>
            <SectionHeading
              id="safety-title"
              dark
              eyebrow={why.safety.eyebrow}
              title={why.safety.title}
              description={why.safety.text}
            />
            <p className="mt-10 font-display text-sm font-semibold uppercase tracking-[0.2em] text-mist">
              {why.safety.registrationsTitle}
            </p>
            <ul className="mt-4 grid grid-cols-3 gap-3">
              {registrations.map((registration) => (
                <li
                  key={registration.label}
                  className="rounded-sm border border-on-dark/15 bg-on-dark/5 px-4 py-5 text-center"
                >
                  <span className="block font-display text-3xl font-bold leading-none text-on-dark">
                    {registration.label}
                  </span>
                  <span className="mt-2 block break-all font-display text-sm font-semibold tracking-[0.06em] text-mist sm:text-base">
                    {registration.value}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-8 flex items-center gap-3 font-display text-xl font-semibold uppercase tracking-[0.04em] text-on-dark">
              <ShieldCheck className="size-6 shrink-0 text-mist" aria-hidden="true" />
              {why.safety.promise}
            </p>
          </Reveal>
          <Reveal delay={120} className="relative">
            <img
              src={why.images.safety}
              alt="Right Angle Solutions crew member in high-visibility safety gear on site"
              loading="lazy"
              className="aspect-[4/3] w-full rounded-sm object-cover shadow-card"
            />
            <ul className="absolute -bottom-6 left-6 right-6 grid grid-cols-4 gap-2 rounded-sm bg-card p-3 shadow-card">
              {certifications.map((certification) => (
                <li key={certification.name} className="flex h-16 items-center justify-center">
                  <img
                    src={certification.image}
                    alt={certification.name}
                    loading="lazy"
                    className="max-h-full w-auto object-contain"
                  />
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Industries */}
      <section
        id="industries"
        aria-labelledby="industries-title"
        className="scroll-mt-[calc(var(--header-h,7.5rem)+4rem)] bg-background"
      >
        <div className="site-container py-16 pt-24 lg:py-24 lg:pt-28">
          <Reveal>
            <SectionHeading
              id="industries-title"
              align="center"
              eyebrow="Who we serve"
              title={why.industries.title}
              description={why.industries.text}
            />
          </Reveal>
          <Reveal className="mt-12 grid gap-4 sm:grid-cols-2">
            <img
              src={why.images.industries}
              alt="Warehouse facility built and maintained by Right Angle Solutions"
              loading="lazy"
              className="aspect-[16/8] w-full rounded-sm object-cover"
            />
            <img
              src="/images/ras/retail-storefront-wide.jpg"
              alt="Retail storefront in a busy city district"
              loading="lazy"
              className="aspect-[16/8] w-full rounded-sm object-cover"
            />
          </Reveal>
          <ul className="mt-4 grid gap-px overflow-hidden rounded-sm border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {industries.map((industry, index) => {
              const Icon = industryIcons[index] ?? Factory;
              return (
                <Reveal
                  as="li"
                  key={industry}
                  delay={(index % 3) * 80}
                  className="group flex items-center gap-5 bg-card p-6 transition-colors hover:bg-mist-soft/50 sm:p-7"
                >
                  <span className="grid size-14 shrink-0 place-items-center rounded-sm bg-brand/8 text-brand transition-colors group-hover:bg-brand group-hover:text-primary-foreground">
                    <Icon className="size-7" strokeWidth={1.6} aria-hidden="true" />
                  </span>
                  <span className="font-display text-xl font-semibold uppercase leading-tight text-brand-ink">
                    {industry}
                  </span>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Testimonials */}
      <section
        id="testimonials"
        aria-labelledby="testimonials-title"
        className="scroll-mt-[calc(var(--header-h,7.5rem)+4rem)] border-y border-border bg-card"
      >
        <div className="site-container py-16 lg:py-24">
          <Reveal>
            <SectionHeading
              id="testimonials-title"
              align="center"
              eyebrow={why.testimonials.eyebrow}
              title={why.testimonials.title}
              description={why.testimonials.text}
            />
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {testimonials.map((testimonial, index) => (
              <Reveal key={testimonial.name} delay={(index % 2) * 100} className="h-full">
                <figure className="relative flex h-full flex-col rounded-sm border border-border bg-background p-8 sm:p-10">
                  <Quote
                    className="size-10 text-brand/25"
                    fill="currentColor"
                    strokeWidth={0}
                    aria-hidden="true"
                  />
                  <blockquote className="mt-5 flex-1 text-lg leading-relaxed text-foreground/90">
                    “{testimonial.quote}”
                  </blockquote>
                  <figcaption className="mt-8 flex items-center gap-4 border-t border-border pt-6">
                    <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand font-display text-lg font-bold text-primary-foreground">
                      {testimonial.name.charAt(0)}
                    </span>
                    <span>
                      <span className="block font-display text-xl font-semibold uppercase tracking-[0.04em] text-brand-ink">
                        {testimonial.name}
                      </span>
                      <span className="block text-sm text-muted-foreground">
                        {testimonial.role}
                      </span>
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Suppliers */}
      <section
        id="partners"
        aria-labelledby="suppliers-title"
        className="scroll-mt-[calc(var(--header-h,7.5rem)+4rem)] bg-background"
      >
        <div className="site-container py-16 lg:py-20">
          <Reveal>
            <SectionHeading
              id="suppliers-title"
              align="center"
              eyebrow="Trusted partners & suppliers"
              title="Built with industry leaders."
            />
          </Reveal>
          <Reveal delay={120}>
            <LogoWall logos={supplierPartners} className="mt-12" />
          </Reveal>
          <p className="mt-10 text-center">
            <Link
              to="/divisions"
              className="group inline-flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-[0.16em] text-brand"
            >
              See what we deliver{" "}
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </p>
        </div>
      </section>

      <ServicePartnerCta text={servicePartnerCta.why} label="Contact" />
    </>
  );
}

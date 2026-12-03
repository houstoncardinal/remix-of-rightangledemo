import { Check, ChevronRight } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { divisions, type Division } from "@/data/site";
import { ButtonLink, PageHero, PartnerCta, SectionHeading } from "./Shared";

export function DivisionPage({ division }: { division: Division }) {
  return (
    <>
      <PageHero
        eyebrow="Your partner in"
        title={division.title}
        description={division.summary}
        image={division.heroImage}
        current={division.shortTitle}
      />

      <section className="section-space bg-background">
        <div className="site-container grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div>
            <SectionHeading eyebrow="Our specialty" title="Expertise built around your operation." />
            <div className="mt-7 space-y-5 text-lg text-muted-foreground">
              {division.specialty.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </div>
          <aside className="border-t-4 border-primary bg-navy p-7 text-on-dark shadow-card sm:p-9">
            <h2 className="font-display text-3xl font-semibold uppercase">{division.servicesTitle}</h2>
            <ul className="mt-6 space-y-4">
              {division.services.map((service) => (
                <li key={service} className="flex gap-3 text-on-dark-muted">
                  <Check className="mt-1 size-5 shrink-0 text-primary" aria-hidden="true" />
                  <span>{service}</span>
                </li>
              ))}
            </ul>
            <ButtonLink href="tel:8552180440" className="mt-8 w-full">Call our 24/7 team</ButtonLink>
          </aside>
        </div>
      </section>

      {division.sections.length ? (
        <section className="section-space border-y border-border bg-steel">
          <div className="site-container">
            <SectionHeading
              eyebrow="Capabilities"
              title="From planned programs to urgent response."
              description="RAS adapts the right people, processes, and technical resources to your facility’s operational requirements."
            />
            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {division.sections.map((section, index) => (
                <article key={section.title} className="border-t-2 border-navy bg-card p-7 shadow-card sm:p-8">
                  <span className="font-display text-sm font-semibold tracking-widest text-primary">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-3 font-display text-3xl font-semibold uppercase leading-tight">{section.title}</h3>
                  <div className="mt-5 space-y-4 text-muted-foreground">
                    {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  </div>
                  {section.bullets ? (
                    <ul className="mt-5 grid gap-3 border-t border-border pt-5">
                      {section.bullets.map((bullet) => (
                        <li key={bullet} className="flex gap-3 text-sm text-muted-foreground">
                          <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" /> {bullet}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="section-space bg-background">
        <div className="site-container">
          <p className="eyebrow">Connected expertise</p>
          <h2 className="display-title mt-3 text-4xl sm:text-5xl">Explore other RAS divisions</h2>
          <div className="mt-8 grid gap-px overflow-hidden border border-border bg-border md:grid-cols-2 lg:grid-cols-5">
            {divisions.filter((item) => item.path !== division.path).map((item) => (
              <Link key={item.path} to={item.path} className="group flex min-h-40 flex-col justify-between bg-card p-5 transition-colors hover:bg-navy">
                <span className="font-display text-xl font-semibold uppercase leading-tight text-foreground group-hover:text-on-dark">
                  {item.shortTitle}
                </span>
                <ChevronRight className="mt-6 size-5 text-primary transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <PartnerCta title={division.cta} text="One relationship. The right expertise. Accountable execution." buttonLabel={division.ctaLabel} />
    </>
  );
}

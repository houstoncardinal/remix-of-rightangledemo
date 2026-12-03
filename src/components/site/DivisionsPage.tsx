import { ArrowRight, Check } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { divisions } from "@/data/site";
import { ButtonLink, PageHero, PartnerCta, SectionHeading } from "./Shared";

export function DivisionsPage() {
  return (
    <>
      <PageHero
        eyebrow="Our specialties"
        title="Divisions overview"
        description="Nationwide services through a lean, qualified team known for agility, rapid response, and exceptional results across the United States."
        image="https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/Division-Facility-Main-1.webp"
        current="Divisions"
      />

      <section className="section-space bg-background">
        <div className="site-container">
          <SectionHeading
            eyebrow="One relationship"
            title="Six divisions. One accountable partner."
            description="Explore focused expertise with the coordination and consistency of a single, multidisciplinary service partner."
          />
          <div className="mt-14 space-y-8">
            {divisions.map((division, index) => (
              <article key={division.path} className="grid overflow-hidden border border-border bg-card shadow-card lg:grid-cols-2">
                <Link to={division.path} className={`relative min-h-72 overflow-hidden lg:min-h-[360px] ${index % 2 ? "lg:order-2" : ""}`}>
                  <img src={division.cardImage} alt={division.title} className="absolute inset-0 size-full object-cover transition-transform duration-500 hover:scale-105" loading="lazy" />
                  <span className="absolute left-0 top-0 bg-primary px-4 py-2 font-display text-lg font-semibold text-primary-foreground">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </Link>
                <div className="flex flex-col justify-center p-7 sm:p-10">
                  <p className="eyebrow">Specialized division</p>
                  <h2 className="mt-3 font-display text-4xl font-semibold uppercase leading-none">{division.title}</h2>
                  <p className="mt-5 text-lg text-muted-foreground">{division.overview}</p>
                  <ul className="mt-6 grid gap-2">
                    {division.services.slice(0, 3).map((service) => (
                      <li key={service} className="flex gap-3 text-sm text-muted-foreground">
                        <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" /> {service}
                      </li>
                    ))}
                  </ul>
                  <ButtonLink to={division.path} variant="dark" className="mt-8 self-start">Explore division</ButtonLink>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-space bg-steel">
        <div className="site-container grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <p className="eyebrow">Who we serve</p>
            <h2 className="display-title mt-3 text-5xl">Built around your goals.</h2>
            <ButtonLink to="/why-choose-us" variant="dark" className="mt-8">Why choose RAS</ButtonLink>
          </div>
          <div className="space-y-5 text-lg text-muted-foreground">
            <p>
              RAS proudly serves organizations across the nation that rely on consistent, high-quality professional services to achieve their business goals. We support facility managers, corporate offices, and service providers with reliable, detail-oriented solutions that enhance efficiency and performance.
            </p>
            <p>
              We prioritize collaboration, consistency, and precision in every task—no matter the size—ensuring exceptional results and long-term partnerships grounded in trust and integrity.
            </p>
            <Link to="/why-choose-us" className="inline-flex items-center gap-3 font-display font-semibold uppercase tracking-wide text-primary">
              Explore our markets <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <PartnerCta />
    </>
  );
}

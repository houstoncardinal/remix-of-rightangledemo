import { Handshake, Repeat2, Scale, ShieldCheck } from "lucide-react";

import { about, communityPartners, servicePartnerCta, values } from "@/data/content";
import { SERVICE_REQUEST_URL } from "@/data/site";
import {
  ButtonLink,
  LogoWall,
  PageHero,
  Reveal,
  SectionHeading,
  ServicePartnerCta,
} from "./Shared";
import { SectionNav } from "./Enterprise";

const valueIcons = [Repeat2, Scale, ShieldCheck, Handshake];

export function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow={about.eyebrow}
        title={about.title}
        description={about.mission}
        image={about.images.hero}
        crumbs={[{ label: "About" }, { label: "Who We Are" }]}
        actions={
          <>
            <ButtonLink to="/contact">Partner with RAS</ButtonLink>
            <ButtonLink href={SERVICE_REQUEST_URL} variant="outline" icon="external">
              Request Service
            </ButtonLink>
          </>
        }
        highlights={[
          "Nearly two decades of experience",
          "Long-term partnerships",
          "Safety-conscious teams",
        ]}
      />

      <SectionNav
        items={[
          { id: "legacy", label: "Legacy" },
          { id: "values", label: "Our values" },
          { id: "leadership", label: "Leadership" },
          { id: "community", label: "Community" },
        ]}
      />

      {/* Legacy */}
      <section
        id="legacy"
        aria-labelledby="legacy-title"
        className="scroll-mt-[calc(var(--header-h,7.5rem)+4rem)] bg-background"
      >
        <div className="site-container grid gap-12 py-16 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-24">
          <Reveal className="relative">
            <div
              className="absolute -inset-3 -z-10 rounded-sm bg-mist-soft sm:-inset-4"
              aria-hidden="true"
            />
            <img
              src={about.images.legacy}
              alt="Right Angle Solutions field team at sunset"
              loading="lazy"
              className="aspect-[4/3] w-full rounded-sm object-cover shadow-card"
            />
            <div className="surface-dark absolute -bottom-6 right-6 rounded-sm bg-brand px-6 py-5 shadow-card sm:right-8">
              <p className="font-display text-5xl font-bold leading-none text-on-dark">15</p>
              <p className="mt-1 font-display text-sm font-semibold uppercase tracking-[0.18em] text-on-dark/85">
                Year legacy
              </p>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <SectionHeading
              id="legacy-title"
              eyebrow="In this for the long haul"
              title={about.legacy.title}
            />
            <div className="mt-6 space-y-5 text-lg leading-relaxed text-muted-foreground">
              {about.legacy.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Values */}
      <section
        id="values"
        aria-labelledby="values-title"
        className="scroll-mt-[calc(var(--header-h,7.5rem)+4rem)] surface-dark relative isolate overflow-hidden bg-navy-deep"
      >
        <div className="diagonal-lines absolute inset-0 -z-10 opacity-40" aria-hidden="true" />
        <div className="site-container py-16 lg:py-24">
          <Reveal>
            <SectionHeading
              id="values-title"
              dark
              align="center"
              eyebrow="Our Values"
              title="The standard behind every project."
            />
          </Reveal>
          <div className="mt-12 grid gap-px overflow-hidden rounded-sm border border-on-dark/10 bg-on-dark/10 md:grid-cols-2">
            {values.map((value, index) => {
              const Icon = valueIcons[index] ?? ShieldCheck;
              return (
                <Reveal
                  key={value.title}
                  delay={index * 90}
                  className="flex flex-col bg-navy-deep p-8 sm:p-10"
                >
                  <div className="flex items-center justify-between">
                    <span className="grid size-14 place-items-center rounded-sm bg-mist/10 text-mist">
                      <Icon className="size-7" strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <span className="font-display text-5xl font-bold leading-none text-on-dark/10">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-6 font-display text-[1.9rem] font-semibold uppercase leading-tight text-on-dark">
                    {value.title}
                  </h3>
                  <p className="mt-4 leading-relaxed text-on-dark/80">{value.text}</p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Leadership */}
      <section
        id="leadership"
        aria-labelledby="leadership-title"
        className="scroll-mt-[calc(var(--header-h,7.5rem)+4rem)] bg-card"
      >
        <div className="site-container grid gap-12 py-16 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-24">
          <Reveal className="order-2 lg:order-1">
            <SectionHeading
              eyebrow="Our Leadership"
              title={about.leader.name}
              id="leadership-title"
            />
            <p className="mt-3 font-display text-lg font-semibold uppercase tracking-[0.2em] text-brand">
              {about.leader.eyebrow}
            </p>
            <p className="mt-6 border-l-2 border-brand/40 pl-6 text-lg leading-relaxed text-muted-foreground">
              {about.leader.bio}
            </p>
          </Reveal>
          <Reveal delay={120} className="order-1 lg:order-2">
            <div className="surface-dark relative isolate overflow-hidden rounded-sm bg-navy-deep shadow-card">
              <img
                src={about.images.leadership}
                alt=""
                loading="lazy"
                className="aspect-[6/5] w-full object-cover opacity-90"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-[linear-gradient(0deg,var(--navy-deep),transparent)] p-7">
                <div>
                  <p className="font-display text-sm font-semibold uppercase tracking-[0.22em] text-mist">
                    Founder &amp; CEO
                  </p>
                  <p className="mt-1 font-display text-3xl font-semibold uppercase text-on-dark">
                    {about.leader.name}
                  </p>
                </div>
                <span className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-on-dark-muted">
                  Right Angle Solutions, Inc.®
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Community */}
      <section
        id="community"
        aria-labelledby="community-title"
        className="scroll-mt-[calc(var(--header-h,7.5rem)+4rem)] border-t border-border bg-background"
      >
        <div className="site-container py-16 lg:py-24">
          <Reveal className="grid gap-8 lg:grid-cols-2 lg:gap-16">
            <SectionHeading
              id="community-title"
              eyebrow={about.community.eyebrow}
              title={about.community.title}
            />
            <div className="space-y-5 text-lg leading-relaxed text-muted-foreground">
              {about.community.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <p className="font-display text-xl font-semibold uppercase tracking-[0.06em] text-brand">
                {about.community.closing}
              </p>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <LogoWall logos={communityPartners} size="lg" className="mt-12" />
          </Reveal>
        </div>
      </section>

      <ServicePartnerCta text={servicePartnerCta.about} label="Contact Us" />
    </>
  );
}

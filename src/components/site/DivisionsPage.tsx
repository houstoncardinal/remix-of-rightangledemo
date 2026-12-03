import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Clock3, Layers, MapPinned, UsersRound } from "lucide-react";

import { industries, servicePartnerCta } from "@/data/content";
import { marketsForDivision } from "@/data/markets";
import { EMERGENCY_PHONE, EMERGENCY_TEL, SERVICE_REQUEST_URL, divisions } from "@/data/site";
import { cn } from "@/lib/utils";
import { Anchor, HeaderRow, SectionNav } from "./Enterprise";
import { industryIcon } from "./MarketPage";
import { ButtonLink, PageHero, Reveal, ServicePartnerCta } from "./Shared";

export function DivisionsPage() {
  return (
    <>
      <PageHero
        eyebrow="Our specialties"
        title="Divisions Overview"
        description="Right Angle Solutions Inc.® offers nationwide services through a lean, qualified team renowned for agility and rapid response to our partners' challenges. Our compact yet highly efficient team delivers exceptional results with minimal resources, ensuring optimal performance and adaptability with our Coast to Coast Services."
        image="/images/ras/safety-environmental-team.jpg"
        crumbs={[{ label: "Capabilities" }]}
        actions={
          <>
            <ButtonLink to="/contact">Schedule a call</ButtonLink>
            <ButtonLink href={SERVICE_REQUEST_URL} variant="outline" icon="external">
              Request Service
            </ButtonLink>
          </>
        }
        asideTitle="Six specialized divisions"
        aside={
          <ul className="-my-1 divide-y divide-border">
            {divisions.map((division, index) => (
              <li key={division.path}>
                <a href={`#${division.slug}`} className="group flex items-center gap-3.5 py-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-sm bg-brand/8 transition-colors group-hover:bg-brand">
                    <img src={division.icon.dark} alt="" width={36} height={50} className="h-5 w-auto group-hover:hidden" />
                    <img src={division.icon.light} alt="" width={36} height={50} className="hidden h-5 w-auto group-hover:block" />
                  </span>
                  <span className="min-w-0 flex-1 font-display text-[0.92rem] font-semibold uppercase leading-tight tracking-[0.03em] text-brand-ink transition-colors group-hover:text-brand">
                    {division.title}
                  </span>
                  <span className="font-display text-xs font-bold tabular-nums text-muted-foreground">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        }
      />

      <SectionNav
        items={[
          { id: "divisions", label: "Divisions" },
          { id: "advantage", label: "One partner" },
          { id: "who-we-serve", label: "Who we serve" },
        ]}
        cta={
          <a
            href={EMERGENCY_TEL}
            className="inline-flex items-center gap-2 rounded-sm bg-brand px-4 py-2 font-display text-xs font-semibold uppercase tracking-[0.14em] text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            24/7: {EMERGENCY_PHONE}
          </a>
        }
      />

      {/* Division feature rows */}
      <Anchor id="divisions" label="Divisions" className="bg-background">
        <div className="site-container py-16 lg:py-24">
          <HeaderRow
            eyebrow="One relationship"
            title="Six divisions. One accountable partner."
            description="Each division brings specialized, self-performing expertise—coordinated by one team, one point of contact, and one standard of safety."
          />

          <div className="divide-y divide-border">
            {divisions.map((division, index) => {
              const services = division.serviceGroups.flatMap((group) => group.items);
              const flip = index % 2 === 1;
              const served = marketsForDivision(division.path);
              return (
                <article
                  key={division.path}
                  id={division.slug}
                  className="grid scroll-mt-[calc(var(--header-h,7.5rem)+4rem)] gap-8 py-12 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-16"
                >
                  <Reveal className={cn("relative", flip && "lg:order-2")}>
                    <Link
                      to={division.path}
                      className="group relative block overflow-hidden rounded-sm bg-navy shadow-card"
                      tabIndex={-1}
                      aria-hidden="true"
                    >
                      <img
                        src={division.images.card}
                        alt=""
                        loading="lazy"
                        className="aspect-[16/11] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                      <span className="surface-dark absolute left-0 top-0 flex items-center gap-3 bg-navy-deep/90 py-2.5 pl-3 pr-4 backdrop-blur">
                        <img
                          src={division.icon.light}
                          alt=""
                          width={36}
                          height={50}
                          className="h-7 w-auto"
                        />
                        <span className="font-display text-lg font-bold tabular-nums text-on-dark">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </span>
                    </Link>
                  </Reveal>

                  <Reveal delay={100} className={cn(flip && "lg:order-1")}>
                    <p className="font-display text-[0.8rem] font-semibold uppercase tracking-[0.22em] text-brand">
                      Division {String(index + 1).padStart(2, "0")} · {services.length} capabilities
                    </p>
                    <h3 className="display-title mt-3 text-[2.1rem] text-brand-ink sm:text-[2.6rem]">
                      <Link to={division.path} className="transition-colors hover:text-brand">
                        {division.title}
                      </Link>
                    </h3>
                    <p className="mt-4 text-[1.02rem] leading-relaxed text-muted-foreground">
                      {division.overview}
                    </p>
                    <ul className="mt-6 grid gap-x-8 border-t border-border sm:grid-cols-2">
                      {services.slice(0, 6).map((service) => (
                        <li
                          key={service}
                          className="flex items-start gap-3 border-b border-border py-3 text-[0.95rem] leading-snug text-foreground/85"
                        >
                          <Check
                            className="mt-0.5 size-4 shrink-0 text-brand"
                            strokeWidth={2.5}
                            aria-hidden="true"
                          />
                          {service}
                        </li>
                      ))}
                    </ul>
                    {served.length ? (
                      <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                        <span className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-brand-ink">
                          Markets
                        </span>
                        {served.map((market, marketIndex) => (
                          <span key={market.path} className="inline-flex items-center gap-3">
                            <Link to={market.path} className="hover:text-brand hover:underline">
                              {market.title}
                            </Link>
                            {marketIndex < served.length - 1 ? (
                              <span className="text-border">/</span>
                            ) : null}
                          </span>
                        ))}
                      </p>
                    ) : null}
                    <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                      <ButtonLink to={division.path}>Explore division</ButtonLink>
                      <ButtonLink href={SERVICE_REQUEST_URL} variant="ghost" icon="external">
                        Request Service
                      </ButtonLink>
                    </div>
                  </Reveal>
                </article>
              );
            })}
          </div>
        </div>
      </Anchor>

      {/* One partner */}
      <Anchor
        id="advantage"
        label="One partner"
        className="surface-dark relative isolate overflow-hidden bg-navy-deep"
      >
        <div className="diagonal-lines absolute inset-0 -z-10 opacity-40" aria-hidden="true" />
        <div className="site-container py-16 lg:py-20">
          <HeaderRow
            dark
            eyebrow="The RAS advantage"
            title="One partner. Every discipline."
            description="Consolidate vendors, simplify accountability, and get a team that already knows your facility."
          />
          <ul className="mt-10 grid gap-px overflow-hidden rounded-sm bg-on-dark/12 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Layers,
                value: "6",
                label: "Specialized divisions",
                text: "One accountable partner for every discipline.",
              },
              {
                icon: Clock3,
                value: "24/7",
                label: "Emergency response",
                text: "Planned or emergency basis, any time.",
              },
              {
                icon: MapPinned,
                value: "Coast",
                label: "To coast services",
                text: "Licensed regional offices nationwide.",
              },
              {
                icon: UsersRound,
                value: "Fortune",
                label: "50, 100 & 500 clients",
                text: "Plus local, state, and federal agencies.",
              },
            ].map((item, index) => (
              <Reveal
                as="li"
                key={item.label}
                delay={index * 80}
                className="flex flex-col gap-4 bg-navy-deep p-7"
              >
                <item.icon className="size-8 text-mist" strokeWidth={1.5} aria-hidden="true" />
                <p>
                  <span className="block font-display text-4xl font-bold uppercase leading-none text-on-dark">
                    {item.value}
                  </span>
                  <span className="mt-1.5 block font-display text-sm font-semibold uppercase tracking-[0.14em] text-mist">
                    {item.label}
                  </span>
                </p>
                <p className="text-[0.95rem] text-on-dark/75">{item.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </Anchor>

      {/* Who we serve */}
      <Anchor id="who-we-serve" label="Who we serve" className="bg-background">
        <div className="site-container grid gap-12 py-16 lg:grid-cols-2 lg:gap-20 lg:py-24">
          <Reveal>
            <p className="eyebrow flex items-center gap-3">
              <span className="h-px w-8 bg-current opacity-60" aria-hidden="true" />
              Partners nationwide
            </p>
            <h2 className="display-title mt-3 text-[2.3rem] text-brand-ink sm:text-5xl">
              Who We Serve
            </h2>
            <div className="mt-6 space-y-5 text-[1.05rem] leading-relaxed text-muted-foreground lg:text-lg">
              <p>
                Right Angle Solutions Inc.® (“RAS”) proudly serves organizations across the nation
                that rely on consistent, high-quality professional services to achieve their
                business goals. We specialize in supporting our partners—whether they are facility
                managers, corporate offices, or service providers—by delivering reliable,
                detail-oriented solutions that enhance efficiency and performance.
              </p>
              <p>
                Our trained technicians provide a wide range of services tailored to meet the
                specific needs of each partner. We prioritize collaboration, consistency, and
                precision in every task—no matter the size—ensuring exceptional results and building
                long-term partnerships grounded in trust and integrity.
              </p>
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink to="/why-choose-us">Go Now</ButtonLink>
              <ButtonLink to="/markets" variant="ghost">
                Markets we serve
              </ButtonLink>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <p className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-brand-ink">
              Industries we serve
            </p>
            <ul className="mt-3 divide-y divide-border border-y border-border">
              {industries.map((industry) => {
                const Icon = industryIcon(industry);
                return (
                  <li key={industry} className="flex items-center gap-4 py-3.5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-sm bg-brand/8 text-brand">
                      <Icon className="size-5" strokeWidth={1.7} aria-hidden="true" />
                    </span>
                    <span className="font-display text-[1.02rem] font-semibold uppercase leading-tight text-brand-ink">
                      {industry}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>
      </Anchor>

      <ServicePartnerCta text={servicePartnerCta.divisions} label="Contact Us" />
    </>
  );
}

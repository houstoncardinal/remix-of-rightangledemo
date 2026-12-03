import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Check, ChevronRight, Clock3, Mail, Phone } from "lucide-react";

import { divisionFaqs } from "@/data/faqs";
import { marketsForDivision } from "@/data/markets";
import {
  CONTACT_EMAIL,
  EMERGENCY_PHONE,
  EMERGENCY_TEL,
  OFFICE_PHONE,
  OFFICE_TEL,
  SERVICE_REQUEST_URL,
  divisions,
  type Division,
} from "@/data/site";
import { cn } from "@/lib/utils";
import {
  Anchor,
  FaqAccordion,
  HeaderRow,
  SectionNav,
  ServiceLines,
  SpecList,
  SwitcherRail,
  type NavItem,
} from "./Enterprise";
import { ButtonLink, HeroCall, HeroStats, PageHero, Reveal, ServicePartnerCta } from "./Shared";

export function DivisionPage({ division }: { division: Division }) {
  const index = divisions.findIndex((item) => item.path === division.path);
  const others = divisions.filter((item) => item.path !== division.path);
  const served = marketsForDivision(division.path);
  const faqs = divisionFaqs(division);
  const serviceCount = division.serviceGroups.reduce(
    (total, group) => total + group.items.length,
    0,
  );
  const groups = division.serviceGroups;

  const chapters: NavItem[] = [
    { id: "overview", label: "Overview" },
    { id: "capabilities", label: "Capabilities" },
    ...(division.sections.length ? [{ id: "service-lines", label: "Service lines" }] : []),
    ...(served.length ? [{ id: "markets", label: "Markets" }] : []),
    { id: "faq", label: "FAQ" },
    { id: "related", label: "Related" },
  ];

  return (
    <>
      <PageHero
        icon={division.icon.light}
        kicker={`Division ${String(index + 1).padStart(2, "0")} of ${String(divisions.length).padStart(2, "0")}`}
        eyebrow="Your Partner In"
        title={division.title}
        description={division.heroText}
        image={division.images.hero}
        imageAlt={`${division.title} — Right Angle Solutions`}
        crumbs={[{ label: "Capabilities", to: "/divisions" }, { label: division.shortTitle }]}
        actions={
          <>
            <ButtonLink href={SERVICE_REQUEST_URL} icon="external">
              Request Service
            </ButtonLink>
            <ButtonLink to="/contact" variant="outline">
              {division.cta.label}
            </ButtonLink>
          </>
        }
        asideTitle="At a glance"
        aside={
          <>
            <HeroStats
              stats={[
                { value: String(serviceCount), label: "Core capabilities" },
                { value: String(served.length), label: "Markets served" },
                { value: String(division.sections.length || division.serviceGroups.length), label: division.sections.length ? "Service lines" : "Service groups" },
                { value: "24/7", label: "Emergency response" },
              ]}
            />
            <ul className="mt-5 space-y-2.5">
              {division.highlights.map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand text-primary-foreground" aria-hidden="true">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                  <span className="font-display text-[0.9rem] font-semibold uppercase tracking-[0.05em] text-brand-ink">{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5">
              <HeroCall />
            </div>
          </>
        }
        rail={
          <div className="hidden md:block">
            <SwitcherRail
              label="All divisions"
              items={divisions.map((item) => ({
                path: item.path,
                label: item.shortTitle,
                icon: item.icon.light,
                current: item.path === division.path,
              }))}
              renderLink={(item, className, children) => {
                const target = divisions.find((d) => d.path === item.path)!;
                return (
                  <Link to={target.path} className={className} aria-current={item.current ? "page" : undefined}>
                    {children}
                  </Link>
                );
              }}
            />
          </div>
        }
      />

      <SectionNav
        items={chapters}
        cta={
          <a
            href={SERVICE_REQUEST_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-sm bg-brand px-4 py-2 font-display text-xs font-semibold uppercase tracking-[0.14em] text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            Request Service <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        }
      />

      {/* Overview */}
      <Anchor id="overview" label="Overview" className="bg-background">
        <div className="site-container grid gap-12 py-16 lg:grid-cols-2 lg:items-center lg:gap-20 lg:py-24">
          <Reveal>
            <p className="eyebrow flex items-center gap-3">
              <span className="h-px w-8 bg-current opacity-60" aria-hidden="true" />
              Our specialty
            </p>
            <h2 className="display-title mt-3 text-[2.3rem] text-brand-ink sm:text-5xl lg:text-[3.3rem]">
              Expertise built around your operation.
            </h2>
            <div className="mt-6 space-y-5 text-[1.05rem] leading-relaxed text-muted-foreground lg:text-lg">
              {division.specialty.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <ul className="mt-8 divide-y divide-border border-y border-border">
              {division.highlights.map((item) => (
                <li key={item} className="flex items-center gap-4 py-3.5">
                  <span
                    className="grid size-7 shrink-0 place-items-center rounded-full bg-brand/10 text-brand"
                    aria-hidden="true"
                  >
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                  <span className="font-display text-[0.98rem] font-semibold uppercase tracking-[0.06em] text-brand-ink">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink to="/contact">{division.cta.label}</ButtonLink>
              <ButtonLink href={SERVICE_REQUEST_URL} variant="ghost" icon="external">
                Request Service
              </ButtonLink>
            </div>
          </Reveal>

          <Reveal delay={120} className="relative pb-10 sm:pb-12">
            <img
              src={division.images.specialty}
              alt={`${division.title} — Right Angle Solutions team at work`}
              loading="lazy"
              className="aspect-[4/3] w-full rounded-sm object-cover shadow-card sm:aspect-[5/4]"
            />
            <img
              src={division.images.gallery[0] ?? division.images.card}
              alt=""
              loading="lazy"
              className="absolute bottom-0 left-4 aspect-[4/3] w-[42%] rounded-sm border-4 border-background object-cover shadow-card sm:left-6"
            />
            <div className="surface-dark absolute bottom-4 right-4 flex items-center gap-3 rounded-sm bg-navy-deep/95 px-4 py-3 shadow-card sm:bottom-6 sm:right-6 sm:px-5 sm:py-4">
              <Clock3 className="size-6 shrink-0 text-mist" aria-hidden="true" />
              <span>
                <span className="block font-display text-xl font-bold leading-none text-on-dark sm:text-2xl">
                  24/7
                </span>
                <span className="mt-1 block font-display text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-on-dark-muted">
                  Emergency response
                </span>
              </span>
            </div>
          </Reveal>
        </div>
      </Anchor>

      {/* Capabilities */}
      <Anchor id="capabilities" label="Capabilities" className="border-y border-border bg-card">
        <div className="site-container py-16 lg:py-24">
          <HeaderRow
            eyebrow="Capabilities"
            title={
              groups.length > 1 ? "What we deliver." : (groups[0]?.title ?? "What we deliver.")
            }
            description={`${serviceCount} core capabilities from our ${division.title} division—available on a planned or emergency basis.`}
          />
          <div className={cn("mt-4 grid gap-x-16 gap-y-12", groups.length > 1 && "lg:grid-cols-2")}>
            {groups.map((group, groupIndex) => {
              const start = groups
                .slice(0, groupIndex)
                .reduce((total, item) => total + item.items.length, 1);
              return (
                <Reveal key={group.title} delay={groupIndex * 100}>
                  {groups.length > 1 ? (
                    <h3 className="mt-6 font-display text-2xl font-semibold uppercase leading-tight text-brand-ink">
                      {group.title}
                    </h3>
                  ) : null}
                  {group.intro ? (
                    <p className="mt-3 leading-relaxed text-muted-foreground">{group.intro}</p>
                  ) : null}
                  <SpecList items={group.items} start={start} columns={groups.length > 1 ? 1 : 2} />
                </Reveal>
              );
            })}
          </div>
        </div>
      </Anchor>

      {/* Service lines */}
      {division.sections.length ? (
        <Anchor id="service-lines" label="Service lines" className="bg-background">
          <div className="site-container py-16 lg:py-24">
            <HeaderRow
              eyebrow="Service lines"
              title="Our services in detail."
              description="Select a service line to see how RAS supports your facility—from planning through execution."
            />
            <Reveal delay={120} className="mt-10">
              <ServiceLines lines={division.sections} label={`${division.title} service lines`} />
            </Reveal>
          </div>
        </Anchor>
      ) : null}

      {/* Markets served */}
      {served.length ? (
        <Anchor
          id="markets"
          label="Markets"
          className="surface-dark relative isolate overflow-hidden bg-navy-deep"
        >
          <div className="diagonal-lines absolute inset-0 -z-10 opacity-40" aria-hidden="true" />
          <div className="site-container py-16 lg:py-24">
            <HeaderRow
              dark
              eyebrow="Markets served"
              title="Where this division delivers."
              description={`${division.title} supports ${served.length} of the 4 markets we serve nationwide.`}
            />
            <ul
              className={cn(
                "mt-10 grid gap-4 sm:grid-cols-2",
                served.length >= 4 ? "lg:grid-cols-4" : served.length === 3 ? "lg:grid-cols-3" : "",
              )}
            >
              {served.map((market, marketIndex) => (
                <Reveal as="li" key={market.path} delay={marketIndex * 80} className="h-full">
                  <Link
                    to={market.path}
                    className="group flex h-full items-center gap-4 overflow-hidden rounded-sm border border-on-dark/12 bg-on-dark/[0.04] p-3 transition-colors hover:border-mist/50 hover:bg-on-dark/[0.08] sm:flex-col sm:items-stretch sm:p-0"
                  >
                    <span className="relative block size-20 shrink-0 overflow-hidden rounded-sm sm:aspect-[16/10] sm:size-auto sm:rounded-none">
                      <img
                        src={market.image}
                        alt=""
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col sm:p-5">
                      <span className="font-display text-lg font-semibold uppercase leading-tight text-on-dark sm:text-xl">
                        {market.title}
                      </span>
                      <span className="mt-1 text-sm text-on-dark/70">{market.tagline}</span>
                      <span className="mt-auto hidden items-center justify-between pt-5 font-display text-xs font-semibold uppercase tracking-[0.18em] text-mist sm:flex">
                        Explore market
                        <ArrowRight
                          className="size-4 transition-transform group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </span>
                    </span>
                    <ArrowRight
                      className="size-5 shrink-0 text-mist sm:hidden"
                      aria-hidden="true"
                    />
                  </Link>
                </Reveal>
              ))}
            </ul>
          </div>
        </Anchor>
      ) : null}

      {/* FAQ */}
      <Anchor id="faq" label="FAQ" className="bg-background">
        <div className="site-container grid gap-10 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16 lg:py-24">
          <Reveal>
            <p className="eyebrow flex items-center gap-3">
              <span className="h-px w-8 bg-current opacity-60" aria-hidden="true" />
              FAQ
            </p>
            <h2 className="display-title mt-3 text-[2.3rem] text-brand-ink sm:text-5xl">
              Frequently asked questions.
            </h2>
            <p className="mt-5 text-[1.05rem] leading-relaxed text-muted-foreground">
              Answers to common questions about {division.title.toLowerCase()} from Right Angle
              Solutions.
            </p>
            <div className="mt-8 rounded-sm border border-border bg-card p-6">
              <p className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-brand-ink">
                Still have questions?
              </p>
              <div className="mt-4 grid gap-2.5 text-[0.95rem]">
                <a
                  href={OFFICE_TEL}
                  className="flex items-center gap-3 text-muted-foreground hover:text-brand"
                >
                  <Phone className="size-4 shrink-0 text-brand" aria-hidden="true" /> {OFFICE_PHONE}
                </a>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="flex min-w-0 items-center gap-3 text-muted-foreground hover:text-brand"
                >
                  <Mail className="size-4 shrink-0 text-brand" aria-hidden="true" />
                  <span className="truncate">{CONTACT_EMAIL}</span>
                </a>
              </div>
              <ButtonLink to="/contact" variant="ghost" className="mt-5 w-full">
                Contact our team
              </ButtonLink>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <FaqAccordion faqs={faqs} />
          </Reveal>
        </div>
      </Anchor>

      {/* Related divisions */}
      <Anchor id="related" label="Related divisions" className="border-t border-border bg-card">
        <div className="site-container py-16 lg:py-24">
          <HeaderRow
            eyebrow="Connected expertise"
            title="Explore other divisions."
            description={
              <Link
                to="/divisions"
                className="group inline-flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-[0.16em] text-brand"
              >
                View all capabilities
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            }
          />
          <ul className="mt-2 grid sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-3 lg:gap-x-12">
            {others.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className="group flex items-center gap-5 border-b border-border py-5 transition-colors hover:border-brand/40"
                >
                  <span className="grid size-12 shrink-0 place-items-center rounded-sm bg-brand/8 transition-colors group-hover:bg-brand">
                    <img
                      src={item.icon.dark}
                      alt=""
                      width={36}
                      height={50}
                      className="h-7 w-auto group-hover:hidden"
                    />
                    <img
                      src={item.icon.light}
                      alt=""
                      width={36}
                      height={50}
                      className="hidden h-7 w-auto group-hover:block"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-lg font-semibold uppercase leading-tight text-brand-ink group-hover:text-brand">
                      {item.title}
                    </span>
                    <span className="mt-0.5 block text-sm text-muted-foreground">
                      {item.serviceGroups.reduce((total, group) => total + group.items.length, 0)}{" "}
                      core capabilities
                    </span>
                  </span>
                  <ArrowRight
                    className="size-5 shrink-0 text-brand/50 transition-all group-hover:translate-x-1 group-hover:text-brand"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Anchor>

      <ServicePartnerCta text={division.cta.text} label={division.cta.label} />
    </>
  );
}

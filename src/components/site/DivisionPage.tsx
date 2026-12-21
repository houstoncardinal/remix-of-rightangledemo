import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight, MessageSquareText, Phone, Send } from "lucide-react";

import { capabilityStatement, naicsFor, pastPerformanceFor } from "@/data/company";
import { capabilitiesFor } from "@/data/capabilities";
import { divisionFaqs } from "@/data/faqs";
import { marketsForDivision } from "@/data/markets";
import {
  EMERGENCY_PHONE,
  EMERGENCY_TEL,
  SERVICE_REQUEST_URL,
  divisions,
  type Division,
} from "@/data/site";
import { cn } from "@/lib/utils";
import {
  BandHeading,
  BandIcon,
  FaqBand,
  LandingHero,
  PanelStrip,
  PhotoCredit,
  PartnerBand,
  PillarBand,
  StatBand,
  StepBadge,
} from "./Landing";
import { pillarIcons } from "./pillars";
import { ButtonLink, CheckList, Paragraphs, Reveal } from "./Shared";

/** Promises shown beside the partner band on division, market and capability pages. */
export const actionPromises = [
  {
    icon: <Send className="size-8" strokeWidth={1.6} />,
    title: "Request service",
    text: "Submit a request through our client hub.",
    href: SERVICE_REQUEST_URL,
  },
  {
    icon: <Phone className="size-8" strokeWidth={1.6} />,
    title: "24/7 emergency",
    text: `Call ${EMERGENCY_PHONE}, any hour.`,
    href: EMERGENCY_TEL,
    tone: "emergency" as const,
  },
  {
    icon: <MessageSquareText className="size-8" strokeWidth={1.6} />,
    title: "Talk to our team",
    text: "The right division answers—usually within one business day.",
    to: "/contact" as const,
  },
];

/**
 * The division's service lines as tabs: a compact selector (2-up on phones,
 * a vertical list on desktop) beside one detail panel. Deep links such as
 * /divisions/sustainables#stormwater-water open the matching tab.
 */
function ServiceExplorer({ division, number }: { division: Division; number: number }) {
  const items = division.capabilities;
  const [active, setActive] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const open = () => {
      const index = items.findIndex((item) => `#${item.id}` === window.location.hash);
      if (index < 0) return;
      setActive(index);
      requestAnimationFrame(() => sectionRef.current?.scrollIntoView({ block: "start" }));
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, [items]);

  const select = (index: number, focus = false) => {
    const next = (index + items.length) % items.length;
    setActive(next);
    if (focus) tabRefs.current[next]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const keys: Record<string, number> = {
      ArrowRight: 1,
      ArrowDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
    };
    if (event.key in keys) {
      event.preventDefault();
      select(index + keys[event.key]!, true);
    } else if (event.key === "Home") {
      event.preventDefault();
      select(0, true);
    } else if (event.key === "End") {
      event.preventDefault();
      select(items.length - 1, true);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="capabilities"
      aria-labelledby="capabilities-title"
      className="scroll-mt-28 bg-background"
    >
      <div className="site-container py-12 lg:py-16">
        <BandHeading
          id="capabilities-title"
          eyebrow={`Division ${String(number).padStart(2, "0")} · ${division.title} services`}
          title={`${items.length} service lines. One accountable team.`}
          lead={division.overview}
        />
        <div className="mt-8 grid gap-4 lg:mt-10 lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-6">
          <div
            role="tablist"
            aria-label={`${division.title} service lines`}
            aria-orientation="vertical"
            className="grid grid-cols-2 gap-2 lg:grid-cols-1 lg:content-start"
          >
            {items.map((item, index) => {
              const selected = index === active;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  ref={(node) => {
                    tabRefs.current[index] = node;
                  }}
                  type="button"
                  role="tab"
                  id={`tab-${item.id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${item.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => select(index)}
                  onKeyDown={(event) => onKeyDown(event, index)}
                  className={cn(
                    "relative flex min-h-14 items-center gap-3 rounded-sm border px-3 py-2.5 text-left transition-colors lg:px-4 lg:py-3.5",
                    selected
                      ? "border-navy-deep bg-navy-deep text-white"
                      : "border-border bg-card text-brand-ink hover:border-brand/50",
                    items.length % 2 === 1 &&
                      index === items.length - 1 &&
                      "col-span-2 lg:col-span-1",
                  )}
                >
                  {selected ? (
                    <span className="absolute inset-y-0 left-0 w-1 bg-mist" aria-hidden="true" />
                  ) : null}
                  <Icon
                    className={cn(
                      "size-5 shrink-0 lg:size-6",
                      selected ? "text-mist" : "text-brand",
                    )}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[0.92rem] font-semibold uppercase leading-tight tracking-[0.03em] lg:text-[1.05rem]">
                      {item.title}
                    </span>
                    <span
                      className={cn(
                        "mt-0.5 hidden text-[0.82rem] leading-snug lg:block",
                        selected ? "text-on-dark-muted" : "text-muted-foreground",
                      )}
                    >
                      {item.lines.join(" ")}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "hidden font-display text-xs font-semibold tabular-nums lg:block",
                      selected ? "text-mist" : "text-brand/40",
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </button>
              );
            })}
          </div>

          {items.map((item, index) => (
            <article
              key={item.id}
              role="tabpanel"
              id={`panel-${item.id}`}
              aria-labelledby={`tab-${item.id}`}
              hidden={index !== active}
              className="overflow-hidden rounded-sm border border-border bg-card animate-in fade-in duration-300"
            >
              <div className="grid md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                <div className="relative aspect-[16/10] overflow-hidden bg-navy md:aspect-auto md:min-h-full">
                  <img
                    src={item.image}
                    alt={`${item.title} — Right Angle Solutions`}
                    loading="lazy"
                    className="absolute inset-0 size-full object-cover"
                  />
                  <PhotoCredit src={item.image} className="bottom-2 right-2" />
                  <span className="absolute left-0 top-0 bg-brand px-3 py-1.5 font-display text-sm font-bold text-primary-foreground">
                    {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
                  </span>
                </div>
                <div className="p-6 sm:p-8">
                  <h3 className="display-title text-[1.8rem] text-brand-ink sm:text-[2.2rem]">
                    {item.title}
                  </h3>
                  <div className="mt-3 h-1 w-12 bg-brand" aria-hidden="true" />
                  <div className="mt-4 space-y-3 text-[1rem] leading-relaxed text-muted-foreground">
                    {item.paragraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                  <CheckList items={item.items} columns={2} className="mt-4" />
                  <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-4">
                    <ButtonLink
                      href={SERVICE_REQUEST_URL}
                      icon="external"
                      className="min-h-11 px-5 text-[0.8rem]"
                    >
                      Request this service
                    </ButtonLink>
                    {index < items.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => select(index + 1)}
                        className="inline-flex min-h-11 items-center gap-2 font-display text-sm font-semibold uppercase tracking-[0.14em] text-brand"
                      >
                        Next: {items[index + 1]!.title}
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/** FAQ sidebar: a direct line to the team instead of more reading. */
export function QuestionsAside() {
  return (
    <div className="rounded-sm border border-border bg-card p-6">
      <p className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-brand-ink">
        Still have questions?
      </p>
      <p className="mt-2 text-[0.95rem] leading-relaxed text-muted-foreground">
        Talk with the division that does the work—planned project, ongoing program or emergency.
      </p>
      <div className="mt-5 grid gap-2.5">
        <ButtonLink to="/contact" className="w-full">
          Contact our team
        </ButtonLink>
        <a
          href={EMERGENCY_TEL}
          className="flex min-h-12 items-center justify-center gap-2 rounded-sm border border-safety-red/40 px-4 font-display text-sm font-semibold uppercase tracking-[0.12em] text-safety-red transition-colors hover:bg-safety-red hover:text-white"
        >
          <Phone className="size-4" aria-hidden="true" /> 24/7: {EMERGENCY_PHONE}
        </a>
      </div>
    </div>
  );
}

export function DivisionPage({ division }: { division: Division }) {
  const others = divisions.filter((item) => item.path !== division.path);
  const served = marketsForDivision(division.path);
  const proof = pastPerformanceFor(division.path);
  const naics = naicsFor(division.path);
  const faqs = divisionFaqs(division);
  const number = divisions.findIndex((item) => item.path === division.path) + 1;

  return (
    <>
      <LandingHero
        crumbs={[{ label: "Divisions", to: "/divisions" }, { label: division.title }]}
        icon={division.icon.light}
        kicker={division.lines}
        title={division.title}
        titleClassName="sm:text-[5rem] lg:text-[6rem]"
        text={division.heroText}
        image={division.images.hero}
        imageAlt={`${division.title} division — Right Angle Solutions crews at work`}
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
      />

      {/* Service lines — one explorer instead of a long stack of rows */}
      <ServiceExplorer division={division} number={number} />

      {/* Experience & expertise */}
      <section aria-labelledby="expertise-title" className="border-y border-border bg-card">
        <div className="site-container grid gap-8 py-11 sm:py-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center lg:gap-14 lg:py-16">
          <Reveal>
            <p className="eyebrow tracking-[0.24em]">Experience you can verify</p>
            <h2
              id="expertise-title"
              className="display-title mt-2 text-[2.3rem] text-brand-ink sm:text-5xl"
            >
              {division.intro.title}
            </h2>
            <Paragraphs items={division.intro.paragraphs} visible={1} />
            {naics.length ? (
              <div className="mt-8">
                <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  NAICS codes
                </p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {naics.map((code) => (
                    <li
                      key={code.code}
                      className="inline-flex items-center gap-2 rounded-sm border border-border bg-background px-3 py-2 text-sm"
                    >
                      <span className="font-display font-bold tracking-[0.06em] text-brand">
                        {code.code}
                      </span>
                      <span className="text-foreground/80">{code.title}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </Reveal>

          <Reveal delay={120} className="relative">
            <img
              src={division.images.feature}
              alt={`${division.title} work by Right Angle Solutions`}
              loading="lazy"
              className="aspect-[4/3] w-full rounded-sm object-cover shadow-card"
            />
            {proof.length ? (
              <div className="surface-dark relative -mt-16 ml-4 mr-4 rounded-sm bg-navy-deep p-6 shadow-card sm:ml-10 sm:mr-0 sm:p-7 lg:-ml-10">
                <p className="font-display text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-mist">
                  Proven with
                </p>
                <ul className="mt-4 divide-y divide-on-dark/10">
                  {proof.map((item) => (
                    <li key={item.id} className="flex items-baseline justify-between gap-4 py-2.5">
                      <span className="font-display text-lg font-semibold uppercase leading-tight text-on-dark">
                        {item.client}
                      </span>
                      <span className="shrink-0 font-display text-sm font-bold text-mist">
                        {item.metric.value}
                      </span>
                    </li>
                  ))}
                </ul>
                <Link
                  to="/capabilities"
                  hash="past-performance"
                  className="mt-4 inline-flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-[0.18em] text-on-dark-muted transition-colors hover:text-on-dark"
                >
                  Past performance <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            ) : null}
          </Reveal>
        </div>
      </section>

      {/* Core capabilities this division leads or supports */}
      <PillarBand
        id="core-capabilities"
        className="border-t border-border bg-card"
        cellClassName="bg-card hover:bg-background"
        eyebrow="Core capabilities"
        title={`Where ${division.title} fits.`}
        lead={
          <>
            The core capabilities the {division.title} division leads or supports.{" "}
            <Link to="/capabilities" className="font-semibold text-brand hover:underline">
              All capabilities
            </Link>
          </>
        }
        items={capabilitiesFor(division.path).map((capability) => ({
          key: capability.id,
          title: capability.title,
          text: capability.summary,
          meta:
            capability.division === division.path
              ? "Led by this division"
              : "Supported by this division",
          icon: <BandIcon icon={capability.icon} className="size-14" />,
          to: capability.path,
          cta: "View capability",
        }))}
      />

      {/* Proven results — or markets served when there is one project */}
      {proof.length >= 2 ? (
        <PanelStrip
          id="proven-results"
          eyebrow="Proven results"
          title="Trusted where it matters most."
          lead={`Engagements where our ${division.title} capabilities delivered.`}
          panels={proof.map((item) => ({
            key: item.id,
            title: item.client,
            tagline: item.scope,
            image: item.image,
            metric: item.metric,
            tag: "Past performance",
          }))}
          action={{ label: "View all past performance", to: "/capabilities" }}
        />
      ) : (
        <PanelStrip
          id="markets-served"
          eyebrow="Markets served"
          title="Where this division delivers."
          lead={`${division.title} supports ${served.length} of the four markets we serve nationwide.`}
          panels={served.map((market) => ({
            key: market.path,
            title: market.title,
            tagline: market.tagline,
            description: market.evidence[division.path]?.quote,
            image: market.image,
            imageAlt: market.imageAlt,
            to: market.path,
            tag: "Market",
          }))}
          action={{ label: "View all markets", to: "/markets" }}
        />
      )}

      <StatBand label={`${division.title} by the numbers`} stats={division.stats} />

      {/* How we deliver */}
      <PillarBand
        id="approach"
        eyebrow="How we deliver"
        title="Understand. Remove. Execute. Deliver."
        lead="The same four commitments guide every RAS engagement."
        items={capabilityStatement.motto.map((step, index) => ({
          key: step,
          title: step.replace(/\.$/, ""),
          text: division.approach[index],
          icon: <StepBadge n={index + 1} />,
        }))}
      />

      {/* Markets served (when the strip above showed past performance) */}
      {proof.length >= 2 && served.length ? (
        <section aria-labelledby="served-title" className="border-t border-border bg-card">
          <div className="site-container py-11 sm:py-12 lg:py-16">
            <BandHeading
              id="served-title"
              eyebrow="Markets served"
              title="Where this division delivers."
              lead={`${division.title} supports ${served.length} of the four markets we serve nationwide.`}
            />
            <ul
              className={cn(
                "mt-8 grid gap-3 sm:grid-cols-2 sm:gap-4",
                served.length >= 4 ? "lg:grid-cols-4" : served.length === 3 && "lg:grid-cols-3",
              )}
            >
              {served.map((market, index) => {
                const evidence = market.evidence[division.path];
                return (
                  <Reveal as="li" key={market.path} delay={index * 80} className="h-full">
                    <Link
                      to={market.path}
                      className="group flex h-full overflow-hidden rounded-sm border border-border bg-background transition-[border-color,box-shadow] hover:border-brand/40 hover:shadow-card sm:flex-col"
                    >
                      <span className="relative block w-28 shrink-0 overflow-hidden sm:aspect-[16/9] sm:w-auto">
                        <img
                          src={market.image}
                          alt=""
                          loading="lazy"
                          className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105 sm:static"
                        />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
                        <span className="font-display text-xl font-semibold uppercase leading-tight text-brand-ink group-hover:text-brand">
                          {market.title}
                        </span>
                        <span className="mt-1 text-sm text-muted-foreground">{market.tagline}</span>
                        {evidence ? (
                          <span className="mt-4 hidden border-l-2 border-brand/30 pl-3 text-sm italic leading-snug text-foreground/75 sm:block">
                            “{evidence.quote}”
                          </span>
                        ) : null}
                        <span className="mt-auto flex items-center justify-between pt-3 font-display text-xs font-semibold uppercase tracking-[0.18em] text-brand sm:pt-5">
                          Explore market
                          <ArrowRight
                            className="size-4 transition-transform group-hover:translate-x-1"
                            aria-hidden="true"
                          />
                        </span>
                      </span>
                    </Link>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>
      ) : null}

      <FaqBand
        faqs={faqs}
        lead={`Answers to common questions about the RAS ${division.title} division.`}
        aside={<QuestionsAside />}
      />

      <PillarBand
        id="related"
        className="border-t border-border bg-card"
        cellClassName="bg-card hover:bg-background"
        eyebrow="Connected expertise"
        title="Explore other divisions."
        lead={
          <Link
            to="/divisions"
            className="group inline-flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-[0.16em] text-brand"
          >
            All six divisions
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        }
        items={others.map((item) => {
          const Icon = pillarIcons[item.slug]!;
          return {
            key: item.path,
            title: item.title,
            lines: item.lines,
            icon: <Icon className="size-14" />,
            to: item.path,
          };
        })}
      />

      <PartnerBand
        eyebrow="One accountable partner"
        title={division.cta.title}
        text={division.cta.text}
        primary={{ label: division.cta.label, to: "/contact" }}
        promises={actionPromises}
        image={division.images.hero}
      />
    </>
  );
}

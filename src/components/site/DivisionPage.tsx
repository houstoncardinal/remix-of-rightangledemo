import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight, MessageSquareText, Phone, Send } from "lucide-react";

import { capabilityStatement, naicsFor, pastPerformanceFor } from "@/data/company";
import { capabilitiesFor } from "@/data/capabilities";
import { divisionFaqs } from "@/data/faqs";
import { marketsForDivision } from "@/data/markets";
import { marketDetails, projectDetails, projectLink } from "@/data/panels";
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
} from "./Landing";
import { SectionNav } from "./Enterprise";
import { ButtonLink, CheckList, Paragraphs, Reveal, TrustBadges } from "./Shared";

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
 * The division's service lines.
 *
 * Desktop: a row of service-line tabs over one wide panel — copy, checklist
 * and actions beside the photo — so everything reads on one screen.
 * Phones & tablets: an accordion; each line opens right beneath its own
 * heading (one at a time) and the page realigns so it is always in view —
 * no tapping a tab and then scrolling to find the content.
 * Deep links such as /divisions/sustainables#stormwater-water open that line.
 */
function ServiceExplorer({ division, number }: { division: Division; number: number }) {
  const items = division.capabilities;
  const [active, setActive] = useState(0);
  // Phones start with every line folded: the whole list is visible at a glance.
  const [open, setOpen] = useState<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const headRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const total = String(items.length).padStart(2, "0");

  useEffect(() => {
    const openFromHash = () => {
      const index = items.findIndex((item) => `#${item.id}` === window.location.hash);
      if (index < 0) return;
      setActive(index);
      setOpen(index);
      requestAnimationFrame(() => sectionRef.current?.scrollIntoView({ block: "start" }));
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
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

  /** Mobile: open one line and keep its heading in view while the others fold. */
  const toggle = (index: number) => {
    const next = open === index ? null : index;
    setOpen(next);
    if (next === null) return;
    window.setTimeout(() => {
      const head = headRefs.current[next];
      if (!head) return;
      const offset =
        (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) ||
          0) + 64;
      const top = head.getBoundingClientRect().top;
      if (top < offset || top > window.innerHeight * 0.55) {
        window.scrollTo({ top: top + window.scrollY - offset - 8, behavior: "smooth" });
      }
    }, 360);
  };

  const current = items[active]!;
  const CurrentIcon = current.icon;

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
          eyebrow={`Division ${String(number).padStart(2, "0")} · ${division.title}`}
          title={`${items.length} service lines. One accountable team.`}
          lead={division.overview}
        />

        {/* Desktop: tabs over one panel */}
        <div className="mt-9 hidden lg:block">
          <div
            role="tablist"
            aria-label={`${division.title} service lines`}
            className={cn(
              "grid gap-2.5",
              items.length === 3 && "grid-cols-3",
              items.length === 4 && "grid-cols-4",
              items.length >= 5 && "grid-cols-5",
            )}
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
                    "group relative flex h-full flex-col items-start overflow-hidden rounded-lg border p-4 text-left transition-[background-color,border-color,box-shadow] duration-200 xl:p-5",
                    selected
                      ? "border-brand bg-white shadow-[0_18px_36px_-24px_rgb(15_24_48/0.7)]"
                      : "border-border bg-tint hover:border-brand/40 hover:bg-white",
                  )}
                >
                  <span
                    className={cn(
                      "absolute inset-x-0 top-0 h-[3px] transition-colors",
                      selected ? "bg-brand" : "bg-transparent",
                    )}
                    aria-hidden="true"
                  />
                  <span className="flex w-full items-center justify-between gap-3">
                    <span
                      className={cn(
                        "grid size-10 place-items-center rounded-md transition-colors",
                        selected
                          ? "bg-brand text-white"
                          : "bg-white text-brand ring-1 ring-border group-hover:ring-brand/30",
                      )}
                    >
                      <Icon className="size-5" strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <span
                      className={cn(
                        "font-display text-xs font-semibold tabular-nums tracking-[0.12em]",
                        selected ? "text-brand" : "text-brand/40",
                      )}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </span>
                  <span className="mt-3.5 block font-display text-[1.05rem] font-semibold uppercase leading-tight tracking-[0.02em] text-brand-ink">
                    {item.title}
                  </span>
                  <span className="mt-1 block text-[0.84rem] leading-snug text-muted-foreground">
                    {item.lines.join(" ")}
                  </span>
                </button>
              );
            })}
          </div>

          <article
            key={current.id}
            role="tabpanel"
            id={`panel-${current.id}`}
            aria-labelledby={`tab-${current.id}`}
            className="mt-3 grid grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] overflow-hidden rounded-lg border border-border bg-white shadow-[0_24px_50px_-36px_rgb(15_24_48/0.55)] animate-in fade-in duration-300"
          >
            <div className="p-8 xl:p-10">
              <p className="flex items-center gap-3 font-display text-[0.78rem] font-semibold uppercase tracking-[0.22em] text-brand">
                <CurrentIcon className="size-4" aria-hidden="true" />
                Service line {String(active + 1).padStart(2, "0")} of {total}
              </p>
              <h3 className="display-title mt-2 text-[2.1rem] text-brand-ink xl:text-[2.4rem]">
                {current.title}
              </h3>
              <div className="mt-4 space-y-3 text-[1rem] leading-relaxed text-muted-foreground">
                {current.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <CheckList items={current.items} columns={2} className="mt-4" />
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <ButtonLink
                  href={SERVICE_REQUEST_URL}
                  icon="external"
                  className="min-h-11 px-5 text-[0.8rem]"
                >
                  Request this service
                </ButtonLink>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => select(active - 1)}
                    aria-label={`Previous: ${items[(active - 1 + items.length) % items.length]!.title}`}
                    className="grid size-11 place-items-center rounded-full border border-border text-brand-ink transition-colors hover:border-brand hover:text-brand"
                  >
                    <ArrowRight className="size-4 rotate-180" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => select(active + 1)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border pl-4 pr-3 font-display text-[0.78rem] font-semibold uppercase tracking-[0.14em] text-brand-ink transition-colors hover:border-brand hover:text-brand"
                  >
                    Next: {items[(active + 1) % items.length]!.title}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
            <div className="relative min-h-[26rem] overflow-hidden bg-navy">
              <img
                src={current.image}
                alt={`${current.title} — Right Angle Solutions`}
                loading="lazy"
                className="absolute inset-0 size-full object-cover"
              />
              <span
                className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,color-mix(in_oklab,var(--navy-deep)_55%,transparent))]"
                aria-hidden="true"
              />
              <PhotoCredit src={current.image} className="bottom-2 right-2" />
              <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 font-display text-sm font-bold tabular-nums text-navy-deep shadow-sm">
                {String(active + 1).padStart(2, "0")} / {total}
              </span>
            </div>
          </article>
        </div>

        {/* Phones & tablets: an accordion that opens in place */}
        <ul className="mt-7 space-y-2.5 lg:hidden">
          {items.map((item, index) => {
            const expanded = open === index;
            const Icon = item.icon;
            return (
              <li
                key={item.id}
                className={cn(
                  "overflow-hidden rounded-lg border bg-white transition-[border-color,box-shadow] duration-300",
                  expanded
                    ? "border-brand shadow-[0_20px_40px_-28px_rgb(15_24_48/0.7)]"
                    : "border-border",
                )}
              >
                <h3>
                  <button
                    ref={(node) => {
                      headRefs.current[index] = node;
                    }}
                    type="button"
                    id={`acc-${item.id}`}
                    aria-expanded={expanded}
                    aria-controls={`acc-panel-${item.id}`}
                    onClick={() => toggle(index)}
                    className="flex w-full scroll-mt-40 items-center gap-3.5 p-4 text-left"
                  >
                    <span
                      className={cn(
                        "grid size-11 shrink-0 place-items-center rounded-md transition-colors",
                        expanded ? "bg-brand text-white" : "bg-tint text-brand",
                      )}
                    >
                      <Icon className="size-5" strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-[1.05rem] font-semibold uppercase leading-tight tracking-[0.02em] text-brand-ink">
                        {item.title}
                      </span>
                      <span className="mt-0.5 block text-[0.84rem] leading-snug text-muted-foreground">
                        {item.lines.join(" ")}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "grid size-8 shrink-0 place-items-center rounded-full border transition-[transform,background-color,border-color,color] duration-300",
                        expanded
                          ? "rotate-45 border-brand bg-brand text-white"
                          : "border-border text-brand",
                      )}
                      aria-hidden="true"
                    >
                      <span className="text-lg leading-none">+</span>
                    </span>
                  </button>
                </h3>
                <div
                  id={`acc-panel-${item.id}`}
                  role="region"
                  aria-labelledby={`acc-${item.id}`}
                  className={cn(
                    "grid transition-[grid-template-rows] duration-300 ease-out",
                    expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                  )}
                >
                  <div className="min-h-0 overflow-hidden">
                    <div className="border-t border-border px-4 pb-5 pt-4 sm:px-5">
                      <div className="relative aspect-[16/9] overflow-hidden rounded-md bg-navy">
                        <img
                          src={item.image}
                          alt={`${item.title} — Right Angle Solutions`}
                          loading="lazy"
                          className="absolute inset-0 size-full object-cover"
                        />
                        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 font-display text-xs font-bold tabular-nums text-navy-deep">
                          {String(index + 1).padStart(2, "0")} / {total}
                        </span>
                      </div>
                      <div className="mt-4 space-y-3 text-[0.98rem] leading-relaxed text-muted-foreground">
                        {item.paragraphs.map((paragraph) => (
                          <p key={paragraph}>{paragraph}</p>
                        ))}
                      </div>
                      <CheckList items={item.items} columns={2} className="mt-3" />
                      <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                        <ButtonLink
                          href={SERVICE_REQUEST_URL}
                          icon="external"
                          className="w-full min-h-12 text-[0.82rem]"
                        >
                          Request this service
                        </ButtonLink>
                        {index < items.length - 1 ? (
                          <button
                            type="button"
                            onClick={() => toggle(index + 1)}
                            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-sm border border-border font-display text-[0.8rem] font-semibold uppercase tracking-[0.14em] text-brand-ink transition-colors hover:border-brand hover:text-brand"
                          >
                            Next: {items[index + 1]!.title}
                            <ArrowRight className="size-4" aria-hidden="true" />
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/**
 * The last section on every division page: all six divisions in one compact
 * row (the current one marked), so visitors can move on without scrolling back.
 */
function DivisionNavigator({ current }: { current: string }) {
  return (
    <section aria-labelledby="all-divisions-title" className="border-t border-border bg-white">
      <div className="site-container py-9 lg:py-11">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <p className="eyebrow tracking-[0.24em]">Connected expertise</p>
            <h2
              id="all-divisions-title"
              className="mt-1.5 font-display text-[1.75rem] font-semibold uppercase leading-tight text-brand-ink sm:text-[2rem]"
            >
              Explore other divisions.
            </h2>
          </div>
          <Link
            to="/divisions"
            className="group inline-flex min-h-11 items-center gap-2 font-display text-sm font-semibold uppercase tracking-[0.16em] text-brand"
          >
            All six divisions
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
        <ul className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {divisions.map((item) => {
            const active = item.path === current;
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group flex h-full items-center gap-3 rounded-lg border p-3 transition-[border-color,background-color,box-shadow] duration-200 sm:p-3.5",
                    active
                      ? "border-brand bg-brand text-white"
                      : "border-border bg-white hover:border-brand/40 hover:shadow-[0_12px_28px_-20px_rgb(15_25_55/0.6)]",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-10 shrink-0 place-items-center rounded-md",
                      active ? "bg-white" : "bg-tint",
                    )}
                  >
                    <img
                      src={item.icon.dark}
                      alt=""
                      width={36}
                      height={50}
                      className="h-6 w-auto"
                    />
                  </span>
                  <span className="min-w-0">
                    <span
                      className={cn(
                        "block font-display text-[1rem] font-semibold uppercase leading-tight tracking-[0.03em]",
                        active ? "text-white" : "text-brand-ink group-hover:text-brand",
                      )}
                    >
                      {item.title}
                    </span>
                    {active ? (
                      <span className="mt-0.5 block font-display text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-mist">
                        You’re here
                      </span>
                    ) : null}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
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
  const served = marketsForDivision(division.path);
  const proof = pastPerformanceFor(division.path);
  const naics = naicsFor(division.path);
  const faqs = divisionFaqs(division);
  const number = divisions.findIndex((item) => item.path === division.path) + 1;
  const caps = capabilitiesFor(division.path);
  // Markets appear in the photo strip when there's little past performance;
  // otherwise they sit in "Where we deliver" beside the capabilities.
  const marketsInStrip = proof.length < 2;

  // Flow for a buyer, kept tight: who we are and our credentials at a glance
  // → what we do → why trust us (and how we deliver) → proof → where it
  // applies → answers → act → explore the other divisions.
  return (
    <div className="compact-sections">
      <LandingHero
        crumbs={[{ label: "Divisions", to: "/divisions" }, { label: division.title }]}
        icon={division.icon.light}
        kicker={division.lines}
        title={division.title}
        titleClassName="sm:text-[4.25rem] lg:text-[5rem]"
        text={division.heroText}
        image={division.images.hero}
        imageAlt={`${division.title} division — Right Angle Solutions crews at work`}
        compact
        actions={
          <>
            <ButtonLink href={SERVICE_REQUEST_URL} icon="external">
              Request Service
            </ButtonLink>
            <ButtonLink to="/contact" hash={`interest-${division.slug}`} variant="outline">
              {division.cta.label}
            </ButtonLink>
          </>
        }
      >
        {/* Proof at a glance — the division's figures, right where the eye lands. */}
        <dl className="mt-7 grid max-w-2xl grid-cols-2 gap-px overflow-hidden rounded-md border border-on-dark/15 bg-on-dark/15 animate-in fade-in delay-700 duration-700 fill-mode-both sm:grid-cols-4">
          {division.stats.map((stat) => (
            <div
              key={stat.value + stat.label}
              className="bg-navy-deep/75 px-3.5 py-2.5 backdrop-blur-md"
            >
              <dt className="sr-only">{stat.caption}</dt>
              <dd>
                <span className="block font-display text-[1.15rem] font-bold leading-tight text-on-dark">
                  {stat.value}
                </span>
                <span className="mt-0.5 block font-display text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-mist">
                  {stat.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </LandingHero>

      <SectionNav
        items={[
          { id: "capabilities", label: "Services" },
          { id: "experience", label: "Why RAS" },
          marketsInStrip
            ? { id: "markets-served", label: "Markets" }
            : { id: "proven-results", label: "Results" },
          { id: "where-we-deliver", label: "Where we deliver" },
          { id: "faq", label: "FAQ" },
        ]}
        cta={
          <a
            href={SERVICE_REQUEST_URL}
            className="inline-flex items-center gap-2 rounded-sm bg-brand px-4 py-2 font-display text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-primary-hover"
          >
            Request Service
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </a>
        }
      />

      {division.slug === "safety" ? (
        <TrustBadges text="The credentials and memberships behind the RAS safety program." />
      ) : null}

      {/* 1. What we do */}
      <ServiceExplorer division={division} number={number} />

      {/* 2. Why trust us — experience, proof and how we deliver, in one place */}
      <section
        id="experience"
        aria-labelledby="expertise-title"
        className="scroll-mt-28 border-y border-border bg-tint"
      >
        <div className="site-container py-11 sm:py-12 lg:py-16">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start lg:gap-14">
            <Reveal>
              <p className="eyebrow tracking-[0.24em]">Experience you can verify</p>
              <h2
                id="expertise-title"
                className="display-title mt-2 text-[2.3rem] text-brand-ink sm:text-5xl"
              >
                {division.intro.title}
              </h2>
              <Paragraphs items={division.intro.paragraphs} visible={1} collapse="all" />
              {/* How we deliver — the four commitments, condensed */}
              <div className="mt-7">
                <h3 className="font-display text-[0.8rem] font-semibold uppercase tracking-[0.2em] text-brand-ink">
                  How we deliver
                </h3>
                <ol className="mt-3 grid grid-cols-2 gap-2.5">
                  {capabilityStatement.motto.map((step, index) => (
                    <li key={step} className="rounded-lg border border-border bg-white p-3.5">
                      <span className="flex items-center gap-2.5">
                        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand font-display text-[0.8rem] font-bold text-white">
                          {index + 1}
                        </span>
                        <span className="font-display text-[1rem] font-semibold uppercase leading-tight text-brand-ink">
                          {step.replace(/\.$/, "")}
                        </span>
                      </span>
                      <p className="mt-2 hidden text-[0.88rem] leading-snug text-muted-foreground sm:block">
                        {division.approach[index]}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
              {naics.length ? (
                <div className="mt-6">
                  <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    NAICS codes
                  </p>
                  <ul className="mt-2.5 flex flex-wrap gap-2">
                    {naics.map((code) => (
                      <li
                        key={code.code}
                        className="inline-flex items-center gap-2 rounded-sm border border-border bg-white px-3 py-2 text-sm"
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
                style={
                  division.images.featurePosition
                    ? { objectPosition: division.images.featurePosition }
                    : undefined
                }
                className="hidden aspect-[4/3] w-full rounded-lg object-cover shadow-card sm:block"
              />
              {proof.length ? (
                <div className="surface-dark relative sm:-mt-16 sm:ml-4 sm:mr-4 overflow-hidden rounded-lg bg-navy-deep p-6 shadow-[0_30px_60px_-30px_rgb(5_10_25/0.85)] sm:ml-10 sm:mr-0 sm:p-7 lg:-ml-10">
                  <span className="absolute inset-y-0 left-0 w-1 bg-mist" aria-hidden="true" />
                  <p className="font-display text-[0.78rem] font-semibold uppercase tracking-[0.22em] text-mist">
                    Proven with
                  </p>
                  <ul className="mt-3 divide-y divide-on-dark/10">
                    {proof.map((item) => (
                      <li key={item.id} className="flex items-center gap-5 py-3.5">
                        <span className="min-w-[4.5rem] shrink-0 font-display text-[2rem] font-bold leading-none text-on-dark">
                          {item.metric.value}
                        </span>
                        <span className="min-w-0">
                          <span className="block font-display text-[1.05rem] font-semibold uppercase leading-tight text-on-dark">
                            {item.client}
                          </span>
                          <span className="mt-1 block font-display text-[0.78rem] font-semibold uppercase tracking-[0.16em] text-mist">
                            {item.metric.label}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. Proof */}
      {marketsInStrip ? (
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
            image: market.card.image.src,
            imageAlt: market.card.image.alt,
            to: market.path,
            tag: "Market",
            details: marketDetails(market),
          }))}
          action={{ label: "View all markets", to: "/markets" }}
        />
      ) : (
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
            details: projectDetails(item),
            ...projectLink(item, division.path),
          }))}
          action={{ label: "View all past performance", to: "/capabilities" }}
        />
      )}

      {/* 4. Where it applies — capabilities and markets, side by side */}
      <section
        id="where-we-deliver"
        aria-labelledby="where-title"
        className="scroll-mt-28 bg-white"
      >
        <div className="site-container py-11 sm:py-12 lg:py-16">
          <BandHeading
            id="where-title"
            eyebrow="Where we deliver"
            title={`Where ${division.title} fits.`}
            lead={
              <>
                The core capabilities the {division.title} division leads or supports
                {marketsInStrip ? "" : ", and the markets it serves"}.{" "}
                <Link to="/capabilities" className="font-semibold text-brand hover:underline">
                  All capabilities
                </Link>
              </>
            }
          />
          <div
            className={cn(
              "mt-8 grid gap-5 lg:mt-10",
              !marketsInStrip &&
                served.length &&
                "lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-start",
            )}
          >
            <Reveal className="overflow-hidden rounded-lg border border-border">
              <p className="border-b border-border bg-tint px-5 py-3 font-display text-[0.8rem] font-semibold uppercase tracking-[0.18em] text-brand-ink">
                Core capabilities
              </p>
              <ul className={cn("grid", marketsInStrip && "md:grid-cols-2")}>
                {caps.map((capability) => {
                  const led = capability.division === division.path;
                  return (
                    <li
                      key={capability.id}
                      className={cn(
                        "border-b border-border last:border-b-0",
                        marketsInStrip &&
                          "md:odd:border-r md:[&:nth-last-child(2):nth-child(odd)]:border-b-0",
                      )}
                    >
                      <Link
                        to={capability.path}
                        className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-tint"
                      >
                        <span className="grid size-11 shrink-0 place-items-center rounded-md bg-tint [&>svg]:size-7">
                          <BandIcon icon={capability.icon} className="size-7" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                            <span className="font-display text-[1.08rem] font-semibold uppercase leading-tight text-brand-ink group-hover:text-brand">
                              {capability.title}
                            </span>
                            <span
                              className={cn(
                                "rounded-full px-2 py-0.5 font-display text-[0.72rem] font-semibold uppercase tracking-[0.12em]",
                                led ? "bg-brand text-white" : "bg-mist-soft text-brand",
                              )}
                            >
                              {led ? "Led" : "Supported"}
                            </span>
                          </span>
                          <span className="mt-1 hidden text-[0.9rem] leading-snug text-muted-foreground sm:block">
                            {capability.summary}
                          </span>
                        </span>
                        <ArrowRight
                          className="size-4 shrink-0 text-brand/50 transition-transform group-hover:translate-x-1 group-hover:text-brand"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </Reveal>

            {!marketsInStrip && served.length ? (
              <Reveal delay={100} className="overflow-hidden rounded-lg border border-border">
                <p className="border-b border-border bg-tint px-5 py-3 font-display text-[0.8rem] font-semibold uppercase tracking-[0.18em] text-brand-ink">
                  Markets served
                </p>
                <ul>
                  {served.map((market) => (
                    <li key={market.path} className="border-b border-border last:border-b-0">
                      <Link
                        to={market.path}
                        className="group flex items-center gap-4 p-3 pr-5 transition-colors hover:bg-tint"
                      >
                        <img
                          src={market.card.image.src}
                          alt=""
                          loading="lazy"
                          className="size-16 shrink-0 rounded-md object-cover"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block font-display text-[1.08rem] font-semibold uppercase leading-tight text-brand-ink group-hover:text-brand">
                            {market.title}
                          </span>
                          <span className="mt-0.5 block text-[0.9rem] text-muted-foreground">
                            {market.tagline}
                          </span>
                        </span>
                        <ArrowRight
                          className="size-4 shrink-0 text-brand/50 transition-transform group-hover:translate-x-1 group-hover:text-brand"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ) : null}
          </div>
        </div>
      </section>

      {/* 5. Answers */}
      <FaqBand
        faqs={faqs}
        lead={`Answers to common questions about the RAS ${division.title} division.`}
        aside={<QuestionsAside />}
        asideClassName="hidden lg:block"
        limit={4}
      />

      {/* 6. Act */}
      <PartnerBand
        eyebrow="One accountable partner"
        title={division.cta.title}
        text={division.cta.text}
        primary={{ label: division.cta.label, to: "/contact", hash: `interest-${division.slug}` }}
        promises={actionPromises}
        image={division.images.hero}
      />

      {/* 7. Explore the other divisions */}
      <DivisionNavigator current={division.path} />
    </div>
  );
}

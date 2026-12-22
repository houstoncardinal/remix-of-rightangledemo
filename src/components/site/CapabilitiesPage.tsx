import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  Globe,
  IdCard,
  Mail,
  MapPin,
  MapPinned,
  Phone,
  Search,
  UserRound,
  X,
} from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

import {
  capabilityStatement,
  companyInfo,
  coreCapabilities,
  credentials,
  federalReasons,
  governmentIdentifiers,
  governmentRegistrations,
  naicsCodes,
  pastPerformance,
} from "@/data/company";
import { HEADQUARTERS_LINES, SERVICE_REQUEST_URL, divisions } from "@/data/site";
import { projectDetails, projectLink } from "@/data/panels";
import { cn } from "@/lib/utils";
import { actionPromises } from "./DivisionPage";
import { BandHeading, BandIcon, LandingHero, PanelStrip, PartnerBand, StatBand } from "./Landing";
import { SectionNav } from "./Enterprise";
import { AddressText, ButtonLink, Email, Paragraphs, Reveal, TrustBadges } from "./Shared";

const totalItems = divisions.reduce(
  (total, division) =>
    total + division.capabilities.reduce((sum, capability) => sum + capability.items.length, 0),
  0,
);

const divisionTitle = (path: string) =>
  divisions.find((division) => division.path === path)?.title ?? "";

/** Wraps matches of `query` in <mark> for the search results. */
function highlight(text: string, query: string): ReactNode {
  if (!query) return text;
  const index = text.toLowerCase().indexOf(query.toLowerCase());
  if (index === -1) return text;
  return (
    <>
      {text.slice(0, index)}
      <mark className="rounded-sm bg-mist/60 px-0.5 text-brand-ink">
        {text.slice(index, index + query.length)}
      </mark>
      {text.slice(index + query.length)}
    </>
  );
}

export function CapabilitiesPage() {
  const poc = companyInfo.pointOfContact;
  // Flow for a buyer: what RAS does → who we are → proof → numbers →
  // contracting details → every service, searchable → act.
  return (
    <div className="compact-sections">
      <LandingHero
        crumbs={[{ label: "Capabilities" }]}
        kicker={["Capabilities", "Right Angle Solutions"]}
        title={<>Mission-critical facilities, infrastructure &amp; operational support.</>}
        titleClassName="text-[2.4rem] sm:text-[3.2rem] lg:text-[3.7rem]"
        text={
          <>
            <p className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-mist sm:text-base">
              {capabilityStatement.disciplines.join(" · ")}
            </p>
            <p className="mt-3">{capabilityStatement.supporting}</p>
          </>
        }
        image="/images/field/crane-lift-wide.jpg"
        imageAlt="A crane lifting equipment at a treatment plant as RAS crews and telehandlers stage the work"
        imagePosition="center 40%"
        compact
        actions={
          <>
            <ButtonLink href={SERVICE_REQUEST_URL} icon="external">
              Request Service
            </ButtonLink>
            <ButtonLink href={`mailto:${poc.email}`} variant="outline" icon="none">
              Government contracting contact
            </ButtonLink>
          </>
        }
      >
        <dl className="mt-7 grid max-w-xl grid-cols-3 gap-px overflow-hidden rounded-md border border-on-dark/15 bg-on-dark/15 animate-in fade-in delay-700 duration-700 fill-mode-both">
          {[
            { label: "UEI", value: companyInfo.uei },
            { label: "CAGE", value: companyInfo.cage },
            { label: "CMMC", value: companyInfo.cmmc },
          ].map((item) => (
            <div key={item.label} className="bg-navy-deep/75 px-4 py-2.5 backdrop-blur-md">
              <dt className="font-display text-[0.78rem] font-semibold uppercase tracking-[0.2em] text-mist">
                {item.label}
              </dt>
              <dd className="mt-0.5 [overflow-wrap:break-word] font-display text-sm font-bold tracking-[0.06em] text-on-dark sm:text-base">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </LandingHero>

      <SectionNav
        items={[
          { id: "core-capabilities", label: "Capabilities" },
          { id: "introduction", label: "Who we are" },
          { id: "past-performance", label: "Past performance" },
          { id: "company-information", label: "Contract-ready" },
          { id: "catalog", label: "Catalog" },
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

      {/* 1. What RAS does: eight capabilities, each photo shown in full */}
      <section
        id="core-capabilities"
        aria-labelledby="explore-title"
        className="scroll-mt-28 border-t border-border bg-white"
      >
        <div className="site-container py-11 sm:py-12 lg:py-16">
          <BandHeading
            id="explore-title"
            eyebrow="Core capabilities"
            title="Eight capabilities. One accountable partner."
            lead="Self-performed services, broad technical expertise and disciplined execution. Each capability has its own page—scope, approach, credentials and past performance."
          />
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-10 lg:grid-cols-4">
            {coreCapabilities.map((capability, index) => (
              <Reveal as="li" key={capability.id} delay={(index % 4) * 60} className="h-full">
                <Link
                  to={capability.path}
                  className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-white transition-[border-color,box-shadow] duration-300 hover:border-brand/35 hover:shadow-[0_22px_44px_-26px_rgb(15_25_55/0.5)]"
                >
                  <span className="relative block aspect-[4/3] overflow-hidden bg-navy">
                    <img
                      src={capability.images.hero.src}
                      alt={capability.images.hero.alt}
                      loading="lazy"
                      className="absolute inset-0 size-full object-cover transition-transform duration-[1200ms] group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 font-display text-xs font-bold tracking-[0.08em] text-brand-ink shadow-sm">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </span>
                  <span className="flex flex-1 flex-col p-3.5 sm:p-5">
                    <span className="flex items-start gap-3">
                      <span className="hidden size-10 shrink-0 place-items-center rounded-md bg-tint text-brand sm:grid">
                        <capability.icon className="size-5" strokeWidth={1.7} aria-hidden="true" />
                      </span>
                      <span className="font-display text-[1rem] font-semibold uppercase leading-[1.1] text-brand-ink transition-colors group-hover:text-brand sm:pt-0.5 sm:text-[1.2rem]">
                        {capability.title}
                      </span>
                    </span>
                    <span className="mt-2.5 hidden text-[0.92rem] leading-snug text-muted-foreground sm:block">
                      {capability.summary}
                    </span>
                    <span className="mt-auto flex items-center justify-between gap-3 pt-3 font-display text-[0.78rem] font-semibold uppercase tracking-[0.16em] text-brand sm:pt-4 sm:text-[0.8rem]">
                      View capability
                      <ArrowRight
                        className="size-4 transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* 2. Who we are */}
      <section
        id="introduction"
        aria-labelledby="introduction-title"
        className="scroll-mt-28 border-y border-border bg-tint"
      >
        <div className="site-container py-11 sm:py-12 lg:py-16">
          <Reveal className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end lg:gap-14">
            <div>
              <p className="eyebrow tracking-[0.24em]">Company introduction</p>
              <h2
                id="introduction-title"
                className="display-title mt-2 text-[2.3rem] text-brand-ink sm:text-5xl"
              >
                Built for high-consequence environments.
              </h2>
            </div>
            <p className="font-display text-lg font-semibold uppercase leading-snug tracking-[0.04em] text-brand lg:border-l lg:border-brand/25 lg:pl-8">
              {capabilityStatement.motto.join(" ")}
            </p>
          </Reveal>
          <Reveal delay={80}>
            <Paragraphs
              items={capabilityStatement.introduction}
              visible={1}
              className="lg:columns-2 lg:gap-14 lg:space-y-0 lg:[&>p]:mb-5"
            />
          </Reveal>
          <Reveal
            delay={120}
            className="surface-dark relative isolate mt-8 overflow-hidden rounded-lg bg-navy-deep p-6 shadow-card sm:p-8"
          >
            <div className="diagonal-lines absolute inset-0 -z-10 opacity-30" aria-hidden="true" />
            <p className="eyebrow tracking-[0.24em]">Why federal clients choose RAS</p>
            <ul className="mt-4 grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-4">
              {federalReasons.map((reason) => (
                <li key={reason} className="flex items-start gap-3 border-t border-on-dark/10 py-3">
                  <span
                    className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-mist text-navy-deep"
                    aria-hidden="true"
                  >
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                  <span className="font-display text-[0.98rem] font-semibold uppercase leading-snug tracking-[0.04em] text-on-dark">
                    {reason}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* 3. Proof */}
      <PanelStrip
        id="past-performance"
        eyebrow="Past performance"
        title="Proven results."
        lead="Long-term programs for some of the most demanding organizations in the country."
        label="Past performance"
        panels={pastPerformance.map((item) => ({
          key: item.id,
          title: item.client,
          tagline: item.scope,
          image: item.image,
          imageAlt: item.client,
          metric: item.metric,
          tag: "Project",
          details: projectDetails(item),
          ...projectLink(item),
        }))}
      />

      <StatBand
        label="RAS by the numbers"
        stats={[
          {
            icon: Award,
            value: "13+",
            label: "Years",
            caption: "With our longest-standing client",
          },
          { icon: CalendarDays, value: "17+", label: "Years", caption: "Proven performance" },
          { icon: MapPinned, value: "Nationwide", caption: "Deployment capability" },
          { icon: Clock3, value: "24/7/365", caption: "Emergency response & support" },
        ]}
      />

      {/* 4. Contract-ready */}
      <section
        id="company-information"
        aria-labelledby="company-title"
        className="scroll-mt-28 bg-background"
      >
        <div className="site-container py-11 sm:py-12 lg:py-16">
          <BandHeading
            id="company-title"
            eyebrow="Company information"
            title="Contract-ready."
            lead="Registered, certified and ready to engage—everything contracting officers and primes need in one place."
          />

          {/* Identifiers at a glance */}
          <Reveal className="mt-8 overflow-hidden rounded-lg border border-border bg-white lg:mt-10">
            <dl className="grid grid-cols-2 gap-px bg-border sm:grid-cols-3 lg:grid-cols-5">
              {governmentIdentifiers.map((item, index) => (
                <div
                  key={item.label}
                  className={cn(
                    "bg-white px-5 py-4",
                    index === governmentIdentifiers.length - 1 &&
                      "max-sm:col-span-2 sm:max-lg:col-span-1",
                  )}
                >
                  <dt className="font-display text-[0.78rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    {item.label}
                  </dt>
                  <dd className="mt-1 font-display text-[1.1rem] font-bold leading-tight tracking-[0.03em] text-brand-ink">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-start">
            {/* NAICS */}
            <Reveal className="overflow-hidden rounded-lg border border-border bg-white">
              <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
                <h3 className="flex items-center gap-3 font-display text-lg font-semibold uppercase tracking-[0.04em] text-brand-ink">
                  <Building2 className="size-5 text-brand" aria-hidden="true" />
                  NAICS codes
                </h3>
                <span className="font-display text-[0.78rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  {naicsCodes.length} codes
                </span>
              </div>
              <ul className="grid sm:grid-cols-2">
                {naicsCodes.map((naics) => (
                  <li key={naics.code} className="border-b border-border sm:odd:border-r">
                    <Link
                      to={naics.division}
                      className="group flex h-full items-start gap-3.5 px-5 py-3 transition-colors hover:bg-tint"
                    >
                      <span className="w-[3.75rem] shrink-0 font-display text-[0.98rem] font-bold tracking-[0.04em] text-brand">
                        {naics.code}
                      </span>
                      <span className="min-w-0 flex-1 text-[0.9rem] leading-snug text-foreground/85">
                        {naics.title}
                        <span className="mt-0.5 block font-display text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground group-hover:text-brand">
                          {divisionTitle(naics.division)}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>

            <div className="flex min-w-0 flex-col gap-5">
              {/* Certifications + registrations */}
              <Reveal delay={90} className="rounded-lg border border-border bg-white">
                <h3 className="flex items-center gap-3 border-b border-border px-5 py-4 font-display text-lg font-semibold uppercase tracking-[0.04em] text-brand-ink">
                  <BadgeCheck className="size-5 text-brand" aria-hidden="true" />
                  Certifications &amp; compliance
                </h3>
                <div className="p-5">
                  <ul className="flex flex-wrap gap-2">
                    {credentials.map((credential) => (
                      <li
                        key={credential.short + credential.title}
                        className="inline-flex items-baseline gap-1.5 rounded-sm border border-border bg-tint px-3 py-2"
                      >
                        <span className="font-display text-[0.95rem] font-bold uppercase text-brand">
                          {credential.short}
                        </span>
                        <span className="font-display text-[0.8rem] font-semibold uppercase tracking-[0.08em] text-brand-ink">
                          {credential.title}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-5 font-display text-[0.78rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    Government registrations
                  </p>
                  <ul className="mt-2 grid gap-x-5 gap-y-1.5 sm:grid-cols-2">
                    {governmentRegistrations.map((registration) => (
                      <li
                        key={registration}
                        className="flex items-center gap-2.5 text-[0.93rem] text-foreground/85"
                      >
                        <Check
                          className="size-4 shrink-0 text-brand"
                          strokeWidth={2.5}
                          aria-hidden="true"
                        />
                        {registration}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>

              {/* Point of contact */}
              <Reveal
                delay={160}
                className="surface-dark rounded-lg bg-navy-deep p-5 shadow-card sm:p-6"
              >
                <p className="font-display text-[0.78rem] font-semibold uppercase tracking-[0.2em] text-mist">
                  {poc.title}
                </p>
                <p className="mt-1.5 flex items-center gap-2 font-display text-xl font-semibold uppercase text-on-dark">
                  <UserRound className="size-5 text-mist" aria-hidden="true" />
                  {poc.label}
                </p>
                <ul className="mt-4 grid gap-2.5 text-[0.95rem] text-on-dark/85 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 [&>li]:min-w-0 [&_span]:[overflow-wrap:anywhere]">
                  <li>
                    <a
                      href={`mailto:${poc.email}`}
                      className="flex min-w-0 items-center gap-2.5 hover:text-white"
                    >
                      <Mail className="size-4 shrink-0 text-mist" aria-hidden="true" />
                      <span className="min-w-0 truncate">
                        <Email address={poc.email} />
                      </span>
                    </a>
                  </li>
                  <li>
                    <a href={poc.tel} className="flex items-center gap-2.5 hover:text-white">
                      <Phone className="size-4 shrink-0 text-mist" aria-hidden="true" />
                      {poc.phone}
                    </a>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-mist" aria-hidden="true" />
                    <span>
                      <AddressText lines={HEADQUARTERS_LINES} />
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Globe className="size-4 shrink-0 text-mist" aria-hidden="true" />
                    {companyInfo.website}
                  </li>
                </ul>
              </Reveal>
            </div>
          </div>

          <Reveal delay={120} className="mt-5">
            <TrustBadges
              layout="inline"
              eyebrow="Safety credentials"
              text="Official credentials and memberships behind every RAS crew."
            />
          </Reveal>
        </div>
      </section>

      <Catalog />

      <PartnerBand
        eyebrow="Understand the mission. Remove obstacles."
        title="Execute with precision."
        text={
          <>
            Deliver results—with one accountable partner. Reach our government contracting team
            directly at{" "}
            <a
              href={poc.tel}
              className="whitespace-nowrap font-semibold underline-offset-2 hover:underline"
            >
              {poc.phone}
            </a>{" "}
            or{" "}
            <a
              href={`mailto:${poc.email}`}
              className="font-semibold underline-offset-2 hover:underline"
            >
              {poc.email}
            </a>
            , or request service today.
          </>
        }
        primary={{ label: "Email government contracting", href: `mailto:${poc.email}` }}
        promises={actionPromises}
      />
    </div>
  );
}

/* ------------------------------------------------------------ Catalog -- */

function Catalog() {
  const [filter, setFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [opened, setOpened] = useState<string[]>([]);
  const q = query.trim();

  // Each division starts as a compact card and opens in place; a search or a
  // division filter shows the matching services straight away.
  const browsing = !q && filter === "all";
  const isOpen = (slug: string) => !browsing || opened.includes(slug);
  const toggleOpen = (slug: string) =>
    setOpened((current) =>
      current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug],
    );

  const results = useMemo(
    () =>
      divisions
        .filter((division) => filter === "all" || division.slug === filter)
        .map((division) => ({
          division,
          groups: division.capabilities
            .map((capability) => ({
              ...capability,
              items: capability.items.filter(
                (item) =>
                  !q ||
                  `${item} ${capability.title} ${division.title}`
                    .toLowerCase()
                    .includes(q.toLowerCase()),
              ),
            }))
            .filter((capability) => capability.items.length),
        }))
        .filter((entry) => entry.groups.length),
    [filter, q],
  );
  const count = results.reduce(
    (total, entry) => total + entry.groups.reduce((sum, group) => sum + group.items.length, 0),
    0,
  );

  return (
    <section
      id="catalog"
      aria-labelledby="catalog-title"
      className="scroll-mt-[calc(var(--header-h,7.5rem)+1rem)] border-t border-border bg-card"
    >
      <div className="site-container pt-11 sm:pt-12 lg:pt-16">
        <BandHeading
          id="catalog-title"
          eyebrow="Capability catalog"
          title="Search every division service."
          lead={`${totalItems} services across six divisions—filter by division or search by keyword.`}
        />
      </div>

      <div className="sticky top-[var(--header-h,7.5rem)] z-30 mt-8 border-y border-border bg-white">
        <div className="site-container flex flex-col gap-3 py-3 lg:flex-row lg:items-center lg:gap-6">
          <label className="relative block lg:w-80 lg:shrink-0">
            <span className="sr-only">Search capabilities</span>
            <Search
              className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search services…"
              className="form-field h-11 py-0 pl-10 pr-10"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-accent"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            ) : null}
          </label>
          <div
            role="tablist"
            aria-label="Filter by division"
            className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:flex-1 lg:px-0 [&::-webkit-scrollbar]:hidden"
          >
            {[
              { slug: "all", title: "All", icon: null as null | { dark: string; light: string } },
              ...divisions,
            ].map((item) => {
              const active = filter === item.slug;
              return (
                <button
                  key={item.slug}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(item.slug)}
                  className={cn(
                    "flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 font-display text-[0.8rem] font-semibold uppercase tracking-[0.1em] transition-colors",
                    active
                      ? "border-brand bg-brand text-primary-foreground"
                      : "border-border bg-card text-brand-ink hover:border-brand/50",
                  )}
                >
                  {item.icon ? (
                    <img
                      src={active ? item.icon.light : item.icon.dark}
                      alt=""
                      width={20}
                      height={20}
                      className="size-4"
                    />
                  ) : null}
                  {item.title}
                </button>
              );
            })}
          </div>
          <p
            className="hidden shrink-0 font-display text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground lg:block"
            aria-live="polite"
          >
            {count} of {totalItems}
          </p>
        </div>
      </div>

      <div className="bg-background">
        <div className="site-container py-8 lg:py-12">
          <p
            className="mb-4 font-display text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground lg:hidden"
            aria-live="polite"
          >
            Showing {count} of {totalItems} services
          </p>

          {results.length ? (
            <div className={cn("grid gap-4 sm:gap-5", browsing && "lg:grid-cols-2")}>
              {results.map(({ division, groups }) => (
                <Reveal
                  key={division.slug}
                  className={cn(browsing && isOpen(division.slug) && "lg:col-span-2")}
                >
                  <article className="h-full overflow-hidden rounded-lg border border-border bg-card">
                    <header
                      className={cn(
                        "flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-8 sm:py-6",
                        !browsing && "border-b border-border",
                      )}
                    >
                      <div className="flex items-center gap-4">
                        <span className="grid size-14 shrink-0 place-items-center rounded-sm bg-brand/8">
                          <img
                            src={division.icon.dark}
                            alt=""
                            width={36}
                            height={36}
                            className="size-8"
                          />
                        </span>
                        <div>
                          <h3 className="font-display text-2xl font-semibold uppercase leading-tight text-brand-ink sm:text-[1.75rem]">
                            {division.title}
                          </h3>
                          <p className="text-[0.95rem] text-muted-foreground">{division.tagline}</p>
                        </div>
                      </div>
                      <Link
                        to={division.path}
                        className="group inline-flex shrink-0 items-center gap-2 font-display text-sm font-semibold uppercase tracking-[0.14em] text-brand"
                      >
                        View division
                        <ArrowRight
                          className="size-4 transition-transform group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </Link>
                    </header>
                    {browsing ? (
                      <div className="px-5 pt-4 sm:px-8">
                        <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
                          {groups.map((group) => (
                            <li
                              key={group.id}
                              className="flex items-center gap-2 text-[0.9rem] text-foreground/80"
                            >
                              <BandIcon icon={group.icon} className="size-4" />
                              {group.title}
                            </li>
                          ))}
                        </ul>
                        <button
                          type="button"
                          onClick={() => toggleOpen(division.slug)}
                          aria-expanded={isOpen(division.slug)}
                          className="mt-3 flex min-h-12 w-full items-center justify-between gap-3 border-t border-border font-display text-sm font-semibold uppercase tracking-[0.14em] text-brand"
                        >
                          {isOpen(division.slug)
                            ? "Hide services"
                            : `Show all ${groups.reduce((sum, group) => sum + group.items.length, 0)} services`}
                          <ChevronDown
                            className={cn(
                              "size-4 transition-transform",
                              isOpen(division.slug) && "rotate-180",
                            )}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    ) : null}
                    <div
                      hidden={!isOpen(division.slug)}
                      className="grid gap-x-10 gap-y-6 p-5 sm:p-8 lg:grid-cols-2"
                    >
                      {groups.map((group) => (
                        <div key={group.id}>
                          <Link
                            to={division.path}
                            hash={group.id}
                            className="flex items-center gap-3 font-display text-sm font-semibold uppercase tracking-[0.18em] text-brand hover:text-brand-ink"
                          >
                            <BandIcon icon={group.icon} className="size-5" />
                            {group.title}
                          </Link>
                          <ul className="mt-3 flex flex-wrap gap-2">
                            {group.items.map((item) => (
                              <li
                                key={item}
                                className="inline-flex items-center gap-2 rounded-sm border border-border bg-tint px-3 py-1.5 text-[0.9rem] leading-snug text-foreground/85"
                              >
                                <Check
                                  className="size-3.5 shrink-0 text-brand"
                                  strokeWidth={2.5}
                                  aria-hidden="true"
                                />
                                <span>{highlight(item, q)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="rounded-sm border border-dashed border-border bg-card px-6 py-16 text-center">
              <p className="font-display text-2xl font-semibold uppercase text-brand-ink">
                No matching services
              </p>
              <p className="mx-auto mt-2 max-w-md text-muted-foreground">
                Don’t see what you need? Our team handles a wide range of specialized work—just ask.
              </p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setFilter("all");
                  }}
                  className="inline-flex min-h-12 items-center justify-center rounded-sm border border-brand/30 px-6 font-display text-sm font-semibold uppercase tracking-[0.1em] text-brand hover:bg-brand/5"
                >
                  Reset filters
                </button>
                <ButtonLink to="/contact">Ask our team</ButtonLink>
              </div>
            </div>
          )}
          <p className="mt-8 text-center text-sm text-muted-foreground">
            Need it now?{" "}
            <a
              href={SERVICE_REQUEST_URL}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-brand hover:underline"
            >
              Request service online
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}

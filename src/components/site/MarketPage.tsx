import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Car,
  Check,
  Clock3,
  Droplets,
  EvCharger,
  Factory,
  FerrisWheel,
  Hotel,
  Landmark,
  Layers,
  Leaf,
  MapPinned,
  Plane,
  Quote,
  ShieldCheck,
  Shovel,
  Store,
  Truck,
  UsersRound,
  Warehouse,
  Waves,
} from "lucide-react";

import { companyInfo, getPastPerformance, governmentRegistrations } from "@/data/company";
import { industries } from "@/data/content";
import { marketFaqs } from "@/data/faqs";
import { SAFETY_CREDENTIALS, markets, type Market } from "@/data/markets";
import { SERVICE_REQUEST_URL, divisions, registrations } from "@/data/site";
import { projectDetails, projectLink } from "@/data/panels";
import { cn } from "@/lib/utils";
import { QuestionsAside, actionPromises } from "./DivisionPage";
import { SectionNav } from "./Enterprise";
import {
  BandHeading,
  BandIcon,
  ExploreNavigator,
  FaqBand,
  LandingHero,
  PanelStrip,
  PartnerBand,
  PillarBand,
  StatBand,
  type BandStat,
} from "./Landing";
import { pillarIcons } from "./pillars";
import { ButtonLink, CheckList, Paragraphs, Reveal, TrustBadges } from "./Shared";

const industryIcons = [Warehouse, Landmark, Car, Factory, Plane, Store, Hotel, FerrisWheel, Truck];
export const industryIcon = (name: string) => industryIcons[industries.indexOf(name)] ?? Factory;

/** Figures for each market's stats band — all from the RAS capability statement. */
const marketStats: Record<string, BandStat[]> = {
  "commercial-industrial": [
    { icon: MapPinned, value: "Nationwide", caption: "Multi-site facility programs" },
    { icon: Award, value: "13+", label: "Years", caption: "With our longest-standing client" },
    { icon: EvCharger, value: "Design-Build", caption: "Multi-site EV charging" },
    { icon: UsersRound, value: "Fortune 50", caption: "Trusted by industry leaders" },
  ],
  "federal-defense": [
    { icon: Landmark, value: "6BTA7", label: "CAGE", caption: "Active SAM registration" },
    { icon: ShieldCheck, value: "CMMC", label: "Level 1", caption: "NIST 800-171 planning" },
    { icon: BadgeCheck, value: "MBE", label: "Certified", caption: "NMSDC minority business" },
    { icon: MapPinned, value: "OCONUS", caption: "& nationwide deployment" },
  ],
  infrastructure: [
    {
      icon: Droplets,
      value: "Water",
      label: "& Wastewater",
      caption: "Systems built & maintained",
    },
    { icon: Shovel, value: "Civil", label: "& Utility", caption: "Site work to underground" },
    { icon: Clock3, value: "24/7/365", caption: "Infrastructure failure response" },
    { icon: Layers, value: "3", label: "Divisions", caption: "One accountable partner" },
  ],
  sustainability: [
    { icon: Droplets, value: "Water", label: "Reuse", caption: "Recycling & conservation" },
    { icon: Factory, value: "Wastewater", caption: "Management & discharge compliance" },
    { icon: EvCharger, value: "Design-Build", caption: "Multi-site EV charging" },
    { icon: BadgeCheck, value: "EPA", label: "Registered", caption: "CAR000276337" },
  ],
};

/** One icon per market, in the order markets are listed. */
export const MARKET_ICONS = [Factory, Landmark, Waves, Leaf];
export const marketIcon = (path: string) =>
  MARKET_ICONS[markets.findIndex((item) => item.path === path)] ?? Factory;

export function MarketPage({ market }: { market: Market }) {
  const marketDivisions = market.divisions
    .map((path) => divisions.find((division) => division.path === path))
    .filter((division): division is (typeof divisions)[number] => Boolean(division));
  const faqs = marketFaqs(
    market,
    marketDivisions.map((division) => division.title),
  );
  const proof = market.proof.map(getPastPerformance);
  const number = markets.findIndex((item) => item.path === market.path) + 1;

  // Flow for a buyer: what this market needs → who delivers it → proof →
  // numbers → why each division fits → who we serve → answers → act → explore.
  return (
    <div className="compact-sections">
      <LandingHero
        crumbs={[{ label: "Markets", to: "/markets" }, { label: market.title }]}
        kicker={["Markets we serve", market.tagline]}
        title={market.title}
        titleClassName="sm:text-[4rem] lg:text-[4.75rem]"
        text={market.metaDescription}
        image={market.image}
        imageAlt={market.imageAlt}
        compact
        actions={
          <>
            <ButtonLink href={SERVICE_REQUEST_URL} icon="external">
              Request Service
            </ButtonLink>
            <ButtonLink to="/contact" variant="outline">
              Talk to our team
            </ButtonLink>
          </>
        }
      />

      <SectionNav
        items={[
          { id: "overview", label: "Overview" },
          { id: "divisions", label: "Divisions" },
          { id: "proven-results", label: "Results" },
          { id: "evidence", label: "Why RAS" },
          { id: "sectors", label: "Sectors" },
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

      <TrustBadges
        {...(market.slug === "federal-defense"
          ? { text: "Safety credentials and memberships, alongside our federal registrations." }
          : {})}
      />

      {/* 1. Overview: what this market needs, and the capabilities that answer it */}
      <section
        id="overview"
        aria-labelledby="overview-title"
        className="scroll-mt-28 border-b border-border bg-white"
      >
        <div className="site-container grid gap-10 py-11 sm:py-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center lg:gap-14 lg:py-16">
          <Reveal>
            <p className="eyebrow tracking-[0.24em]">
              Market {String(number).padStart(2, "0")} · Overview
            </p>
            <h2
              id="overview-title"
              className="display-title mt-2 text-[2.3rem] text-brand-ink sm:text-5xl"
            >
              {market.description}
            </h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {market.highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="rounded-full border border-brand/20 bg-tint px-3.5 py-1.5 font-display text-[0.82rem] font-semibold uppercase tracking-[0.1em] text-brand"
                >
                  {highlight.replace(/\.$/, "")}
                </li>
              ))}
            </ul>
            <Paragraphs items={market.intro} visible={1} />
          </Reveal>

          <Reveal delay={120} className="relative">
            <img
              src={market.overview.src}
              alt={market.overview.alt}
              loading="lazy"
              className="aspect-[4/3] w-full rounded-lg object-cover shadow-card"
            />
            <div className="relative -mt-20 ml-4 mr-4 rounded-lg border border-border bg-white p-6 shadow-[0_30px_60px_-30px_rgb(15_25_55/0.55)] sm:ml-10 sm:mr-0 sm:p-7 lg:-ml-10">
              <span
                className="absolute inset-y-0 left-0 w-1 rounded-l-lg bg-brand"
                aria-hidden="true"
              />
              <p className="font-display text-[0.8rem] font-semibold uppercase tracking-[0.2em] text-brand">
                Key capabilities
              </p>
              <CheckList items={market.capabilities} columns={2} className="mt-2" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 2. Who delivers it */}
      <PillarBand
        id="divisions"
        eyebrow={market.tagline}
        title="The divisions behind it."
        lead={`${marketDivisions.length} of our six divisions deliver for ${market.title.toLowerCase()} clients—through one accountable partner.`}
        items={marketDivisions.map((division) => {
          const Icon = pillarIcons[division.slug]!;
          return {
            key: division.path,
            title: division.title,
            // Safety is presented as the services clients hire it for.
            lines:
              division.slug === "safety"
                ? (["Rescue standby, audits,", "training & 24/7 response."] as [string, string])
                : division.lines,
            icon: <Icon className="size-14" />,
            to: division.path,
          };
        })}
      />

      {/* 3. Proof */}
      <PanelStrip
        id="proven-results"
        eyebrow="Proven results"
        title={`Trusted in ${market.title.toLowerCase()}.`}
        lead="Long-term programs RAS crews deliver in this market."
        label="Past performance"
        panels={proof.map((item) => ({
          key: item.id,
          title: item.client,
          tagline: item.scope,
          image: item.image,
          metric: item.metric,
          tag: "Past performance",
          details: projectDetails(item),
          ...projectLink(item),
        }))}
        action={{ label: "All past performance", to: "/capabilities" }}
      />

      <StatBand label={`${market.title} by the numbers`} stats={marketStats[market.slug] ?? []} />

      {/* 4. Why each division fits */}
      <section id="evidence" aria-labelledby="evidence-title" className="scroll-mt-28 bg-tint">
        <div className="site-container py-11 sm:py-12 lg:py-16">
          <BandHeading
            id="evidence-title"
            eyebrow="The evidence"
            title="Why each division fits."
            lead={`What each division does for ${market.title.toLowerCase()} clients, what it delivers, and the proof behind it.`}
          />
          <ul
            className={cn(
              "mt-8 grid gap-4 md:grid-cols-2 lg:mt-10 lg:gap-5",
              marketDivisions.length === 3 && "lg:grid-cols-3",
              marketDivisions.length === 5 && "lg:grid-cols-6",
            )}
          >
            {marketDivisions.map((division, index) => {
              const evidence = market.evidence[division.path];
              const count = marketDivisions.length;
              return (
                <Reveal
                  as="li"
                  key={division.path}
                  delay={index * 70}
                  className={cn(
                    "h-full min-w-0",
                    // Five divisions: two across, then three across.
                    count === 5 && (index < 2 ? "lg:col-span-3" : "lg:col-span-2"),
                    count % 2 === 1 && index === count - 1 && count !== 3 && "md:col-span-2",
                  )}
                >
                  <FitCard division={division} evidence={evidence} marketTitle={market.title} />
                </Reveal>
              );
            })}
          </ul>

          {market.showRegistrations ? (
            <Reveal className="mt-6 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "UEI", value: companyInfo.uei },
                { label: "CAGE Code", value: companyInfo.cage },
                ...registrations.map((registration) => ({
                  label: registration.label,
                  value: registration.value,
                })),
                { label: "Classification", value: "NMSDC certified MBE" },
              ]
                .slice(0, 8)
                .map((item) => (
                  <div key={item.label} className="bg-white px-6 py-5">
                    <p className="font-display text-[0.78rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                      {item.label}
                    </p>
                    <p className="mt-1 font-display text-lg font-bold tracking-[0.04em] text-brand-ink">
                      {item.value}
                    </p>
                  </div>
                ))}
              <div className="bg-white px-6 py-5 sm:col-span-2 lg:col-span-2">
                <p className="font-display text-[0.78rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Government registrations
                </p>
                <p className="mt-1 text-[0.95rem] leading-relaxed text-brand-ink">
                  {governmentRegistrations.join(" · ")}
                </p>
              </div>
            </Reveal>
          ) : null}
        </div>
      </section>

      {/* 5. Who we serve */}
      <PillarBand
        id="sectors"
        className="border-t border-border bg-card"
        cellClassName="bg-card"
        eyebrow="Sectors"
        title="Who we serve."
        lead={`Industries we support across the ${market.title.toLowerCase()} market.`}
        items={market.sectors.map((sector) => ({
          key: sector,
          title: sector,
          icon: <BandIcon icon={industryIcon(sector)} className="size-12" />,
        }))}
      />

      {/* Client perspective */}
      {market.testimonial ? (
        <section
          aria-label="Client perspective"
          className="surface-dark relative isolate overflow-hidden bg-navy"
        >
          <div className="diagonal-lines absolute inset-0 -z-10 opacity-30" aria-hidden="true" />
          <Reveal className="site-container max-w-4xl py-11 text-center sm:py-12 lg:py-16">
            <Quote className="mx-auto size-12 text-mist" aria-hidden="true" />
            <blockquote className="mt-6 font-display text-[1.6rem] font-medium leading-snug text-on-dark sm:text-[2.1rem]">
              “{market.testimonial.quote}”
            </blockquote>
            <p className="mt-6 font-display text-lg font-semibold uppercase tracking-[0.1em] text-on-dark">
              {market.testimonial.name}
            </p>
            <p className="text-sm text-on-dark-muted">{market.testimonial.role}</p>
          </Reveal>
        </section>
      ) : null}

      {/* 6. Answers */}
      <FaqBand
        faqs={faqs}
        lead={`Common questions about RAS in the ${market.title.toLowerCase()} market.`}
        aside={<QuestionsAside />}
      />

      {/* 7. Act */}
      <PartnerBand
        eyebrow="One accountable partner"
        title="Let’s talk about your operation."
        text={`From planning to emergency response, RAS brings ${marketDivisions.length} divisions to every ${market.title.toLowerCase()} engagement.`}
        primary={{ label: "Contact our team", to: "/contact" }}
        promises={actionPromises}
        image={market.image}
      />

      {/* 8. Explore the other markets */}
      <ExploreNavigator
        id="all-markets"
        eyebrow="Markets we serve"
        title="Explore other markets."
        all={{ to: "/markets", label: "All markets" }}
        current={market.path}
        items={markets.map((item) => ({
          to: item.path,
          title: item.title,
          icon: marketIcon(item.path),
        }))}
      />
    </div>
  );
}

/**
 * One division's case for a market: what it does here, what it delivers,
 * and the proof behind it (past performance, registrations or credentials).
 */
function FitCard({
  division,
  evidence,
  marketTitle,
}: {
  division: (typeof divisions)[number];
  evidence: Market["evidence"][keyof Market["evidence"]];
  marketTitle: string;
}) {
  const safety = division.slug === "safety";
  const headingId = `fit-${division.slug}`;
  return (
    <article
      aria-labelledby={headingId}
      className="flex h-full flex-col rounded-lg border border-border bg-white shadow-[0_18px_40px_-34px_rgb(15_24_48/0.6)]"
    >
      <header className="flex items-center gap-3.5 px-4 pt-4 sm:px-6 sm:pt-6">
        <span className="grid size-11 shrink-0 place-items-center rounded-md bg-tint">
          <img src={division.icon.dark} alt="" width={36} height={50} className="h-7 w-auto" />
        </span>
        <h3
          id={headingId}
          className="min-w-0 font-display text-[1.35rem] font-semibold uppercase leading-tight text-brand-ink"
        >
          {division.title}
        </h3>
      </header>

      <div className="flex flex-1 flex-col px-4 pb-4 pt-3 sm:px-6 sm:pb-6">
        {evidence ? (
          <>
            <p className="text-[0.95rem] leading-relaxed text-foreground sm:text-[0.98rem]">
              {evidence.role}
            </p>

            <p className="mt-3.5 font-display text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-brand sm:mt-4">
              {safety ? `For ${marketTitle.toLowerCase()} clients` : "What we deliver here"}
            </p>
            <ul className="mt-2 grid gap-1.5 sm:flex sm:flex-wrap">
              {evidence.delivers.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-[0.92rem] leading-snug text-brand-ink sm:items-center sm:gap-1.5 sm:rounded-md sm:border sm:border-border sm:bg-tint/60 sm:px-2.5 sm:py-1.5 sm:text-[0.86rem]"
                >
                  <Check
                    className="mt-0.5 size-3.5 shrink-0 text-brand sm:mt-0"
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>

            <Proof evidence={evidence} safety={safety} />
          </>
        ) : null}

        <Link
          to={division.path}
          aria-label={`Explore the ${division.title} division`}
          className="group mt-auto inline-flex min-h-11 items-center justify-between gap-2 border-t border-border pt-4 font-display text-sm font-semibold uppercase tracking-[0.14em] text-brand outline-none focus-visible:underline"
        >
          {safety ? "Explore Safety services" : `Explore ${division.title}`}
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
            aria-hidden="true"
          />
        </Link>
      </div>
    </article>
  );
}

/** The proof behind a fit, laid out by kind rather than shown as a quote. */
function Proof({
  evidence,
  safety,
}: {
  evidence: NonNullable<Market["evidence"][keyof Market["evidence"]]>;
  safety: boolean;
}) {
  const label = safety ? "Credentials" : evidence.basis;
  const Icon = safety ? ShieldCheck : evidence.basis === "Past performance" ? Award : BadgeCheck;
  const chips = safety
    ? SAFETY_CREDENTIALS
    : evidence.quote.includes(" · ")
      ? evidence.quote.split(" · ")
      : null;
  const [subject, scope] = evidence.quote.includes(" — ")
    ? (evidence.quote.split(" — ") as [string, string])
    : [null, evidence.quote];
  return (
    <div className="mb-4 mt-4 rounded-md border-l-[3px] border-brand bg-tint px-4 py-3 sm:mb-5 sm:mt-5 sm:py-3.5">
      <p className="flex items-center gap-2 font-display text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-brand">
        <Icon className="size-4" aria-hidden="true" />
        {label}
      </p>
      {chips ? (
        <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
          {chips.map((chip) => (
            <li
              key={chip}
              className="font-display text-[0.86rem] font-semibold uppercase tracking-[0.04em] text-brand-ink"
            >
              {chip}
            </li>
          ))}
        </ul>
      ) : subject ? (
        <p className="mt-1.5 text-[0.92rem] leading-snug text-foreground">
          <span className="block font-semibold text-brand-ink">{subject}</span>
          {scope}
        </p>
      ) : (
        <p className="mt-1.5 text-[0.92rem] leading-snug text-foreground">{scope}</p>
      )}
    </div>
  );
}

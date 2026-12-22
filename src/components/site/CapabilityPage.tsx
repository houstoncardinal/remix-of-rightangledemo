import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, MapPin } from "lucide-react";

import { capabilities, capabilityById, type Capability } from "@/data/capabilities";
import { getPastPerformance, naicsCodes } from "@/data/company";
import { emergencyFaq, startFaq } from "@/data/faqs";
import { markets } from "@/data/markets";
import { SERVICE_REQUEST_URL, divisions } from "@/data/site";
import { marketDetails, projectDetails, projectLink } from "@/data/panels";
import { capabilityService, faqPage, webPage } from "@/lib/schema";
import { pageHead } from "@/lib/seo";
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
  PhotoCredit,
  PillarBand,
  StatBand,
  StepBadge,
} from "./Landing";
import { ButtonLink, Paragraphs, Reveal } from "./Shared";

const MOTTO = [
  "Understand the mission",
  "Remove obstacles",
  "Execute with precision",
  "Deliver results",
];

const capabilityFaqs = (capability: Capability) => [...capability.faqs, emergencyFaq, startFaq];

/** <head> for a capability route: meta, canonical and Service/FAQ/breadcrumb schema. */
export function capabilityHead(capability: Capability) {
  return pageHead({
    title: capability.metaTitle,
    description: capability.metaDescription,
    path: capability.path,
    image: capability.images.hero.src,
    imageAlt: capability.images.hero.alt,
    schema: [
      ...webPage({
        path: capability.path,
        name: capability.metaTitle,
        description: capability.metaDescription,
        image: capability.images.hero.src,
        about: `${capability.path}#service`,
        trail: [
          { name: "Capabilities", path: "/capabilities" },
          { name: capability.title, path: capability.path },
        ],
      }),
      capabilityService(capability),
      faqPage(capability.path, capabilityFaqs(capability)),
    ],
  });
}

export function CapabilityPage({ capability }: { capability: Capability }) {
  const number = capabilities.findIndex((item) => item.id === capability.id) + 1;
  const lead = divisions.find((division) => division.path === capability.division)!;
  const supporting = capability.supporting
    .map((path) => divisions.find((division) => division.path === path))
    .filter((division): division is (typeof divisions)[number] => Boolean(division));
  const proof = capability.proof.map(getPastPerformance);
  const served = markets.filter((market) => capability.markets.includes(market.path));
  const codes = naicsCodes.filter((naics) => capability.naics.includes(naics.code));
  const related = capability.related
    .map((id) => capabilityById[id])
    .filter(Boolean) as Capability[];

  // Flow for a buyer: what's included → how we deliver it (and who) → proof →
  // numbers → our approach → where we work → answers → act → explore.
  return (
    <div className="compact-sections">
      <LandingHero
        crumbs={[{ label: "Capabilities", to: "/capabilities" }, { label: capability.title }]}
        kicker={capability.kicker}
        title={capability.title}
        titleClassName="sm:text-[3.6rem] lg:text-[4.25rem]"
        text={
          <>
            <p className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-mist sm:text-base">
              {capability.summary}
            </p>
            <p className="mt-4">{capability.heroText}</p>
          </>
        }
        image={capability.images.hero.src}
        imageAlt={capability.images.hero.alt}
        compact
        actions={
          <>
            <ButtonLink href={SERVICE_REQUEST_URL} icon="external">
              Request Service
            </ButtonLink>
            <ButtonLink to="/contact" hash={`interest-${lead.slug}`} variant="outline">
              Talk to our team
            </ButtonLink>
          </>
        }
      />

      <SectionNav
        items={[
          { id: "scope", label: "What's included" },
          { id: "overview", label: "How we deliver" },
          proof.length >= 2
            ? { id: "proven-results", label: "Results" }
            : { id: "markets-served", label: "Markets" },
          { id: "approach", label: "Approach" },
          { id: "environments", label: "Where we work" },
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

      {/* 1. What's included */}
      <PillarBand
        id="scope"
        variant="cards"
        className="bg-white"
        eyebrow={`Capability ${String(number).padStart(2, "0")} · What's included`}
        title={`${capability.title}, end to end.`}
        lead={capability.summary}
        items={capability.scope.map((item) => ({
          key: item.title,
          title: item.title,
          text: item.text,
          icon: <BandIcon icon={item.icon} className="size-14" />,
        }))}
      />

      {/* 2. How RAS delivers it — and who */}
      <section
        id="overview"
        aria-labelledby="overview-title"
        className="scroll-mt-28 border-y border-border bg-tint"
      >
        <div className="site-container grid gap-10 py-11 sm:py-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center lg:gap-14 lg:py-16">
          <Reveal>
            <p className="eyebrow tracking-[0.24em]">How RAS delivers it</p>
            <h2
              id="overview-title"
              className="display-title mt-2 text-[2.3rem] text-brand-ink sm:text-5xl"
            >
              {capability.overview.title}
            </h2>
            <Paragraphs items={capability.overview.paragraphs} visible={1} />

            {/* Delivered by */}
            <div className="mt-8 overflow-hidden rounded-lg border border-border bg-white">
              <Link
                to={lead.path}
                className="group flex items-center gap-4 border-b border-border p-5 transition-colors hover:bg-tint"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-md bg-tint">
                  <img src={lead.icon.dark} alt="" width={36} height={50} className="h-8 w-auto" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[0.78rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    Led by the {lead.title} division
                  </span>
                  <span className="block font-display text-xl font-semibold uppercase leading-tight text-brand-ink group-hover:text-brand">
                    {lead.title} — {lead.tagline}
                  </span>
                </span>
                <ArrowRight
                  className="size-4 shrink-0 text-brand transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
              <div className="flex flex-wrap items-center gap-2 p-4">
                <span className="mr-1 font-display text-[0.78rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Supported by
                </span>
                {supporting.map((division) => (
                  <Link
                    key={division.path}
                    to={division.path}
                    className="inline-flex min-h-9 items-center gap-2 rounded-full border border-border bg-white px-3 font-display text-[0.8rem] font-semibold uppercase tracking-[0.08em] text-brand-ink transition-colors hover:border-brand hover:text-brand"
                  >
                    <img
                      src={division.icon.dark}
                      alt=""
                      width={36}
                      height={50}
                      className="h-4 w-auto"
                    />
                    {division.title}
                  </Link>
                ))}
              </div>
            </div>

            {codes.length ? (
              <div className="mt-6">
                <p className="font-display text-[0.78rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  NAICS codes
                </p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {codes.map((code) => (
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
            <figure className="relative overflow-hidden rounded-lg bg-navy shadow-card">
              <img
                src={capability.images.gallery[0].src}
                alt={capability.images.gallery[0].alt}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
              <PhotoCredit src={capability.images.gallery[0].src} />
            </figure>
            <div className="surface-dark relative -mt-16 ml-4 mr-4 overflow-hidden rounded-lg bg-navy-deep p-6 shadow-[0_30px_60px_-30px_rgb(5_10_25/0.85)] sm:ml-10 sm:mr-0 sm:p-7 lg:-ml-10">
              <span className="absolute inset-y-0 left-0 w-1 bg-mist" aria-hidden="true" />
              <p className="font-display text-[0.8rem] font-semibold uppercase tracking-[0.22em] text-mist">
                Credentials
              </p>
              <ul className="mt-3 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
                {capability.credentials.map((credential) => (
                  <li
                    key={credential}
                    className="flex items-start gap-2.5 text-[0.95rem] leading-snug text-on-dark"
                  >
                    <Check
                      className="mt-0.5 size-4 shrink-0 text-mist"
                      strokeWidth={3}
                      aria-hidden="true"
                    />
                    {credential}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. Proof — or markets when there is little past performance */}
      {proof.length >= 2 ? (
        <PanelStrip
          id="proven-results"
          eyebrow="Proven results"
          title="Past performance."
          lead={`Engagements where RAS delivered ${capability.title.toLowerCase()}.`}
          label={`${capability.title} past performance`}
          panels={proof.map((item) => ({
            key: item.id,
            title: item.client,
            tagline: item.scope,
            image: item.image,
            imageAlt: item.client,
            metric: item.metric,
            tag: "Past performance",
            details: projectDetails(item),
            ...projectLink(item),
          }))}
          action={{ label: "All past performance", to: "/capabilities" }}
        />
      ) : (
        <PanelStrip
          id="markets-served"
          eyebrow="Markets served"
          title="Where this capability delivers."
          lead={
            proof.length === 1
              ? `Proven at ${proof[0]!.client} (${proof[0]!.metric.value}, ${proof[0]!.metric.label.toLowerCase()}) and delivered across these markets.`
              : "Delivered across the markets RAS serves."
          }
          label="Markets served"
          panels={served.map((market) => ({
            key: market.path,
            title: market.title,
            tagline: market.tagline,
            description: market.description,
            image: market.card.image.src,
            imageAlt: market.card.image.alt,
            to: market.path,
            tag: "Market",
            details: marketDetails(market),
          }))}
          action={{ label: "All markets", to: "/markets" }}
        />
      )}

      <StatBand label={`${capability.title} by the numbers`} stats={capability.stats} />

      {/* 4. How we deliver */}
      <PillarBand
        id="approach"
        variant="steps"
        eyebrow="How we deliver"
        title="Understand. Remove. Execute. Deliver."
        lead="Four commitments that guide every RAS engagement—applied to this capability."
        items={MOTTO.map((step, index) => ({
          key: step,
          title: step,
          text: capability.approach[index],
          icon: <StepBadge n={index + 1} />,
        }))}
      />

      {/* 5. Where we work */}
      <section
        id="environments"
        aria-labelledby="environments-title"
        className="scroll-mt-28 border-y border-border bg-card"
      >
        <div className="site-container py-11 sm:py-12 lg:py-16">
          <BandHeading
            id="environments-title"
            eyebrow="Where we work"
            title="Built for active, high-consequence environments."
            lead="Operations continue while we work—so every plan protects the people, the schedule and the mission."
          />
          <div className="mt-8 grid gap-4 sm:gap-6 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
            <Reveal className="overflow-hidden rounded-lg border border-border bg-white">
              <figure className="relative aspect-[16/9] overflow-hidden bg-navy">
                <img
                  src={capability.images.gallery[1].src}
                  alt={capability.images.gallery[1].alt}
                  loading="lazy"
                  className="absolute inset-0 size-full object-cover"
                />
                <PhotoCredit src={capability.images.gallery[1].src} />
              </figure>
              <ul className="grid grid-cols-2 gap-px bg-border">
                {capability.environments.map((environment) => (
                  <li
                    key={environment}
                    className="flex items-center gap-2.5 bg-white px-3 py-3 sm:gap-3 sm:px-5 sm:py-3.5"
                  >
                    <MapPin className="size-4 shrink-0 text-brand" aria-hidden="true" />
                    <span className="font-display text-[0.88rem] font-semibold uppercase leading-tight tracking-[0.04em] text-brand-ink sm:text-[0.98rem]">
                      {environment}
                    </span>
                  </li>
                ))}
                {capability.environments.length % 2 === 1 ? (
                  <li className="bg-white" aria-hidden="true" />
                ) : null}
              </ul>
            </Reveal>
            <ul className={cn("grid gap-3 sm:gap-4", served.length > 1 && "grid-cols-2")}>
              {served.map((market, index) => (
                <Reveal
                  as="li"
                  key={market.path}
                  delay={index * 80}
                  className={cn(
                    served.length > 1 &&
                      served.length % 2 === 1 &&
                      index === served.length - 1 &&
                      "col-span-2",
                  )}
                >
                  <Link
                    to={market.path}
                    className="group relative block h-full min-h-40 overflow-hidden rounded-lg bg-navy sm:min-h-52"
                  >
                    <img
                      src={market.image}
                      alt=""
                      loading="lazy"
                      className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span
                      className="absolute inset-0 bg-[linear-gradient(180deg,transparent_30%,color-mix(in_oklab,var(--navy-deep)_90%,transparent))]"
                      aria-hidden="true"
                    />
                    <span className="absolute inset-x-0 bottom-0 p-3.5 sm:p-5">
                      <span className="block font-display text-[0.78rem] font-semibold uppercase tracking-[0.2em] text-mist">
                        Market
                      </span>
                      <span className="mt-1 flex items-center justify-between gap-3 font-display text-base font-semibold uppercase leading-tight text-on-dark sm:text-xl">
                        {market.title}
                        <ArrowRight
                          className="size-4 shrink-0 transition-transform group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </span>
                      <span className="mt-1 hidden text-sm text-on-dark/80 sm:block">
                        {market.tagline}
                      </span>
                    </span>
                  </Link>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 6. Answers */}
      <FaqBand
        faqs={capabilityFaqs(capability)}
        lead={`Common questions about ${capability.title.toLowerCase()} from Right Angle Solutions.`}
        aside={<QuestionsAside />}
      />

      {/* 7. Act */}
      <PartnerBand
        eyebrow="One accountable partner"
        title="Let’s scope your requirement."
        text={`Tell us about the site, the mission and the timeline—our ${lead.title} division and the rest of RAS will take it from there.`}
        primary={{ label: "Contact our team", to: "/contact", hash: `interest-${lead.slug}` }}
        promises={actionPromises}
        image={capability.images.hero.src}
      />

      {/* 8. Related — and every other capability, one tap away */}
      <ExploreNavigator
        id="related"
        eyebrow="Related capabilities"
        title="Capabilities that work together."
        all={{ to: "/capabilities", label: "All eight capabilities" }}
        current={capability.path}
        items={[
          capability,
          ...related,
          ...capabilities.filter((item) => item.id !== capability.id && !related.includes(item)),
        ]
          .sort(
            (x, y) =>
              capabilities.findIndex((item) => item.id === x.id) -
              capabilities.findIndex((item) => item.id === y.id),
          )
          .map((item) => ({
            to: item.path,
            title: item.title,
            icon: item.icon,
            ...(related.includes(item) ? { tag: "Works with this" } : {}),
          }))}
      />
    </div>
  );
}

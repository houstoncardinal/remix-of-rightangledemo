import { Link } from "@tanstack/react-router";
import { Quote } from "lucide-react";
import { ArrowRight, ArrowUpRight, Phone, Star } from "@/components/site/icons";

import { headlineFigures, pastPerformance } from "@/data/company";
import {
  industries,
  fieldOffices,
  fieldOfficeSummary,
  serviceRegions,
  supplierPartners,
  testimonials,
  why,
} from "@/data/content";
import { EMERGENCY_PHONE, EMERGENCY_TEL, REVIEW_URL } from "@/data/site";
import { whyFaqs } from "@/data/faqs";
import { markets } from "@/data/markets";
import { projectDetails, projectLink } from "@/data/panels";
import { fillText } from "@/lib/credentials/model";
import { cn } from "@/lib/utils";
import { CoveragePanel } from "./CoverageMap";
import { useCredentials } from "./credentials/context";
import { CredentialsSection } from "./credentials/CredentialsSection";
import { BandHeading, FaqBand, LandingHero, PanelStrip, PartnerBand } from "./Landing";
import { industryIcon } from "./MarketPage";
import { ButtonLink, LogoWall, Reveal } from "./Shared";

/**
 * The four claims RAS makes to a buyer, each grouped from the capability
 * statement's eight "why federal clients choose RAS" reasons and paired with
 * the evidence behind it. Nothing here is new information—only organized so a
 * contracting officer or facilities director can verify each claim quickly.
 */
const claims = [
  {
    id: "accountability",
    reasons: ["Single point of accountability", "Multi-trade self-performance"],
    title: "One team owns the outcome.",
    text: "RAS self-performs across trades—facility maintenance, construction and renovation, civil and utility work, certified welding, water systems and safety services—and coordinates every one of them under a single plan. No hand-offs between contracts, no gaps in scope, no finger-pointing.",
    proof: {
      value: "13+ years",
      text: "of continuous support for our longest-standing client, a major theme park and resort.",
    },
  },
  {
    id: "live-environments",
    reasons: ["Mission-first execution", "Active-facility expertise"],
    title: "Built for operations that can’t stop.",
    text: "Our crews work inside active manufacturing plants, distribution centers, utility systems, theme parks and government installations. Every task is planned around production, guests and mission schedules—and around the consequences if something goes wrong.",
    proof: {
      value: "Nationwide",
      text: "facility operations, maintenance and construction programs for a global food and beverage manufacturer.",
    },
  },
  {
    id: "response",
    reasons: ["Rapid mobilization", "24/7/365 response"],
    title: "Fast when it matters.",
    text: "A 24-hour emergency line, crews and equipment that mobilize on compressed timelines, and field offices across the country mean a failure, flood or spill gets a response—not a voicemail.",
    proof: {
      value: EMERGENCY_PHONE,
      text: "answered around the clock, every day of the year.",
      href: `tel:${EMERGENCY_TEL}`,
    },
  },
  {
    id: "safety",
    reasons: ["Safety-driven operations", "Credentialed crews"],
    title: "Safety you can verify.",
    text: "Crew training and credentials include {{training}}. Memberships include {{memberships}}. Professional, uniformed and trained people on your site, every day.",
    proof: {
      value: "Credentials & Compliance",
      text: "lists every license, registration, training and membership in one place.",
      href: "#credentials",
    },
  },
] as const;

export function WhyChoosePage() {
  const { phrases } = useCredentials();
  const facts = [
    [headlineFigures[0].value, "Years of proven performance"],
    ["24/7/365", "Emergency response"],
    ...(phrases["mbe"]
      ? [["MBE", phrases["sam_ids"] ? "NMSDC certified · SAM.gov active" : "NMSDC certified"]]
      : []),
    ["50 + OCONUS", "Deployment capability"],
  ];
  return (
    <>
      <LandingHero
        crumbs={[{ label: "About" }, { label: "Why Choose Us" }]}
        kicker={["Why choose RAS", "Mission-first execution."]}
        title="One accountable partner."
        subtitle="Facilities, infrastructure & emergency response contractor"
        text={why.text}
        image={why.images.hero}
        actions={
          <>
            <ButtonLink to="/contact">{why.label}</ButtonLink>
            <ButtonLink to="/capabilities" variant="outline">
              Capability statement
            </ButtonLink>
          </>
        }
      >
        <dl className="mt-8 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-4 border-t border-white/15 pt-6 sm:grid-cols-4">
          {facts.map(([value, label]) => (
            <div key={label}>
              <dt className="sr-only">{label}</dt>
              <dd className="font-display text-[1.35rem] font-bold uppercase leading-none text-white">
                {value}
              </dd>
              <dd className="mt-1.5 text-[0.8rem] leading-snug text-white/70">{label}</dd>
            </div>
          ))}
        </dl>
      </LandingHero>

      <CredentialsSection />

      <CaseForRas />

      <PanelStrip
        id="proven-results"
        eyebrow="Proven results"
        title="Proven where failure isn’t an option."
        lead="Long-term programs for demanding organizations. Client names and contract values stay confidential."
        label="Past performance"
        panels={pastPerformance.map((item) => ({
          key: item.id,
          title: item.client,
          tagline: item.scope,
          image: item.image,
          metric: item.metric,
          tag: "Project",
          details: projectDetails(item),
          ...projectLink(item),
        }))}
        action={{ label: "Full capability statement", to: "/capabilities" }}
      />

      {/* Coverage */}
      <section id="coverage" aria-labelledby="coast-title" className="scroll-mt-28 bg-background">
        <div className="site-container grid gap-6 py-11 sm:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-center lg:gap-12 lg:py-16">
          <Reveal>
            <p className="eyebrow tracking-[0.24em]">Nationwide &amp; OCONUS</p>
            <h2
              id="coast-title"
              className="display-title mt-2 text-[2.1rem] text-brand-ink sm:text-[2.6rem]"
            >
              {why.coast.title}
            </h2>
            <p className="mt-3 text-[1.05rem] leading-relaxed text-muted-foreground">
              {why.coast.text} Our corporate headquarters is in Anaheim, California, with{" "}
              {fieldOfficeSummary}, plus regional teams that deploy anywhere in the country—and
              beyond it.
            </p>
            <ul className="mt-5 grid grid-cols-3 divide-x divide-border rounded-md border border-border bg-card text-center">
              {[
                [`HQ + ${fieldOffices.length}`, "Field offices"],
                [String(serviceRegions.length - 1), "Regional teams"],
                ["50 + OCONUS", "Deployment"],
              ].map(([value, label]) => (
                <li key={label} className="px-2 py-3">
                  <span className="block font-display text-[1.15rem] font-bold leading-none text-brand-ink">
                    {value}
                  </span>
                  <span className="mt-1.5 block font-display text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    {label}
                  </span>
                </li>
              ))}
            </ul>
            <Link
              to="/contact"
              hash="offices"
              className="group mt-5 inline-flex min-h-11 items-center gap-2 font-display text-sm font-semibold uppercase tracking-[0.16em] text-brand underline-offset-4 hover:underline"
            >
              Office addresses &amp; contacts
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </Link>
          </Reveal>
          <Reveal delay={120} className="min-w-0">
            <CoveragePanel />
          </Reveal>
        </div>
      </section>

      <Testimonials />

      <IndustriesAndPartners />

      <FaqBand
        faqs={whyFaqs}
        title="Questions buyers ask."
        lead="Straight answers on licensing, certifications, self-performance and response times."
        aside={
          <ButtonLink to="/contact" variant="outline">
            Ask us anything
          </ButtonLink>
        }
      />

      <PartnerBand />
    </>
  );
}

/* --------------------------------------------------------- Case for RAS -- */

/**
 * The page's centerpiece: a sticky statement on the left and four claims on
 * the right, each with the proof beside it. Reads like an evaluation sheet.
 */
function CaseForRas() {
  const { phrases } = useCredentials();
  return (
    <section id="reasons" aria-labelledby="case-title" className="scroll-mt-28 bg-background">
      <div className="site-container grid gap-10 py-12 sm:py-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20 lg:py-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Reveal>
            <p className="eyebrow tracking-[0.24em]">The case for RAS</p>
            <h2
              id="case-title"
              className="display-title mt-2 text-[2.5rem] leading-[0.95] text-brand-ink sm:text-[3.25rem]"
            >
              Why clients trust RAS with high-consequence work.
            </h2>
            <p className="mt-5 max-w-md text-[1.05rem] leading-relaxed text-muted-foreground">
              Federal, military, utility, industrial and commercial clients choose RAS for the same
              four reasons. Each one comes with proof you can check.
            </p>
            <nav aria-label="Reasons" className="mt-8 hidden lg:block">
              <ul className="space-y-1 border-l border-border">
                {claims.map((claim) => (
                  <li key={claim.id}>
                    <a
                      href={`#${claim.id}`}
                      className="-ml-px block border-l-2 border-transparent py-1.5 pl-4 font-display text-[0.95rem] font-semibold uppercase tracking-[0.06em] text-muted-foreground transition-colors hover:border-brand hover:text-brand-ink"
                    >
                      {claim.title.replace(/\.$/, "")}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink to="/contact">Start a conversation</ButtonLink>
              <a
                href={`tel:${EMERGENCY_TEL}`}
                className="inline-flex min-h-11 items-center gap-2 px-1 font-display text-[0.85rem] font-semibold uppercase tracking-[0.12em] text-brand-ink underline-offset-4 hover:underline"
              >
                <Phone className="size-4 text-safety-red" aria-hidden="true" />
                24/7 {EMERGENCY_PHONE}
              </a>
            </div>
          </Reveal>
        </div>

        <ol className="divide-y divide-border border-y border-border">
          {claims.map((claim, index) => (
            <li key={claim.id} id={claim.id} className="scroll-mt-32 py-8 sm:py-10">
              <Reveal delay={index ? 60 : 0}>
                <ul className="flex flex-wrap gap-2" aria-label="Covers">
                  {claim.reasons.map((reason) => (
                    <li
                      key={reason}
                      className="rounded-full bg-tint px-3 py-1 text-[0.78rem] font-medium text-brand-ink"
                    >
                      {reason}
                    </li>
                  ))}
                </ul>
                <h3 className="mt-4 font-display text-[1.85rem] font-bold uppercase leading-[1.02] tracking-[0.01em] text-brand-ink sm:text-[2.3rem]">
                  {claim.title}
                </h3>
                <p className="mt-3 max-w-2xl text-[1.02rem] leading-relaxed text-muted-foreground">
                  {fillText(claim.text, phrases)}
                </p>
                <p className="mt-6 flex max-w-2xl items-baseline gap-4 border-l-2 border-safety-red pl-4 sm:pl-5">
                  <span className="shrink-0 font-display text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-safety-red">
                    Proof
                  </span>
                  <span className="text-[0.98rem] leading-snug text-foreground">
                    {"href" in claim.proof ? (
                      <a
                        href={claim.proof.href}
                        className="font-display text-[1.15rem] font-bold text-brand-ink underline-offset-4 hover:underline"
                      >
                        {claim.proof.value}
                      </a>
                    ) : (
                      <strong className="font-display text-[1.15rem] font-bold uppercase text-brand-ink">
                        {claim.proof.value}
                      </strong>
                    )}{" "}
                    {claim.proof.text}
                  </span>
                </p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* --------------------------------------------------------- Testimonials -- */

function Testimonials() {
  const [lead, ...rest] = testimonials;
  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-title"
      className="scroll-mt-28 border-y border-border bg-card"
    >
      <div className="site-container py-11 sm:py-12 lg:py-16">
        <BandHeading
          id="testimonials-title"
          eyebrow={why.testimonials.eyebrow}
          title="In our partners’ words."
          lead={why.testimonials.text}
        />
        <div className="mt-10 grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          {lead ? (
            <Reveal className="h-full">
              <figure className="surface-dark flex h-full flex-col rounded-md bg-navy-deep p-7 sm:p-10">
                <Quote
                  className="size-10 text-white/25"
                  fill="currentColor"
                  strokeWidth={0}
                  aria-hidden="true"
                />
                <blockquote className="mt-5 font-display text-[1.6rem] font-semibold leading-[1.2] text-white sm:text-[2rem]">
                  “{lead.quote}”
                </blockquote>
                <div className="mt-auto">
                  <Attribution testimonial={lead} dark />
                </div>
              </figure>
            </Reveal>
          ) : null}
          <div className="grid gap-5">
            {rest.map((testimonial, index) => (
              <Reveal key={testimonial.name} delay={(index + 1) * 80} className="h-full">
                <figure className="flex h-full flex-col justify-between rounded-md border border-border bg-tint p-6 sm:p-7">
                  <blockquote className="text-[1.02rem] leading-relaxed text-foreground">
                    “{testimonial.quote}”
                  </blockquote>
                  <Attribution testimonial={testimonial} />
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
        <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-md border border-border bg-tint px-5 py-4 sm:flex-row sm:items-center sm:px-6">
          <p className="flex items-center gap-3 text-[0.95rem] text-brand-ink">
            <span className="flex text-[#c98a12]" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star key={index} className="size-4 fill-current" strokeWidth={0} />
              ))}
            </span>
            <span>
              <span className="font-semibold">Worked with RAS?</span> Share your experience on
              Google—it helps other organizations choose with confidence.
            </span>
          </p>
          <a
            href={REVIEW_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-sm border border-brand/40 bg-white px-4 font-display text-[0.8rem] font-semibold uppercase tracking-[0.14em] text-brand transition-colors hover:border-brand hover:bg-brand hover:text-white"
          >
            Leave us a review
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

function Attribution({
  testimonial,
  dark = false,
}: {
  testimonial: (typeof testimonials)[number];
  dark?: boolean;
}) {
  return (
    <figcaption
      className={cn(
        "mt-6 flex items-center gap-3.5 border-t pt-5",
        dark ? "border-white/15" : "border-border",
      )}
    >
      <span
        className={cn(
          "grid size-11 shrink-0 place-items-center rounded-full font-display text-base font-bold",
          dark ? "bg-white text-navy-deep" : "bg-brand text-primary-foreground",
        )}
        aria-hidden="true"
      >
        {testimonial.name.charAt(0)}
      </span>
      <span>
        <span
          className={cn(
            "block font-display text-[1.05rem] font-semibold uppercase tracking-[0.04em]",
            dark ? "text-white" : "text-brand-ink",
          )}
        >
          {testimonial.name}
        </span>
        <span className={cn("block text-sm", dark ? "text-white/70" : "text-muted-foreground")}>
          {testimonial.role}
        </span>
      </span>
    </figcaption>
  );
}

/* ------------------------------------------------ Industries & partners -- */

function IndustriesAndPartners() {
  return (
    <section
      id="industries"
      aria-labelledby="industries-title"
      className="scroll-mt-28 bg-background"
    >
      <div className="site-container py-11 sm:py-12 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-14">
          <Reveal>
            <p className="eyebrow tracking-[0.24em]">Who we serve</p>
            <h2
              id="industries-title"
              className="display-title mt-2 text-[2.2rem] text-brand-ink sm:text-[2.7rem]"
            >
              {why.industries.title}
            </h2>
            <p className="mt-4 text-[1.02rem] leading-relaxed text-muted-foreground">
              {why.industries.text}
            </p>
          </Reveal>
          <Reveal delay={80}>
            <ul className="grid gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-2 xl:grid-cols-3">
              {industries.map((industry) => {
                const market = markets.find((item) => item.sectors.includes(industry));
                const Icon = industryIcon(industry);
                const body = (
                  <>
                    <span className="grid size-10 shrink-0 place-items-center rounded-md bg-tint text-brand">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-[1rem] font-semibold uppercase leading-tight tracking-[0.02em] text-brand-ink">
                        {industry}
                      </span>
                    </span>
                    {market ? (
                      <ArrowRight
                        className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-brand motion-reduce:transition-none"
                        aria-hidden="true"
                      />
                    ) : null}
                  </>
                );
                return (
                  <li key={industry} className="bg-card">
                    {market ? (
                      <Link
                        to={market.path}
                        className="group flex h-full min-h-[4.5rem] items-center gap-3.5 px-4 py-3 transition-colors hover:bg-tint"
                      >
                        {body}
                      </Link>
                    ) : (
                      <div className="flex h-full min-h-[4.5rem] items-center gap-3.5 px-4 py-3">
                        {body}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>

        <div id="partners" className="mt-12 border-t border-border pt-9">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <h3 className="font-display text-[1.15rem] font-semibold uppercase tracking-[0.06em] text-brand-ink">
              Manufacturer &amp; supplier partners
            </h3>
            <p className="text-[0.9rem] text-muted-foreground">
              The equipment and building systems RAS installs and services.
            </p>
          </div>
          <Reveal delay={80}>
            <LogoWall logos={supplierPartners} className="mt-5" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

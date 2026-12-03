import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Check, Minus } from "lucide-react";
import { useState } from "react";

import { industries } from "@/data/content";
import { markets, sourceUrl } from "@/data/markets";
import { EMERGENCY_PHONE, EMERGENCY_TEL, SERVICE_REQUEST_URL, divisions } from "@/data/site";
import { cn } from "@/lib/utils";
import { Anchor, ChapterHeading, SectionNav } from "./Enterprise";
import { industryIcon } from "./MarketPage";
import { ButtonLink, PageHero, Reveal, ServicePartnerCta } from "./Shared";

export function MarketsPage() {
  return (
    <>
      <PageHero
        eyebrow="Markets we serve"
        title="Solutions for a more resilient tomorrow."
        description="From mission-critical government facilities to complex industrial environments, we deliver the people, expertise, and execution to keep our customers moving forward."
        image="/images/market-federal.webp"
        crumbs={[{ label: "Markets" }]}
        actions={
          <>
            <ButtonLink href="#markets-grid">Explore markets</ButtonLink>
            <ButtonLink href={SERVICE_REQUEST_URL} variant="outline" icon="external">
              Request Service
            </ButtonLink>
          </>
        }
        asideTitle="Jump to a market"
        aside={
          <ul className="grid gap-2.5">
            {markets.map((market, index) => (
              <li key={market.path}>
                <Link
                  to={market.path}
                  className="group flex items-center gap-4 rounded-sm border border-border p-2 pr-4 transition-colors hover:border-brand/40 hover:bg-mist-soft/40"
                >
                  <img src={market.image} alt="" className="size-14 shrink-0 rounded-sm object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-xs font-bold tabular-nums text-brand/60">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="block font-display text-[1.02rem] font-semibold uppercase leading-tight text-brand-ink group-hover:text-brand">
                      {market.title}
                    </span>
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-brand/50 transition-transform group-hover:translate-x-1 group-hover:text-brand" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        }
      />

      <SectionNav
        items={[
          { id: "markets-grid", label: "Markets" },
          { id: "coverage", label: "Coverage matrix" },
          { id: "industries", label: "Industries" },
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

      {/* Markets grid */}
      <Anchor id="markets-grid" label="Markets" className="bg-background">
        <div className="site-container py-16 lg:py-24">
          <ChapterHeading
            index={1}
            label="Markets"
            title="Four markets. One accountable partner."
            description="Select a market to see the capabilities, divisions, and sectors behind our work."
          />
          <ul className="mt-12 grid gap-6 md:grid-cols-2">
            {markets.map((market, index) => {
              const marketDivisions = divisions.filter((division) =>
                market.divisions.includes(division.path),
              );
              return (
                <Reveal as="li" key={market.path} delay={(index % 2) * 100} className="h-full">
                  <Link
                    to={market.path}
                    className="group flex h-full flex-col overflow-hidden rounded-sm border border-border bg-card transition-[box-shadow,transform,border-color] duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-card"
                  >
                    <span className="surface-dark relative block aspect-[16/8] overflow-hidden bg-navy">
                      <img
                        src={market.image}
                        alt={market.imageAlt}
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <span
                        className="absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,color-mix(in_oklab,var(--navy-deep)_88%,transparent))]"
                        aria-hidden="true"
                      />
                      <span className="absolute left-0 top-0 bg-brand px-4 py-2 font-display text-lg font-bold text-primary-foreground">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="absolute inset-x-6 bottom-5">
                        <span className="block font-display text-[2rem] font-semibold uppercase leading-none text-on-dark">
                          {market.title}
                        </span>
                        <span className="mt-1.5 block font-display text-sm font-semibold uppercase tracking-[0.14em] text-mist">
                          {market.tagline}
                        </span>
                      </span>
                    </span>
                    <span className="flex flex-1 flex-col p-6 sm:p-7">
                      <span className="leading-relaxed text-muted-foreground">
                        {market.intro[0]}
                      </span>
                      <span className="mt-6 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
                        <span>
                          <span className="block font-display text-xs font-semibold uppercase tracking-[0.18em] text-brand-ink">
                            Sectors
                          </span>
                          <span className="mt-2 flex flex-wrap gap-1.5">
                            {market.sectors.slice(0, 4).map((sector) => (
                              <span
                                key={sector}
                                className="rounded-sm bg-brand/8 px-2 py-0.5 text-xs font-medium text-brand-ink"
                              >
                                {sector}
                              </span>
                            ))}
                            {market.sectors.length > 4 ? (
                              <span className="px-1 text-xs text-muted-foreground">
                                +{market.sectors.length - 4}
                              </span>
                            ) : null}
                          </span>
                        </span>
                        <span>
                          <span className="block font-display text-xs font-semibold uppercase tracking-[0.18em] text-brand-ink">
                            Divisions
                          </span>
                          <span className="mt-2 flex gap-2">
                            {marketDivisions.map((division) => (
                              <span
                                key={division.path}
                                title={division.title}
                                className="grid size-9 place-items-center rounded-sm border border-border bg-background"
                              >
                                <img
                                  src={division.icon.dark}
                                  alt={division.title}
                                  width={36}
                                  height={50}
                                  className="h-5 w-auto"
                                />
                              </span>
                            ))}
                          </span>
                        </span>
                      </span>
                      <span className="mt-auto flex items-center justify-between pt-6 font-display text-sm font-semibold uppercase tracking-[0.16em] text-brand">
                        Explore {market.title}
                        <span className="grid size-9 place-items-center rounded-full border border-brand/30 transition-colors group-hover:border-brand group-hover:bg-brand group-hover:text-primary-foreground">
                          <ArrowRight className="size-4" aria-hidden="true" />
                        </span>
                      </span>
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </Anchor>

      {/* Coverage matrix */}
      <Anchor id="coverage" label="Coverage matrix" className="surface-dark relative isolate overflow-hidden bg-navy-deep">
        <div className="diagonal-lines absolute inset-0 -z-10 opacity-40" aria-hidden="true" />
        <div className="site-container py-16 lg:py-24">
          <ChapterHeading
            dark
            index={2}
            label="Coverage matrix"
            title="Which divisions serve which markets."
            description="Every check is sourced: select one to see the exact language from that division’s page on rightanglesolutionsinc.com."
          />
          <Reveal className="mt-12">
            <CoverageMatrix />
          </Reveal>
        </div>
      </Anchor>

      {/* Industries */}
      <Anchor id="industries" label="Industries" className="bg-background">
        <div className="site-container py-16 lg:py-24">
          <ChapterHeading
            index={3}
            label="Industries"
            title="Industries we serve."
            description="Our team of trained technicians can deliver a wide array of services to our partners nationwide. We are highly efficient, and collaborate to deliver high quality results, regardless of the task at hand."
          />
          <ul className="mt-12 grid gap-px overflow-hidden rounded-sm border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {industries.map((industry, index) => {
              const Icon = industryIcon(industry);
              const market = markets.find((item) => item.sectors.includes(industry));
              return (
                <Reveal as="li" key={industry} delay={(index % 3) * 70} className="bg-card">
                  <div className={cn("group flex h-full items-center gap-5 p-6 sm:p-7")}>
                    <span className="grid size-14 shrink-0 place-items-center rounded-sm bg-brand/8 text-brand transition-colors group-hover:bg-brand group-hover:text-primary-foreground">
                      <Icon className="size-7" strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-xl font-semibold uppercase leading-tight text-brand-ink">
                        {industry}
                      </span>
                      {market ? (
                        <Link
                          to={market.path}
                          className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-brand"
                        >
                          {market.title} <ArrowRight className="size-3.5" aria-hidden="true" />
                        </Link>
                      ) : null}
                    </span>
                  </div>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </Anchor>

      <ServicePartnerCta />
    </>
  );
}

/* ------------------------------------------------------- Coverage matrix -- */

type Cell = { market: number; division: number };

function CoverageMatrix() {
  const first = (() => {
    for (let d = 0; d < divisions.length; d++)
      for (let m = 0; m < markets.length; m++) if (markets[m]!.evidence[divisions[d]!.path]) return { market: m, division: d };
    return { market: 0, division: 0 };
  })();
  const [cell, setCell] = useState<Cell>(first);
  const market = markets[cell.market]!;
  const division = divisions[cell.division]!;
  const evidence = market.evidence[division.path];
  const links = markets.reduce((total, item) => total + Object.keys(item.evidence).length, 0);

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
      {/* Matrix */}
      <div className="hidden overflow-hidden rounded-sm border border-on-dark/12 md:block">
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only">Divisions serving each market, with sources</caption>
          <thead>
            <tr className="bg-on-dark/[0.05]">
              <th scope="col" className="w-[36%] px-5 py-4 font-display text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-on-dark-muted">
                Division
              </th>
              {markets.map((item, m) => (
                <th
                  key={item.path}
                  scope="col"
                  className={cn("border-l border-on-dark/12 px-2 py-4 text-center", m === cell.market && "bg-on-dark/[0.06]")}
                >
                  <Link to={item.path} className="font-display text-[0.8rem] font-semibold uppercase leading-tight tracking-[0.05em] text-on-dark hover:text-mist">
                    {item.title}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {divisions.map((item, d) => (
              <tr key={item.path} className={cn("border-t border-on-dark/12", d === cell.division && "bg-on-dark/[0.04]")}>
                <th scope="row" className="px-5 py-3.5">
                  <Link to={item.path} className="group flex items-center gap-3">
                    <img src={item.icon.light} alt="" width={36} height={50} className="h-6 w-auto" />
                    <span className="font-display text-[0.95rem] font-semibold uppercase leading-tight text-on-dark group-hover:text-mist">
                      {item.title}
                    </span>
                  </Link>
                </th>
                {markets.map((col, m) => {
                  const proof = col.evidence[item.path];
                  const active = m === cell.market && d === cell.division;
                  return (
                    <td key={col.path} className={cn("border-l border-on-dark/12 p-1.5 text-center", m === cell.market && "bg-on-dark/[0.03]")}>
                      {proof ? (
                        <button
                          type="button"
                          onClick={() => setCell({ market: m, division: d })}
                          aria-pressed={active}
                          aria-label={`${item.title} serves ${col.title}: show source`}
                          className={cn(
                            "mx-auto grid size-9 place-items-center rounded-full transition-all",
                            active
                              ? "scale-110 bg-on-dark text-navy-deep ring-4 ring-mist/40"
                              : "bg-mist text-navy-deep hover:scale-110 hover:bg-on-dark",
                          )}
                        >
                          <Check className="size-4" strokeWidth={3} aria-hidden="true" />
                        </button>
                      ) : (
                        <Minus className="mx-auto size-4 text-on-dark/20" aria-label="Not a primary division for this market" />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Evidence panel */}
      <div className="surface-light hidden flex-col rounded-sm bg-card p-7 md:flex" aria-live="polite">
        <p className="font-display text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Source</p>
        <p className="mt-3 flex flex-wrap items-center gap-2 font-display text-lg font-semibold uppercase leading-tight text-brand-ink">
          <img src={division.icon.dark} alt="" width={36} height={50} className="h-6 w-auto" />
          {division.title}
          <ArrowRight className="size-4 text-brand/50" aria-hidden="true" />
          {market.title}
        </p>
        {evidence ? (
          <>
            <span className="mt-4 inline-flex w-fit rounded-sm bg-brand/10 px-2.5 py-1 font-display text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-brand">
              {evidence.basis}
            </span>
            <blockquote className="mt-4 border-l-2 border-brand pl-4 text-[1.02rem] leading-relaxed text-foreground/85">
              “{evidence.quote}”
            </blockquote>
            <a
              href={sourceUrl(division.path)}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 break-all text-sm text-brand hover:underline"
            >
              {sourceUrl(division.path).replace("https://", "")}
              <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
            </a>
          </>
        ) : null}
        <div className="mt-6 flex flex-wrap gap-3 border-t border-border pt-5">
          <ButtonLink to={division.path} variant="ghost" className="min-h-10 px-4 text-xs">
            View division
          </ButtonLink>
          <ButtonLink to={market.path} variant="ghost" className="min-h-10 px-4 text-xs">
            View market
          </ButtonLink>
        </div>
      </div>

      {/* Mobile: per-market source lists */}
      <ul className="grid gap-4 md:hidden">
        {markets.map((item) => (
          <li key={item.path} className="rounded-sm border border-on-dark/12 bg-on-dark/[0.04] p-5">
            <Link to={item.path} className="flex items-center justify-between font-display text-lg font-semibold uppercase text-on-dark">
              {item.title}
              <ArrowRight className="size-4 text-mist" aria-hidden="true" />
            </Link>
            <ul className="mt-3 divide-y divide-on-dark/10">
              {item.divisions.map((path) => {
                const div = divisions.find((entry) => entry.path === path)!;
                const proof = item.evidence[path];
                return (
                  <li key={path} className="py-3">
                    <p className="flex items-center gap-2.5 font-display text-[0.92rem] font-semibold uppercase text-on-dark">
                      <img src={div.icon.light} alt="" width={36} height={50} className="h-5 w-auto" />
                      {div.title}
                    </p>
                    {proof ? (
                      <p className="mt-1.5 text-sm leading-snug text-on-dark/70">
                        <span className="font-semibold text-mist">{proof.basis}:</span> “{proof.quote}”
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>

      <p className="text-sm leading-relaxed text-on-dark/60 xl:col-span-2">
        <span className="font-semibold text-on-dark/80">Methodology.</span> Markets are RAS’s four market groupings. A division
        is mapped to a market only where its published page names that client sector, describes services in that scope, or
        cites the governing regulations—{links} sourced links in total. Quotes are verbatim from rightanglesolutionsinc.com.
      </p>
    </div>
  );
}

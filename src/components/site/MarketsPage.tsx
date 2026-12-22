import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, Check, Factory, Layers, MapPinned, Minus } from "lucide-react";
import { useState } from "react";

import { pastPerformance } from "@/data/company";
import { industries } from "@/data/content";
import { markets } from "@/data/markets";
import { SERVICE_REQUEST_URL, divisions } from "@/data/site";
import { projectDetails, projectLink } from "@/data/panels";
import { cn } from "@/lib/utils";
import {
  BandHeading,
  BandIcon,
  LandingHero,
  PanelStrip,
  PartnerBand,
  PillarBand,
  StatBand,
} from "./Landing";
import { industryIcon, marketIcon } from "./MarketPage";
import { SectionNav } from "./Enterprise";
import { ButtonLink, CheckList, Reveal } from "./Shared";

export function MarketsPage() {
  return (
    <div className="compact-sections">
      <LandingHero
        crumbs={[{ label: "Markets" }]}
        kicker={["Our markets", "Four markets. One partner."]}
        title="Solutions for a more resilient tomorrow."
        titleClassName="lg:text-[4.3rem]"
        text="From mission-critical government facilities to complex industrial environments, we deliver the people, expertise, and execution to keep our customers moving forward."
        image="/images/field/crew-trio-golden-hour.jpg"
        imageAlt="Three RAS crew members in hard hats and RAS safety vests at an industrial site at golden hour"
        imagePosition="center 35%"
        actions={
          <>
            <ButtonLink href="#market-detail">Explore markets</ButtonLink>
            <ButtonLink href={SERVICE_REQUEST_URL} variant="outline" icon="external">
              Request Service
            </ButtonLink>
          </>
        }
      />

      <PillarBand
        id="markets"
        eyebrow="Markets we serve"
        title="Four markets. One accountable partner."
        lead="Select a market to see the divisions, capabilities and past performance behind our work."
        items={markets.map((market) => ({
          key: market.path,
          title: market.title,
          lines: [
            market.tagline,
            `${market.divisions.length} divisions · ${market.sectors.length} sectors`,
          ],
          icon: <BandIcon icon={marketIcon(market.path)} className="size-14" />,
          to: market.path,
        }))}
      />

      <SectionNav
        items={[
          ...markets.map((market) => ({ id: `market-${market.slug}`, label: market.title })),
          { id: "coverage", label: "Coverage" },
          { id: "industries", label: "Industries" },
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

      {/* Market detail rows */}
      <section
        id="market-detail"
        aria-labelledby="market-detail-title"
        className="scroll-mt-28 border-t border-border bg-tint"
      >
        <div className="site-container py-11 sm:py-12 lg:py-16">
          <BandHeading
            id="market-detail-title"
            eyebrow="Inside each market"
            title="What every market gets."
            lead="The divisions, capabilities and sectors behind each market—delivered through one accountable partner."
          />
          <div className="mt-8 space-y-4 sm:space-y-6 lg:mt-10">
            {markets.map((market, index) => {
              const Icon = marketIcon(market.path);
              const marketDivisions = market.divisions
                .map((path) => divisions.find((division) => division.path === path))
                .filter((division): division is (typeof divisions)[number] => Boolean(division));
              return (
                <Reveal
                  as="article"
                  key={market.path}
                  id={`market-${market.slug}`}
                  className="scroll-mt-40 overflow-hidden rounded-lg border border-border bg-white shadow-[0_24px_50px_-36px_rgb(15_24_48/0.55)] transition-shadow duration-300 hover:shadow-[0_30px_60px_-34px_rgb(15_24_48/0.6)]"
                >
                  <div
                    className={cn(
                      "grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]",
                      index % 2 === 1 &&
                        "lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:[&>*:first-child]:order-2",
                    )}
                  >
                    <Link
                      to={market.path}
                      className="group relative block min-h-48 overflow-hidden bg-navy sm:min-h-64 lg:min-h-full"
                      aria-label={`${market.title} market`}
                    >
                      <img
                        src={market.image}
                        alt=""
                        loading="lazy"
                        className="absolute inset-0 size-full object-cover transition-transform duration-[1200ms] group-hover:scale-105"
                      />
                      <span
                        className="absolute inset-0 bg-[linear-gradient(180deg,transparent_40%,color-mix(in_oklab,var(--navy-deep)_85%,transparent))]"
                        aria-hidden="true"
                      />
                      <span
                        className="absolute right-4 top-1 font-display text-[5.5rem] font-bold leading-none text-white/30 [text-shadow:0_2px_18px_rgb(0_0_0/0.25)] sm:right-6 sm:text-[7.5rem]"
                        aria-hidden="true"
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="absolute bottom-0 left-0 flex items-center gap-3 p-4 sm:gap-4 sm:p-6">
                        <span className="grid size-14 place-items-center rounded-full bg-white text-brand shadow-[0_10px_24px_-10px_rgb(0_0_0/0.6)]">
                          <Icon className="size-7" strokeWidth={1.7} aria-hidden="true" />
                        </span>
                        <span className="font-display text-sm font-semibold uppercase tracking-[0.22em] text-on-dark">
                          Market {String(index + 1).padStart(2, "0")}
                        </span>
                      </span>
                    </Link>
                    <div className="p-5 sm:p-10">
                      <p className="eyebrow tracking-[0.22em]">{market.tagline}</p>
                      <h3 className="display-title mt-1.5 text-[2.1rem] text-brand-ink sm:mt-2 sm:text-[3rem]">
                        {market.title}
                      </h3>
                      <div className="mt-3 h-1 w-12 bg-brand" aria-hidden="true" />
                      <p className="mt-4 text-[1rem] leading-relaxed text-muted-foreground sm:mt-5 sm:text-[1.05rem]">
                        {market.card.summary}
                      </p>
                      <ul className="mt-4 flex flex-wrap gap-2">
                        {market.highlights.map((highlight) => (
                          <li
                            key={highlight}
                            className="rounded-full border border-brand/20 bg-tint px-3 py-1 font-display text-[0.78rem] font-semibold uppercase tracking-[0.1em] text-brand"
                          >
                            {highlight.replace(/\.$/, "")}
                          </li>
                        ))}
                      </ul>
                      <CheckList
                        items={market.capabilities.slice(0, 6)}
                        columns={2}
                        className="mt-4"
                      />
                      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
                        <span className="mr-1 font-display text-[0.78rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                          Delivered by
                        </span>
                        {marketDivisions.map((division) => (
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
                      <Link
                        to={market.path}
                        className="group mt-6 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-sm bg-brand px-5 font-display text-sm font-semibold uppercase tracking-[0.14em] text-white shadow-[0_12px_26px_-14px_rgb(51_74_118/0.9)] transition-colors hover:bg-primary-hover sm:w-auto"
                      >
                        Explore {market.title}
                        <ArrowRight
                          className="size-4 transition-transform group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Coverage matrix */}
      <section
        id="coverage"
        aria-labelledby="coverage-title"
        className="surface-dark relative isolate scroll-mt-28 overflow-hidden bg-navy-deep"
      >
        <div className="diagonal-lines absolute inset-0 -z-10 opacity-40" aria-hidden="true" />
        <div className="site-container py-11 sm:py-12 lg:py-16">
          <BandHeading
            dark
            id="coverage-title"
            eyebrow="Coverage matrix"
            title="Which divisions serve which markets."
            lead="Select any check to see what that division delivers for the market."
          />
          <Reveal className="mt-8 lg:mt-10">
            <CoverageMatrix />
          </Reveal>
        </div>
      </section>

      <PillarBand
        id="industries"
        eyebrow="Industries"
        title="Industries we serve."
        lead="From logistics hubs to government facilities, our teams deliver across nine industries—each connected to the market it belongs to."
        items={industries.map((industry) => {
          const market = markets.find((item) => item.sectors.includes(industry));
          return {
            key: industry,
            title: industry,
            meta: market?.title,
            icon: <BandIcon icon={industryIcon(industry)} className="size-12" />,
            to: market?.path,
            cta: "View market",
          };
        })}
      />

      <PanelStrip
        id="proven-results"
        eyebrow="Proven results"
        title="Trusted across every market."
        lead="Long-term programs RAS crews deliver across every market."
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
        action={{ label: "View capabilities", to: "/capabilities" }}
      />

      <StatBand
        label="Markets by the numbers"
        stats={[
          { icon: Layers, value: "4", label: "Markets", caption: "One accountable partner" },
          { icon: Factory, value: "9", label: "Industries", caption: "Served nationwide" },
          { icon: CalendarDays, value: "17+", label: "Years", caption: "Proven performance" },
          { icon: MapPinned, value: "Nationwide", caption: "& OCONUS deployment" },
        ]}
      />

      <PartnerBand />
    </div>
  );
}

/* ------------------------------------------------------- Coverage matrix -- */

type Cell = { market: number; division: number };

function CoverageMatrix() {
  const first = (() => {
    for (let d = 0; d < divisions.length; d++)
      for (let m = 0; m < markets.length; m++)
        if (markets[m]!.evidence[divisions[d]!.path]) return { market: m, division: d };
    return { market: 0, division: 0 };
  })();
  const [cell, setCell] = useState<Cell>(first);
  const market = markets[cell.market]!;
  const division = divisions[cell.division]!;
  const evidence = market.evidence[division.path];

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
      {/* Matrix */}
      <div className="hidden overflow-hidden rounded-sm border border-on-dark/12 md:block">
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only">Divisions serving each market, with sources</caption>
          <thead>
            <tr className="bg-on-dark/[0.05]">
              <th
                scope="col"
                className="w-[36%] px-5 py-4 font-display text-[0.78rem] font-semibold uppercase tracking-[0.2em] text-on-dark-muted"
              >
                Division
              </th>
              {markets.map((item, m) => (
                <th
                  key={item.path}
                  scope="col"
                  className={cn(
                    "border-l border-on-dark/12 px-2 py-4 text-center",
                    m === cell.market && "bg-on-dark/[0.06]",
                  )}
                >
                  <Link
                    to={item.path}
                    className="font-display text-[0.8rem] font-semibold uppercase leading-tight tracking-[0.05em] text-on-dark hover:text-mist"
                  >
                    {item.title}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {divisions.map((item, d) => (
              <tr
                key={item.path}
                className={cn(
                  "border-t border-on-dark/12",
                  d === cell.division && "bg-on-dark/[0.04]",
                )}
              >
                <th scope="row" className="px-5 py-3.5">
                  <Link to={item.path} className="group flex items-center gap-3">
                    <img
                      src={item.icon.light}
                      alt=""
                      width={36}
                      height={50}
                      className="h-6 w-auto"
                    />
                    <span className="font-display text-[0.95rem] font-semibold uppercase leading-tight text-on-dark group-hover:text-mist">
                      {item.title}
                    </span>
                  </Link>
                </th>
                {markets.map((col, m) => {
                  const proof = col.evidence[item.path];
                  const active = m === cell.market && d === cell.division;
                  return (
                    <td
                      key={col.path}
                      className={cn(
                        "border-l border-on-dark/12 p-1.5 text-center",
                        m === cell.market && "bg-on-dark/[0.03]",
                      )}
                    >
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
                        <Minus
                          className="mx-auto size-4 text-on-dark/20"
                          aria-label="Not a primary division for this market"
                        />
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
      <div
        className="surface-light hidden flex-col rounded-sm bg-card p-7 md:flex"
        aria-live="polite"
      >
        <p className="font-display text-[0.78rem] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
          Source
        </p>
        <p className="mt-3 flex flex-wrap items-center gap-2 font-display text-lg font-semibold uppercase leading-tight text-brand-ink">
          <img src={division.icon.dark} alt="" width={36} height={50} className="h-6 w-auto" />
          {division.title}
          <ArrowRight className="size-4 text-brand/50" aria-hidden="true" />
          {market.title}
        </p>
        {evidence ? (
          <>
            <span className="mt-4 inline-flex w-fit rounded-sm bg-brand/10 px-2.5 py-1 font-display text-[0.78rem] font-semibold uppercase tracking-[0.16em] text-brand">
              {evidence.basis}
            </span>
            {evidence.services ? (
              <CheckList items={evidence.services} className="mt-3" />
            ) : (
              <>
                <blockquote className="mt-4 border-l-2 border-brand pl-4 text-[1.02rem] leading-relaxed text-foreground/85">
                  “{evidence.quote}”
                </blockquote>
              </>
            )}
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
            <Link
              to={item.path}
              className="flex items-center justify-between font-display text-lg font-semibold uppercase text-on-dark"
            >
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
                      <img
                        src={div.icon.light}
                        alt=""
                        width={36}
                        height={50}
                        className="h-5 w-auto"
                      />
                      {div.title}
                    </p>
                    {proof ? (
                      <p className="mt-1.5 text-sm leading-snug text-on-dark/70">
                        <span className="font-semibold text-mist">{proof.basis}:</span>{" "}
                        {proof.services ? proof.quote : `“${proof.quote}”`}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}

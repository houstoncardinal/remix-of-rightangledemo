import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Minus } from "lucide-react";

import { industries } from "@/data/content";
import { markets } from "@/data/markets";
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
      <Anchor
        id="coverage"
        label="Coverage matrix"
        className="surface-dark relative isolate overflow-hidden bg-navy-deep"
      >
        <div className="diagonal-lines absolute inset-0 -z-10 opacity-40" aria-hidden="true" />
        <div className="site-container py-16 lg:py-24">
          <ChapterHeading
            dark
            index={2}
            label="Coverage matrix"
            title="Which divisions serve which markets."
            description="Every market is supported by multiple specialized divisions working as one team."
          />

          {/* Desktop table */}
          <Reveal className="mt-12 hidden overflow-hidden rounded-sm border border-on-dark/12 md:block">
            <table className="w-full table-fixed border-collapse text-left">
              <caption className="sr-only">Divisions serving each market</caption>
              <thead>
                <tr className="bg-on-dark/[0.05]">
                  <th
                    scope="col"
                    className="w-[34%] px-6 py-5 font-display text-xs font-semibold uppercase tracking-[0.2em] text-on-dark-muted"
                  >
                    Division
                  </th>
                  {markets.map((market) => (
                    <th
                      key={market.path}
                      scope="col"
                      className="border-l border-on-dark/12 px-4 py-5 text-center"
                    >
                      <Link
                        to={market.path}
                        className="font-display text-sm font-semibold uppercase leading-tight tracking-[0.06em] text-on-dark hover:text-mist"
                      >
                        {market.title}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {divisions.map((division) => (
                  <tr
                    key={division.path}
                    className="border-t border-on-dark/12 transition-colors hover:bg-on-dark/[0.04]"
                  >
                    <th scope="row" className="px-6 py-4">
                      <Link to={division.path} className="group flex items-center gap-3">
                        <img
                          src={division.icon.light}
                          alt=""
                          width={36}
                          height={50}
                          className="h-7 w-auto"
                        />
                        <span className="font-display text-[1.02rem] font-semibold uppercase leading-tight text-on-dark group-hover:text-mist">
                          {division.title}
                        </span>
                      </Link>
                    </th>
                    {markets.map((market) => {
                      const serves = market.divisions.includes(division.path);
                      return (
                        <td
                          key={market.path}
                          className="border-l border-on-dark/12 px-4 py-4 text-center"
                        >
                          {serves ? (
                            <span className="inline-grid size-8 place-items-center rounded-full bg-mist text-navy-deep">
                              <Check
                                className="size-4"
                                strokeWidth={3}
                                aria-label="Serves this market"
                              />
                            </span>
                          ) : (
                            <Minus
                              className="mx-auto size-4 text-on-dark/25"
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
          </Reveal>

          {/* Mobile cards */}
          <ul className="mt-10 grid gap-4 md:hidden">
            {markets.map((market) => (
              <li
                key={market.path}
                className="rounded-sm border border-on-dark/12 bg-on-dark/[0.04] p-5"
              >
                <Link
                  to={market.path}
                  className="font-display text-xl font-semibold uppercase text-on-dark"
                >
                  {market.title}
                </Link>
                <ul className="mt-3 space-y-2">
                  {divisions
                    .filter((division) => market.divisions.includes(division.path))
                    .map((division) => (
                      <li key={division.path} className="flex items-center gap-3 text-on-dark/85">
                        <img
                          src={division.icon.light}
                          alt=""
                          width={36}
                          height={50}
                          className="h-5 w-auto"
                        />
                        {division.title}
                      </li>
                    ))}
                </ul>
              </li>
            ))}
          </ul>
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

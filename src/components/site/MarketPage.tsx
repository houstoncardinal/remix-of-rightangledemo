import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Car,
  Check,
  ChevronRight,
  Factory,
  FerrisWheel,
  Hotel,
  Landmark,
  Phone,
  Plane,
  Quote,
  Store,
  Truck,
  Warehouse,
} from "lucide-react";

import { industries } from "@/data/content";
import { marketFaqs } from "@/data/faqs";
import { markets, type Market } from "@/data/markets";
import {
  EMERGENCY_PHONE,
  EMERGENCY_TEL,
  SERVICE_REQUEST_URL,
  divisions,
  registrations,
} from "@/data/site";
import {
  Anchor,
  CapabilityTiles,
  ChapterHeading,
  FaqAccordion,
  SectionNav,
  SwitcherRail,
  type NavItem,
} from "./Enterprise";
import { ButtonLink, Reveal, ServicePartnerCta } from "./Shared";

const industryIcons = [Warehouse, Landmark, Car, Factory, Plane, Store, Hotel, FerrisWheel, Truck];
export const industryIcon = (name: string) => industryIcons[industries.indexOf(name)] ?? Factory;

export function MarketPage({ market }: { market: Market }) {
  const index = markets.findIndex((item) => item.path === market.path);
  const marketDivisions = market.divisions
    .map((path) => divisions.find((division) => division.path === path))
    .filter((division): division is (typeof divisions)[number] => Boolean(division));
  const faqs = marketFaqs(
    market,
    marketDivisions.map((division) => division.title),
  );
  const others = markets.filter((item) => item.path !== market.path);

  const chapters = [
    { id: "overview", label: "Overview" },
    { id: "capabilities", label: "Capabilities" },
    { id: "divisions", label: "Divisions" },
    { id: "sectors", label: "Sectors" },
    ...(market.testimonial ? [{ id: "proof", label: "Client perspective" }] : []),
    { id: "faq", label: "FAQ" },
    { id: "more-markets", label: "Other markets" },
  ] satisfies NavItem[];
  const n = (id: string) => chapters.findIndex((chapter) => chapter.id === id) + 1;

  return (
    <>
      {/* Hero */}
      <section className="surface-dark relative isolate overflow-hidden bg-navy-deep">
        <img
          src={market.image}
          alt={market.imageAlt}
          className="absolute inset-0 -z-20 size-full object-cover animate-in fade-in zoom-in-[1.03] duration-1000"
          fetchPriority="high"
        />
        <div
          className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,var(--navy-deep)_0%,color-mix(in_oklab,var(--navy-deep)_85%,transparent)_40%,color-mix(in_oklab,var(--navy-deep)_35%,transparent)_100%)]"
          aria-hidden="true"
        />
        <div className="diagonal-lines absolute inset-0 -z-10 opacity-40" aria-hidden="true" />

        <div className="site-container py-14 lg:py-20">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 font-display text-[0.8rem] font-semibold uppercase tracking-[0.16em] text-on-dark-muted">
              <li>
                <Link to="/" className="hover:text-on-dark">
                  Home
                </Link>
              </li>
              <li className="flex items-center gap-2">
                <ChevronRight className="size-3.5" aria-hidden="true" />
                <Link to="/markets" className="hover:text-on-dark">
                  Markets
                </Link>
              </li>
              <li className="flex items-center gap-2">
                <ChevronRight className="size-3.5" aria-hidden="true" />
                <span aria-current="page" className="text-on-dark">
                  {market.title}
                </span>
              </li>
            </ol>
          </nav>

          <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-8">
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 lg:col-span-7">
              <p className="font-display text-sm font-semibold uppercase tracking-[0.24em] text-mist">
                Market {String(index + 1).padStart(2, "0")} /{" "}
                {String(markets.length).padStart(2, "0")}
              </p>
              <h1 className="display-title mt-4 text-[3rem] text-on-dark sm:text-6xl lg:text-[5rem]">
                {market.title}
              </h1>
              <p className="mt-3 font-display text-2xl font-semibold uppercase tracking-[0.04em] text-mist sm:text-3xl">
                {market.tagline}
              </p>
              <div className="mt-7 h-1 w-14 bg-mist" aria-hidden="true" />
              <p className="mt-7 max-w-2xl text-lg leading-relaxed text-on-dark/90 sm:text-[1.2rem]">
                {market.description}
              </p>
              <div className="mt-9 flex flex-wrap gap-4">
                <ButtonLink to="/contact">Talk to our team</ButtonLink>
                <ButtonLink href={SERVICE_REQUEST_URL} variant="outline" icon="external">
                  Request Service
                </ButtonLink>
              </div>
            </div>
            <div className="animate-in fade-in slide-in-from-right-4 delay-200 duration-700 fill-mode-both lg:col-span-5 lg:col-start-8 xl:col-span-4 xl:col-start-9">
              <div className="rounded-sm border border-on-dark/15 bg-navy-deep/55 p-6 shadow-[0_30px_80px_-30px_rgb(0_0_0/0.6)] backdrop-blur-xl sm:p-7">
                <p className="font-display text-xs font-semibold uppercase tracking-[0.24em] text-on-dark-muted">
                  Market at a glance
                </p>
                <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-on-dark/12 bg-on-dark/12">
                  {[
                    { value: String(marketDivisions.length), label: "Divisions engaged" },
                    { value: String(market.sectors.length), label: "Sectors served" },
                  ].map((stat) => (
                    <div key={stat.label} className="bg-navy-deep/80 p-4">
                      <dt className="sr-only">{stat.label}</dt>
                      <dd>
                        <span className="block font-display text-[2.4rem] font-bold leading-none text-on-dark">
                          {stat.value}
                        </span>
                        <span className="mt-1.5 block font-display text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-on-dark-muted">
                          {stat.label}
                        </span>
                      </dd>
                    </div>
                  ))}
                </dl>
                <ul className="mt-5 space-y-2.5">
                  {market.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-on-dark/90">
                      <span
                        className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-mist/15 text-mist"
                        aria-hidden="true"
                      >
                        <Check className="size-3" strokeWidth={3} />
                      </span>
                      <span className="font-display text-[0.95rem] font-semibold uppercase tracking-[0.06em]">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
                <a
                  href={EMERGENCY_TEL}
                  className="mt-5 flex items-center justify-between gap-3 rounded-sm bg-on-dark px-5 py-4 font-display font-bold tracking-[0.04em] text-navy-deep transition-colors hover:bg-mist"
                >
                  <span className="flex items-center gap-3">
                    <Phone className="size-4" aria-hidden="true" /> {EMERGENCY_PHONE}
                  </span>
                  <span className="text-xs uppercase tracking-[0.18em] text-brand">24/7</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        <SwitcherRail
          label="All markets"
          items={markets.map((item) => ({
            path: item.path,
            label: item.title,
            image: item.image,
            current: item.path === market.path,
          }))}
          renderLink={(item, className, children) => {
            const target = markets.find((m) => m.path === item.path)!;
            return (
              <Link
                to={target.path}
                className={className}
                aria-current={item.current ? "page" : undefined}
              >
                {children}
              </Link>
            );
          }}
        />
      </section>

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
        <div className="site-container py-16 lg:py-24">
          <ChapterHeading
            index={n("overview")}
            label="Overview"
            title={`Your partner in ${market.title.toLowerCase()}.`}
          />
          <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-8">
            <Reveal className="lg:col-span-5 lg:col-start-3 lg:pr-6">
              <div className="space-y-5 text-lg leading-relaxed text-muted-foreground">
                {market.intro.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              {market.showRegistrations ? (
                <div className="mt-8">
                  <p className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-brand-ink">
                    Regulatory and Compliance Registration Numbers
                  </p>
                  <ul className="mt-3 grid grid-cols-3 gap-3">
                    {registrations.map((registration) => (
                      <li
                        key={registration.label}
                        className="rounded-sm border border-border bg-card px-3 py-4 text-center"
                      >
                        <span className="block font-display text-2xl font-bold leading-none text-brand">
                          {registration.label}
                        </span>
                        <span className="mt-1.5 block break-all font-display text-[0.8rem] font-semibold tracking-[0.04em] text-brand-ink sm:text-sm">
                          {registration.value}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </Reveal>
            <Reveal delay={120} className="lg:col-span-5">
              <figure className="relative overflow-hidden rounded-sm shadow-card">
                <img
                  src={marketDivisions[0]?.images.specialty ?? market.image}
                  alt={`Right Angle Solutions team supporting ${market.title.toLowerCase()} clients`}
                  loading="lazy"
                  className="aspect-[4/3.4] w-full object-cover"
                />
                <figcaption className="surface-dark absolute inset-x-0 bottom-0 grid grid-cols-3 divide-x divide-on-dark/15 bg-navy-deep/85 backdrop-blur">
                  {market.highlights.map((item) => (
                    <span
                      key={item}
                      className="px-3 py-3 text-center font-display text-[0.7rem] font-semibold uppercase leading-tight tracking-[0.1em] text-on-dark"
                    >
                      {item}
                    </span>
                  ))}
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </div>
      </Anchor>

      {/* Capabilities */}
      <Anchor
        id="capabilities"
        label="Capabilities"
        className="surface-dark relative isolate overflow-hidden bg-navy-deep"
      >
        <div className="diagonal-lines absolute inset-0 -z-10 opacity-40" aria-hidden="true" />
        <div className="site-container py-16 lg:py-24">
          <ChapterHeading
            dark
            index={n("capabilities")}
            label="Capabilities"
            title="Key capabilities for this market."
            description="Drawn from across our divisions and delivered by one accountable partner."
          />
          <div className="mt-12 lg:grid lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-10 lg:col-start-3">
              <CapabilityTiles items={market.capabilities} dark />
            </div>
          </div>
        </div>
      </Anchor>

      {/* Divisions */}
      <Anchor id="divisions" label="Divisions" className="bg-background">
        <div className="site-container py-16 lg:py-24">
          <ChapterHeading
            index={n("divisions")}
            label="Divisions"
            title="The teams behind the work."
            description={`${marketDivisions.length} specialized divisions support ${market.title.toLowerCase()} clients.`}
          />
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {marketDivisions.map((division, divisionIndex) => (
              <Reveal as="li" key={division.path} delay={divisionIndex * 80} className="h-full">
                <Link
                  to={division.path}
                  className="group flex h-full flex-col overflow-hidden rounded-sm border border-border bg-card transition-[box-shadow,transform,border-color] duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-card"
                >
                  <span className="relative block aspect-[4/3] overflow-hidden bg-navy">
                    <img
                      src={division.images.card}
                      alt=""
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute left-0 top-0 grid size-12 place-items-center bg-brand">
                      <img
                        src={division.icon.light}
                        alt=""
                        width={36}
                        height={50}
                        className="h-7 w-auto"
                      />
                    </span>
                  </span>
                  <span className="flex flex-1 flex-col p-6">
                    <span className="font-display text-xl font-semibold uppercase leading-tight text-brand-ink group-hover:text-brand">
                      {division.title}
                    </span>
                    <span className="mt-3 line-clamp-3 flex-1 text-[0.95rem] leading-relaxed text-muted-foreground">
                      {division.heroText}
                    </span>
                    <span className="mt-5 flex items-center justify-between border-t border-border pt-4 font-display text-xs font-semibold uppercase tracking-[0.16em] text-brand">
                      View division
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
      </Anchor>

      {/* Sectors */}
      <Anchor id="sectors" label="Sectors" className="border-y border-border bg-card">
        <div className="site-container py-16 lg:py-24">
          <ChapterHeading
            index={n("sectors")}
            label="Sectors"
            title="Sectors we serve."
            description="Part of the nine industries our trained technicians serve nationwide."
          />
          <ul className="mt-12 flex flex-wrap justify-center gap-4">
            {market.sectors.map((sector, sectorIndex) => {
              const Icon = industryIcon(sector);
              return (
                <Reveal
                  as="li"
                  key={sector}
                  delay={sectorIndex * 60}
                  className={`w-full sm:w-[calc(50%-0.5rem)] ${market.sectors.length % 3 === 0 || market.sectors.length % 2 === 1 ? "lg:w-[calc(33.333%-0.67rem)]" : "lg:w-[calc(50%-0.5rem)]"}`}
                >
                  <div className="group flex h-full items-center gap-5 rounded-sm border border-border bg-background p-6 transition-colors hover:border-brand/40">
                    <span className="grid size-14 shrink-0 place-items-center rounded-sm bg-brand/8 text-brand transition-colors group-hover:bg-brand group-hover:text-primary-foreground">
                      <Icon className="size-7" strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <span className="font-display text-xl font-semibold uppercase leading-tight text-brand-ink">
                      {sector}
                    </span>
                  </div>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </Anchor>

      {/* Client perspective */}
      {market.testimonial ? (
        <Anchor
          id="proof"
          label="Client perspective"
          className="surface-dark relative isolate overflow-hidden bg-navy-deep"
        >
          <img
            src={market.image}
            alt=""
            loading="lazy"
            className="absolute inset-0 -z-20 size-full object-cover opacity-20"
          />
          <div className="diagonal-lines absolute inset-0 -z-10 opacity-40" aria-hidden="true" />
          <div className="site-container py-16 lg:py-24">
            <ChapterHeading
              dark
              index={n("proof")}
              label="Client perspective"
              title="Trusted by our partners."
            />
            <Reveal className="mt-12 lg:grid lg:grid-cols-12 lg:gap-8">
              <figure className="lg:col-span-8 lg:col-start-3">
                <Quote
                  className="size-12 text-mist"
                  fill="currentColor"
                  strokeWidth={0}
                  aria-hidden="true"
                />
                <blockquote className="mt-6 text-2xl leading-relaxed text-on-dark sm:text-[1.9rem] sm:leading-snug">
                  “{market.testimonial.quote}”
                </blockquote>
                <figcaption className="mt-8 flex items-center gap-4 border-t border-on-dark/15 pt-6">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-mist font-display text-lg font-bold text-navy-deep">
                    {market.testimonial.name.charAt(0)}
                  </span>
                  <span>
                    <span className="block font-display text-xl font-semibold uppercase tracking-[0.04em] text-on-dark">
                      {market.testimonial.name}
                    </span>
                    <span className="block text-sm text-on-dark-muted">
                      {market.testimonial.role}
                    </span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </Anchor>
      ) : null}

      {/* FAQ */}
      <Anchor id="faq" label="FAQ" className="bg-background">
        <div className="site-container py-16 lg:py-24">
          <ChapterHeading index={n("faq")} label="FAQ" title="Frequently asked questions." />
          <div className="mt-12 lg:grid lg:grid-cols-12 lg:gap-8">
            <Reveal className="lg:col-span-8 lg:col-start-3">
              <FaqAccordion faqs={faqs} />
            </Reveal>
          </div>
        </div>
      </Anchor>

      {/* Other markets */}
      <Anchor id="more-markets" label="Other markets" className="border-t border-border bg-card">
        <div className="site-container py-16 lg:py-24">
          <ChapterHeading
            index={n("more-markets")}
            label="Other markets"
            title="Explore other markets."
            description={
              <Link
                to="/markets"
                className="group inline-flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-[0.16em] text-brand"
              >
                All markets{" "}
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            }
          />
          <ul className="mt-12 grid gap-5 md:grid-cols-3">
            {others.map((item, itemIndex) => (
              <Reveal as="li" key={item.path} delay={itemIndex * 80} className="h-full">
                <Link
                  to={item.path}
                  className="surface-dark group relative isolate flex h-full min-h-72 flex-col justify-end overflow-hidden rounded-sm bg-navy-deep"
                >
                  <img
                    src={item.image}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 -z-20 size-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span
                    className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent_30%,color-mix(in_oklab,var(--navy-deep)_92%,transparent)_85%)]"
                    aria-hidden="true"
                  />
                  <span className="block p-6">
                    <span className="block font-display text-2xl font-semibold uppercase leading-tight text-on-dark">
                      {item.title}
                    </span>
                    <span className="mt-1 block text-sm text-on-dark/80">{item.tagline}</span>
                    <span className="mt-4 flex items-center justify-between border-t border-on-dark/15 pt-3 font-display text-xs font-semibold uppercase tracking-[0.18em] text-mist">
                      Explore market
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
      </Anchor>

      <ServicePartnerCta />
    </>
  );
}

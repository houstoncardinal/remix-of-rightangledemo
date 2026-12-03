import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarDays,
  ChevronsUp,
  Cog,
  Layers,
  MapPinned,
  Mountain,
  UsersRound,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { markets } from "@/data/markets";
import { SERVICE_REQUEST_URL, type SitePath } from "@/data/site";
import { cn } from "@/lib/utils";
import { pillars } from "./pillars";
import { servicePartnerCta } from "@/data/content";
import {
  IntroAndCoverage,
  PartnerShowcase,
  TestimonialCarousel,
  TrustSection,
} from "./HomeSections";
import { ButtonLink, Reveal, ServicePartnerCta, useInView } from "./Shared";

export function HomePage() {
  return (
    <>
      <Hero />
      <Divisions />
      <Markets />
      <Stats />
      <PartnerBand />
      <PartnerShowcase />
      <IntroAndCoverage />
      <TrustSection />
      <TestimonialCarousel />
      <ServicePartnerCta text={servicePartnerCta.home} label="Contact Us" />
    </>
  );
}

/* ---------------------------------------------------------------- Hero -- */

function Hero() {
  return (
    <section className="surface-dark relative isolate flex min-h-[600px] items-center overflow-hidden bg-navy-deep py-20 lg:min-h-[640px] 2xl:min-h-[700px]">
      {/* On wide screens the photo stops short of the right edge, leaving a navy
          field for the brand statement beside (not on top of) the site lead. */}
      <div className="absolute inset-y-0 left-0 -z-20 w-full overflow-hidden xl:w-[84%]">
        <img
          src="/images/hero-site-lead.jpg"
          alt="An RAS site lead in a hard hat and RAS safety vest overlooking a steel-frame construction site at sunset"
          width={1792}
          height={1008}
          className="size-full object-cover object-[68%_center] animate-in fade-in zoom-in-[1.03] duration-1000 xl:object-right"
          fetchPriority="high"
        />
        <div
          className="absolute inset-y-0 right-0 hidden w-48 bg-[linear-gradient(90deg,transparent,var(--navy-deep))] xl:block"
          aria-hidden="true"
        />
      </div>
      <div className="hero-overlay absolute inset-0 -z-10" aria-hidden="true" />
      <div className="absolute inset-0 -z-10 bg-navy-deep/45 md:hidden" aria-hidden="true" />
      <div
        className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,color-mix(in_oklab,var(--navy-deep)_55%,transparent),transparent_35%)]"
        aria-hidden="true"
      />

      <div className="site-container relative">
        <div className="max-w-[40rem]">
          <p className="font-display text-lg font-medium uppercase leading-snug tracking-[0.28em] text-on-dark animate-in fade-in slide-in-from-bottom-3 duration-700 sm:text-xl">
            Complex challenges.
            <br />
            <span className="text-mist">Real solutions.</span>
          </p>
          <h1 className="display-title mt-4 text-[3.9rem] text-on-dark animate-in fade-in slide-in-from-bottom-4 delay-150 duration-700 fill-mode-both sm:text-[5.5rem] lg:text-[6.6rem]">
            Built for
            <br />
            what’s next.
          </h1>
          <div
            className="mt-7 h-1 w-14 bg-mist animate-in fade-in delay-300 duration-700 fill-mode-both"
            aria-hidden="true"
          />
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-on-dark/90 animate-in fade-in slide-in-from-bottom-3 delay-300 duration-700 fill-mode-both sm:text-[1.2rem]">
            Right Angle Solutions delivers integrated construction, technical services, and
            workforce solutions to the most demanding commercial, industrial, and government
            organizations.
          </p>
          <div className="mt-9 flex flex-wrap gap-4 animate-in fade-in slide-in-from-bottom-3 delay-500 duration-700 fill-mode-both">
            <ButtonLink to="/divisions">Our capabilities</ButtonLink>
            <ButtonLink to="/contact" variant="outline">
              Partner with RAS
            </ButtonLink>
          </div>
        </div>
      </div>

      <div className="absolute right-6 top-1/2 hidden w-[12.5rem] -translate-y-1/2 2xl:right-10 2xl:w-[14rem] animate-in fade-in slide-in-from-right-4 delay-700 duration-700 fill-mode-both xl:block">
        <div className="h-1 w-10 bg-mist" aria-hidden="true" />
        <p className="mt-4 font-display text-[1.55rem] font-semibold uppercase leading-[1.18] tracking-[0.02em] text-on-dark 2xl:text-[1.75rem]">
          People.
          <br />
          Expertise.
          <br />
          Execution.
          <br />
          One accountable
          <br />
          partner.
        </p>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- Divisions -- */

function Divisions() {
  return (
    <section aria-labelledby="divisions-title" className="bg-background">
      <div className="site-container pb-14 pt-14 lg:pb-16 lg:pt-16">
        <Reveal className="grid gap-6 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center lg:gap-14">
          <div>
            <p className="eyebrow tracking-[0.24em]">One relationship.</p>
            <h2
              id="divisions-title"
              className="display-title mt-2 text-[2.4rem] text-brand-ink sm:text-5xl"
            >
              Six divisions. One accountable partner.
            </h2>
          </div>
          <p className="max-w-md border-l-2 border-brand/50 pl-6 text-lg leading-snug text-muted-foreground">
            A multidisciplinary platform built to solve complex challenges and deliver lasting
            value.
          </p>
        </Reveal>

        <ul className="mt-12 grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6">
          {pillars.map((pillar, index) => {
            const Icon = pillar.icon;
            return (
              <Reveal
                as="li"
                key={pillar.path}
                delay={index * 70}
                className={cn(
                  // 2 columns → 3 columns → 6 columns; dividers only between cells.
                  "border-border",
                  index % 2 === 0 && "border-r",
                  index < 4 && "border-b",
                  "sm:border-r-0 sm:border-b-0",
                  index % 3 !== 2 && "sm:border-r",
                  index < 3 && "sm:border-b",
                  "xl:border-r-0 xl:border-b-0",
                  index !== 5 && "xl:border-r",
                )}
              >
                <Link
                  to={pillar.path}
                  className="group relative flex h-full flex-col items-center px-4 pb-7 pt-8 text-center transition-colors duration-300 hover:bg-card focus-visible:bg-card"
                  aria-label={`${pillar.title}: ${pillar.division}`}
                >
                  <span
                    className="absolute inset-x-6 top-0 h-0.5 origin-center scale-x-0 bg-brand transition-transform duration-300 group-hover:scale-x-100"
                    aria-hidden="true"
                  />
                  <Icon className="size-14 transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105" />
                  <h3 className="mt-5 font-display text-[1.6rem] font-semibold uppercase leading-none text-brand-ink transition-colors group-hover:text-brand">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-[0.95rem] leading-snug text-muted-foreground">
                    <span className="block">{pillar.lines[0]}</span>
                    <span className="block">{pillar.lines[1]}</span>
                  </p>
                  <span className="mt-auto inline-flex items-center gap-2 pt-6 font-display text-[0.85rem] font-semibold uppercase tracking-[0.16em] text-brand-ink">
                    <span className="text-lg leading-none transition-transform duration-300 group-hover:rotate-90">
                      +
                    </span>
                    <span className="transition-colors group-hover:text-brand">Explore</span>
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- Markets -- */

function Markets() {
  return (
    <section
      id="markets"
      aria-labelledby="markets-title"
      className="surface-dark relative isolate scroll-mt-28 overflow-hidden bg-navy-deep"
    >
      <img
        src="/images/partner-mountains.jpg"
        alt=""
        className="absolute inset-x-0 bottom-0 -z-20 h-full w-full object-cover object-bottom opacity-35"
        loading="lazy"
      />
      <div
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,var(--navy-deep)_0%,color-mix(in_oklab,var(--navy-deep)_80%,transparent)_45%,color-mix(in_oklab,var(--navy)_70%,transparent)_100%)]"
        aria-hidden="true"
      />

      <div className="site-container py-14 lg:py-20">
        <Reveal className="grid gap-5 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-end lg:gap-16">
          <div>
            <p className="eyebrow tracking-[0.24em]">Our markets</p>
            <h2
              id="markets-title"
              className="display-title mt-2 text-[2.4rem] text-on-dark sm:text-5xl"
            >
              Solutions for a more resilient tomorrow.
            </h2>
          </div>
          <p className="max-w-xl text-[1.05rem] leading-snug text-on-dark-muted lg:justify-self-end">
            From mission-critical government facilities to complex industrial environments, we
            deliver the people, expertise, and execution to keep our customers moving forward.
          </p>
        </Reveal>

        <Reveal delay={120} className="mt-10">
          <ul className="market-strip" aria-label="Markets we serve">
            {markets.map((market, index) => (
              <li
                key={market.title}
                className="market-panel group h-[15.5rem] sm:h-[26rem] lg:h-[26rem]"
              >
                <Link
                  to={market.path}
                  className="absolute inset-0 block bg-navy outline-offset-[-6px]"
                  aria-label={`${market.title}: ${market.tagline} ${market.description}`}
                >
                  <img
                    src={market.image}
                    alt={market.imageAlt}
                    className="absolute inset-0 size-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.07]"
                    loading="lazy"
                  />
                  <span
                    className="absolute inset-0 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--navy-deep)_35%,transparent)_0%,transparent_30%,transparent_45%,color-mix(in_oklab,var(--navy-deep)_70%,transparent)_100%)]"
                    aria-hidden="true"
                  />

                  {/* Index tag */}
                  <span className="market-tag absolute inset-x-0 top-0 flex items-center gap-3 pt-3.5 font-display text-xs font-semibold uppercase tracking-[0.22em] text-on-dark/90 max-lg:px-3.5 sm:pt-6 sm:text-sm sm:max-lg:px-6">
                    <span className="tabular-nums text-on-dark [text-shadow:0_1px_8px_rgb(0_0_0/0.5)]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="hidden h-px w-8 bg-on-dark/40 sm:block" aria-hidden="true" />
                    <span className="hidden sm:inline">Market</span>
                  </span>

                  {/* Full-width diagonal CTA bar */}
                  <span className="market-bar absolute inset-x-0 bottom-0 block bg-[linear-gradient(180deg,color-mix(in_oklab,var(--navy-deep)_72%,transparent),color-mix(in_oklab,var(--navy-deep)_92%,transparent))] backdrop-blur-md transition-colors duration-500 group-hover:bg-[linear-gradient(180deg,color-mix(in_oklab,var(--brand)_88%,transparent),color-mix(in_oklab,var(--navy)_96%,transparent))]">
                    <span
                      className="absolute inset-x-0 top-0 hidden h-0.5 bg-mist/70 transition-colors group-hover:bg-mist lg:block"
                      aria-hidden="true"
                    />
                    <span className="market-bar-inner block pb-3.5 max-lg:px-3.5 sm:pb-6 sm:max-lg:px-6">
                      <span className="block font-display text-[1.02rem] font-semibold uppercase leading-[1.05] tracking-[0.01em] text-on-dark sm:text-[1.55rem] lg:text-[1.45rem] xl:text-[1.6rem]">
                        {market.title}
                      </span>
                      <span className="mt-1 block text-[0.72rem] leading-snug text-on-dark/80 sm:mt-1.5 sm:text-[0.95rem]">
                        {market.tagline}
                      </span>
                      <span className="hidden transition-[grid-template-rows,opacity] duration-500 sm:grid lg:grid-rows-[0fr] lg:opacity-0 lg:group-hover:grid-rows-[1fr] lg:group-hover:opacity-100 lg:group-focus-visible:grid-rows-[1fr] lg:group-focus-visible:opacity-100">
                        <span className="overflow-hidden">
                          <span className="block pt-3 text-sm leading-relaxed text-on-dark/80">
                            {market.description}
                          </span>
                        </span>
                      </span>
                      <span className="mt-2.5 flex items-center justify-between gap-3 border-t border-on-dark/15 pt-2.5 sm:mt-4 sm:pt-3.5">
                        <span className="font-display text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-mist transition-colors group-hover:text-on-dark sm:text-[0.78rem] sm:tracking-[0.2em]">
                          Explore
                        </span>
                        <span className="grid size-7 shrink-0 place-items-center rounded-full border border-on-dark/30 text-on-dark transition-all duration-300 sm:size-9 group-hover:translate-x-1 group-hover:border-on-dark group-hover:bg-on-dark group-hover:text-navy-deep">
                          <ArrowRight className="size-3.5 sm:size-4" aria-hidden="true" />
                        </span>
                      </span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-8 hidden justify-end sm:flex">
            <ButtonLink to="/markets" variant="outline">
              View all markets
            </ButtonLink>
          </div>

          <div className="mt-5 sm:hidden">
            <ButtonLink to="/markets" variant="outline" className="w-full">
              View all markets
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- Stats -- */

type Stat = {
  icon: ReactNode;
  value?: number;
  prefix?: string;
  suffix?: string;
  label: string;
  caption: string;
};

const stats: Stat[] = [
  {
    icon: <MapPinned className="size-11" strokeWidth={1.5} />,
    value: 50,
    label: "States",
    caption: "Nationwide experience",
  },
  {
    icon: <CalendarDays className="size-11" strokeWidth={1.5} />,
    value: 20,
    suffix: "+",
    label: "Years",
    caption: "Proven performance",
  },
  {
    icon: <UsersRound className="size-11" strokeWidth={1.5} />,
    prefix: "Fortune 50",
    label: "",
    caption: "Trusted by industry leaders",
  },
  {
    icon: <Layers className="size-11" strokeWidth={1.5} />,
    value: 6,
    label: "Divisions",
    caption: "One accountable partner",
  },
];

function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref);
  const [value, setValue] = useState(to);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const start = performance.now();
    const duration = 1400;
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      setValue(Math.round(to * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, to]);

  return (
    <span ref={ref} className="tabular-nums">
      {value}
      {suffix}
    </span>
  );
}

function Stats() {
  return (
    <section
      aria-label="RAS by the numbers"
      className="surface-dark border-y border-border bg-[#13203d]"
    >
      <ul className="site-container grid grid-cols-1 py-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Reveal
            as="li"
            key={stat.caption}
            delay={index * 90}
            className={cn(
              "flex flex-col items-center justify-center gap-3 border-border px-6 py-7 text-center",
              index > 0 && "border-t",
              "sm:border-t-0",
              index >= 2 && "sm:border-t",
              index % 2 === 1 && "sm:border-l",
              "lg:border-t-0",
              index > 0 && "lg:border-l",
            )}
          >
            <div className="flex items-center gap-5">
              <span className="text-on-dark" aria-hidden="true">
                {stat.icon}
              </span>
              <span className="text-left font-display font-semibold uppercase leading-[0.95] text-on-dark">
                {stat.value !== undefined ? (
                  <>
                    <span className="block text-[2.6rem]">
                      <CountUp to={stat.value} suffix={stat.suffix ?? ""} />
                    </span>
                    <span className="block text-xl tracking-[0.06em]">{stat.label}</span>
                  </>
                ) : (
                  <span className="block text-[2.1rem] tracking-[0.01em]">{stat.prefix}</span>
                )}
              </span>
            </div>
            <p className="text-[1.02rem] text-on-dark/85">{stat.caption}</p>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

/* -------------------------------------------------------- Partner band -- */

const promises: { icon: ReactNode; title: string; text: string; to: SitePath }[] = [
  {
    icon: <Mountain className="size-9" strokeWidth={1.6} />,
    title: "People",
    text: "A team that shows up.",
    to: "/about-us",
  },
  {
    icon: <Cog className="size-9" strokeWidth={1.6} />,
    title: "Solutions",
    text: "Results that last.",
    to: "/divisions",
  },
  {
    icon: <ChevronsUp className="size-9" strokeWidth={2} />,
    title: "A stronger tomorrow",
    text: "Built together.",
    to: "/why-choose-us",
  },
];

function PartnerBand() {
  return (
    <section
      aria-labelledby="partner-title"
      className="surface-dark relative isolate overflow-hidden bg-navy-deep"
    >
      <img
        src="/images/partner-mountains.jpg"
        alt=""
        className="absolute inset-0 -z-20 size-full object-cover object-[center_70%]"
        loading="lazy"
      />
      <div
        className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,color-mix(in_oklab,var(--navy-deep)_90%,transparent)_0%,color-mix(in_oklab,var(--navy-deep)_70%,transparent)_55%,color-mix(in_oklab,var(--navy)_55%,transparent)_100%)]"
        aria-hidden="true"
      />

      <div className="site-container grid gap-12 py-16 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-center lg:gap-0 lg:py-20">
        <Reveal className="lg:pr-16">
          <p className="eyebrow tracking-[0.24em]">More than a contractor.</p>
          <h2
            id="partner-title"
            className="display-title mt-2 text-5xl text-on-dark sm:text-6xl lg:text-[4.6rem]"
          >
            A long-term partner.
          </h2>
          <div className="mt-6 h-1 w-14 bg-mist" aria-hidden="true" />
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-on-dark/90">
            Challenging environments. High expectations. Critical outcomes.
            <br />
            That’s where we deliver.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <ButtonLink to="/contact">Start a conversation</ButtonLink>
            <ButtonLink href={SERVICE_REQUEST_URL} variant="outline">
              Request service
            </ButtonLink>
          </div>
        </Reveal>

        <ul className="space-y-2 border-mist/40 lg:border-l lg:pl-14">
          {promises.map((item, index) => (
            <Reveal as="li" key={item.title} delay={150 + index * 110}>
              <Link
                to={item.to}
                className="group -mx-3 flex items-center gap-5 rounded-sm px-3 py-3.5 transition-colors hover:bg-on-dark/5"
              >
                <span
                  className="grid size-12 shrink-0 place-items-center text-on-dark transition-colors group-hover:text-mist"
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-xl font-semibold uppercase tracking-[0.04em] text-on-dark">
                    {item.title}
                  </span>
                  <span className="block text-on-dark-muted">{item.text}</span>
                </span>
                <ArrowRight
                  className="size-4 shrink-0 text-mist opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100"
                  aria-hidden="true"
                />
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

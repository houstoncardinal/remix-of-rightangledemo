import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, Layers, MapPinned, UsersRound } from "lucide-react";
import { useEffect, useRef } from "react";

import { capabilities } from "@/data/capabilities";
import { markets } from "@/data/markets";
import { cn } from "@/lib/utils";
import { PanelStrip, PartnerBand, PillarBand, StatBand, type Panel } from "./Landing";
import { pillars } from "./pillars";
import { ButtonLink, Reveal } from "./Shared";

export function HomePage() {
  return (
    <>
      <Hero />
      <PillarBand
        id="divisions"
        eyebrow="One relationship."
        title="Six divisions. One accountable partner."
        lead="A multidisciplinary platform built to solve complex challenges and deliver lasting value."
        items={pillars.map((pillar) => {
          const Icon = pillar.icon;
          return {
            key: pillar.path,
            title: pillar.title,
            lines: pillar.lines,
            icon: <Icon className="size-14" />,
            to: pillar.path,
            ariaLabel: `${pillar.title}: ${pillar.lines.join(" ")}`,
          };
        })}
      />
      <PanelStrip
        id="markets"
        eyebrow="Our markets"
        title="Solutions for a more resilient tomorrow."
        lead="From mission-critical government and defense facilities to complex commercial and industrial environments, we deliver the people, expertise, and execution to keep our customers moving forward."
        label="Markets we serve"
        panels={markets.map((market) => ({
          key: market.path,
          title: market.title,
          tagline: market.card.summary,
          image: market.image,
          imageAlt: market.imageAlt,
          images: market.card.images,
          to: market.path,
          tag: "Market",
        }))}
        action={{ label: "View all markets", to: "/markets" }}
      />
      <WaterBand />
      <StatBand
        label="RAS by the numbers"
        stats={[
          { icon: MapPinned, value: "50", label: "States", caption: "Nationwide experience" },
          { icon: CalendarDays, value: "17+", label: "Years", caption: "Proven performance" },
          { icon: UsersRound, value: "Fortune 50", caption: "Trusted by industry leaders" },
          { icon: Layers, value: "6", label: "Divisions", caption: "One accountable partner" },
        ]}
      />
      <PartnerBand />
    </>
  );
}

/* ---------------------------------------------------------- Water band -- */

const ras = (name: string) => `/images/ras/${name}.jpg`;
const field = (name: string) => `/images/field/${name}.jpg`;

/** Water, wastewater and water reuse — the client's priority — in the market-card style. */
const waterPanels: Panel[] = [
  {
    key: "water-systems",
    title: "Water Systems",
    tagline: "Pumps, pump stations and pipelines—installed, maintained and kept running.",
    image: field("pump-containment"),
    images: [
      {
        src: field("pump-containment"),
        alt: "Two process pumps installed on a yellow spill-containment pad",
      },
      { src: field("bypass-pump-night"), alt: "A trailer-mounted bypass pump running at night" },
    ],
    to: "/capabilities/stormwater-water-systems",
    tag: "Water",
  },
  {
    key: "wastewater",
    title: "Wastewater Management",
    tagline: "Treatment plants, lift stations and discharge compliance—kept running.",
    image: field("wastewater-plant-crane"),
    images: [
      {
        src: field("wastewater-plant-crane"),
        alt: "RAS crews and a crane at a wastewater treatment plant",
      },
      {
        src: field("membrane-module-lift"),
        alt: "RAS crew guiding a used membrane module out of a treatment basin",
      },
    ],
    to: "/divisions/sustainables",
    hash: "water-wastewater-reuse",
    tag: "Wastewater",
  },
  {
    key: "water-reuse",
    title: "Water Reuse",
    tagline: "Membrane filtration and reuse systems that turn wastewater into a resource.",
    image: field("membrane-cassette"),
    images: [
      {
        src: field("membrane-cassette"),
        alt: "A technician beside a membrane filtration cassette at a treatment tank",
      },
      {
        src: field("membrane-lift-sky"),
        alt: "A membrane filtration module lifted by crane during replacement",
      },
    ],
    to: "/markets/sustainability",
    tag: "Reuse",
  },
  {
    key: "stormwater",
    title: "Stormwater",
    tagline: "Drainage, NPDES compliance and storm systems that perform when it rains.",
    image: field("storm-drain-inlet"),
    images: [
      { src: field("storm-drain-inlet"), alt: "A new storm drain inlet set in rock landscaping" },
      {
        src: ras("water-stormwater"),
        alt: "A labeled stormwater line in a facility utility space",
      },
    ],
    to: "/divisions/sustainables",
    hash: "stormwater-water",
    tag: "Stormwater",
  },
];

function WaterBand() {
  return (
    <PanelStrip
      id="water"
      tone="light"
      eyebrow="Water · Wastewater · Water reuse"
      title="Protecting every drop."
      lead="From the lines and lift stations that move water to the plants that treat and reclaim it, RAS builds, maintains and restores the systems communities and facilities depend on."
      label="Water services"
      panels={waterPanels}
      footer={<CapabilityIndex />}
    />
  );
}

/** Every core capability, one tap away — water first. */
function CapabilityIndex() {
  const ordered = [
    ...capabilities.filter((item) => item.id === "stormwater-water-systems"),
    ...capabilities.filter((item) => item.id !== "stormwater-water-systems"),
  ];
  return (
    <Reveal delay={160} className="mt-10 border-t border-border pt-8 lg:mt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow tracking-[0.24em]">Core capabilities</p>
          <h3 className="mt-1 font-display text-2xl font-semibold uppercase leading-tight text-brand-ink sm:text-[1.75rem]">
            Every capability, one accountable partner.
          </h3>
        </div>
        <Link
          to="/capabilities"
          className="group inline-flex min-h-11 items-center gap-2 font-display text-sm font-semibold uppercase tracking-[0.16em] text-brand"
        >
          View all capabilities
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
      </div>
      <ul className="mt-6 grid grid-cols-1 gap-px overflow-hidden rounded-sm border border-border bg-border min-[480px]:grid-cols-2 lg:grid-cols-4">
        {ordered.map((capability, index) => {
          const Icon = capability.icon;
          const featured = index === 0;
          return (
            <li key={capability.id}>
              <Link
                to={capability.path}
                className={cn(
                  "group flex h-full min-h-[4.5rem] items-center gap-4 px-5 py-4 transition-colors",
                  featured
                    ? "bg-brand text-white hover:bg-primary-hover"
                    : "bg-background hover:bg-mist-soft/60",
                )}
              >
                <span
                  className={cn(
                    "grid size-10 shrink-0 place-items-center rounded-full",
                    featured ? "bg-white/15 text-white" : "bg-mist-soft text-brand",
                  )}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span
                  className={cn(
                    "min-w-0 flex-1 font-display text-[0.98rem] font-semibold uppercase leading-tight tracking-[0.03em]",
                    featured ? "text-white" : "text-brand-ink group-hover:text-brand",
                  )}
                >
                  {capability.title}
                </span>
                <ArrowRight
                  className={cn(
                    "size-4 shrink-0 transition-transform group-hover:translate-x-0.5",
                    featured ? "text-white" : "text-brand/60",
                  )}
                  aria-hidden="true"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </Reveal>
  );
}

/* ---------------------------------------------------------------- Hero -- */

/**
 * Drives the hero's motion through CSS variables on the section:
 * --hero-p (0→1 as the hero scrolls away) and --hero-mx / --hero-my (pointer
 * position, -1→1, desktop only). Skipped entirely for reduced-motion users.
 */
function useHeroMotion() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const pointer = { x: 0, y: 0 };
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const progress = Math.min(Math.max(-rect.top / Math.max(rect.height, 1), 0), 1);
      el.style.setProperty("--hero-p", progress.toFixed(3));
      el.style.setProperty("--hero-mx", pointer.x.toFixed(3));
      el.style.setProperty("--hero-my", pointer.y.toFixed(3));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = el.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      schedule();
    };
    const onLeave = () => {
      pointer.x = 0;
      pointer.y = 0;
      schedule();
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    el.addEventListener("pointermove", onPointer);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      el.removeEventListener("pointermove", onPointer);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);
  return ref;
}

function Hero() {
  const ref = useHeroMotion();
  return (
    <section
      ref={ref}
      className="surface-dark relative isolate flex min-h-[540px] items-center overflow-hidden bg-navy-deep py-14 sm:min-h-[600px] sm:py-20 lg:min-h-[640px] 2xl:min-h-[700px]"
    >
      {/* The photo covers the full hero; motion layers stay pinned to it. */}
      <div className="hero-frame absolute inset-0 -z-20 overflow-hidden">
        <div className="hero-scene">
          <div className="absolute inset-0 animate-in fade-in zoom-in-[1.03] duration-1000">
            <img
              src="/images/hero-site-lead.jpg"
              alt="An RAS site lead in a hard hat and RAS safety vest overlooking a steel-frame construction site at sunset"
              width={1792}
              height={1008}
              className="size-full object-cover"
              fetchPriority="high"
            />
            {/* Living sky: drifting cloud wisps and a glowing, slowly rotating sun. */}
            <div className="hero-clouds" aria-hidden="true" />
            <div className="hero-sun" aria-hidden="true" />
          </div>
        </div>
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
            <ButtonLink to="/capabilities">Our capabilities</ButtonLink>
            <ButtonLink to="/contact" variant="outline">
              Partner with RAS
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}

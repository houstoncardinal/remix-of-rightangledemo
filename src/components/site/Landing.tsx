/**
 * The homepage's section system, reusable on every page: a full-bleed hero,
 * a white capability band, a dark diagonal panel strip, a stats band and the
 * partner band. Each page composes these and customizes the content.
 */
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ChevronRight,
  ChevronsUp,
  Clock3,
  Cog,
  FerrisWheel,
  Gauge,
  AlarmClock,
  Globe,
  Mountain,
  Phone,
  Target,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { creditLine } from "@/data/credits";
import type { PanelDetails } from "@/data/panels";
import { SERVICE_REQUEST_URL, type SitePath } from "@/data/site";
import { cn } from "@/lib/utils";
import { FaqAccordion } from "./Enterprise";
import { ButtonLink, Reveal, useInView } from "./Shared";

/* -------------------------------------------------------- Photo credit -- */

/** Attribution for third-party photos (renders nothing for RAS's own photos). */
export function PhotoCredit({ src, className }: { src: string; className?: string | undefined }) {
  const line = creditLine(src);
  if (!line) return null;
  return (
    <span
      className={cn(
        "pointer-events-none absolute z-10 rounded-sm bg-black/45 px-1.5 py-0.5 text-[0.78rem] leading-none text-white/85 backdrop-blur-sm",
        className ?? "right-2 top-2",
      )}
    >
      {line}
    </span>
  );
}

/* ------------------------------------------------------------- Heading -- */

/** Eyebrow + display title with a bordered lead beside it (the homepage pattern). */
export function BandHeading({
  eyebrow,
  title,
  lead,
  dark = false,
  id,
  className,
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode | undefined;
  dark?: boolean | undefined;
  id?: string | undefined;
  className?: string | undefined;
}) {
  return (
    <Reveal
      className={cn(
        "grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center lg:gap-12 xl:grid-cols-[minmax(0,auto)_minmax(0,1fr)] xl:gap-14",
        className,
      )}
    >
      <div className="max-w-3xl">
        <p className="eyebrow tracking-[0.24em]">{eyebrow}</p>
        <h2
          id={id}
          className={cn(
            "display-title mt-2 text-[2.4rem] sm:text-5xl",
            dark ? "text-on-dark" : "text-brand-ink",
          )}
        >
          {title}
        </h2>
      </div>
      {lead ? (
        <div
          className={cn(
            "max-w-md border-l-2 pl-6 text-lg leading-snug lg:justify-self-end",
            dark ? "border-mist/50 text-on-dark-muted" : "border-brand/50 text-muted-foreground",
          )}
        >
          {lead}
        </div>
      ) : null}
    </Reveal>
  );
}

/* ---------------------------------------------------------------- Hero -- */

export type HeroCrumb = { label: string; to?: SitePath };

export function LandingHero({
  kicker,
  title,
  text,
  actions,
  image,
  imageAlt,
  imagePosition = "center",
  crumbs,
  icon,
  titleClassName,
  compact = false,
  children,
}: {
  /** Two short uppercase lines above the title, e.g. ["Complex challenges.", "Real solutions."] */
  kicker: [string, string];
  title: ReactNode;
  text: ReactNode;
  actions?: ReactNode;
  image: string;
  imageAlt: string;
  imagePosition?: string;
  crumbs?: HeroCrumb[];
  /** Division icon (light variant). */
  icon?: string;
  titleClassName?: string;
  /** A shorter, calmer hero (detail pages): less height, tighter rhythm. */
  compact?: boolean;
  children?: ReactNode;
}) {
  return (
    <section
      className={cn(
        "surface-dark relative isolate flex items-center overflow-hidden bg-navy-deep",
        compact
          ? "min-h-[420px] py-10 sm:min-h-[460px] sm:py-12 lg:min-h-[500px]"
          : "min-h-[480px] py-12 sm:min-h-[540px] sm:py-16 lg:min-h-[580px] 2xl:min-h-[620px]",
      )}
    >
      <div className="absolute inset-0 -z-20 overflow-hidden">
        <img
          src={image}
          alt={imageAlt}
          className="size-full object-cover animate-in fade-in zoom-in-[1.03] duration-1000"
          style={{ objectPosition: imagePosition }}
          fetchPriority="high"
        />
        <PhotoCredit src={image} className="bottom-2 right-2" />
      </div>
      <div className="hero-overlay absolute inset-0 -z-10" aria-hidden="true" />
      <div className="absolute inset-0 -z-10 bg-navy-deep/45 md:hidden" aria-hidden="true" />
      <div
        className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,color-mix(in_oklab,var(--navy-deep)_55%,transparent),transparent_35%)]"
        aria-hidden="true"
      />

      <div className="site-container relative">
        <div className="max-w-[44rem] xl:max-w-[46rem]">
          {crumbs ? (
            <nav
              aria-label="Breadcrumb"
              className={cn("animate-in fade-in duration-700", compact ? "mb-5" : "mb-7")}
            >
              <ol className="flex flex-wrap items-center gap-2 font-display text-[0.78rem] font-semibold uppercase tracking-[0.2em] text-on-dark-muted">
                <li>
                  <Link to="/" className="transition-colors hover:text-on-dark">
                    Home
                  </Link>
                </li>
                {crumbs.map((crumb, index) => (
                  <li key={crumb.label} className="flex items-center gap-2">
                    <ChevronRight className="size-3.5" aria-hidden="true" />
                    {crumb.to && index < crumbs.length - 1 ? (
                      <Link to={crumb.to} className="transition-colors hover:text-on-dark">
                        {crumb.label}
                      </Link>
                    ) : (
                      <span aria-current="page" className="text-on-dark">
                        {crumb.label}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          ) : null}

          <div className="flex items-center gap-5 animate-in fade-in slide-in-from-bottom-3 duration-700">
            {icon ? (
              <>
                <img src={icon} alt="" width={36} height={50} className="h-12 w-auto sm:h-14" />
                <span className="h-12 w-px bg-on-dark/25" aria-hidden="true" />
              </>
            ) : null}
            <p className="font-display text-base font-medium uppercase leading-snug tracking-[0.26em] text-on-dark sm:text-lg">
              {kicker[0]}
              <br />
              <span className="text-mist">{kicker[1]}</span>
            </p>
          </div>
          <h1
            className={cn(
              "display-title mt-4 text-[3rem] text-on-dark animate-in fade-in slide-in-from-bottom-4 delay-150 duration-700 fill-mode-both sm:text-6xl lg:text-[4.6rem]",
              titleClassName,
            )}
          >
            {title}
          </h1>
          <div
            className={cn(
              "h-1 w-14 bg-mist animate-in fade-in delay-300 duration-700 fill-mode-both",
              compact ? "mt-5" : "mt-7",
            )}
            aria-hidden="true"
          />
          <div
            className={cn(
              "max-w-xl leading-relaxed text-on-dark/90 animate-in fade-in slide-in-from-bottom-3 delay-300 duration-700 fill-mode-both",
              compact ? "mt-5 text-[1.05rem] sm:text-[1.1rem]" : "mt-7 text-lg sm:text-[1.15rem]",
            )}
          >
            {text}
          </div>
          {actions ? (
            <div
              className={cn(
                "hero-cta flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-3 delay-500 duration-700 fill-mode-both sm:flex-row sm:flex-wrap sm:gap-4",
                compact ? "mt-7" : "mt-9",
              )}
            >
              {actions}
            </div>
          ) : null}
          {children}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------- Pillar band -- */

export type PillarItem = {
  key: string;
  title: string;
  lines?: [string, string] | undefined;
  text?: ReactNode | undefined;
  /** Small line under the text, e.g. "6 capabilities". */
  meta?: string | undefined;
  icon: ReactNode;
  to?: SitePath | undefined;
  /** In-page anchor ("#id") or external URL. */
  href?: string | undefined;
  cta?: string | undefined;
  ariaLabel?: string | undefined;
  /** "emergency" renders the cell in safety red (24/7 emergency service). */
  tone?: "emergency" | undefined;
};

/** Icons whose outer shape would hide their inner detail if filled. */
const unfilled = new Set<LucideIcon>([FerrisWheel, Globe, Target, Clock3, Gauge, AlarmClock]);

/** Line icon in the landing-page pillar style (brand stroke, mist fill). */
export function BandIcon({ icon: Icon, className }: { icon: LucideIcon; className?: string }) {
  return (
    <Icon
      className={cn("text-brand", className)}
      strokeWidth={1.6}
      fill={unfilled.has(Icon) ? "none" : "var(--mist-soft)"}
      aria-hidden="true"
    />
  );
}

/** Numbered badge used in place of an icon for process steps. */
export function StepBadge({ n }: { n: number }) {
  return (
    <span className="grid size-14 place-items-center rounded-full border-2 border-brand/25 bg-mist-soft font-display text-2xl font-bold tabular-nums text-brand">
      {String(n).padStart(2, "0")}
    </span>
  );
}

/** Column classes per item count, plus the class that undoes the mobile odd-cell span. */
const gridFor = (count: number): { grid: string; reset: string } => {
  if (count === 6 || count === 12) return { grid: "sm:grid-cols-3 xl:grid-cols-6", reset: "" };
  if (count === 9) return { grid: "sm:grid-cols-3", reset: "sm:col-span-1" };
  if (count === 8 || count === 4) return { grid: "lg:grid-cols-4", reset: "" };
  if (count === 5) return { grid: "lg:grid-cols-5", reset: "lg:col-span-1" };
  if (count === 3) return { grid: "sm:grid-cols-3", reset: "sm:col-span-1" };
  return { grid: "", reset: "" };
};

/**
 * The homepage's "Six divisions" band: a heading row, then evenly divided
 * icon cells with a title, two short lines and an Explore cue.
 */
export function PillarBand({
  id,
  eyebrow,
  title,
  lead,
  items,
  footer,
  className,
  cellClassName,
  variant = "cells",
}: {
  id?: string | undefined;
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode | undefined;
  items: PillarItem[];
  footer?: ReactNode;
  className?: string | undefined;
  cellClassName?: string;
  /** "cells": divided icon cells (default). "cards": lifted link cards. "steps": numbered timeline. */
  variant?: "cells" | "cards" | "steps";
}) {
  const headingId = id ? `${id}-title` : undefined;
  if (variant !== "cells") {
    return (
      <section
        id={id}
        aria-labelledby={headingId}
        className={cn("scroll-mt-28 bg-background", className)}
      >
        <div className="site-container py-11 sm:py-12 lg:py-16">
          <BandHeading eyebrow={eyebrow} title={title} lead={lead} id={headingId} />
          {variant === "steps" ? <StepList items={items} /> : <CardGrid items={items} />}
          {footer ? <div className="mt-10">{footer}</div> : null}
        </div>
      </section>
    );
  }
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn("scroll-mt-28 bg-background", className)}
    >
      <div className="site-container py-11 sm:py-12 lg:py-16">
        <BandHeading eyebrow={eyebrow} title={title} lead={lead} id={headingId} />

        <ul
          className={cn(
            "mt-8 grid grid-cols-2 gap-px overflow-hidden bg-border lg:mt-10",
            items.length === 1 && "grid-cols-1",
            gridFor(items.length).grid,
          )}
        >
          {items.map((item, index) => {
            const odd = items.length % 2 === 1 && index === items.length - 1;
            const emergency = item.tone === "emergency";
            const body = (
              <>
                <span
                  className={cn(
                    "absolute inset-x-6 top-0 h-0.5 origin-center transition-transform duration-300",
                    emergency
                      ? "inset-x-0 h-1 scale-x-100 bg-safety-red"
                      : "scale-x-0 bg-brand group-hover:scale-x-100",
                  )}
                  aria-hidden="true"
                />
                <span className="grid h-14 place-items-center transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105">
                  {item.icon}
                </span>
                <h3
                  className={cn(
                    "mt-5 font-display text-[1.45rem] font-semibold uppercase leading-[1.05] transition-colors sm:text-[1.6rem]",
                    emergency
                      ? "text-safety-red group-hover:text-safety-red-hover"
                      : "text-brand-ink group-hover:text-brand",
                  )}
                >
                  {item.title}
                </h3>
                {item.lines ? (
                  <p className="mt-2.5 text-[0.95rem] leading-snug text-muted-foreground">
                    <span className="block">{item.lines[0]}</span>
                    <span className="block">{item.lines[1]}</span>
                  </p>
                ) : null}
                {item.text ? (
                  <div className="mt-2.5 text-[0.95rem] leading-snug text-muted-foreground">
                    {item.text}
                  </div>
                ) : null}
                {item.meta ? (
                  <p className="mt-3 font-display text-[0.78rem] font-semibold uppercase tracking-[0.18em] text-brand/70">
                    {item.meta}
                  </p>
                ) : null}
                {item.to || item.href ? (
                  emergency ? (
                    <span className="mt-auto pt-6">
                      <span className="inline-flex items-center gap-2 rounded-sm bg-safety-red px-4 py-2 font-display text-[0.85rem] font-semibold uppercase tracking-[0.16em] text-white shadow-[0_8px_20px_-10px_var(--safety-red)] transition-colors group-hover:bg-safety-red-hover">
                        <Phone className="size-3.5" aria-hidden="true" />
                        {item.cta ?? "Call now"}
                      </span>
                    </span>
                  ) : (
                    <span className="mt-auto inline-flex items-center gap-2 pt-6 font-display text-[0.85rem] font-semibold uppercase tracking-[0.16em] text-brand-ink">
                      <span className="text-lg leading-none transition-transform duration-300 group-hover:rotate-90">
                        +
                      </span>
                      <span className="transition-colors group-hover:text-brand">
                        {item.cta ?? "Explore"}
                      </span>
                    </span>
                  )
                ) : null}
              </>
            );
            const cellClass = cn(
              "group relative flex h-full flex-col items-center bg-white px-3 pb-6 pt-6 text-center transition-colors duration-300 hover:bg-tint focus-visible:bg-tint sm:px-4 sm:pb-7 sm:pt-8",
              cellClassName,
              emergency && "bg-[#fdf2f4] hover:bg-[#fbe6ea] focus-visible:bg-[#fbe6ea]",
            );
            return (
              <Reveal
                as="li"
                key={item.key}
                delay={index * 70}
                className={cn(
                  "bg-background",
                  odd && "col-span-2",
                  odd && gridFor(items.length).reset,
                )}
              >
                {item.to ? (
                  <Link to={item.to} className={cellClass} aria-label={item.ariaLabel}>
                    {body}
                  </Link>
                ) : item.href ? (
                  <a
                    href={item.href}
                    className={cellClass}
                    aria-label={item.ariaLabel}
                    {...(item.href.startsWith("http")
                      ? { target: "_blank", rel: "noreferrer" }
                      : {})}
                  >
                    {body}
                  </a>
                ) : (
                  <div className={cn(cellClass, "hover:bg-tint")}>{body}</div>
                )}
              </Reveal>
            );
          })}
        </ul>
        {footer ? <div className="mt-10">{footer}</div> : null}
      </div>
    </section>
  );
}

const cardCols: Record<number, string> = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
  5: "sm:grid-cols-2 lg:grid-cols-5",
  6: "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6",
};

/** PillarBand "cards": each item a lifted white card that links onward. */
function CardGrid({ items }: { items: PillarItem[] }) {
  return (
    <ul
      className={cn(
        "mt-8 grid gap-3 sm:gap-4 lg:mt-10",
        cardCols[items.length] ?? "sm:grid-cols-2",
      )}
    >
      {items.map((item, index) => {
        const body = (
          <>
            <span
              className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 rounded-t-lg bg-brand transition-transform duration-300 group-hover:scale-x-100"
              aria-hidden="true"
            />
            <span className="grid size-14 place-items-center rounded-lg bg-tint transition-colors duration-300 group-hover:bg-mist-soft [&>svg]:size-9">
              {item.icon}
            </span>
            <h3 className="mt-5 font-display text-[1.3rem] font-semibold uppercase leading-[1.08] text-brand-ink transition-colors group-hover:text-brand">
              {item.title}
            </h3>
            {item.lines ? (
              <p className="mt-2 text-[0.93rem] leading-snug text-muted-foreground">
                {item.lines[0]} {item.lines[1]}
              </p>
            ) : null}
            {item.text ? (
              <div className="mt-2 text-[0.93rem] leading-snug text-muted-foreground">
                {item.text}
              </div>
            ) : null}
            {item.meta ? (
              <span className="mt-4 inline-flex w-fit items-center rounded-full bg-mist-soft px-2.5 py-1 font-display text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-brand">
                {item.meta}
              </span>
            ) : null}
            {item.to || item.href ? <span className="min-h-5 flex-1" aria-hidden="true" /> : null}
            {item.to || item.href ? (
              <span className="flex items-center justify-between gap-3 border-t border-border pt-4 font-display text-[0.8rem] font-semibold uppercase tracking-[0.16em] text-brand-ink transition-colors group-hover:text-brand">
                {item.cta ?? "Explore"}
                <span className="grid size-8 place-items-center rounded-full border border-border text-brand transition-all duration-300 group-hover:translate-x-0.5 group-hover:border-brand group-hover:bg-brand group-hover:text-white">
                  <ArrowRight className="size-4" aria-hidden="true" />
                </span>
              </span>
            ) : null}
          </>
        );
        const className =
          "group relative flex h-full flex-col rounded-lg border border-border bg-white p-6 text-left shadow-[0_1px_2px_rgb(15_25_55/0.04)] transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-brand/35 hover:shadow-[0_22px_44px_-26px_rgb(15_25_55/0.5)]";
        return (
          <Reveal as="li" key={item.key} delay={index * 60} className="h-full">
            {item.to ? (
              <Link to={item.to} className={className} aria-label={item.ariaLabel}>
                {body}
              </Link>
            ) : item.href ? (
              <a href={item.href} className={className} aria-label={item.ariaLabel}>
                {body}
              </a>
            ) : (
              <div className={className}>{body}</div>
            )}
          </Reveal>
        );
      })}
    </ul>
  );
}

/** PillarBand "steps": a numbered timeline joined by a line on desktop. */
function StepList({ items }: { items: PillarItem[] }) {
  return (
    <ol
      className={cn(
        "relative mt-8 grid gap-6 sm:grid-cols-2 sm:gap-8 lg:mt-12",
        items.length === 4 && "lg:grid-cols-4",
        items.length === 3 && "lg:grid-cols-3",
      )}
    >
      {/* Joins the step badges: from the first badge's centre to the last one's. */}
      <span
        className={cn(
          "absolute left-7 top-7 hidden h-px bg-[linear-gradient(90deg,var(--brand),color-mix(in_oklab,var(--brand)_35%,transparent))] lg:block",
          items.length === 4 && "right-[calc(25%-3.25rem)]",
          items.length === 3 && "right-[calc(33.333%-3.083rem)]",
          items.length !== 3 && items.length !== 4 && "right-7",
        )}
        aria-hidden="true"
      />
      {items.map((item, index) => (
        <Reveal as="li" key={item.key} delay={index * 90} className="relative flex gap-4 lg:block">
          <span className="relative z-10 grid size-14 shrink-0 place-items-center rounded-full bg-brand font-display text-xl font-bold tabular-nums text-white shadow-[0_12px_24px_-12px_rgb(51_74_118/0.9)] ring-8 ring-white">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="block min-w-0 lg:mt-6">
            <h3 className="font-display text-[1.3rem] font-semibold uppercase leading-tight text-brand-ink">
              {item.title}
            </h3>
            {item.text ? (
              <span className="mt-2 block text-[0.95rem] leading-relaxed text-muted-foreground">
                {item.text}
              </span>
            ) : null}
          </span>
        </Reveal>
      ))}
    </ol>
  );
}

/* --------------------------------------------------------- Panel strip -- */

export type Panel = {
  key: string;
  title: string;
  tagline: string;
  description?: string | undefined;
  /** One photo, highly relevant to the card. */
  image: string;
  imageAlt?: string | undefined;
  to?: SitePath | undefined;
  /** In-page anchor on the `to` page, e.g. "water-wastewater-reuse". */
  hash?: string | undefined;
  href?: string | undefined;
  /** Label beside the index number, e.g. "Market" or "Project". */
  tag?: string | undefined;
  /** Large figure shown in the bar, e.g. { value: "13+", label: "Years of support" }. */
  metric?: { value: string; label: string } | undefined;
  cta?: string | undefined;
  /** "At a glance" details shown when the card is opened (desktop). */
  details?: PanelDetails | undefined;
};

const pad = (index: number) => String(index + 1).padStart(2, "0");

/**
 * A row of photo cards. Phones: one column; tablets: two. On desktop the row
 * is cut on a shared diagonal and hovering (or focusing) a card opens it to
 * about half the row: a light "at a glance" card rises over the photo with a
 * clear button into the detail page, while the other cards narrow beside it.
 *
 * Each state (resting, narrowed, open) has its own layer laid out at that
 * state's final width, so text never reflows while the cards animate — the
 * outgoing layer fades away and the incoming one fades in once there is room.
 */
export function PanelStrip({
  id,
  eyebrow,
  title,
  lead,
  panels,
  action,
  background = "/images/field/plant-panorama.jpg",
  label,
  tone = "dark",
  footer,
  accent,
}: {
  id?: string | undefined;
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode | undefined;
  panels: Panel[];
  action?: { label: string; to?: SitePath; href?: string };
  background?: string;
  label?: string;
  /** "light" sets the same dark cards on a light band (to alternate sections). */
  tone?: "dark" | "light";
  /** Rendered under the cards, e.g. an index of related links. */
  footer?: ReactNode;
  /** The RAS droplet set softly into the band's lower-right corner. */
  accent?: boolean;
}) {
  const headingId = id ? `${id}-title` : undefined;
  const light = tone === "light";

  const [active, setActive] = useState<number | null>(null);
  const stripRef = useRef<HTMLUListElement>(null);
  const enterTimer = useRef<number | undefined>(undefined);

  // Desktop: every resting card's title bar matches the tallest one in the
  // row, so headlines line up and nothing has to be cut short.
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const desktop = window.matchMedia("(min-width: 1024px)");
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        strip.style.removeProperty("--rest-bar");
        if (!desktop.matches) return;
        const bars = strip.querySelectorAll<HTMLElement>(".market-layer-rest > .market-bar");
        const tallest = Math.max(0, ...Array.from(bars, (bar) => bar.offsetHeight));
        if (tallest) strip.style.setProperty("--rest-bar", `${Math.ceil(tallest)}px`);
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(strip);
    desktop.addEventListener("change", measure);
    void document.fonts?.ready.then(measure);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      desktop.removeEventListener("change", measure);
    };
  }, [panels]);
  const leaveTimer = useRef<number | undefined>(undefined);
  const canExpand = () =>
    typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches;
  const onEnter = (index: number, pointerType: string) => {
    if (pointerType !== "mouse" || !canExpand()) return;
    window.clearTimeout(leaveTimer.current);
    window.clearTimeout(enterTimer.current);
    if (index === active) return;
    enterTimer.current = window.setTimeout(() => setActive(index), active === null ? 90 : 170);
  };
  const onLeaveCard = () => window.clearTimeout(enterTimer.current);
  const onLeaveStrip = () => {
    window.clearTimeout(enterTimer.current);
    leaveTimer.current = window.setTimeout(() => setActive(null), 220);
  };
  useEffect(
    () => () => {
      window.clearTimeout(enterTimer.current);
      window.clearTimeout(leaveTimer.current);
    },
    [],
  );

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn(
        "relative isolate scroll-mt-28 overflow-hidden",
        light ? "border-y border-border bg-white" : "surface-dark bg-navy-deep",
      )}
    >
      {light ? null : (
        <>
          <img
            src={background}
            alt=""
            className="absolute inset-x-0 bottom-0 -z-20 h-full w-full object-cover object-bottom opacity-35"
            loading="lazy"
          />
          <div
            className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,var(--navy-deep)_0%,color-mix(in_oklab,var(--navy-deep)_80%,transparent)_45%,color-mix(in_oklab,var(--navy)_70%,transparent)_100%)]"
            aria-hidden="true"
          />
        </>
      )}

      {accent ? (
        <DropletAccent className="pointer-events-none absolute bottom-[3.5rem] right-3 z-[1] w-36 select-none mix-blend-multiply sm:bottom-16 sm:right-6 sm:w-52 lg:bottom-[7.5rem] lg:right-[max(1.5rem,calc((100vw-86rem)/2-5rem))] lg:w-[19rem] xl:w-[22rem]" />
      ) : null}
      <div className="site-container py-11 sm:py-12 lg:py-16">
        <Reveal className="grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-end lg:gap-12 xl:grid-cols-[minmax(0,auto)_minmax(0,1fr)] xl:gap-16">
          <div className="max-w-3xl">
            <p className="eyebrow tracking-[0.24em]">{eyebrow}</p>
            <h2
              id={headingId}
              className={cn(
                "display-title mt-2 text-[2.4rem] sm:text-5xl",
                light ? "text-brand-ink" : "text-on-dark",
              )}
            >
              {title}
            </h2>
          </div>
          {lead ? (
            <div
              className={cn(
                "max-w-xl text-[1.05rem] leading-snug lg:justify-self-end lg:border-l lg:py-1 lg:pl-8",
                light
                  ? "text-muted-foreground lg:border-border"
                  : "text-on-dark-muted lg:border-on-dark/25",
              )}
            >
              {lead}
            </div>
          ) : null}
        </Reveal>

        <Reveal delay={120} className="mt-10">
          <ul
            ref={stripRef}
            className={cn("market-strip", panels.length % 2 === 1 && "market-strip-odd")}
            style={{ ["--n" as string]: panels.length }}
            data-metrics={panels.some((panel) => panel.metric) ? "" : undefined}
            data-dense={panels.length >= 5 ? "" : undefined}
            aria-label={label ?? (typeof title === "string" ? title : eyebrow)}
            data-expanded={active !== null ? "" : undefined}
            onPointerLeave={onLeaveStrip}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null))
                setActive(null);
            }}
          >
            {panels.map((panel, index) => (
              <StripPanel
                key={panel.key}
                panel={panel}
                index={index}
                state={active === null ? "rest" : active === index ? "open" : "narrow"}
                onPointerEnter={(pointerType) => onEnter(index, pointerType)}
                onPointerLeave={onLeaveCard}
                onFocus={() => {
                  if (canExpand()) setActive(index);
                }}
              />
            ))}
          </ul>

          {panels.length > 1 ? (
            <p
              className={cn(
                "mt-3 flex items-center gap-2 font-display text-[0.78rem] font-semibold uppercase tracking-[0.16em] sm:hidden",
                light ? "text-muted-foreground" : "text-on-dark-muted",
              )}
              aria-hidden="true"
            >
              Swipe to see all {panels.length}
              <ArrowRight className="size-3.5" />
            </p>
          ) : null}
          {action ? (
            <div className="mt-6 sm:mt-8 sm:flex sm:justify-end">
              <ButtonLink
                to={action.to}
                href={action.href}
                variant={light ? "dark" : "outline"}
                className="w-full sm:w-auto"
              >
                {action.label}
              </ButtonLink>
            </div>
          ) : null}
        </Reveal>
        {footer}
      </div>
    </section>
  );
}

function StripPanel({
  panel,
  index,
  state,
  onPointerEnter,
  onPointerLeave,
  onFocus,
}: {
  panel: Panel;
  index: number;
  state: "rest" | "open" | "narrow";
  onPointerEnter: (pointerType: string) => void;
  onPointerLeave: () => void;
  onFocus: () => void;
}) {
  const details = panel.details ?? (panel.description ? { summary: panel.description } : undefined);
  const linked = Boolean(panel.to || panel.href);
  // The resting card keeps a short cue; long labels ("Explore the Services
  // division") stay on the open card, where there is room for them.
  const cta = panel.cta && panel.cta.length <= 18 ? panel.cta : "Explore";

  const inner = (
    <>
      <span className="market-media">
        <img
          src={panel.image}
          alt={panel.imageAlt ?? ""}
          className="market-photo absolute inset-0 size-full object-cover"
          loading="lazy"
          decoding="async"
        />
        <span className="market-scrim absolute inset-0" aria-hidden="true" />

        <span className="market-tag absolute inset-x-0 top-0 z-[5] flex items-center gap-3 pt-4 font-display text-xs font-semibold uppercase tracking-[0.22em] text-on-dark/90 sm:pt-6 sm:text-sm">
          <span className="tabular-nums text-on-dark [text-shadow:0_1px_8px_rgb(0_0_0/0.5)]">
            {pad(index)}
          </span>
          {panel.tag ? (
            <>
              <span className="block h-px w-8 bg-on-dark/40" aria-hidden="true" />
              <span className="market-tag-label truncate [text-shadow:0_1px_8px_rgb(0_0_0/0.5)]">
                {panel.tag}
              </span>
            </>
          ) : null}
        </span>
      </span>

      {/* Resting card (every device). */}
      <span className="market-layer market-layer-rest">
        <span className="market-bar block">
          <span className="market-pad block">
            {panel.metric ? (
              <span className="market-metric mb-1.5 flex items-baseline gap-2 sm:mb-2 lg:flex-col lg:items-start lg:gap-1">
                <span className="font-display text-[1.6rem] font-bold leading-none text-mist sm:text-[1.9rem]">
                  {panel.metric.value}
                </span>
                <span className="market-metric-label font-display text-[0.78rem] font-semibold uppercase tracking-[0.16em] text-on-dark/75 lg:min-h-[2.5em] lg:leading-[1.25]">
                  {panel.metric.label}
                </span>
              </span>
            ) : null}
            <span className="market-rest-title font-display text-[1.4rem] font-semibold uppercase leading-[1.05] tracking-[0.01em] text-on-dark sm:text-[1.45rem] xl:text-[1.55rem]">
              {panel.title}
            </span>
            <span className="market-rest-tagline mb-4 mt-1.5 line-clamp-3 text-[0.92rem] leading-snug text-on-dark/80">
              {panel.tagline}
            </span>
            {linked ? (
              <span className="mt-auto flex min-h-11 items-center justify-between gap-2.5 border-t border-on-dark/20 pt-3.5 font-display text-[0.86rem] font-semibold uppercase tracking-[0.16em] text-on-dark transition-colors group-hover:text-mist">
                {cta}
                <ArrowRight
                  className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            ) : null}
          </span>
        </span>
      </span>

      {/* Desktop: narrowed beside the open card — title first, nothing cramped. */}
      <span className="market-layer market-layer-narrow" aria-hidden="true">
        <span className="market-bar block">
          <span className="market-pad block">
            <span className="block font-display text-[1.05rem] font-semibold uppercase leading-[1.1] tracking-[0.02em] text-on-dark [hyphens:auto]">
              {panel.title}
            </span>
            <span className="mt-1.5 line-clamp-2 text-[0.82rem] leading-snug text-on-dark/75">
              {panel.tagline}
            </span>
            {linked ? (
              <span className="mt-3 flex items-center gap-2 font-display text-[0.78rem] font-semibold uppercase tracking-[0.2em] text-mist">
                View
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </span>
            ) : null}
          </span>
        </span>
      </span>

      {/* Desktop: the open card — headline, an excerpt from the page itself
          and one clear way in. Nothing else competes for attention. */}
      <span className="market-layer market-layer-open" aria-hidden="true">
        <span className="market-card surface-light block overflow-hidden rounded-md bg-white text-left shadow-[0_30px_60px_-24px_rgb(5_10_25/0.65)]">
          <span className="block p-6 xl:p-7">
            {panel.tag ? (
              <span className="flex items-center gap-3 font-display text-[0.8rem] font-semibold uppercase tracking-[0.2em] text-brand">
                <span className="h-0.5 w-6 bg-brand" />
                {panel.tag}
              </span>
            ) : null}
            <span className="mt-2 block font-display text-[1.75rem] font-bold uppercase leading-[1.02] tracking-[0.005em] text-brand-ink xl:text-[1.95rem]">
              {panel.title}
            </span>
            <span className="mt-3 line-clamp-3 text-[1rem] leading-relaxed text-foreground/75">
              {details?.summary ?? panel.tagline}
            </span>
            {linked ? (
              <span className="mt-5 flex w-full items-center justify-between gap-3 rounded-sm bg-brand px-5 py-3.5 font-display text-[0.86rem] font-semibold uppercase tracking-[0.14em] text-white shadow-[0_12px_26px_-14px_rgb(51_74_118/0.95)] transition-colors group-hover:bg-primary-hover">
                <span className="min-w-0 truncate">{panel.cta ?? `Explore ${panel.title}`}</span>
                <ArrowRight
                  className="size-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            ) : null}
          </span>
        </span>
      </span>
    </>
  );

  const linkClass =
    "group relative flex h-full flex-col bg-navy outline-offset-[-6px] lg:absolute lg:inset-0 lg:block";
  const aria = `${panel.title}: ${panel.tagline}`;
  return (
    <li
      data-state={state}
      onPointerEnter={(event) => onPointerEnter(event.pointerType)}
      onPointerLeave={onPointerLeave}
      onFocus={onFocus}
      className="market-panel lg:h-[28rem]"
    >
      {panel.to ? (
        <Link
          to={panel.to}
          {...(panel.hash ? { hash: panel.hash } : {})}
          className={linkClass}
          aria-label={aria}
        >
          {inner}
        </Link>
      ) : panel.href ? (
        <a
          href={panel.href}
          className={linkClass}
          aria-label={aria}
          {...(panel.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
        >
          {inner}
        </a>
      ) : (
        <div className={linkClass}>{inner}</div>
      )}
    </li>
  );
}

/* ---------------------------------------------------------- Stats band -- */

export type BandStat = { icon: LucideIcon; value: string; label?: string; caption: string };

/** Animates numbers like "13+", "$5M+" or "24.5%"; other values render as-is. */
function StatValue({ value }: { value: string }) {
  const parsed = /^(\$?)(\d+(?:\.\d+)?)([A-Za-z+%]*)$/.exec(value);
  // Codes such as NAICS 237110 are identifiers, not quantities — don't count them up.
  const match = parsed && Number(parsed[2]) < 1000 ? parsed : null;
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref);
  const target = match ? Number(match[2]) : 0;
  const decimals = match?.[2]?.includes(".") ? (match[2].split(".")[1]?.length ?? 0) : 0;
  const [current, setCurrent] = useState(target);

  useEffect(() => {
    if (!match || !inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const start = performance.now();
    const duration = 1400;
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      setCurrent(target * (1 - Math.pow(1 - progress, 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, target]);

  if (!match) return <span ref={ref}>{value}</span>;
  return (
    <span ref={ref} className="tabular-nums">
      {match[1]}
      {current.toFixed(decimals)}
      {match[3]}
    </span>
  );
}

export function StatBand({ stats, label }: { stats: BandStat[]; label: string }) {
  return (
    <section aria-label={label} className="surface-dark border-y border-border bg-[#13203d]">
      <ul className="site-container grid grid-cols-2 py-2 sm:py-4 lg:grid-cols-4">
        {stats.map((stat, index) => {
          const long = stat.value.length > 7 && !stat.label;
          return (
            <Reveal
              as="li"
              key={`${stat.value}-${stat.caption}`}
              delay={index * 90}
              className={cn(
                "flex min-w-0 flex-col items-center justify-center gap-2.5 border-border px-3 py-6 text-center sm:gap-3 sm:px-6 sm:py-7",
                index % 2 === 1 && "border-l",
                index >= 2 && "border-t",
                "lg:border-t-0",
                index > 0 && "lg:border-l",
              )}
            >
              <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-5">
                <stat.icon
                  className="size-8 shrink-0 text-on-dark sm:size-11"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span className="text-center font-display font-semibold uppercase leading-[0.95] text-on-dark sm:text-left">
                  <span
                    className={cn(
                      "block whitespace-nowrap",
                      long
                        ? "text-[1.3rem] sm:text-[2rem]"
                        : stat.value.length > 6
                          ? "text-[1.45rem] sm:text-[2.1rem]"
                          : "text-[2.1rem] sm:text-[2.6rem]",
                    )}
                  >
                    <StatValue value={stat.value} />
                  </span>
                  {stat.label ? (
                    <span className="block text-base tracking-[0.06em] sm:text-xl">
                      {stat.label}
                    </span>
                  ) : null}
                </span>
              </div>
              <p className="text-[0.88rem] leading-snug text-on-dark/85 sm:text-[1.02rem]">
                {stat.caption}
              </p>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}

/* -------------------------------------------------------- Partner band -- */

export type PartnerPromise = {
  icon: ReactNode;
  title: string;
  text: string;
  to?: SitePath;
  href?: string;
  /** "emergency" shows the icon on a safety-red disc. */
  tone?: "emergency";
};

export const defaultPromises: PartnerPromise[] = [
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

export function PartnerBand({
  eyebrow = "More than a contractor.",
  title = "A long-term partner.",
  text = (
    <>
      Challenging environments. High expectations. Critical outcomes.
      <br />
      That’s where we deliver.
    </>
  ),
  primary = { label: "Start a conversation", to: "/contact" as SitePath },
  promises = defaultPromises,
  image = "/images/field/plant-panorama.jpg",
}: {
  eyebrow?: string;
  title?: ReactNode;
  text?: ReactNode | undefined;
  primary?: { label: string; to?: SitePath; hash?: string; href?: string };
  promises?: PartnerPromise[];
  image?: string;
}) {
  return (
    <section
      aria-labelledby="partner-title"
      className="surface-dark relative isolate overflow-hidden bg-navy-deep"
    >
      <img
        src={image}
        alt=""
        className="absolute inset-0 -z-20 size-full object-cover object-[center_70%]"
        loading="lazy"
      />
      <div
        className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,color-mix(in_oklab,var(--navy-deep)_90%,transparent)_0%,color-mix(in_oklab,var(--navy-deep)_70%,transparent)_55%,color-mix(in_oklab,var(--navy)_55%,transparent)_100%)]"
        aria-hidden="true"
      />

      <div className="site-container grid gap-8 py-11 sm:py-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-center lg:gap-0 lg:py-16">
        <Reveal className="lg:pr-16">
          <p className="eyebrow tracking-[0.24em]">{eyebrow}</p>
          <h2
            id="partner-title"
            className="display-title mt-2 text-[2.6rem] text-on-dark sm:text-6xl lg:text-[4.6rem]"
          >
            {title}
          </h2>
          <div className="mt-5 h-1 w-14 bg-mist sm:mt-6" aria-hidden="true" />
          <div className="mt-5 max-w-lg text-[1.05rem] leading-relaxed text-on-dark/90 sm:mt-6 sm:text-lg">
            {text}
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:gap-4">
            <ButtonLink to={primary.to} hash={primary.hash} href={primary.href}>
              {primary.label}
            </ButtonLink>
            <ButtonLink href={SERVICE_REQUEST_URL} variant="outline" icon="external">
              Request service
            </ButtonLink>
          </div>
        </Reveal>

        <ul className="space-y-0 border-mist/40 sm:space-y-2 lg:border-l lg:pl-14">
          {promises.map((item, index) => {
            const content = (
              <>
                <span
                  className={cn(
                    "grid size-12 shrink-0 place-items-center transition-colors",
                    item.tone === "emergency"
                      ? "rounded-full bg-safety-red text-white [&_svg]:size-6 group-hover:bg-safety-red-hover"
                      : "text-on-dark group-hover:text-mist",
                  )}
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
                {item.to || item.href ? (
                  <ArrowRight
                    className="size-4 shrink-0 text-mist opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                ) : null}
              </>
            );
            const rowClass =
              "group -mx-3 flex items-center gap-4 rounded-sm px-3 py-2.5 transition-colors hover:bg-on-dark/5 sm:gap-5 sm:py-3.5";
            return (
              <Reveal as="li" key={item.title} delay={150 + index * 110}>
                {item.to ? (
                  <Link to={item.to} className={rowClass}>
                    {content}
                  </Link>
                ) : item.href ? (
                  <a
                    href={item.href}
                    className={rowClass}
                    {...(item.href.startsWith("http")
                      ? { target: "_blank", rel: "noreferrer" }
                      : {})}
                  >
                    {content}
                  </a>
                ) : (
                  <div className={cn(rowClass, "hover:bg-transparent")}>{content}</div>
                )}
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ FAQ band -- */

export function FaqBand({
  faqs,
  title = "Frequently asked questions.",
  lead,
  aside,
  limit,
  asideClassName,
}: {
  faqs: { question: string; answer: string }[];
  title?: string;
  lead?: ReactNode | undefined;
  aside?: ReactNode;
  /** Questions shown before "Show all". */
  limit?: number;
  asideClassName?: string;
}) {
  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-28 bg-background">
      <div className="site-container grid gap-8 py-11 sm:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16 lg:py-16">
        <Reveal>
          <p className="eyebrow tracking-[0.24em]">Questions & answers</p>
          <h2
            id="faq-title"
            className="display-title mt-2 text-[2.4rem] text-brand-ink sm:text-5xl"
          >
            {title}
          </h2>
          {lead ? (
            <p className="mt-5 max-w-md border-l-2 border-brand/50 pl-6 text-lg leading-snug text-muted-foreground">
              {lead}
            </p>
          ) : null}
          {aside ? <div className={cn("mt-8", asideClassName)}>{aside}</div> : null}
        </Reveal>
        <Reveal delay={120}>
          <FaqAccordion faqs={faqs} limit={limit} />
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------ Explore navigator -- */

export type NavigatorItem = { to: SitePath; title: string; icon: LucideIcon; tag?: string };

/**
 * The last section on market and capability pages: every sibling page in one
 * compact grid (the current one marked), so visitors can move on without
 * scrolling back up — the same pattern as the divisions navigator.
 */
export function ExploreNavigator({
  id,
  eyebrow,
  title,
  all,
  items,
  current,
}: {
  id: string;
  eyebrow: string;
  title: string;
  all: { to: SitePath; label: string };
  items: NavigatorItem[];
  current: string;
}) {
  const many = items.length > 6;
  return (
    <section aria-labelledby={`${id}-title`} className="border-t border-border bg-white">
      <div className="site-container py-9 lg:py-11">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <p className="eyebrow tracking-[0.24em]">{eyebrow}</p>
            <h2
              id={`${id}-title`}
              className="mt-1.5 font-display text-[1.75rem] font-semibold uppercase leading-tight text-brand-ink sm:text-[2rem]"
            >
              {title}
            </h2>
          </div>
          <Link
            to={all.to}
            className="group inline-flex min-h-11 items-center gap-2 font-display text-sm font-semibold uppercase tracking-[0.16em] text-brand"
          >
            {all.label}
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
        <ul
          className={cn(
            "mt-5 grid gap-2.5",
            many ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4" : "grid-cols-2 lg:grid-cols-4",
          )}
        >
          {items.map((item) => {
            const active = item.to === current;
            const Icon = item.icon;
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group flex h-full items-center gap-3 rounded-lg border p-3 transition-[border-color,background-color,box-shadow] duration-200 sm:p-3.5",
                    active
                      ? "border-brand bg-brand text-white"
                      : "border-border bg-white hover:border-brand/40 hover:shadow-[0_12px_28px_-20px_rgb(15_25_55/0.6)]",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-10 shrink-0 place-items-center rounded-md",
                      active ? "bg-white text-brand" : "bg-tint text-brand",
                    )}
                  >
                    <Icon className="size-5" strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span
                      className={cn(
                        "block font-display text-[1rem] font-semibold uppercase leading-tight tracking-[0.03em]",
                        active ? "text-white" : "text-brand-ink group-hover:text-brand",
                      )}
                    >
                      {item.title}
                    </span>
                    {active ? (
                      <span className="mt-0.5 block font-display text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-mist">
                        You’re here
                      </span>
                    ) : item.tag ? (
                      <span className="mt-0.5 block font-display text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-brand/75">
                        {item.tag}
                      </span>
                    ) : null}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/**
 * The RAS droplet as a background accent: the mark in faint logo navy and its
 * soft "shadow" ellipse a touch stronger, so the whole shape reads — fully in
 * view — without competing with the content over it.
 */
function DropletAccent({ className }: { className?: string }) {
  return (
    <svg viewBox="52 -1 72.5 73" aria-hidden="true" focusable="false" className={className}>
      <g transform="translate(-1701.105 336.221)">
        <path
          d="M105.568,68.949a24.885,24.885,0,0,1-25.049,0c-13.19.558-22.555,1.969-22.555,3.621,0,2.141,15.724,3.876,35.12,3.876S128.2,74.715,128.2,72.574c0-1.656-9.4-3.07-22.635-3.625"
          transform="translate(1696.172 -342.089)"
          fill="#b9c0d8"
          fillOpacity="0.55"
        />
        <g fill="#334a76" fillOpacity="0.1">
          <path
            d="M79.718,49.789c3.058-10.4,7.511-9.112,23.643-9.112-10.836,2.894-17.424,2.709-23.643,9.112"
            transform="translate(1694.321 -339.678)"
          />
          <path
            d="M94.146,0h0l0,.006V.189h0V.006l0-.006C65.432,35.551,66.8,49.058,77.53,59.6h0c-7.693-9.56,1.844-25.618,9.564-36.864,2.984-4.348,5.7-8.175,7.037-10.232h.007v0h0v0h.007c1.337,2.058,4.053,5.885,7.037,10.232,7.72,11.246,17.258,27.3,9.564,36.864h0c10.733-10.544,12.1-24.051-16.606-59.6"
            transform="translate(1695.108 -336.221)"
          />
        </g>
      </g>
    </svg>
  );
}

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
        "pointer-events-none absolute z-10 rounded-sm bg-black/45 px-1.5 py-0.5 text-[0.72rem] leading-none text-white/85 backdrop-blur-sm",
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
  children?: ReactNode;
}) {
  return (
    <section className="surface-dark relative isolate flex min-h-[480px] items-center overflow-hidden bg-navy-deep py-12 sm:min-h-[540px] sm:py-16 lg:min-h-[580px] 2xl:min-h-[620px]">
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
            <nav aria-label="Breadcrumb" className="mb-7 animate-in fade-in duration-700">
              <ol className="flex flex-wrap items-center gap-2 font-display text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-on-dark-muted">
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
            className="mt-7 h-1 w-14 bg-mist animate-in fade-in delay-300 duration-700 fill-mode-both"
            aria-hidden="true"
          />
          <div className="mt-7 max-w-xl text-lg leading-relaxed text-on-dark/90 animate-in fade-in slide-in-from-bottom-3 delay-300 duration-700 fill-mode-both sm:text-[1.15rem]">
            {text}
          </div>
          {actions ? (
            <div className="mt-9 flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-3 delay-500 duration-700 fill-mode-both sm:flex-row sm:flex-wrap sm:gap-4">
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
}: {
  id?: string | undefined;
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode | undefined;
  items: PillarItem[];
  footer?: ReactNode;
  className?: string | undefined;
  cellClassName?: string;
}) {
  const headingId = id ? `${id}-title` : undefined;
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
                  <p className="mt-3 font-display text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-brand/70">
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
              "group relative flex h-full flex-col items-center bg-background px-3 pb-6 pt-6 text-center transition-colors duration-300 hover:bg-card focus-visible:bg-card sm:px-4 sm:pb-7 sm:pt-8",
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
                  <div className={cn(cellClass, "hover:bg-background")}>{body}</div>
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

/* --------------------------------------------------------- Panel strip -- */

export type Panel = {
  key: string;
  title: string;
  tagline: string;
  description?: string | undefined;
  image: string;
  imageAlt?: string | undefined;
  /** Two photos split on a diagonal (homepage market cards); replaces `image`. */
  images?: [{ src: string; alt: string }, { src: string; alt: string }] | undefined;
  to?: SitePath | undefined;
  /** In-page anchor on the `to` page, e.g. "water-wastewater-reuse". */
  hash?: string | undefined;
  href?: string | undefined;
  /** Label beside the index number, e.g. "Market" or "Project". */
  tag?: string | undefined;
  /** Large figure shown in the bar, e.g. { value: "13+", label: "Years of support" }. */
  metric?: { value: string; label: string } | undefined;
  cta?: string | undefined;
};

/**
 * The homepage's dark "Our markets" band: heading row, then image panels that
 * meet on diagonals with a full-width CTA bar across the bottom of each.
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
}: {
  id?: string | undefined;
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode | undefined;
  panels: Panel[];
  action?: { label: string; to?: SitePath; href?: string };
  background?: string;
  label?: string;
  /** "light" sets the same cards on a white band (to alternate with dark sections). */
  tone?: "dark" | "light";
  /** Rendered under the cards, e.g. an index of related links. */
  footer?: ReactNode;
}) {
  const headingId = id ? `${id}-title` : undefined;
  const light = tone === "light";
  // Two-photo cards credit their photos in one caption under the strip.
  const splitCredits = [
    ...new Set(
      panels
        .flatMap((panel) => panel.images?.map((image) => image.src) ?? [])
        .map(creditLine)
        .filter(Boolean),
    ),
  ]
    .join("; ")
    .replaceAll("Photo: ", "");
  const creditCaption = splitCredits ? `Photos: ${splitCredits}` : "";
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn(
        "relative isolate scroll-mt-28 overflow-hidden",
        light ? "border-y border-border bg-card" : "surface-dark bg-navy-deep",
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
            className={cn("market-strip", panels.length % 2 === 1 && "market-strip-odd")}
            aria-label={label ?? (typeof title === "string" ? title : eyebrow)}
          >
            {panels.map((panel, index) => {
              const split = panel.images;
              const credits = (split ? split.map((image) => image.src) : [panel.image])
                .map(creditLine)
                .filter(Boolean)
                .join(" / ");
              const inner = (
                <>
                  {split ? (
                    <span className="market-split absolute inset-x-0 top-0 block">
                      {split.map((image, half) => (
                        <span
                          key={image.src}
                          className={cn(
                            "absolute inset-x-0 block overflow-hidden",
                            half === 0 ? "market-split-top" : "market-split-bottom",
                          )}
                        >
                          <img
                            src={image.src}
                            alt={image.alt}
                            className="size-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.07]"
                            loading="lazy"
                          />
                        </span>
                      ))}
                      <svg
                        className="pointer-events-none absolute inset-0 size-full"
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <line
                          x1="0"
                          y1="66"
                          x2="100"
                          y2="44"
                          className="market-split-seam"
                          vectorEffect="non-scaling-stroke"
                        />
                      </svg>
                    </span>
                  ) : (
                    <img
                      src={panel.image}
                      alt={panel.imageAlt ?? ""}
                      className="absolute inset-0 size-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.07]"
                      loading="lazy"
                    />
                  )}
                  <span
                    className="absolute inset-0 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--navy-deep)_35%,transparent)_0%,transparent_30%,transparent_45%,color-mix(in_oklab,var(--navy-deep)_70%,transparent)_100%)]"
                    aria-hidden="true"
                  />
                  {credits && !split ? (
                    <span className="pointer-events-none absolute right-3 top-12 z-10 max-w-[70%] rounded-sm bg-black/45 px-1.5 py-0.5 text-right text-[0.72rem] leading-tight text-white/85 backdrop-blur-sm sm:right-5 sm:top-14 lg:right-[calc(var(--skew)+0.5rem)]">
                      {credits}
                    </span>
                  ) : null}
                  <span className="market-tag absolute inset-x-0 top-0 flex items-center gap-3 pt-3.5 font-display text-xs font-semibold uppercase tracking-[0.22em] text-on-dark/90 max-lg:px-3.5 sm:pt-6 sm:text-sm sm:max-lg:px-6">
                    <span className="tabular-nums text-on-dark [text-shadow:0_1px_8px_rgb(0_0_0/0.5)]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {panel.tag ? (
                      <>
                        <span
                          className="hidden h-px w-8 bg-on-dark/40 sm:block"
                          aria-hidden="true"
                        />
                        <span className="hidden [text-shadow:0_1px_8px_rgb(0_0_0/0.5)] sm:inline">
                          {panel.tag}
                        </span>
                      </>
                    ) : null}
                  </span>

                  <span
                    className={cn(
                      "market-bar absolute inset-x-0 bottom-0 block backdrop-blur-md transition-colors duration-500 group-hover:bg-[linear-gradient(180deg,color-mix(in_oklab,var(--brand)_88%,transparent),color-mix(in_oklab,var(--navy)_96%,transparent))]",
                      split
                        ? "bg-[linear-gradient(180deg,color-mix(in_oklab,var(--navy-deep)_94%,transparent),var(--navy-deep))]"
                        : "bg-[linear-gradient(180deg,color-mix(in_oklab,var(--navy-deep)_72%,transparent),color-mix(in_oklab,var(--navy-deep)_92%,transparent))]",
                    )}
                  >
                    <span
                      className="absolute inset-x-0 top-0 hidden h-0.5 bg-mist/70 transition-colors group-hover:bg-mist lg:block"
                      aria-hidden="true"
                    />
                    <span className="market-bar-inner block pb-3.5 max-lg:px-3.5 sm:pb-6 sm:max-lg:px-6">
                      {panel.metric ? (
                        <span className="mb-1.5 flex items-baseline gap-2 sm:mb-2">
                          <span className="font-display text-[1.25rem] font-bold leading-none text-mist sm:text-[1.9rem]">
                            {panel.metric.value}
                          </span>
                          <span className="font-display text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-on-dark/75 sm:text-[0.72rem]">
                            {panel.metric.label}
                          </span>
                        </span>
                      ) : null}
                      <span className="block font-display text-[1.02rem] font-semibold uppercase leading-[1.05] tracking-[0.01em] text-on-dark sm:text-[1.45rem] xl:text-[1.55rem]">
                        {panel.title}
                      </span>
                      <span className="mt-1 block text-[0.72rem] leading-snug text-on-dark/80 sm:mt-1.5 sm:text-[0.92rem]">
                        {panel.tagline}
                      </span>
                      {panel.description ? (
                        <span className="hidden transition-[grid-template-rows,opacity] duration-500 sm:grid lg:grid-rows-[0fr] lg:opacity-0 lg:group-hover:grid-rows-[1fr] lg:group-hover:opacity-100 lg:group-focus-visible:grid-rows-[1fr] lg:group-focus-visible:opacity-100">
                          <span className="overflow-hidden">
                            <span className="block pt-3 text-sm leading-relaxed text-on-dark/80">
                              {panel.description}
                            </span>
                          </span>
                        </span>
                      ) : null}
                      {panel.to || panel.href ? (
                        <span className="mt-2.5 flex items-center justify-between gap-3 border-t border-on-dark/15 pt-2.5 sm:mt-4 sm:pt-3.5">
                          <span className="font-display text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-mist transition-colors group-hover:text-on-dark sm:text-[0.78rem] sm:tracking-[0.2em]">
                            {panel.cta ?? "Explore"}
                          </span>
                          <span className="grid size-7 shrink-0 place-items-center rounded-full border border-on-dark/30 text-on-dark transition-all duration-300 group-hover:translate-x-1 group-hover:border-on-dark group-hover:bg-on-dark group-hover:text-navy-deep sm:size-9">
                            <ArrowRight className="size-3.5 sm:size-4" aria-hidden="true" />
                          </span>
                        </span>
                      ) : null}
                    </span>
                  </span>
                </>
              );
              const linkClass = "absolute inset-0 block bg-navy outline-offset-[-6px]";
              const aria = `${panel.title}: ${panel.tagline}`;
              return (
                <li
                  key={panel.key}
                  className={cn(
                    "market-panel group",
                    panel.images
                      ? "h-[24rem] sm:h-[30rem] lg:h-[33rem]"
                      : "h-[15.5rem] sm:h-[26rem] lg:h-[26rem]",
                  )}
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
                      {...(panel.href.startsWith("http")
                        ? { target: "_blank", rel: "noreferrer" }
                        : {})}
                    >
                      {inner}
                    </a>
                  ) : (
                    <div className={linkClass}>{inner}</div>
                  )}
                </li>
              );
            })}
          </ul>

          {creditCaption ? (
            <p
              className={cn(
                "mt-3 text-[0.7rem] leading-snug",
                light ? "text-muted-foreground" : "text-on-dark/55",
              )}
            >
              {creditCaption}
            </p>
          ) : null}
          {action ? (
            <div className="mt-6 sm:mt-8 sm:flex sm:justify-end">
              <ButtonLink
                to={action.to}
                href={action.href}
                variant="outline"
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
  primary?: { label: string; to?: SitePath; href?: string };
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
            <ButtonLink to={primary.to} href={primary.href}>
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
}: {
  faqs: { question: string; answer: string }[];
  title?: string;
  lead?: ReactNode | undefined;
  aside?: ReactNode;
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
          {aside ? <div className="mt-8">{aside}</div> : null}
        </Reveal>
        <Reveal delay={120}>
          <FaqAccordion faqs={faqs} />
        </Reveal>
      </div>
    </section>
  );
}

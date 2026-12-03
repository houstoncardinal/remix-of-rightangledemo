import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight, MapPinned, Pause, Play, Quote } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { coastToCoast, homeIntro, homeSlides, offices, testimonials } from "@/data/content";
import { cn } from "@/lib/utils";
import { ButtonLink, CredentialsStrip, Reveal, SectionHeading } from "./Shared";

/* ------------------------------------------- "Your Partner in" showcase -- */

const SLIDE_MS = 7000;

export function PartnerShowcase() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const timer = window.setTimeout(
      () => setActive((index) => (index + 1) % homeSlides.length),
      SLIDE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [active, paused]);

  return (
    <section aria-labelledby="showcase-title" className="bg-card">
      <div className="site-container py-16 lg:py-24">
        <Reveal className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-16">
          <SectionHeading
            id="showcase-title"
            eyebrow="Your Partner in"
            title="Turnkey solutions. Proven execution."
          />
          <p className="text-lg leading-relaxed text-muted-foreground lg:pb-2">
            One relationship for facility maintenance, environmental compliance, and specialty venue
            services—backed by exceptional workmanship, integrity, and safety programs.
          </p>
        </Reveal>

        <div
          className="mt-12 grid overflow-hidden rounded-sm border border-border shadow-card lg:grid-cols-2"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          {/* Tabs */}
          <div
            className="flex flex-col bg-navy-deep surface-dark"
            role="tablist"
            aria-label="Featured solutions"
          >
            {homeSlides.map((slide, index) => {
              const selected = index === active;
              return (
                <button
                  key={slide.title}
                  type="button"
                  role="tab"
                  id={`showcase-tab-${index}`}
                  aria-selected={selected}
                  aria-controls="showcase-panel"
                  onClick={() => setActive(index)}
                  className={cn(
                    "group relative flex flex-1 items-start gap-6 border-b border-on-dark/10 px-7 py-7 text-left transition-colors last:border-b-0 sm:px-10",
                    selected ? "bg-brand/35" : "hover:bg-on-dark/5",
                  )}
                >
                  <span
                    className={cn(
                      "font-display text-4xl font-bold leading-none tabular-nums transition-colors",
                      selected ? "text-mist" : "text-on-dark/30 group-hover:text-on-dark/60",
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-[0.8rem] font-semibold uppercase tracking-[0.22em] text-on-dark-muted">
                      {slide.eyebrow}
                    </span>
                    <span className="mt-1 block font-display text-[1.65rem] font-semibold uppercase leading-[1.05] text-on-dark">
                      {slide.title}
                    </span>
                    <span
                      className={cn(
                        "grid transition-[grid-template-rows,opacity] duration-500",
                        selected ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                      )}
                    >
                      <span className="overflow-hidden">
                        <span className="block pt-3 text-[1.02rem] leading-relaxed text-on-dark/85">
                          {slide.text}
                        </span>
                      </span>
                    </span>
                  </span>
                  {/* progress bar */}
                  <span
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-on-dark/10"
                    aria-hidden="true"
                  >
                    {selected ? (
                      <span
                        key={`${active}-${paused}`}
                        className="block h-full origin-left bg-mist"
                        style={{
                          animation: paused
                            ? "none"
                            : `showcase-progress ${SLIDE_MS}ms linear forwards`,
                          transform: paused ? "scaleX(1)" : undefined,
                        }}
                      />
                    ) : null}
                  </span>
                </button>
              );
            })}
            <div className="flex items-center justify-between gap-4 px-7 py-4 sm:px-10">
              <button
                type="button"
                onClick={() => setPaused((value) => !value)}
                className="inline-flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-[0.18em] text-on-dark-muted transition-colors hover:text-on-dark"
              >
                {paused ? (
                  <Play className="size-3.5" aria-hidden="true" />
                ) : (
                  <Pause className="size-3.5" aria-hidden="true" />
                )}
                {paused ? "Play" : "Pause"}
              </button>
              <span className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-on-dark-muted">
                {active + 1} / {homeSlides.length}
              </span>
            </div>
          </div>

          {/* Panel */}
          <div
            id="showcase-panel"
            role="tabpanel"
            aria-labelledby={`showcase-tab-${active}`}
            className="relative isolate min-h-[26rem] overflow-hidden bg-navy"
          >
            {homeSlides.map((slide, index) => (
              <img
                key={slide.image}
                src={slide.image}
                alt=""
                loading="lazy"
                className={cn(
                  "absolute inset-0 -z-10 size-full object-cover transition-[opacity,transform] duration-[900ms]",
                  index === active ? "scale-100 opacity-100" : "scale-105 opacity-0",
                )}
              />
            ))}
            <div
              className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent_35%,color-mix(in_oklab,var(--navy-deep)_88%,transparent))]"
              aria-hidden="true"
            />
            {/* Every slide's call-to-action stays in the page; only the active one is shown. */}
            {homeSlides.map((slide, index) => (
              <div
                key={slide.path}
                hidden={index !== active}
                className="surface-dark absolute inset-x-0 bottom-0 flex flex-col gap-4 p-7 sm:flex-row sm:items-end sm:justify-between sm:p-10"
              >
                <p className="max-w-sm font-display text-2xl font-semibold uppercase leading-tight text-on-dark">
                  {slide.title}
                </p>
                <Link
                  to={slide.path}
                  className="group inline-flex shrink-0 items-center gap-3 rounded-sm bg-primary px-5 py-3 font-display text-sm font-semibold uppercase tracking-[0.1em] text-primary-foreground transition-colors hover:bg-primary-hover"
                >
                  {slide.label}
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------- About / Divisions / Map -- */

export function IntroAndCoverage() {
  return (
    <section aria-label="About Right Angle Solutions" className="bg-background">
      <div className="site-container py-16 lg:py-24">
        <div className="grid gap-6 md:grid-cols-2">
          {homeIntro.map((card, index) => (
            <Reveal key={card.title} delay={index * 100}>
              <Link
                to={card.path}
                className="surface-dark group relative isolate flex min-h-[22rem] flex-col justify-end overflow-hidden rounded-sm bg-navy-deep p-8 sm:p-10"
              >
                <img
                  src={card.image}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 -z-20 size-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span
                  className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--navy-deep)_20%,transparent),color-mix(in_oklab,var(--navy-deep)_92%,transparent)_75%)]"
                  aria-hidden="true"
                />
                <span className="eyebrow">{String(index + 1).padStart(2, "0")}</span>
                <span className="display-title mt-2 text-5xl text-on-dark">{card.title}</span>
                <span className="mt-4 max-w-md text-lg leading-relaxed text-on-dark/90">
                  {card.text}
                </span>
                <span className="mt-6 inline-flex items-center gap-3 font-display text-sm font-semibold uppercase tracking-[0.16em] text-mist">
                  {card.label}
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>

        <div className="mt-6 grid overflow-hidden rounded-sm border border-border bg-card lg:grid-cols-2">
          <Reveal className="flex flex-col justify-center p-8 sm:p-12">
            <SectionHeading eyebrow="Nationwide" title={coastToCoast.title} />
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
              {coastToCoast.text}
            </p>
            <ul className="mt-8 grid grid-cols-2 gap-3">
              {offices.slice(1).map((office) => (
                <li
                  key={office.name}
                  className="rounded-sm border border-border bg-background px-4 py-3"
                >
                  <span className="block font-display text-sm font-semibold uppercase tracking-[0.06em] text-brand-ink">
                    {office.name.replace(" Regional Office", "")}
                  </span>
                  <span className="mt-0.5 block text-xs tracking-wide text-muted-foreground">
                    {office.states.join(" · ")}
                  </span>
                </li>
              ))}
              <li className="rounded-sm border border-brand/30 bg-brand/5 px-4 py-3">
                <span className="block font-display text-sm font-semibold uppercase tracking-[0.06em] text-brand">
                  HQ
                </span>
                <span className="mt-0.5 block text-xs tracking-wide text-muted-foreground">
                  Anaheim, CA
                </span>
              </li>
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink to="/contact">{coastToCoast.label}</ButtonLink>
              <ButtonLink to="/why-choose-us" variant="ghost">
                Why choose us
              </ButtonLink>
            </div>
          </Reveal>
          <div className="relative flex items-center justify-center bg-navy-deep p-8 sm:p-12">
            <div className="diagonal-lines absolute inset-0 opacity-40" aria-hidden="true" />
            <img
              src="/images/ras/ras-coverage-map.png"
              alt="Map of the United States showing Right Angle Solutions coast to coast service coverage"
              loading="lazy"
              className="relative w-full max-w-xl"
            />
            <span className="surface-dark absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-sm bg-navy-deep/80 px-3 py-2 font-display text-xs font-semibold uppercase tracking-[0.16em] text-on-dark backdrop-blur">
              <MapPinned className="size-4 text-mist" aria-hidden="true" /> Coast to coast coverage
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- Trust row -- */

export function TrustSection() {
  return (
    <section aria-labelledby="trust-title" className="border-y border-border bg-card">
      <div className="site-container py-16 lg:py-20">
        <Reveal>
          <SectionHeading
            id="trust-title"
            align="center"
            eyebrow="Licensed · Bonded · Insured"
            title="Credentials you can verify."
            description="We are licensed, bonded and insured more than all regulatory requirements. We Promise to Deliver with Assurance of Safety."
          />
        </Reveal>
        <Reveal delay={120}>
          <CredentialsStrip className="mt-12" />
        </Reveal>
      </div>
    </section>
  );
}

/* -------------------------------------------------------- Testimonials -- */

export function TestimonialCarousel() {
  const [index, setIndex] = useState(0);
  const count = testimonials.length;
  const go = useCallback((next: number) => setIndex((next + count) % count), [count]);
  const current = testimonials[index] ?? testimonials[0]!;

  return (
    <section aria-labelledby="testimonials-title" className="bg-background">
      <div className="site-container grid gap-12 py-16 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-24">
        <Reveal>
          <SectionHeading
            id="testimonials-title"
            eyebrow="Why Choose Us"
            title="Testimonials"
            description="We believe in cultivating lasting relationships with our partners is a priority. We act with integrity, honesty and transparency, just see what our partners have to say!"
          />
          <div className="mt-8 flex items-center gap-3">
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous testimonial"
              className="grid size-12 place-items-center rounded-sm border border-border bg-card text-brand transition-colors hover:border-brand hover:bg-brand hover:text-primary-foreground"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next testimonial"
              className="grid size-12 place-items-center rounded-sm border border-border bg-card text-brand transition-colors hover:border-brand hover:bg-brand hover:text-primary-foreground"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
            <div className="ml-3 flex gap-2" role="tablist" aria-label="Choose testimonial">
              {testimonials.map((testimonial, dot) => (
                <button
                  key={testimonial.name}
                  type="button"
                  role="tab"
                  aria-selected={dot === index}
                  aria-label={`Testimonial from ${testimonial.name}`}
                  onClick={() => go(dot)}
                  className={cn(
                    "h-1.5 rounded-full transition-all",
                    dot === index ? "w-8 bg-brand" : "w-3 bg-border hover:bg-brand/40",
                  )}
                />
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <figure
            key={current.name}
            className="surface-dark relative overflow-hidden rounded-sm bg-navy-deep p-8 shadow-card animate-in fade-in slide-in-from-right-3 duration-500 sm:p-12"
            aria-live="polite"
          >
            <div className="diagonal-lines absolute inset-0 opacity-40" aria-hidden="true" />
            <Quote
              className="relative size-12 text-mist"
              fill="currentColor"
              strokeWidth={0}
              aria-hidden="true"
            />
            <blockquote className="relative mt-6 text-xl leading-relaxed text-on-dark sm:text-[1.45rem]">
              “{current.quote}”
            </blockquote>
            <figcaption className="relative mt-8 flex items-center gap-4 border-t border-on-dark/15 pt-6">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-mist font-display text-lg font-bold text-navy-deep">
                {current.name.charAt(0)}
              </span>
              <span>
                <span className="block font-display text-xl font-semibold uppercase tracking-[0.04em] text-on-dark">
                  {current.name}
                </span>
                <span className="block text-sm text-on-dark-muted">{current.role}</span>
              </span>
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}

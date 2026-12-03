import { ArrowRight, ChevronRight, Phone } from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { EMERGENCY_PHONE, SERVICE_REQUEST_URL, type SitePath } from "@/data/site";
import { cn } from "@/lib/utils";

export function ButtonLink({
  to,
  href,
  children,
  variant = "primary",
  className,
}: {
  to?: SitePath;
  href?: string;
  children: ReactNode;
  variant?: "primary" | "outline" | "light" | "dark";
  className?: string;
}) {
  const classes = cn(
    "group inline-flex min-h-12 items-center justify-center gap-5 rounded-sm px-6 py-3 font-display text-sm font-semibold tracking-[0.09em] uppercase transition-colors",
    variant === "primary" && "bg-primary text-primary-foreground hover:bg-primary-hover",
    variant === "outline" && "border border-on-dark/70 bg-transparent text-on-dark hover:border-on-dark hover:bg-on-dark/10",
    variant === "light" && "bg-on-dark text-navy hover:bg-steel",
    variant === "dark" && "bg-navy text-navy-foreground hover:bg-navy-deep",
    className,
  );
  const content = (
    <>
      <span>{children}</span>
      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
    </>
  );

  if (href) {
    const external = href.startsWith("http");
    return (
      <a
        href={href}
        className={classes}
        {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      >
        {content}
      </a>
    );
  }

  return (
    <Link to={to ?? "/"} className={classes}>
      {content}
    </Link>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  dark = false,
  align = "left",
}: {
  eyebrow: string;
  title: string;
  description?: string;
  dark?: boolean;
  align?: "left" | "center";
}) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center")}>
      <p className="eyebrow">{eyebrow}</p>
      <h2
        className={cn(
          "display-title mt-3 text-4xl sm:text-5xl lg:text-6xl",
          dark ? "text-on-dark" : "text-foreground",
        )}
      >
        {title}
      </h2>
      {description ? (
        <p className={cn("mt-5 text-lg", dark ? "text-on-dark-muted" : "text-muted-foreground")}>
          {description}
        </p>
      ) : null}
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  description,
  image,
  current,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  image: string;
  current: string;
}) {
  return (
    <section className="relative isolate flex min-h-[430px] items-end overflow-hidden bg-navy-deep py-16 sm:min-h-[500px] sm:py-20">
      <img
        src={image}
        alt=""
        className="absolute inset-0 -z-20 size-full object-cover"
        loading="eager"
      />
      <div className="hero-overlay absolute inset-0 -z-10" aria-hidden="true" />
      <div className="absolute inset-0 -z-10 bg-navy-deep/25" aria-hidden="true" />
      <div className="site-container">
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-sm text-on-dark-muted">
          <Link to="/" className="transition-colors hover:text-on-dark">
            Home
          </Link>
          <ChevronRight className="size-4" aria-hidden="true" />
          <span aria-current="page" className="text-on-dark">
            {current}
          </span>
        </nav>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="display-title mt-4 max-w-5xl text-5xl text-on-dark sm:text-6xl lg:text-7xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-on-dark-muted sm:text-xl">
            {description}
          </p>
        ) : null}
      </div>
    </section>
  );
}

export function PartnerCta({
  title = "Become a Service Partner",
  text = "Interested in becoming a service partner? Schedule a call with our team today.",
  buttonLabel = "Partner with RAS",
}: {
  title?: string;
  text?: string;
  buttonLabel?: string;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-navy-deep">
      <img
        src="https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/Footer-Img-3.png"
        alt=""
        className="absolute inset-0 -z-20 size-full object-cover opacity-35"
        loading="lazy"
      />
      <div className="absolute inset-0 -z-10 bg-navy-deep/75" aria-hidden="true" />
      <div className="diagonal-lines absolute inset-0 -z-10" aria-hidden="true" />
      <div className="site-container grid gap-8 py-16 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:py-20">
        <div className="min-w-0">
          <p className="eyebrow">One accountable partner</p>
          <h2 className="display-title mt-3 text-4xl text-on-dark sm:text-5xl">{title}</h2>
          <p className="mt-4 max-w-2xl text-lg text-on-dark-muted">{text}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <ButtonLink to="/contact">{buttonLabel}</ButtonLink>
          <ButtonLink href={SERVICE_REQUEST_URL} variant="outline">
            Request service
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

export function EmergencyStrip() {
  return (
    <aside className="bg-primary text-primary-foreground">
      <div className="site-container flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-2xl font-semibold uppercase">24-hour emergency service</p>
          <p className="text-primary-foreground/85">Rapid response when your facility needs it most.</p>
        </div>
        <a
          href="tel:8552180440"
          className="inline-flex shrink-0 items-center gap-3 font-display text-2xl font-semibold hover:underline"
        >
          <Phone className="size-5" aria-hidden="true" />
          {EMERGENCY_PHONE}
        </a>
      </div>
    </aside>
  );
}

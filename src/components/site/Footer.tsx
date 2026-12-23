import { Link } from "@tanstack/react-router";
import { Linkedin, Siren } from "lucide-react";
import { ArrowUpRight, Mail, MapPin, Phone, Star } from "@/components/site/icons";

import {
  CONTACT_EMAIL,
  INFO_EMAIL,
  EMERGENCY_PHONE,
  EMERGENCY_TEL,
  HEADQUARTERS_LINES,
  LINKEDIN_URL,
  MAP_URL,
  OFFICE_PHONE,
  OFFICE_TEL,
  REVIEW_URL,
  SERVICE_REQUEST_URL,
  divisions,
  type SitePath,
} from "@/data/site";
import { coreCapabilities } from "@/data/company";
import { inPlacement, label, shownNumber } from "@/lib/credentials/model";
import { cn } from "@/lib/utils";
import { useCredentials } from "./credentials/context";
import { CredentialText } from "./credentials/parts";
import { AddressText, Email } from "./Shared";

/** Footer link; styles live in styles.css (.footer-link). */
const linkClass = "footer-link";
const headingClass =
  "font-display text-[0.8rem] font-semibold uppercase tracking-[0.2em] text-brand-ink";

const company: { label: string; to?: SitePath; href?: string }[] = [
  { label: "About", to: "/about-us" },
  { label: "Why Choose Us", to: "/why-choose-us" },
  { label: "Divisions", to: "/divisions" },
  { label: "Markets", to: "/markets" },
  { label: "Capabilities", to: "/capabilities" },
  { label: "Careers", to: "/careers" },
  { label: "Blog", to: "/blog" },
  { label: "Contact", to: "/contact" },
];

export function Footer() {
  const year = new Date().getFullYear();
  // License and registration numbers, live from /admin › Credentials (Footer placement).
  const ids = inPlacement(useCredentials().items, "footer").flatMap((item) => {
    const value = shownNumber(item);
    return value ? [{ id: item.id, label: label(item), value, name: item.name }] : [];
  });

  return (
    <footer className="border-t border-border bg-card text-foreground">
      <div className="site-container grid grid-cols-2 gap-x-6 gap-y-9 py-10 sm:gap-x-10 lg:grid-cols-[0.7fr_0.75fr_1.1fr_1.3fr] lg:gap-x-8 lg:py-12 xl:grid-cols-[1.15fr_0.65fr_0.7fr_1.05fr_1.3fr] xl:gap-x-10">
        {/* Brand — a slim row on laptops, a column on wide screens. */}
        <div className="col-span-2 sm:col-span-1 lg:col-span-4 lg:flex lg:items-center lg:gap-10 lg:border-b lg:border-border lg:pb-8 xl:col-span-1 xl:block xl:border-0 xl:pb-0">
          <Link to="/" aria-label="Right Angle Solutions home" className="inline-block shrink-0">
            <img
              src="/brand/ras-logo.svg"
              alt="RAS — Right Angle Solutions"
              width={176}
              height={87}
              className="h-14 w-auto"
              loading="lazy"
            />
          </Link>
          <CredentialText
            className="mt-4 max-w-sm text-[0.92rem] leading-relaxed text-muted-foreground lg:mt-0 lg:max-w-xl lg:flex-1 xl:mt-4 xl:max-w-sm"
            text="Integrated construction, technical services, and workforce solutions for the most demanding commercial, industrial, and government organizations. Right Angle Solutions, Inc. is headquartered in Anaheim, California. RAS is an {{mbe_name}}. Licensed under {{cslb}}. Registered for federal work with {{sam_ids}}."
          />
          <div className="mt-5 flex items-center gap-3 lg:mt-0 xl:mt-5">
            <a
              href={SERVICE_REQUEST_URL}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex min-h-11 items-center gap-2.5 rounded-sm bg-brand px-5 font-display text-[0.82rem] font-semibold uppercase tracking-[0.14em] text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              Request service
              <ArrowUpRight
                className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>
            {LINKEDIN_URL ? (
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noreferrer"
                aria-label="Right Angle Solutions on LinkedIn"
                className="grid size-11 shrink-0 place-items-center rounded-sm border border-border text-brand transition-colors hover:border-brand hover:bg-brand hover:text-primary-foreground"
              >
                <Linkedin
                  className="size-5"
                  fill="currentColor"
                  strokeWidth={0}
                  aria-hidden="true"
                />
              </a>
            ) : null}
          </div>
        </div>

        {/* Contact — high on phones, last column on desktop. */}
        <address className="col-span-2 not-italic sm:col-span-1 lg:order-last">
          <h2 className={headingClass}>Contact</h2>
          <ul className="mt-3 space-y-1.5">
            <li>
              <a href={EMERGENCY_TEL} className="group flex items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-safety-red text-white transition-colors group-hover:bg-safety-red-hover">
                  <Siren className="size-4" aria-hidden="true" />
                </span>
                <span className="leading-tight">
                  <span className="block font-display text-[0.78rem] font-semibold uppercase tracking-[0.18em] text-safety-red">
                    24/7 Emergency
                  </span>
                  <span className="font-display text-[1.1rem] font-semibold tracking-[0.02em] text-safety-red group-hover:text-safety-red-hover">
                    {EMERGENCY_PHONE}
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={OFFICE_TEL} className="group flex items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mist-soft text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                  <Phone className="size-4" aria-hidden="true" />
                </span>
                <span className="leading-tight">
                  <span className="block font-display text-[0.78rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    Office
                  </span>
                  <span className="font-display text-[1.1rem] font-semibold tracking-[0.02em] text-brand-ink group-hover:text-brand">
                    {OFFICE_PHONE}
                  </span>
                </span>
              </a>
            </li>
            {[CONTACT_EMAIL, INFO_EMAIL].map((address) => (
              <li key={address}>
                <a href={`mailto:${address}`} className={cn(linkClass, "gap-3 text-[0.875rem]")}>
                  <Mail className="size-4 shrink-0 text-brand" aria-hidden="true" />
                  <Email address={address} />
                </a>
              </li>
            ))}
            <li>
              <a
                href={MAP_URL}
                target="_blank"
                rel="noreferrer"
                className="flex items-start gap-3 text-[0.875rem] leading-snug text-muted-foreground transition-colors hover:text-brand"
              >
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
                <AddressText lines={HEADQUARTERS_LINES} />
              </a>
            </li>
          </ul>
        </address>

        <nav aria-label="Company">
          <h2 className={headingClass}>Company</h2>
          <ul className="mt-2">
            {company.map((item) => (
              <li key={item.label}>
                {item.href ? (
                  <a href={item.href} target="_blank" rel="noreferrer" className={linkClass}>
                    {item.label}
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <Link to={item.to!} className={linkClass}>
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Divisions">
          <h2 className={headingClass}>Divisions</h2>
          <ul className="mt-2">
            {divisions.map((division) => (
              <li key={division.path}>
                <Link to={division.path} className={cn(linkClass, "gap-2.5")}>
                  <img
                    src={division.icon.dark}
                    alt=""
                    width={36}
                    height={50}
                    className="h-[1.05rem] w-4 shrink-0 object-contain"
                  />
                  {division.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Capabilities" className="col-span-2 lg:col-span-1">
          <h2 className={headingClass}>Capabilities</h2>
          <ul className="mt-2 sm:columns-2 sm:gap-x-10 lg:columns-1">
            {coreCapabilities.map((capability) => (
              <li key={capability.id} className="break-inside-avoid">
                <Link to={capability.path} className={linkClass}>
                  {capability.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-border">
        <div className="site-container flex flex-col gap-4 py-6 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div className="flex flex-col gap-2 text-sm text-muted-foreground">
            <p>©{year} Right Angle Solutions. All rights reserved.</p>
            {ids.length ? (
              <ul
                className="flex flex-wrap gap-x-5 gap-y-1 font-display text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground"
                aria-label="Licenses and registrations"
              >
                {ids.map((id) => (
                  <li key={id.id} className="whitespace-nowrap" title={id.name}>
                    {id.label} <span className="text-brand-ink">{id.value}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <nav
            aria-label="Legal"
            className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground"
          >
            <Link
              to="/privacy-policy"
              className="inline-flex min-h-8 items-center hover:text-brand"
            >
              Privacy
            </Link>
            <Link
              to="/terms-conditions"
              className="inline-flex min-h-8 items-center hover:text-brand"
            >
              Terms
            </Link>
            <Link to="/accessibility" className="inline-flex min-h-8 items-center hover:text-brand">
              Accessibility
            </Link>
            <Link to="/site-map" className="inline-flex min-h-8 items-center hover:text-brand">
              Site map
            </Link>
            <a
              href={REVIEW_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-8 items-center gap-1.5 hover:text-brand"
            >
              <Star
                className="size-3.5 fill-current text-brand"
                strokeWidth={0}
                aria-hidden="true"
              />
              Leave a review
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}

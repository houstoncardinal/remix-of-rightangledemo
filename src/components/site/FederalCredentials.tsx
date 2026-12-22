/**
 * Federal readiness, straight from the RAS capability statement:
 * "Why federal clients choose RAS", "Certifications & compliance" and
 * "Additional government registrations", plus the UEI / CAGE identifiers.
 *
 * - variant "full": all three blocks on a navy band (government markets).
 * - variant "compact": certifications + registrations on a light band
 *   (capability pages, contact, anywhere federal work is mentioned).
 *
 * Everything reads from @/data/company, so one edit updates every page.
 */
import {
  Award,
  Biohazard,
  Check,
  Cylinder,
  HardHat,
  HeartPulse,
  IdCard,
  Landmark,
  Siren,
  type LucideIcon,
} from "lucide-react";

import {
  companyInfo,
  credentialNames,
  federalReasons,
  governmentRegistrations,
} from "@/data/company";
import { registrations as regulatory } from "@/data/site";
import { cn } from "@/lib/utils";
import { BandHeading } from "./Landing";
import { Reveal } from "./Shared";

/** Icon + two-line label for each credential, in capability-statement order. */
const CREDENTIAL_ICONS: Record<(typeof credentialNames)[number], LucideIcon> = {
  "NMSDC MBE Certified": Award,
  "OSHA 10 & 30": HardHat,
  "HAZWOPER 40": Biohazard,
  "Confined Space": Cylinder,
  "TWIC Credential Holders": IdCard,
  "CPR / First Aid AED": HeartPulse,
  "FEMA Incident Management Training": Siren,
};

/** Federal identifiers, then the regulatory and licensing numbers (CSLB, DOT, EPA, MC). */
const identifiers = [
  { label: "UEI", value: companyInfo.uei },
  { label: "CAGE", value: companyInfo.cage },
  { label: "SAM", value: companyInfo.sam },
  { label: "CMMC", value: companyInfo.cmmc },
  ...regulatory,
];

export function FederalCredentials({
  variant = "compact",
  id = "federal-credentials",
  eyebrow,
  title,
  lead,
  className,
}: {
  variant?: "full" | "compact";
  id?: string;
  eyebrow?: string;
  title?: string;
  lead?: string;
  className?: string;
}) {
  const full = variant === "full";
  const titleId = `${id}-title`;
  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className={cn(
        "scroll-mt-28",
        full ? "surface-dark relative isolate overflow-hidden bg-navy-deep" : "bg-tint",
        className,
      )}
    >
      {full ? (
        <div className="diagonal-lines absolute inset-0 -z-10 opacity-[0.12]" aria-hidden="true" />
      ) : null}
      <div className="site-container py-10 sm:py-12 lg:py-16">
        <BandHeading
          id={titleId}
          dark={full}
          eyebrow={eyebrow ?? (full ? "Federal & government" : "Certified & registered")}
          title={title ?? (full ? "Why federal clients choose RAS." : "Contract-ready.")}
          lead={
            lead ??
            "Certified crews and active federal registrations—everything contracting officers and prime contractors verify before award."
          }
        />

        <div
          className={cn(
            "mt-8 grid gap-5 lg:mt-10",
            full && "lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-8",
          )}
        >
          {/* Why federal clients choose RAS */}
          {full ? (
            <Reveal className="flex flex-col rounded-lg border border-on-dark/12 bg-on-dark/[0.04] p-5 sm:p-6">
              <h3 className="font-display text-[0.8rem] font-semibold uppercase tracking-[0.22em] text-mist">
                What sets RAS apart
              </h3>
              <ul className="mt-3 grid flex-1 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-1 lg:grid-rows-8">
                {federalReasons.map((reason) => (
                  <li
                    key={reason}
                    className="flex items-start gap-3 border-t border-on-dark/10 py-3 first:border-t-0 sm:[&:nth-child(2)]:border-t-0 lg:items-center lg:[&:nth-child(2)]:border-t"
                  >
                    <span
                      className="mt-px grid size-5 shrink-0 place-items-center rounded-full bg-mist text-navy-deep"
                      aria-hidden="true"
                    >
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    <span className="font-display text-[0.98rem] font-semibold uppercase leading-snug tracking-[0.04em] text-on-dark">
                      {reason}
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>
          ) : null}

          <Reveal
            delay={full ? 90 : 0}
            className={cn(
              "overflow-hidden rounded-lg border",
              full ? "border-on-dark/12 bg-white" : "border-border bg-white shadow-card",
            )}
          >
            {/* Certifications & compliance */}
            <div className="p-5 sm:p-6">
              <h3 className="font-display text-[0.8rem] font-semibold uppercase tracking-[0.22em] text-brand">
                Certifications &amp; compliance
              </h3>
              <ul
                className={cn(
                  "mt-4 grid grid-cols-2 gap-2 min-[480px]:grid-cols-3 sm:grid-cols-4",
                  full ? "xl:grid-cols-4" : "lg:grid-cols-7",
                )}
              >
                {credentialNames.map((name, index) => {
                  const Icon = CREDENTIAL_ICONS[name];
                  return (
                    <li
                      key={name}
                      className={cn(
                        "flex flex-col items-center gap-2 rounded-md border border-border bg-tint px-2 py-3.5 text-center",
                        // The 7th tile fills out the last row (2, 3 and 4 columns).
                        index === credentialNames.length - 1 &&
                          "max-[479px]:col-span-2 min-[480px]:max-sm:col-span-3 sm:col-span-2",
                        index === credentialNames.length - 1 && !full && "lg:col-span-1",
                      )}
                    >
                      <span className="grid size-11 place-items-center rounded-full bg-navy-deep text-white">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <span className="font-display text-[0.8rem] font-semibold uppercase leading-tight tracking-[0.06em] text-brand-ink">
                        {name === "FEMA Incident Management Training"
                          ? "FEMA Incident Mgmt Training"
                          : name}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Additional government registrations */}
            <div className="border-t border-border bg-tint/60 p-5 sm:p-6">
              <h3 className="font-display text-[0.8rem] font-semibold uppercase tracking-[0.22em] text-brand">
                Additional government registrations
              </h3>
              <ul
                className={cn(
                  "mt-3 grid gap-x-5 gap-y-2.5 sm:grid-cols-2",
                  full ? "xl:grid-cols-3" : "lg:grid-cols-5",
                )}
              >
                {governmentRegistrations.map((registration) => (
                  <li
                    key={registration}
                    className="flex items-center gap-2.5 font-display text-[0.92rem] font-semibold uppercase leading-snug tracking-[0.04em] text-brand-ink"
                  >
                    <span
                      className="grid size-5 shrink-0 place-items-center rounded-full bg-brand text-white"
                      aria-hidden="true"
                    >
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    {registration}
                  </li>
                ))}
              </ul>
              <dl className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
                {identifiers.map((item) => (
                  <div
                    key={item.label}
                    className="inline-flex items-baseline gap-2 rounded-sm border border-border bg-white px-3 py-1.5"
                  >
                    <dt className="font-display text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-[#5d6b84]">
                      {item.label}
                    </dt>
                    <dd className="font-display text-[0.92rem] font-bold tracking-[0.04em] text-brand-ink">
                      {item.value}
                    </dd>
                  </div>
                ))}
                <div className="inline-flex items-center gap-2 rounded-sm border border-border bg-white px-3 py-1.5">
                  <dt className="sr-only">Business classification</dt>
                  <Landmark className="size-3.5 text-brand" aria-hidden="true" />
                  <dd className="font-display text-[0.85rem] font-semibold uppercase tracking-[0.06em] text-brand-ink">
                    {companyInfo.classification}
                  </dd>
                </div>
              </dl>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

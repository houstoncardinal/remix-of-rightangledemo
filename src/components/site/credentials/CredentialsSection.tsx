/**
 * Why Choose Us › Credentials & Compliance (id="credentials"): the one place
 * procurement and safety teams find every license, registration, training and
 * NAICS code. Everything is live from /admin › Credentials: featured cards,
 * counts, and five groups (tabs on desktop, an accordion on phones). Empty
 * groups are left out; nothing here is typed in by hand.
 */
import { ChevronDown, ShieldCheck } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import {
  credentialStats,
  featured,
  inPlacement,
  label,
  shownNumber,
  type PublicCredential,
} from "@/lib/credentials/model";
import { cn } from "@/lib/utils";
import { ButtonLink, Reveal } from "../Shared";
import { useCredentials } from "./context";
import {
  CopyValue,
  CredentialBadgeStrip,
  CredentialIcon,
  CredentialStat,
  LicenseTable,
  NaicsList,
  RegistrationNumbers,
} from "./parts";

type Group = { id: string; label: string; items: PublicCredential[]; body: ReactNode };

export function CredentialsSection() {
  const { items, status } = useCredentials();
  const top = featured(items, 6);
  const stats = credentialStats(items);

  const government = inPlacement(items, "wcu_government");
  const licenses = inPlacement(items, "wcu_licenses");
  const safety = inPlacement(items, "wcu_safety");
  const naics = inPlacement(items, "wcu_naics");
  const identifiers = inPlacement(items, "wcu_identifiers");

  const groups: Group[] = [
    {
      id: "government",
      label: "Government Ready",
      items: government,
      body: <RegistrationNumbers items={government} />,
    },
    {
      id: "licenses",
      label: "Licenses & Registrations",
      items: licenses,
      body: <LicensesPanel items={licenses} />,
    },
    {
      id: "safety",
      label: "Safety & Training",
      items: safety,
      body: <SafetyPanel items={safety} />,
    },
    {
      id: "naics",
      label: "NAICS Codes",
      items: naics,
      body: <NaicsList items={naics} />,
    },
    {
      id: "identifiers",
      label: "Certifications & Identifiers",
      items: identifiers,
      body: <RegistrationNumbers items={identifiers} />,
    },
  ].filter((group) => group.items.length);

  const empty = !items.length;

  return (
    <section
      id="credentials"
      aria-labelledby="credentials-title"
      className="surface-dark relative isolate scroll-mt-28 overflow-hidden bg-navy-deep"
    >
      <div className="diagonal-lines absolute inset-0 -z-10 opacity-[0.1]" aria-hidden="true" />
      <div className="site-container py-12 sm:py-14 lg:py-20">
        <Reveal className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
          <div>
            <p className="eyebrow tracking-[0.24em]">Credentials &amp; Compliance</p>
            <h2
              id="credentials-title"
              className="display-title mt-2 text-[2.3rem] leading-[0.95] text-on-dark sm:text-[3.1rem] lg:text-[3.5rem]"
            >
              Licensed. Registered. Trained. Ready to perform.
            </h2>
            <p className="mt-4 max-w-xl text-[1.05rem] leading-relaxed text-on-dark-muted">
              The licenses, registrations and training that procurement and safety teams look for,
              all in one place.
            </p>
          </div>
          {!empty ? (
            <dl className="grid grid-cols-3 gap-4 border-t border-white/15 pt-5 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
              <CredentialStat
                tone="dark"
                value={stats.states}
                label={
                  stats.states === 1
                    ? "State with a license or registration"
                    : "States with licenses or registrations"
                }
              />
              <CredentialStat
                tone="dark"
                value={stats.naics}
                label={stats.naics === 1 ? "NAICS code" : "NAICS codes"}
              />
              <CredentialStat
                tone="dark"
                value={stats.training}
                label={stats.training === 1 ? "Safety training" : "Safety trainings"}
              />
            </dl>
          ) : null}
        </Reveal>

        {empty ? (
          <Unavailable status={status} />
        ) : (
          <>
            {top.length ? <FeaturedRow items={top} /> : null}
            {groups.length ? <Groups groups={groups} /> : null}
          </>
        )}

        <div className="mt-10 flex flex-col gap-5 border-t border-white/12 pt-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-3">
            <ButtonLink to="/contact" hash="enquiry">
              Request our credentials
            </ButtonLink>
            <ButtonLink to="/contact" variant="outline">
              Start a government or commercial project
            </ButtonLink>
          </div>
          {!empty ? (
            <p className="max-w-md text-[0.82rem] leading-relaxed text-on-dark-muted">
              Numbers are listed for reference. Each credential can be confirmed with the agency or
              organization that issued it; listing one doesn’t imply endorsement by that agency.
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------- Featured row -- */

function FeaturedRow({ items }: { items: PublicCredential[] }) {
  return (
    <ul
      className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-6"
      aria-label="Featured credentials"
    >
      {items.map((item, index) => {
        const number = shownNumber(item);
        return (
          <Reveal as="li" key={item.id} delay={index * 50} className="min-w-0">
            <div className="flex h-full flex-col rounded-lg border border-white/12 bg-white/[0.05] p-4 transition-colors hover:border-white/25 sm:p-5">
              <span className="grid size-10 place-items-center rounded-md bg-white/10 text-mist">
                <CredentialIcon name={item.icon} className="size-5" />
              </span>
              <p className="mt-4 font-display text-[1.1rem] font-bold uppercase leading-[1.05] tracking-[0.03em] text-white sm:text-[1.2rem]">
                {label(item)}
              </p>
              {number ? (
                <p className="mt-1.5 font-display text-[1.05rem] font-semibold tracking-[0.05em] text-on-dark">
                  <CopyValue value={number} label={label(item)} tone="dark" />
                </p>
              ) : null}
              {item.issuer && item.issuer !== label(item) ? (
                <p className="mt-1.5 line-clamp-2 text-[0.8rem] leading-snug text-on-dark-muted">
                  {item.issuer}
                </p>
              ) : null}
            </div>
          </Reveal>
        );
      })}
    </ul>
  );
}

/* --------------------------------------------------------------- Groups -- */

/**
 * Tabs from md up, an accordion below. Every panel is in the HTML (search
 * engines and screen readers get all of it); CSS shows the active one.
 */
function Groups({ groups }: { groups: Group[] }) {
  const base = useId();
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]));
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = Math.min(active, groups.length - 1);

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = groups.length - 1;
    const next =
      event.key === "ArrowRight"
        ? index === last
          ? 0
          : index + 1
        : event.key === "ArrowLeft"
          ? index === 0
            ? last
            : index - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="mt-10">
      <div
        role="tablist"
        aria-label="Credential groups"
        className="hidden gap-1 border-b border-white/15 md:flex"
      >
        {groups.map((group, index) => (
          <button
            key={group.id}
            ref={(node) => {
              tabs.current[index] = node;
            }}
            id={`${base}-tab-${group.id}`}
            type="button"
            role="tab"
            aria-selected={current === index}
            aria-controls={`${base}-panel-${group.id}`}
            tabIndex={current === index ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              "relative -mb-px flex items-center gap-2 border-b-2 px-4 py-3 font-display text-[0.92rem] font-semibold uppercase tracking-[0.08em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mist lg:px-5",
              current === index
                ? "border-white text-white"
                : "border-transparent text-on-dark-muted hover:text-white",
            )}
          >
            {group.label}
            <span
              className={cn(
                "rounded-full px-1.5 py-px font-sans text-[0.7rem] font-semibold tabular-nums tracking-normal",
                current === index ? "bg-white text-navy-deep" : "bg-white/10 text-on-dark-muted",
              )}
            >
              {group.items.length}
            </span>
          </button>
        ))}
      </div>

      <div className="space-y-3 md:mt-6 md:space-y-0">
        {groups.map((group, index) => {
          const expanded = open.has(index);
          return (
            <div key={group.id} className="md:contents">
              <h3 className="md:hidden">
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={`${base}-panel-${group.id}`}
                  onClick={() =>
                    setOpen((previous) => {
                      const next = new Set(previous);
                      if (next.has(index)) next.delete(index);
                      else next.add(index);
                      return next;
                    })
                  }
                  className={cn(
                    "flex min-h-14 w-full items-center justify-between gap-3 rounded-lg border px-4 text-left font-display text-[1rem] font-semibold uppercase tracking-[0.06em] text-white transition-colors",
                    expanded
                      ? "border-white/30 bg-white/[0.08]"
                      : "border-white/12 bg-white/[0.03]",
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    {group.label}
                    <span className="rounded-full bg-white/10 px-1.5 py-px font-sans text-[0.7rem] tabular-nums tracking-normal text-on-dark-muted">
                      {group.items.length}
                    </span>
                  </span>
                  <ChevronDown
                    className={cn(
                      "size-5 shrink-0 text-mist transition-transform motion-reduce:transition-none",
                      expanded && "rotate-180",
                    )}
                    aria-hidden="true"
                  />
                </button>
              </h3>
              <div
                id={`${base}-panel-${group.id}`}
                role="tabpanel"
                aria-labelledby={`${base}-tab-${group.id}`}
                aria-label={group.label}
                tabIndex={0}
                className={cn(
                  "surface-light rounded-xl bg-white p-4 text-brand-ink shadow-2xl shadow-black/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mist sm:p-6 lg:p-8",
                  expanded ? "mt-2 block" : "hidden",
                  current === index ? "md:mt-0 md:block" : "md:hidden",
                )}
              >
                {group.body}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- Panels -- */

function LicensesPanel({ items }: { items: PublicCredential[] }) {
  const coverage = items.filter((item) => item.category === "coverage");
  const rest = items.filter((item) => item.category !== "coverage");
  return (
    <div className="space-y-6">
      {coverage.length ? (
        <p className="flex items-center gap-2.5 rounded-lg bg-tint px-4 py-3 font-display text-[1rem] font-semibold uppercase tracking-[0.06em] text-brand-ink">
          <ShieldCheck className="size-5 shrink-0 text-brand" aria-hidden="true" />
          {coverage.map((item) => item.name).join(" · ")}
        </p>
      ) : null}
      <LicenseTable items={rest} />
    </div>
  );
}

function SafetyPanel({ items }: { items: PublicCredential[] }) {
  const training = items.filter((item) => item.category !== "membership");
  const memberships = items.filter((item) => item.category === "membership");
  return (
    <div className="space-y-7">
      {training.length ? (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {training.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-3.5 rounded-lg border border-border bg-card px-4 py-3.5"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-md bg-mist-soft text-brand">
                <CredentialIcon name={item.icon} className="size-5" />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-[1.02rem] font-bold uppercase leading-tight tracking-[0.03em] text-brand-ink">
                  {item.name}
                </span>
                {item.description ? (
                  <span className="mt-0.5 block text-[0.84rem] leading-snug text-muted-foreground">
                    {item.description}
                  </span>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {memberships.length ? (
        <div>
          <h4 className="font-display text-[0.78rem] font-semibold uppercase tracking-[0.2em] text-brand">
            Memberships
          </h4>
          <CredentialBadgeStrip items={memberships} className="mt-3" />
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[0.88rem] text-muted-foreground">
            {memberships.map((item) => (
              <li key={item.id}>{item.name}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

/* ---------------------------------------------------------- Unavailable -- */

function Unavailable({ status }: { status: string }) {
  return (
    <div className="mt-10 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-8 text-center sm:px-8">
      <p className="mx-auto max-w-xl text-[1.02rem] leading-relaxed text-on-dark">
        {status === "unavailable"
          ? "Our credential details are being updated. Ask us for our current licenses, registrations and certifications and we’ll send them right away."
          : "Ask us for our current licenses, registrations and certifications."}
      </p>
    </div>
  );
}

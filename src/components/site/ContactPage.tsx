import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  Check,
  CheckCircle2,
  Earth,
  ClipboardCheck,
  Handshake,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  Send,
  Siren,
  Landmark,
} from "lucide-react";

import {
  contact,
  contactForm,
  fieldOffices,
  servedStates,
  offices,
  serviceRegions,
} from "@/data/content";
import { US_MAP_VIEWBOX, officePins, usStates } from "@/data/us-map";
import {
  CAREERS_URL,
  CSLB_LICENSE,
  CONTACT_EMAIL,
  EMERGENCY_PHONE,
  EMERGENCY_TEL,
  OFFICE_PHONE,
  OFFICE_TEL,
  SERVICE_REQUEST_URL,
  divisions,
} from "@/data/site";
import { cn } from "@/lib/utils";
import { companyInfo } from "@/data/company";
import { submitContactForm } from "@/lib/admin-api";
import { notifyByEmail } from "@/lib/notify";
import { Anchor, HeaderRow, SectionNav } from "./Enterprise";
import { ButtonLink, ContactText, Email, Reveal, TrustBadges } from "./Shared";

const labels = contactForm.fields;

/** How soon the work is needed — the first option routes to the 24/7 line. */
const TIMELINES = ["Emergency — now", "Within 30 days", "1–3 months", "Planning ahead"];
const interestOptions = [
  ...divisions.map((division) => division.title),
  "Becoming a Service Partner",
  "Other",
];

/** Hand-placed label nudges for states whose centroid sits awkwardly. */
const LABEL_NUDGE: Record<string, [number, number]> = {
  FL: [14, 8],
  LA: [-10, -2],
  KY: [6, 2],
  MD: [12, -8],
  ID: [-2, 14],
  CA: [-6, 6],
  MI: [8, 14],
  VA: [6, 2],
};

const stateName = (code: string) => usStates.find((state) => state.code === code)?.name ?? code;
const stateCenter = (code: string) => usStates.find((state) => state.code === code)?.c;

/** The region a state belongs to (California → West; the HQ is its own entry). */
const regionForState = (code: string) =>
  serviceRegions.findIndex((region) => region.id !== "corporate" && region.states.includes(code));
const regionForOffice = (name: string) =>
  serviceRegions.findIndex((region) => region.offices.includes(name));

/** A gentle arc between two points, bowed upward (for network lines). */
const arcPath = ([x1, y1]: [number, number], [x2, y2]: [number, number], bow = 0.22) => {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dist = Math.hypot(x2 - x1, y2 - y1);
  return `M${x1},${y1} Q${mx},${my - dist * bow} ${x2},${y2}`;
};

/** Far corners of the country, to show crews deploying beyond the regions. */
const REACH = ["AK", "HI", "ME", "MN", "NY", "MI", "AZ", "OK"];

type MapView = "regions" | "nationwide";

/**
 * Interactive coverage map in two views:
 * - Regions: the 20 states our regional teams serve (the selected region
 *   brighter), with network lines from headquarters to each field office.
 * - Nationwide: every state, Alaska and Hawaii included, as deployable
 *   territory, with lines from headquarters reaching the far corners.
 * Hover a state for its name and coverage; select a state, pin or region to
 * bring up its details. Shapes come from U.S. Census boundaries.
 */
function CoverageMap({
  view,
  regionIndex,
  onSelectRegion,
  hoveredState,
  onHoverState,
}: {
  view: MapView;
  regionIndex: number;
  onSelectRegion: (index: number) => void;
  hoveredState: string | null;
  onHoverState: (code: string | null) => void;
}) {
  const served = new Set(servedStates);
  const region = serviceRegions[regionIndex];
  const selectedStates = new Set(view === "regions" ? (region?.states ?? []) : []);
  const selectedOffices = new Set(region?.offices ?? []);
  const hovered = usStates.find((state) => state.code === hoveredState);
  const hoveredRegion = hovered ? serviceRegions[regionForState(hovered.code)] : undefined;
  const [vbW, vbH] = US_MAP_VIEWBOX.split(" ").slice(2).map(Number) as [number, number];
  const hq = officePins["Anaheim"]!;
  const network =
    view === "regions"
      ? offices
          .slice(1)
          .map((item) => officePins[item.city])
          .filter((pin): pin is [number, number] => Boolean(pin))
      : REACH.map(stateCenter).filter((pin): pin is [number, number] => Boolean(pin));

  return (
    <div className="relative">
      <svg
        viewBox={US_MAP_VIEWBOX}
        className="block h-auto w-full"
        role="img"
        aria-label={
          view === "regions"
            ? `Map: RAS regional teams serve ${servedStates.length} states across five regions from ${offices.length} offices`
            : "Map: RAS deploys crews to every U.S. state, plus OCONUS"
        }
      >
        <defs>
          <radialGradient id="map-glow" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#5b7fc4" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#5b7fc4" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="0" y="0" width={vbW} height={vbH} fill="url(#map-glow)" />

        {usStates.map((state) => {
          const isServed = served.has(state.code);
          const isSelected = selectedStates.has(state.code);
          const isHovered = state.code === hoveredState;
          const fill =
            view === "nationwide"
              ? isHovered
                ? "fill-[#8fb0ee]"
                : "fill-[#5276bb]"
              : isHovered
                ? "fill-[#9bb6ea]"
                : isSelected
                  ? "fill-[#7d9fe0]"
                  : isServed
                    ? "fill-[#46679f]"
                    : "fill-[#253a63]";
          return (
            <path
              key={state.code}
              d={state.d}
              onMouseEnter={() => onHoverState(state.code)}
              onMouseLeave={() => onHoverState(null)}
              onClick={isServed ? () => onSelectRegion(regionForState(state.code)) : undefined}
              className={cn(
                "stroke-navy-deep transition-[fill] duration-300 [stroke-width:1.1]",
                fill,
                isServed && "cursor-pointer",
              )}
            >
              <title>
                {`${state.name} — ${isServed ? `${serviceRegions[regionForState(state.code)]?.short ?? ""} region` : "nationwide deployment"}`}
              </title>
            </path>
          );
        })}

        {/* Network lines from headquarters */}
        <g key={view} className="pointer-events-none">
          {network.map((pin, index) => (
            <path
              key={`${pin[0]}-${pin[1]}`}
              d={arcPath(hq, pin, view === "nationwide" ? 0.18 : 0.24)}
              className="map-arc fill-none stroke-white/55 [stroke-width:1.4]"
              style={{ animationDelay: `${index * 120}ms` }}
            />
          ))}
          {view === "nationwide"
            ? network.map((pin) => (
                <circle
                  key={`dot-${pin[0]}`}
                  cx={pin[0]}
                  cy={pin[1]}
                  r="3.2"
                  className="fill-white/85"
                />
              ))
            : null}
        </g>

        {/* Labels for the selected region only — the rest stays clean. */}
        {usStates
          .filter((state) => selectedStates.has(state.code))
          .map((state) => {
            const [dx, dy] = LABEL_NUDGE[state.code] ?? [0, 0];
            return (
              <text
                key={state.code}
                x={state.c[0] + dx}
                y={state.c[1] + dy}
                textAnchor="middle"
                dominantBaseline="middle"
                className="pointer-events-none select-none fill-navy-deep font-display text-[11px] font-bold tracking-[0.06em]"
              >
                {state.code}
              </text>
            );
          })}

        {/* Offices */}
        {offices.map((item) => {
          const pin = officePins[item.city];
          if (!pin) return null;
          const active = view === "regions" && selectedOffices.has(item.name);
          const corporate = item.name === "Corporate Office";
          return (
            <g
              key={item.name}
              transform={`translate(${pin[0]} ${pin[1]})`}
              role="button"
              tabIndex={0}
              aria-label={`${item.city}, ${item.state} — ${item.region}`}
              aria-pressed={active}
              onClick={() => onSelectRegion(regionForOffice(item.name))}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelectRegion(regionForOffice(item.name));
                }
              }}
              className="cursor-pointer outline-none [&:focus-visible_.ring]:stroke-white"
            >
              {active || (corporate && view === "nationwide") ? (
                <circle
                  r="16"
                  className="animate-ping fill-safety-red/40 [animation-duration:2.2s] motion-reduce:hidden"
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                />
              ) : null}
              <circle
                r="14"
                className="ring fill-transparent stroke-transparent [stroke-width:2]"
              />
              {corporate ? (
                <rect
                  x="-8"
                  y="-8"
                  width="16"
                  height="16"
                  rx="3"
                  className="fill-safety-red stroke-white [stroke-width:2.5]"
                />
              ) : (
                <circle r="6.5" className="fill-safety-red stroke-white [stroke-width:2.5]" />
              )}
              {active ? (
                <g transform={`translate(0 ${pin[1] < 90 ? 30 : -22})`}>
                  <rect
                    x={-(item.city.length * 4.4 + 26)}
                    y="-12"
                    width={item.city.length * 8.8 + 52}
                    height="24"
                    rx="4"
                    className="fill-white"
                  />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="fill-navy-deep font-display text-[12px] font-semibold uppercase tracking-[0.08em]"
                  >
                    {item.city}, {item.state}
                  </text>
                </g>
              ) : null}
            </g>
          );
        })}
      </svg>

      {hovered ? (
        <span
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md bg-white px-2.5 py-1.5 font-display text-[0.78rem] font-semibold uppercase tracking-[0.1em] text-navy-deep shadow-card"
          style={{
            left: `${(hovered.c[0] / vbW) * 100}%`,
            top: `calc(${(hovered.c[1] / vbH) * 100}% - 0.75rem)`,
          }}
        >
          {hovered.name}
          <span className="ml-1.5 text-brand/70">
            {hoveredRegion ? `· ${hoveredRegion.short} region` : "· Nationwide deployment"}
          </span>
        </span>
      ) : null}
    </div>
  );
}

export function ContactPage() {
  const poc = companyInfo.pointOfContact;
  const [sent, setSent] = useState<false | "saved" | "mailto">(false);
  const [sending, setSending] = useState(false);
  const [interests, setInterests] = useState<string[]>([]);
  const [timeline, setTimeline] = useState("");
  const [sentSummary, setSentSummary] = useState<{
    firstName: string;
    interest: string;
    business: string;
  } | null>(null);
  const [interestError, setInterestError] = useState(false);
  const toggleInterest = (option: string) => {
    setInterestError(false);
    setInterests((current) =>
      current.includes(option)
        ? current.filter((item) => item !== option)
        : // Keep the published order, however they were picked.
          interestOptions.filter((item) => item === option || current.includes(item)),
    );
  };
  /** The headquarters (0) or one of the five regional offices. */
  const [regionIndex, setRegionIndex] = useState(0);
  /** Map view: the regional teams, or the full nationwide reach. */
  const [mapView, setMapView] = useState<MapView>("regions");
  const region = serviceRegions[regionIndex] ?? serviceRegions[0]!;
  const regionOffices = region.offices
    .map((name) => offices.find((item) => item.name === name))
    .filter((item): item is (typeof offices)[number] => Boolean(item));
  /** The option a visitor arrived for (e.g. "Partner with RAS"), shown above the form. */
  const [prefilled, setPrefilled] = useState<string | null>(null);
  /** A served state highlighted from the map, the directory or the state chips. */
  const [hoveredState, setHoveredState] = useState<string | null>(null);

  // "#partner" or "#interest-<division>" (from anywhere on the site, or the
  // "How can we help" cards below) ticks that option and brings up the form.
  useEffect(() => {
    const apply = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      const option =
        hash === "partner"
          ? "Becoming a Service Partner"
          : hash.startsWith("interest-")
            ? divisions.find((division) => division.slug === hash.slice(9))?.title
            : undefined;
      if (!option) return;
      setSent(false);
      setInterestError(false);
      setPrefilled(option);
      setInterests((current) =>
        current.includes(option)
          ? current
          : interestOptions.filter((item) => item === option || current.includes(item)),
      );
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}#enquiry`,
      );
      window.requestAnimationFrame(() =>
        document.getElementById("enquiry")?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!interests.length) {
      setInterestError(true);
      form.querySelector<HTMLElement>("#interest-group")?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      return;
    }
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    const interest = interests.join(", ");
    const fields = {
      firstName: value("firstName"),
      lastName: value("lastName"),
      email: value("email"),
      phone: value("phone"),
      business: value("business"),
      location: value("location"),
      interest,
      timeline,
      message: value("message"),
    };
    setSending(true);
    try {
      // Saved to the RAS Command Center (/admin) and turned into a lead.
      await submitContactForm({
        data: { ...fields, page: window.location.pathname, website: value("website") },
      });
      setSentSummary({ firstName: fields.firstName, interest, business: fields.business });
      setSent("saved");
      setTimeline("");
      setInterests([]);
      setPrefilled(null);
      // Email the RAS team (Netlify Forms notification); the dashboard already has it.
      if (!value("website")) void notifyByEmail("website-request", fields);
    } catch {
      // If the server can't be reached, fall back to the visitor's email app.
      const subject = `Website enquiry — ${value("business")} (${interest})`;
      const body = [
        `${labels.firstName}: ${value("firstName")}`,
        `${labels.lastName}: ${value("lastName")}`,
        `${labels.business}: ${value("business")}`,
        `${labels.email}: ${value("email")}`,
        `${labels.phone}: ${value("phone")}`,
        `Project location: ${fields.location || "—"}`,
        `${labels.interest} ${interest}`,
        `Timeline: ${timeline || "—"}`,
        "",
        `${labels.message}:`,
        value("message") || "—",
      ].join("\n");
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setSentSummary({ firstName: fields.firstName, interest, business: fields.business });
      setSent("mailto");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="compact-sections">
      {/* Slim hero: just the two lines people call. The form sits right below. */}
      <section className="surface-dark relative isolate overflow-hidden bg-navy-deep">
        <img
          src={contact.images.hero}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          className="absolute inset-y-0 right-0 -z-20 h-full w-full object-cover opacity-30 lg:w-[60%] lg:opacity-55"
        />
        <div
          className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,var(--navy-deep)_0%,var(--navy-deep)_40%,color-mix(in_oklab,var(--navy-deep)_72%,transparent)_70%,color-mix(in_oklab,var(--navy-deep)_45%,transparent)_100%)]"
          aria-hidden="true"
        />
        <div className="site-container grid gap-6 py-7 sm:py-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-center lg:gap-14 lg:py-11">
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-700">
            <nav aria-label="Breadcrumb">
              <ol className="flex items-center gap-2 font-display text-[0.78rem] font-semibold uppercase tracking-[0.2em] text-on-dark-muted">
                <li>
                  <Link to="/" className="transition-colors hover:text-on-dark">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-on-dark">
                  Contact
                </li>
              </ol>
            </nav>
            <h1 className="display-title mt-3 text-[2.5rem] text-on-dark sm:text-[3.3rem] lg:text-[3.9rem]">
              Let’s build what’s next.
            </h1>
            <p className="mt-3 max-w-xl text-[1rem] leading-relaxed text-on-dark sm:text-[1.08rem]">
              Whether it’s a planned project, an ongoing program, or an emergency right now, our
              team is ready to help—nationwide, 24/7/365.
            </p>
          </div>

          <ul
            aria-label="Call RAS"
            className="grid grid-cols-2 gap-2.5 animate-in fade-in slide-in-from-bottom-3 delay-150 duration-700 fill-mode-both lg:grid-cols-1"
          >
            {[
              {
                label: "24/7 Emergency",
                value: EMERGENCY_PHONE,
                href: EMERGENCY_TEL,
                icon: Siren,
                emergency: true,
              },
              { label: "Office", value: OFFICE_PHONE, href: OFFICE_TEL, icon: Phone },
            ].map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  className={cn(
                    "group flex min-h-14 items-center gap-3 rounded-md px-3.5 py-2.5 transition-colors sm:min-h-16 sm:gap-4 sm:px-4",
                    item.emergency
                      ? "bg-safety-red shadow-[0_14px_30px_-16px_rgb(200_16_46/0.9)] hover:bg-safety-red-hover"
                      : "border border-on-dark/15 bg-navy/70 backdrop-blur-sm hover:bg-navy",
                  )}
                >
                  <span
                    className={cn(
                      "hidden size-10 shrink-0 place-items-center rounded-full sm:grid",
                      item.emergency ? "bg-white/15 text-white" : "bg-on-dark/10 text-mist",
                    )}
                  >
                    <item.icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "block font-display text-[0.75rem] font-semibold uppercase tracking-[0.14em] sm:text-[0.78rem] sm:tracking-[0.2em]",
                        item.emergency ? "text-white/85" : "text-mist",
                      )}
                    >
                      {item.label}
                    </span>
                    <span className="mt-0.5 block whitespace-nowrap font-display text-[1.02rem] font-bold tracking-[0.02em] text-white sm:text-[1.2rem]">
                      {item.value}
                    </span>
                  </span>
                  <Phone
                    className="hidden size-4 shrink-0 text-white/70 sm:block"
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <SectionNav
        items={[
          { id: "enquiry", label: "Send a message" },
          { id: "offices", label: "Offices" },
          { id: "careers", label: "Careers" },
        ]}
        cta={
          <a
            href={EMERGENCY_TEL}
            className="inline-flex items-center gap-2 rounded-sm bg-safety-red px-4 py-2 font-display text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-safety-red-hover"
          >
            <Phone className="size-3.5" aria-hidden="true" /> 24/7: {EMERGENCY_PHONE}
          </a>
        }
      />

      {/* Enquiry: the form, with every other way to reach us beside it */}
      <Anchor id="enquiry" label="Send a message" className="bg-tint">
        <div className="site-container grid grid-cols-[minmax(0,1fr)] gap-6 py-9 sm:py-11 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start lg:gap-8 lg:py-14 xl:grid-cols-[minmax(0,1fr)_23rem]">
          <div className="min-w-0 rounded-xl border border-border bg-white p-5 shadow-[0_24px_60px_-40px_rgb(15_24_48/0.45)] sm:p-8 lg:p-10">
            {sent ? (
              <SubmittedMessage
                state={sent}
                summary={sentSummary}
                onReset={() => {
                  setSent(false);
                  setSentSummary(null);
                }}
              />
            ) : (
              <>
                <p className="eyebrow flex items-center gap-3">
                  <span className="h-px w-8 bg-current opacity-60" aria-hidden="true" />
                  Start a conversation
                </p>
                <h2 className="display-title mt-2 text-[2.1rem] text-brand-ink sm:text-[2.8rem]">
                  Send us a message.
                </h2>
                <p className="mt-2 text-[0.98rem] text-muted-foreground">
                  Takes about a minute. We reply within one business day.
                </p>
                {prefilled ? (
                  <p
                    role="status"
                    className="mt-5 flex items-start gap-3 rounded-lg border border-brand/25 bg-tint px-4 py-3 text-[0.95rem] text-brand-ink"
                  >
                    <CheckCircle2
                      className="mt-0.5 size-5 shrink-0 text-brand"
                      aria-hidden="true"
                    />
                    <span>
                      <span className="font-semibold">{prefilled}</span> is selected below—add your
                      details and we’ll route your message to the right team.
                    </span>
                  </p>
                ) : null}

                <form
                  onSubmit={handleSubmit}
                  noValidate={false}
                  className="relative mt-7 grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5"
                >
                  <Field
                    name="firstName"
                    label={labels.firstName}
                    autoComplete="given-name"
                    required
                  />
                  <Field
                    name="lastName"
                    label={labels.lastName}
                    autoComplete="family-name"
                    required
                  />
                  <Field
                    name="email"
                    label="Work email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    placeholder="name@company.com"
                    required
                    className="col-span-2 sm:col-span-1"
                  />
                  <Field
                    name="phone"
                    label={labels.phone}
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    placeholder="(555) 555-5555"
                    required
                    format="phone"
                    className="col-span-2 sm:col-span-1"
                  />
                  <Field
                    name="business"
                    label="Company / organization"
                    autoComplete="organization"
                    required
                    className="col-span-2 sm:col-span-1"
                  />
                  <Field
                    name="location"
                    label="Project location"
                    autoComplete="address-level2"
                    placeholder="City, State"
                    optional
                    className="col-span-2 sm:col-span-1"
                  />

                  <fieldset
                    id="interest-group"
                    className="col-span-2 min-w-0 scroll-mt-40"
                    aria-describedby="interest-hint"
                    aria-invalid={interestError || undefined}
                  >
                    <legend className="mb-2.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <FieldLabel label="Interested in" required />
                      <span id="interest-hint" className="text-sm text-muted-foreground">
                        Select all that apply
                      </span>
                    </legend>
                    <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
                      {interestOptions.map((option, index) => {
                        const selected = interests.includes(option);
                        const icon = divisions[index]?.icon;
                        return (
                          <label
                            key={option}
                            className={cn(
                              "group flex min-h-12 cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2.5 transition-[border-color,background-color,box-shadow] duration-150 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
                              selected
                                ? "border-brand bg-brand/[0.06] shadow-[inset_0_0_0_1px_var(--color-brand)]"
                                : "border-input bg-white hover:border-brand/45 hover:bg-tint/60",
                            )}
                          >
                            <input
                              type="checkbox"
                              name="interest"
                              value={option}
                              checked={selected}
                              onChange={() => toggleInterest(option)}
                              className="peer sr-only"
                            />
                            {icon ? (
                              <img
                                src={icon.dark}
                                alt=""
                                width={20}
                                height={20}
                                className="size-5 shrink-0"
                              />
                            ) : option === "Other" ? (
                              <MessageSquareText
                                className="size-5 shrink-0 text-brand"
                                aria-hidden="true"
                              />
                            ) : (
                              <Handshake
                                className="size-5 shrink-0 text-brand"
                                aria-hidden="true"
                              />
                            )}
                            <span className="min-w-0 flex-1 text-[0.9rem] font-medium leading-snug text-foreground">
                              {option === "Becoming a Service Partner"
                                ? "Service partnership"
                                : option}
                            </span>
                            <span
                              className={cn(
                                "grid size-[1.15rem] shrink-0 place-items-center rounded-[4px] border-2 transition-colors",
                                selected
                                  ? "border-brand bg-brand text-white"
                                  : "border-input bg-white",
                              )}
                              aria-hidden="true"
                            >
                              {selected ? <Check className="size-3" strokeWidth={3.5} /> : null}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                    {interestError ? (
                      <p role="alert" className="mt-2 text-sm font-medium text-safety-red">
                        Please choose at least one option.
                      </p>
                    ) : null}
                  </fieldset>

                  <fieldset className="col-span-2 min-w-0">
                    <legend className="mb-2.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <FieldLabel label="Timeline" />
                      <span className="text-sm text-muted-foreground">Optional</span>
                    </legend>
                    <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
                      {TIMELINES.map((option) => {
                        const selected = timeline === option;
                        const urgent = option === TIMELINES[0];
                        return (
                          <label
                            key={option}
                            className={cn(
                              "flex min-h-11 cursor-pointer items-center justify-center rounded-lg border px-3 py-2 text-center text-[0.9rem] font-medium leading-tight transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
                              selected
                                ? urgent
                                  ? "border-safety-red bg-safety-red text-white"
                                  : "border-brand bg-brand text-white"
                                : "border-input bg-white text-foreground hover:border-brand/45 hover:bg-tint/60",
                            )}
                          >
                            <input
                              type="radio"
                              name="timeline"
                              value={option}
                              checked={selected}
                              onChange={() => setTimeline(option)}
                              onClick={() => selected && setTimeline("")}
                              className="sr-only"
                            />
                            {option}
                          </label>
                        );
                      })}
                    </div>
                    {timeline === TIMELINES[0] ? (
                      <p
                        role="alert"
                        className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-safety-red/30 bg-safety-red/[0.06] px-4 py-3 text-[0.95rem] text-brand-ink"
                      >
                        <Siren className="size-5 shrink-0 text-safety-red" aria-hidden="true" />
                        <span className="min-w-0 flex-1">
                          For the fastest response, call our 24/7 line now.
                        </span>
                        <a
                          href={EMERGENCY_TEL}
                          className="inline-flex min-h-10 items-center gap-2 rounded-md bg-safety-red px-4 font-display text-sm font-semibold tracking-[0.04em] text-white hover:bg-safety-red-hover"
                        >
                          <Phone className="size-4" aria-hidden="true" /> {EMERGENCY_PHONE}
                        </a>
                      </p>
                    ) : null}
                  </fieldset>

                  <label className="col-span-2 grid gap-2">
                    <span className="flex items-baseline gap-3">
                      <FieldLabel label="Project details" />
                      <span className="text-sm text-muted-foreground">Optional</span>
                    </span>
                    <textarea
                      name="message"
                      rows={4}
                      maxLength={4000}
                      className="form-field min-h-28 resize-y"
                      placeholder="The facility, the scope of work and anything else we should know."
                    />
                  </label>

                  {/* Honeypot: hidden from people, filled in by spam bots. */}
                  <div
                    aria-hidden="true"
                    className="absolute -left-[9999px] size-px overflow-hidden"
                  >
                    <label>
                      Website
                      <input type="text" name="website" tabIndex={-1} autoComplete="off" />
                    </label>
                  </div>

                  <div className="col-span-2 flex flex-col-reverse gap-4 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-[0.85rem] leading-snug text-muted-foreground">
                      <span className="text-brand">*</span> Required. We use your details only to
                      respond to this request.
                    </p>
                    <button
                      type="submit"
                      disabled={sending}
                      className="group inline-flex min-h-13 w-full items-center justify-center gap-3 rounded-md bg-brand px-8 py-3.5 font-display text-[0.95rem] font-semibold uppercase tracking-[0.12em] text-white shadow-[0_14px_30px_-14px_rgb(51_74_118/0.95)] transition-colors hover:bg-primary-hover disabled:cursor-wait disabled:opacity-70 sm:w-auto"
                    >
                      {sending ? (
                        <>
                          <span
                            className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                            aria-hidden="true"
                          />
                          Sending…
                        </>
                      ) : (
                        <>
                          Send message
                          <Send
                            className="size-4 transition-transform group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>

          {/* Every other way to reach us */}
          <aside className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-[calc(var(--header-h,7.5rem)+4.5rem)]">
            <div className="overflow-hidden rounded-xl border border-border bg-white">
              <p className="border-b border-border px-5 py-3.5 font-display text-[0.8rem] font-semibold uppercase tracking-[0.18em] text-brand-ink">
                Prefer another way?
              </p>
              <ul className="divide-y divide-border">
                {[
                  {
                    icon: ClipboardCheck,
                    title: "Request service online",
                    text: "Submit and track a work request",
                    href: SERVICE_REQUEST_URL,
                    external: true,
                  },
                  {
                    icon: Handshake,
                    title: "Partner with RAS",
                    text: "Partnerships & subcontracting",
                    href: "#partner",
                  },
                  {
                    icon: Landmark,
                    title: "Government contracting",
                    text: "Direct point of contact (POC)",
                    href: `mailto:${poc.email}`,
                  },
                  {
                    icon: Mail,
                    title: "Email our service team",
                    text: <Email address={CONTACT_EMAIL} />,
                    href: `mailto:${CONTACT_EMAIL}`,
                  },
                  {
                    icon: BriefcaseBusiness,
                    title: "Join our team",
                    text: "Explore current openings",
                    href: CAREERS_URL,
                    external: true,
                  },
                ].map((item) => (
                  <li key={item.title}>
                    <a
                      href={item.href}
                      {...(item.external ? { target: "_blank", rel: "noreferrer" } : {})}
                      className="group flex items-center gap-3.5 px-5 py-3.5 transition-colors hover:bg-tint"
                    >
                      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-tint text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                        <item.icon className="size-[1.15rem]" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-[1rem] font-semibold uppercase leading-tight tracking-[0.03em] text-brand-ink">
                          {item.title}
                        </span>
                        <span className="mt-0.5 block truncate text-[0.85rem] text-muted-foreground">
                          {item.text}
                        </span>
                      </span>
                      {item.external ? (
                        <ArrowUpRight
                          className="size-4 shrink-0 text-brand/45 group-hover:text-brand"
                          aria-hidden="true"
                        />
                      ) : (
                        <ArrowRight
                          className="size-4 shrink-0 text-brand/45 transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                          aria-hidden="true"
                        />
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-border bg-white p-5">
              <p className="font-display text-[0.8rem] font-semibold uppercase tracking-[0.18em] text-brand-ink">
                What happens next
              </p>
              <ol className="mt-3.5 space-y-3">
                {[
                  ["We receive your request", "It goes straight to our service team."],
                  ["The right division responds", "Within one business day."],
                  ["We scope the solution", "Planned project, program or emergency."],
                ].map(([title, text], index) => (
                  <li key={title} className="flex gap-3">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand font-display text-[0.8rem] font-bold text-white">
                      {index + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-[0.98rem] font-semibold uppercase leading-tight text-brand-ink">
                        {title}
                      </span>
                      <span className="block text-[0.86rem] text-muted-foreground">{text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </Anchor>

      <TrustBadges />

      {/* Offices & coverage */}
      <Anchor id="offices" label="Offices" className="bg-background">
        <div className="site-container py-11 sm:py-12 lg:py-16">
          <HeaderRow
            eyebrow="Our offices"
            title="Coast to coast. One number."
            description={
              <ContactText
                text={`Our corporate headquarters is in Anaheim, California, with ${serviceRegions
                  .filter((item) => item.id !== "corporate")
                  .map((item) => item.short)
                  .join(", ")
                  .replace(
                    /, (?=[^,]*$)/,
                    " and ",
                  )} regional offices and field offices in ${fieldOffices
                  .map((item) => `${item.city}, ${item.state}`)
                  .join(
                    " · ",
                  )}. From these bases, crews deploy nationwide—and OCONUS. Every office is reached at ${OFFICE_PHONE}.`}
              />
            }
          />

          <div className="mt-8 grid gap-5 lg:mt-10 lg:grid-cols-12 lg:gap-6">
            {/* Map card */}
            <Reveal className="min-w-0 lg:col-span-8">
              <div className="surface-dark relative isolate flex h-full flex-col overflow-hidden rounded-xl bg-navy-deep shadow-[0_40px_80px_-50px_rgb(5_10_25/0.9)]">
                <div
                  className="diagonal-lines absolute inset-0 -z-10 opacity-20"
                  aria-hidden="true"
                />

                {/* Toolbar: view switch + OCONUS */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-on-dark/10 px-4 py-3 sm:px-6">
                  <div
                    role="radiogroup"
                    aria-label="Map view"
                    className="inline-flex rounded-full border border-on-dark/15 bg-on-dark/[0.06] p-1"
                  >
                    {(
                      [
                        ["regions", "Regional teams"],
                        ["nationwide", "Nationwide reach"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        role="radio"
                        aria-checked={mapView === id}
                        onClick={() => setMapView(id)}
                        className={cn(
                          "min-h-9 rounded-full px-3.5 font-display text-[0.8rem] font-semibold uppercase tracking-[0.1em] transition-colors sm:px-4",
                          mapView === id
                            ? "bg-white text-navy-deep shadow-sm"
                            : "text-on-dark hover:text-on-dark",
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-mist/40 bg-mist/10 px-3 py-1.5 font-display text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-mist">
                    <Earth className="size-3.5" aria-hidden="true" /> + OCONUS deployment
                  </span>
                </div>

                <div className="px-2 pt-3 sm:px-5 sm:pt-4">
                  <CoverageMap
                    view={mapView}
                    regionIndex={regionIndex}
                    onSelectRegion={(index) => {
                      if (index < 0) return;
                      setRegionIndex(index);
                      setMapView("regions");
                    }}
                    hoveredState={hoveredState}
                    onHoverState={setHoveredState}
                  />
                </div>

                {/* Legend */}
                <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 px-4 pb-4 pt-1 font-display text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-on-dark-muted">
                  <li className="flex items-center gap-2">
                    <span
                      className="size-3 rounded-[3px] border-2 border-white bg-safety-red"
                      aria-hidden="true"
                    />
                    Headquarters
                  </li>
                  <li className="flex items-center gap-2">
                    <span
                      className="size-3 rounded-full border-2 border-white bg-safety-red"
                      aria-hidden="true"
                    />
                    Field offices
                  </li>
                  {mapView === "regions" ? (
                    <>
                      <li className="flex items-center gap-2">
                        <span className="size-3 rounded-[3px] bg-[#46679f]" aria-hidden="true" />
                        States we serve
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="size-3 rounded-[3px] bg-[#7d9fe0]" aria-hidden="true" />
                        Selected region
                      </li>
                    </>
                  ) : (
                    <li className="flex items-center gap-2">
                      <span className="size-3 rounded-[3px] bg-[#5276bb]" aria-hidden="true" />
                      Deployable nationwide
                    </li>
                  )}
                </ul>

                {/* Phones & tablets: region selector */}
                <div
                  role="tablist"
                  aria-label="Offices and regions"
                  className="flex gap-2 overflow-x-auto border-t border-on-dark/10 px-4 py-3 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden"
                >
                  {serviceRegions.map((item, index) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={index === regionIndex && mapView === "regions"}
                      onClick={() => {
                        setRegionIndex(index);
                        setMapView("regions");
                      }}
                      className={cn(
                        "shrink-0 rounded-full border px-3.5 py-2 font-display text-[0.8rem] font-semibold uppercase tracking-[0.08em] transition-colors",
                        index === regionIndex && mapView === "regions"
                          ? "border-white bg-white text-navy-deep"
                          : "border-on-dark/25 text-on-dark",
                      )}
                    >
                      {item.id === "corporate" ? "Headquarters" : item.short}
                    </button>
                  ))}
                </div>

                {/* Details */}
                <div
                  key={`${region.id}-${mapView}`}
                  className="mt-auto border-t border-on-dark/10 bg-navy-deep/60 p-5 animate-in fade-in duration-300 sm:p-6"
                  aria-live="polite"
                >
                  {mapView === "nationwide" ? (
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="min-w-0 max-w-xl">
                        <p className="font-display text-[0.78rem] font-semibold uppercase tracking-[0.2em] text-mist">
                          Nationwide deployment capability
                        </p>
                        <h3 className="mt-1 font-display text-[1.7rem] font-semibold uppercase leading-tight text-on-dark">
                          Anywhere the work is
                        </h3>
                        <p className="mt-2 text-[0.95rem] leading-relaxed text-on-dark">
                          From our five offices, RAS mobilizes labor, equipment and resources to any
                          state—Alaska and Hawaii included—and supports OCONUS requirements.
                        </p>
                      </div>
                      <a
                        href={OFFICE_TEL}
                        className="flex min-h-11 items-center justify-center gap-2 rounded-sm bg-white px-4 font-display text-sm font-semibold tracking-[0.04em] text-navy-deep transition-colors hover:bg-mist"
                      >
                        <Phone className="size-4" aria-hidden="true" /> {OFFICE_PHONE}
                      </a>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="min-w-0">
                          <p className="font-display text-[0.78rem] font-semibold uppercase tracking-[0.2em] text-mist">
                            {region.id === "corporate"
                              ? "Anaheim, California"
                              : `Serving ${region.states.length} state${region.states.length === 1 ? "" : "s"}`}
                          </p>
                          <h3 className="mt-1 font-display text-[1.7rem] font-semibold uppercase leading-tight text-on-dark">
                            {region.name}
                          </h3>
                        </div>
                        <div className="flex flex-wrap gap-2.5">
                          <a
                            href={OFFICE_TEL}
                            className="flex min-h-11 items-center justify-center gap-2 rounded-sm bg-white px-4 font-display text-sm font-semibold tracking-[0.04em] text-navy-deep transition-colors hover:bg-mist"
                          >
                            <Phone className="size-4" aria-hidden="true" /> {OFFICE_PHONE}
                          </a>
                          <a
                            href={SERVICE_REQUEST_URL}
                            target="_blank"
                            rel="noreferrer"
                            className="flex min-h-11 items-center justify-center gap-2 rounded-sm border border-on-dark/30 px-4 font-display text-xs font-semibold uppercase tracking-[0.14em] text-on-dark transition-colors hover:bg-on-dark/10"
                          >
                            Request service <ArrowUpRight className="size-4" aria-hidden="true" />
                          </a>
                        </div>
                      </div>

                      {region.id === "corporate" ? (
                        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-on-dark">
                          <address className="not-italic">{offices[0]!.lines.join(" · ")}</address>
                          <a
                            href={offices[0]!.href}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 font-display text-xs font-semibold uppercase tracking-[0.14em] text-mist hover:text-white"
                          >
                            Directions <ArrowUpRight className="size-3.5" aria-hidden="true" />
                          </a>
                        </div>
                      ) : (
                        <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] sm:gap-6">
                          <div>
                            <p className="font-display text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-on-dark-muted">
                              States served
                            </p>
                            <ul className="mt-2 flex flex-wrap gap-1.5">
                              {region.states.map((code) => (
                                <li key={code}>
                                  <button
                                    type="button"
                                    aria-label={`${stateName(code)}: a state we serve`}
                                    onMouseEnter={() => setHoveredState(code)}
                                    onMouseLeave={() => setHoveredState(null)}
                                    onFocus={() => setHoveredState(code)}
                                    onBlur={() => setHoveredState(null)}
                                    className={cn(
                                      "min-h-8 rounded-sm border px-2.5 font-display text-[0.85rem] font-semibold tracking-[0.04em] transition-colors",
                                      hoveredState === code
                                        ? "border-white bg-white text-navy-deep"
                                        : "border-on-dark/20 bg-on-dark/[0.06] text-on-dark hover:border-on-dark/50",
                                    )}
                                  >
                                    {stateName(code)}
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="font-display text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-on-dark-muted">
                              Field offices
                            </p>
                            {regionOffices.length ? (
                              <ul className="mt-2 space-y-1.5">
                                {regionOffices.map((item) => (
                                  <li key={item.name}>
                                    <a
                                      href={item.href}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="group inline-flex items-center gap-2 text-on-dark hover:text-mist"
                                    >
                                      <MapPin
                                        className="size-4 shrink-0 text-safety-red"
                                        aria-hidden="true"
                                      />
                                      <span className="font-display text-[1.02rem] font-semibold uppercase tracking-[0.04em]">
                                        {item.city}, {item.state}
                                      </span>
                                      <ArrowUpRight
                                        className="size-3.5 text-on-dark/50 group-hover:text-mist"
                                        aria-hidden="true"
                                      />
                                    </a>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="mt-2 text-[0.93rem] leading-snug text-on-dark">
                                Served by our regional team and the Anaheim headquarters.
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </Reveal>

            {/* Directory + nationwide */}
            <Reveal delay={120} className="flex min-w-0 flex-col gap-4 lg:col-span-4">
              <div className="hidden overflow-hidden rounded-xl border border-border bg-card lg:block">
                <p className="flex items-baseline justify-between gap-3 border-b border-border px-5 py-3 font-display text-[0.8rem] font-semibold uppercase tracking-[0.18em] text-brand-ink">
                  Offices &amp; regions
                  <span className="text-muted-foreground">
                    {servedStates.length} states · {offices.length} offices
                  </span>
                </p>
                <ul
                  role="tablist"
                  aria-label="Offices and regions"
                  className="divide-y divide-border"
                >
                  {serviceRegions.map((item, index) => {
                    const active = index === regionIndex && mapView === "regions";
                    const cities = item.offices
                      .map((name) => offices.find((office) => office.name === name))
                      .filter(Boolean)
                      .map((office) => `${office!.city}, ${office!.state}`);
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => {
                            setRegionIndex(index);
                            setMapView("regions");
                          }}
                          className={cn(
                            "relative flex w-full items-center gap-3.5 px-5 py-3 text-left transition-colors",
                            active ? "bg-tint" : "hover:bg-tint/60",
                          )}
                        >
                          <span
                            className={cn(
                              "absolute inset-y-0 left-0 w-1",
                              active ? "bg-brand" : "bg-transparent",
                            )}
                            aria-hidden="true"
                          />
                          <span
                            className={cn(
                              "grid size-9 shrink-0 place-items-center rounded-full",
                              active ? "bg-brand text-white" : "bg-tint text-brand",
                            )}
                          >
                            {item.id === "corporate" ? (
                              <Building2 className="size-4" aria-hidden="true" />
                            ) : (
                              <MapPin className="size-4" aria-hidden="true" />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block font-display text-[1.02rem] font-semibold uppercase leading-tight text-brand-ink">
                              {item.name}
                            </span>
                            <span className="mt-0.5 block text-[0.82rem] leading-snug text-muted-foreground">
                              {item.id === "corporate"
                                ? "Anaheim, CA"
                                : [item.states.join(", "), ...cities].join(" · ")}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => setMapView("nationwide")}
                aria-pressed={mapView === "nationwide"}
                className={cn(
                  "group rounded-xl border p-5 text-left transition-[border-color,background-color,box-shadow]",
                  mapView === "nationwide"
                    ? "border-brand bg-brand/[0.05] shadow-[inset_0_0_0_1px_var(--color-brand)]"
                    : "border-border bg-tint hover:border-brand/40",
                )}
              >
                <span className="flex items-center gap-2.5 font-display text-[0.8rem] font-semibold uppercase tracking-[0.18em] text-brand-ink">
                  <Earth className="size-4 text-brand" aria-hidden="true" />
                  Nationwide deployment
                  <ArrowRight
                    className="ml-auto size-4 text-brand/50 transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                    aria-hidden="true"
                  />
                </span>
                <span className="mt-2 block text-[0.93rem] leading-relaxed text-foreground">
                  Our offices anchor five regions, but our crews aren’t limited to them. RAS
                  mobilizes labor, equipment and resources anywhere in the country—and OCONUS.
                </span>
                <span className="mt-3 block font-display text-[0.78rem] font-semibold uppercase tracking-[0.14em] text-brand">
                  {mapView === "nationwide" ? "Showing on the map" : "Show on the map"}
                </span>
              </button>

              <a
                href={CSLB_LICENSE.url}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-5 py-3.5 transition-colors hover:border-brand/40"
              >
                <span className="min-w-0">
                  <span className="block font-display text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    California Contractor License
                  </span>
                  <span className="block font-display text-[1.05rem] font-semibold tracking-[0.03em] text-brand-ink">
                    CSLB #{CSLB_LICENSE.number}
                  </span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 font-display text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-brand">
                  Verify <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </span>
              </a>
            </Reveal>
          </div>
        </div>
      </Anchor>

      {/* Careers */}
      <Anchor id="careers" label="Careers" className="border-t border-border bg-card">
        <div className="site-container py-9 sm:py-11 lg:py-14">
          <Reveal className="surface-dark relative isolate overflow-hidden rounded-xl bg-navy-deep">
            <img
              src={contact.images.careers}
              alt="RAS crew members in RAS safety vests reviewing equipment on site at sunrise"
              loading="lazy"
              className="absolute inset-0 -z-20 size-full object-cover object-[70%_center]"
            />
            <div
              className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,var(--navy-deep)_0%,color-mix(in_oklab,var(--navy-deep)_92%,transparent)_40%,color-mix(in_oklab,var(--navy-deep)_35%,transparent)_75%,transparent_100%)] max-md:bg-[linear-gradient(180deg,transparent_0%,transparent_18%,color-mix(in_oklab,var(--navy-deep)_88%,transparent)_45%,var(--navy-deep)_60%)]"
              aria-hidden="true"
            />
            <div className="grid gap-6 p-6 pt-36 sm:p-9 sm:pt-44 md:min-h-[21rem] md:max-w-[38rem] md:content-center md:pt-9 lg:p-12">
              <div>
                <p className="eyebrow flex items-center gap-3">
                  <span className="h-px w-8 bg-current opacity-60" aria-hidden="true" />
                  Careers
                </p>
                <h2 className="display-title mt-2.5 text-[2.4rem] text-on-dark sm:text-[3.1rem]">
                  A team that shows up.
                </h2>
                <p className="mt-3 max-w-md text-[1.02rem] leading-relaxed text-on-dark">
                  Join the people behind every project. Explore current openings and build what’s
                  next with RAS.
                </p>
              </div>
              <ul className="flex flex-wrap gap-2" aria-label="Working at RAS">
                {["Safety-first crews", "Nationwide & OCONUS work", "17+ years of performance"].map(
                  (item) => (
                    <li
                      key={item}
                      className="inline-flex items-center gap-2 rounded-full border border-on-dark/20 bg-on-dark/[0.07] px-3.5 py-1.5 font-display text-[0.8rem] font-semibold uppercase tracking-[0.1em] text-on-dark backdrop-blur-sm"
                    >
                      <Check className="size-3.5 text-mist" strokeWidth={3} aria-hidden="true" />
                      {item}
                    </li>
                  ),
                )}
              </ul>
              <div className="hero-cta flex flex-col gap-3 sm:flex-row">
                <ButtonLink href={CAREERS_URL} icon="external">
                  View openings
                </ButtonLink>
              </div>
            </div>
          </Reveal>
        </div>
      </Anchor>
    </div>
  );
}

/** The confirmation that replaces the form once it's sent. */
function SubmittedMessage({
  state,
  summary,
  onReset,
}: {
  state: "saved" | "mailto";
  summary: { firstName: string; interest: string; business: string } | null;
  onReset: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
    heading.current?.closest("section")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);
  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-in fade-in zoom-in-[0.98] duration-500"
    >
      <div className="flex items-center gap-4">
        <span className="grid size-14 shrink-0 place-items-center rounded-full bg-brand text-white shadow-[0_14px_30px_-14px_rgb(51_74_118/0.9)]">
          <Check className="size-7" strokeWidth={3} aria-hidden="true" />
        </span>
        <img
          src="/brand/ras-logo.svg"
          alt="Right Angle Solutions"
          width={176}
          height={87}
          className="h-10 w-auto"
        />
      </div>
      <p className="eyebrow mt-6 tracking-[0.22em]">
        {state === "saved" ? "Message received" : "Almost there"}
      </p>
      <h2
        ref={heading}
        tabIndex={-1}
        className="display-title mt-2 text-[2.1rem] text-brand-ink outline-none sm:text-[2.7rem]"
      >
        {state === "saved"
          ? `Thank you${summary?.firstName ? `, ${summary.firstName}` : ""}.`
          : "Your message is ready to send."}
      </h2>
      {state === "saved" ? (
        <p className="mt-4 max-w-2xl text-[1.08rem] leading-relaxed text-foreground">
          We’ve received your message and will contact you within{" "}
          <strong className="font-semibold text-brand-ink">1 business day</strong>. For emergency
          situations, please call our 24/7 line at{" "}
          <a
            href={EMERGENCY_TEL}
            className="whitespace-nowrap font-semibold text-safety-red hover:underline"
          >
            {EMERGENCY_PHONE}
          </a>
          .
        </p>
      ) : (
        <p className="mt-4 max-w-2xl text-[1.08rem] leading-relaxed text-foreground">
          We opened your email app with your details filled in—just press send. If nothing opened,
          email{" "}
          <a className="font-semibold text-brand hover:underline" href={`mailto:${CONTACT_EMAIL}`}>
            <Email address={CONTACT_EMAIL} />
          </a>
          . For emergency situations, please call our 24/7 line at{" "}
          <a
            href={EMERGENCY_TEL}
            className="whitespace-nowrap font-semibold text-safety-red hover:underline"
          >
            {EMERGENCY_PHONE}
          </a>
          .
        </p>
      )}
      {summary ? (
        <dl className="mt-6 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
          <div className="bg-tint px-4 py-3">
            <dt className="font-display text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Organization
            </dt>
            <dd className="mt-0.5 font-medium text-brand-ink">{summary.business}</dd>
          </div>
          <div className="bg-tint px-4 py-3">
            <dt className="font-display text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Interested in
            </dt>
            <dd className="mt-0.5 font-medium text-brand-ink">{summary.interest}</dd>
          </div>
        </dl>
      ) : null}
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <a
          href={EMERGENCY_TEL}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-safety-red px-6 font-display text-sm font-semibold uppercase tracking-[0.1em] text-white hover:bg-safety-red-hover"
        >
          <Phone className="size-4" aria-hidden="true" /> 24/7 line: {EMERGENCY_PHONE}
        </a>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-brand/30 px-6 font-display text-sm font-semibold uppercase tracking-[0.1em] text-brand hover:bg-brand/5"
        >
          Send another message
        </button>
      </div>
      <p className="mt-6 border-t border-border pt-4 text-[0.88rem] text-muted-foreground">
        — The Right Angle Solutions team
      </p>
    </div>
  );
}

function FieldLabel({ label, required }: { label: string; required?: boolean }) {
  return (
    <span className="font-display text-[0.85rem] font-semibold uppercase tracking-[0.12em] text-brand-ink">
      {label}
      {required ? (
        <span className="ml-1 text-brand" aria-hidden="true">
          *
        </span>
      ) : null}
    </span>
  );
}

/** Formats a US phone number as it's typed: (555) 555-5555. */
const formatPhone = (raw: string) => {
  if (raw.trim().startsWith("+")) return raw;
  const digits = raw.replace(/\D/g, "").slice(0, 10);
  if (digits.length < 4) return digits;
  if (digits.length < 7) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
};

function Field({
  name,
  label,
  type = "text",
  required,
  optional,
  autoComplete,
  inputMode,
  placeholder,
  format,
  className,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  optional?: boolean;
  autoComplete?: string;
  inputMode?: "text" | "email" | "tel";
  placeholder?: string;
  format?: "phone";
  className?: string;
}) {
  return (
    <label className={cn("grid min-w-0 content-start gap-2", className)}>
      <span className="flex items-baseline gap-3">
        <FieldLabel label={label} required={required ?? false} />
        {optional ? <span className="text-sm text-muted-foreground">Optional</span> : null}
      </span>
      <input
        name={name}
        type={type}
        required={required}
        aria-required={required || undefined}
        autoComplete={autoComplete}
        inputMode={inputMode}
        placeholder={placeholder}
        maxLength={200}
        onInput={
          format === "phone"
            ? (event) => {
                const input = event.currentTarget;
                input.value = formatPhone(input.value);
              }
            : undefined
        }
        className="form-field h-12"
      />
    </label>
  );
}

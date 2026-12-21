import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Handshake,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  Send,
  Siren,
  UserRoundCheck,
  Earth,
  Landmark,
} from "lucide-react";

import { contact, contactForm, fieldOffices, licensedStates, offices } from "@/data/content";
import {
  CAREERS_URL,
  CONTACT_EMAIL,
  INFO_EMAIL,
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
import { actionPromises } from "./DivisionPage";
import { Anchor, HeaderRow, SectionNav } from "./Enterprise";
import { BandIcon, LandingHero, PartnerBand, PillarBand, StatBand } from "./Landing";
import { ButtonLink, Email, Reveal } from "./Shared";

const labels = contactForm.fields;
const interestOptions = [
  ...divisions.map((division) => division.title),
  "Becoming a Service Partner",
  "Other",
];

const STATE_NAMES: Record<string, string> = {
  AR: "Arkansas",
  CA: "California",
  FL: "Florida",
  GA: "Georgia",
  ID: "Idaho",
  KY: "Kentucky",
  LA: "Louisiana",
  MD: "Maryland",
  MT: "Montana",
  NE: "Nebraska",
  NM: "New Mexico",
  NV: "Nevada",
  OR: "Oregon",
  PA: "Pennsylvania",
  SC: "South Carolina",
  TN: "Tennessee",
  TX: "Texas",
  UT: "Utah",
  VA: "Virginia",
  WA: "Washington",
};

export function ContactPage() {
  const poc = companyInfo.pointOfContact;
  const [sent, setSent] = useState<false | "saved" | "mailto">(false);
  const [sending, setSending] = useState(false);
  const [interest, setInterest] = useState("");
  const [officeIndex, setOfficeIndex] = useState(0);
  const office = offices[officeIndex] ?? offices[0]!;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    setSending(true);
    try {
      // Saved to the RAS Command Center (/admin) and turned into a lead.
      await submitContactForm({
        data: {
          firstName: value("firstName"),
          lastName: value("lastName"),
          email: value("email"),
          phone: value("phone"),
          business: value("business"),
          interest: value("interest"),
          message: value("message"),
          page: window.location.pathname,
          website: value("website"),
        },
      });
      setSent("saved");
      // Email the RAS team (Netlify Forms notification); the dashboard already has it.
      if (!value("website"))
        void notifyByEmail("website-request", {
          firstName: value("firstName"),
          lastName: value("lastName"),
          email: value("email"),
          phone: value("phone"),
          business: value("business"),
          interest: value("interest"),
          message: value("message"),
        });
    } catch {
      // If the server can't be reached, fall back to the visitor's email app.
      const subject = `Website enquiry — ${value("business")} (${value("interest")})`;
      const body = [
        `${labels.firstName}: ${value("firstName")}`,
        `${labels.lastName}: ${value("lastName")}`,
        `${labels.business}: ${value("business")}`,
        `${labels.email}: ${value("email")}`,
        `${labels.phone}: ${value("phone")}`,
        `${labels.interest} ${value("interest")}`,
        "",
        `${labels.message}:`,
        value("message") || "—",
      ].join("\n");
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setSent("mailto");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <LandingHero
        crumbs={[{ label: "Contact" }]}
        kicker={["Contact", "24/7 · Nationwide"]}
        title="Let’s build what’s next."
        text="Whether it’s a planned project, an ongoing program, or an emergency right now, our team is ready to help—nationwide, 24/7/365."
        image={contact.images.hero}
        imageAlt="The RAS service fleet ready to mobilize"
        actions={
          <>
            <ButtonLink href="#enquiry">Send a message</ButtonLink>
            <ButtonLink href={SERVICE_REQUEST_URL} variant="outline" icon="external">
              Request Service
            </ButtonLink>
          </>
        }
      >
        <dl className="mt-10 grid max-w-xl gap-px overflow-hidden rounded-sm border border-on-dark/15 bg-on-dark/15 animate-in fade-in delay-700 duration-700 fill-mode-both sm:grid-cols-2">
          {[
            { label: "24/7 Emergency", value: EMERGENCY_PHONE, href: EMERGENCY_TEL },
            { label: "Office", value: OFFICE_PHONE, href: OFFICE_TEL },
          ].map((item, index) => {
            const emergency = index === 0;
            return (
              <div
                key={item.label}
                className={emergency ? "bg-safety-red" : "bg-navy-deep/70 backdrop-blur-md"}
              >
                <dt className="sr-only">{item.label}</dt>
                <dd>
                  <a
                    href={item.href}
                    className={cn(
                      "flex items-center justify-between gap-3 px-5 py-3.5 transition-colors",
                      emergency ? "hover:bg-safety-red-hover" : "hover:bg-on-dark/10",
                    )}
                  >
                    <span>
                      <span
                        className={cn(
                          "block font-display text-[0.72rem] font-semibold uppercase tracking-[0.2em]",
                          emergency ? "text-white/85" : "text-mist",
                        )}
                      >
                        {item.label}
                      </span>
                      <span className="mt-0.5 block font-display text-lg font-bold tracking-[0.03em] text-white">
                        {item.value}
                      </span>
                    </span>
                    <Phone
                      className={cn("size-4", emergency ? "text-white" : "text-mist")}
                      aria-hidden="true"
                    />
                  </a>
                </dd>
              </div>
            );
          })}
        </dl>
      </LandingHero>

      <SectionNav
        items={[
          { id: "connect", label: "Ways to connect" },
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

      {/* Ways to connect */}
      <PillarBand
        id="connect"
        eyebrow="Ways to connect"
        title="How can we help you?"
        lead="Choose the fastest path for what you need—our team routes every request to the right division."
        items={[
          {
            key: "emergency",
            title: "Emergency service",
            text: (
              <>
                Immediate response from our 24-hour team at{" "}
                <span className="whitespace-nowrap">{EMERGENCY_PHONE}</span>.
              </>
            ),
            icon: <BandIcon icon={Siren} className="size-14 text-safety-red" />,
            href: EMERGENCY_TEL,
            cta: `Call ${EMERGENCY_PHONE}`,
            tone: "emergency",
          },
          {
            key: "request",
            title: "Request service",
            text: "Submit a work request through our client hub and track it to completion.",
            icon: <BandIcon icon={ClipboardCheck} className="size-14" />,
            href: SERVICE_REQUEST_URL,
            cta: "Open request form",
          },
          {
            key: "partner",
            title: "Partner with RAS",
            text: "Explore a long-term partnership across our six divisions.",
            icon: <BandIcon icon={Handshake} className="size-14" />,
            href: "#enquiry",
            cta: "Start a conversation",
          },
          {
            key: "government",
            title: "Government contracting",
            text: (
              <>
                {poc.label}: <span className="whitespace-nowrap">{poc.phone}</span>
              </>
            ),
            icon: <BandIcon icon={Landmark} className="size-14" />,
            href: `mailto:${poc.email}`,
            cta: "Email our POC",
          },
          {
            key: "office",
            title: "Call the office",
            text: (
              <>
                Every RAS office is reached at{" "}
                <span className="whitespace-nowrap">{OFFICE_PHONE}</span>.
              </>
            ),
            icon: <BandIcon icon={Building2} className="size-14" />,
            href: OFFICE_TEL,
            cta: "Call now",
          },
          {
            key: "careers",
            title: "Join our team",
            text: "Build your career with a team that shows up—explore current openings.",
            icon: <BandIcon icon={BriefcaseBusiness} className="size-14" />,
            href: CAREERS_URL,
            cta: "View openings",
          },
        ]}
      />

      {/* Enquiry */}
      <Anchor id="enquiry" label="Send a message" className="border-y border-border bg-card">
        <div className="site-container grid grid-cols-[minmax(0,1fr)] gap-8 py-11 sm:py-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-16 lg:py-16">
          <Reveal className="min-w-0">
            <p className="eyebrow flex items-center gap-3">
              <span className="h-px w-8 bg-current opacity-60" aria-hidden="true" />
              Start a conversation
            </p>
            <h2 className="display-title mt-3 text-[2.3rem] text-brand-ink sm:text-5xl">
              Send us a message.
            </h2>
            {sent ? (
              <div className="mt-8 rounded-sm border border-brand/30 bg-brand/5 p-6" role="status">
                <p className="flex items-center gap-3 font-display text-xl font-semibold uppercase text-brand">
                  <CheckCircle2 className="size-6" aria-hidden="true" />{" "}
                  {sent === "saved" ? "Thank you — we’ve got it" : "Your message is ready to send"}
                </p>
                <p className="mt-3 text-muted-foreground">
                  {sent === "saved"
                    ? `Your request is with our team and we’ll respond within one business day. Need help right now? Call our 24/7 line at ${EMERGENCY_PHONE}. You can also email `
                    : "We opened your email app with your details filled in—just press send. If nothing opened, email "}
                  <a
                    className="font-semibold text-brand hover:underline"
                    href={`mailto:${CONTACT_EMAIL}`}
                  >
                    <Email address={CONTACT_EMAIL} />
                  </a>{" "}
                  or{" "}
                  <a
                    className="font-semibold text-brand hover:underline"
                    href={`mailto:${INFO_EMAIL}`}
                  >
                    <Email address={INFO_EMAIL} />
                  </a>
                  , or call {OFFICE_PHONE}.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-5 font-display text-sm font-semibold uppercase tracking-[0.14em] text-brand hover:underline"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="relative mt-8 grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2"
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
                  label={labels.email}
                  type="email"
                  autoComplete="email"
                  required
                />
                <Field name="phone" label={labels.phone} type="tel" autoComplete="tel" required />
                <Field
                  name="business"
                  label={labels.business}
                  autoComplete="organization"
                  required
                  className="sm:col-span-2"
                />
                <fieldset className="min-w-0 sm:col-span-2">
                  <legend className="mb-3">
                    <FieldLabel label={labels.interest} required />
                  </legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {interestOptions.map((option, index) => {
                      const selected = interest === option;
                      const icon = divisions[index]?.icon;
                      return (
                        <label
                          key={option}
                          className={cn(
                            "flex cursor-pointer items-center gap-3 rounded-sm border px-4 py-3 transition-colors",
                            selected
                              ? "border-brand bg-brand/8 ring-1 ring-brand"
                              : "border-input bg-background hover:border-brand/50",
                          )}
                        >
                          <input
                            type="radio"
                            name="interest"
                            value={option}
                            required
                            checked={selected}
                            onChange={() => setInterest(option)}
                            className="sr-only"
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
                            <Handshake className="size-5 shrink-0 text-brand" aria-hidden="true" />
                          )}
                          <span className="flex-1 text-[0.95rem] font-medium leading-snug text-foreground">
                            {option}
                          </span>
                          <span
                            className={cn(
                              "grid size-5 shrink-0 place-items-center rounded-full border",
                              selected
                                ? "border-brand bg-brand text-primary-foreground"
                                : "border-input",
                            )}
                            aria-hidden="true"
                          >
                            {selected ? <CheckCircle2 className="size-3.5" /> : null}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
                <label className="grid gap-2 sm:col-span-2">
                  <FieldLabel label={labels.message} />
                  <textarea
                    name="message"
                    rows={5}
                    className="form-field resize-y"
                    placeholder="Tell us about your facility, project, or timeline."
                  />
                </label>
                {/* Honeypot: hidden from people, filled in by spam bots. */}
                <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
                  <label>
                    Website
                    <input type="text" name="website" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>
                <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-muted-foreground">
                    <span className="text-brand">*</span> Required. Need help now? Call{" "}
                    <a
                      href={EMERGENCY_TEL}
                      className="font-semibold text-safety-red hover:underline"
                    >
                      {EMERGENCY_PHONE}
                    </a>
                    .
                  </p>
                  <button
                    type="submit"
                    disabled={sending}
                    className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-sm bg-brand px-8 font-display font-semibold uppercase tracking-[0.1em] text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60"
                  >
                    {sending ? "Sending…" : "Submit"}{" "}
                    <Send
                      className="size-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </form>
            )}
          </Reveal>

          <Reveal delay={120} className="flex min-w-0 flex-col gap-5">
            <div className="rounded-sm border border-border bg-background p-7">
              <p className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                What happens next
              </p>
              <ol className="mt-6">
                {[
                  {
                    icon: Send,
                    title: "We receive your request",
                    text: "Your message goes straight to our service team.",
                  },
                  {
                    icon: UserRoundCheck,
                    title: "The right division responds",
                    text: "A specialist reviews your needs and follows up.",
                  },
                  {
                    icon: ClipboardCheck,
                    title: "We scope the solution",
                    text: "Planned project, ongoing program, or emergency response.",
                  },
                ].map((step, index, all) => (
                  <li key={step.title} className="relative flex gap-5 pb-7 last:pb-0">
                    {index < all.length - 1 ? (
                      <span
                        className="absolute left-6 top-12 h-[calc(100%-3rem)] w-px bg-border"
                        aria-hidden="true"
                      />
                    ) : null}
                    <span className="relative grid size-12 shrink-0 place-items-center rounded-full border border-brand/30 bg-card text-brand">
                      <step.icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="pt-1">
                      <span className="block font-display text-lg font-semibold uppercase leading-tight text-brand-ink">
                        {step.title}
                      </span>
                      <span className="mt-1 block text-[0.95rem] text-muted-foreground">
                        {step.text}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
              <ContactTile icon={Phone} label="Office" value={OFFICE_PHONE} href={OFFICE_TEL} />
              <ContactTile
                icon={Mail}
                label="Service requests"
                value={CONTACT_EMAIL}
                href={`mailto:${CONTACT_EMAIL}`}
              />
              <ContactTile
                icon={Mail}
                label="General inquiries"
                value={INFO_EMAIL}
                href={`mailto:${INFO_EMAIL}`}
              />
            </div>
          </Reveal>
        </div>
      </Anchor>

      {/* Offices */}
      <Anchor id="offices" label="Offices" className="bg-background">
        <div className="site-container py-12 lg:py-18">
          <HeaderRow
            eyebrow="Our offices"
            title="Coast to coast. One number."
            description={`Our corporate office is in Anaheim, California, with field offices in ${fieldOffices
              .map((item) => `${item.city}, ${item.state}`)
              .join(" · ")}. Every office is reached at ${OFFICE_PHONE}.`}
          />

          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            {/* Office list */}
            <Reveal className="flex min-w-0 flex-col gap-6 lg:col-span-5">
              <ul
                role="tablist"
                aria-label="Offices"
                className="divide-y divide-border overflow-hidden rounded-sm border border-border bg-card"
              >
                {offices.map((item, index) => {
                  const active = index === officeIndex;
                  const Icon = index === 0 ? Building2 : MapPin;
                  return (
                    <li key={item.name}>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={active}
                        aria-controls="office-detail"
                        onClick={() => setOfficeIndex(index)}
                        className={cn(
                          "relative flex w-full items-center gap-4 px-5 py-4 text-left transition-colors",
                          active ? "bg-mist-soft/50" : "hover:bg-mist-soft/30",
                        )}
                      >
                        <span
                          className={cn(
                            "absolute inset-y-0 left-0 w-1",
                            active ? "bg-brand" : "bg-transparent",
                          )}
                          aria-hidden="true"
                        />
                        <Icon
                          className={cn("size-5 shrink-0", active ? "text-brand" : "text-brand/40")}
                          aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1">
                          <span
                            className={cn(
                              "block font-display text-[1.02rem] font-semibold uppercase leading-tight",
                              active ? "text-brand-ink" : "text-muted-foreground",
                            )}
                          >
                            {item.city}, {item.stateName}
                          </span>
                          <span className="mt-0.5 block text-xs uppercase tracking-[0.12em] text-muted-foreground">
                            {item.region}
                          </span>
                        </span>
                        <ArrowRight
                          className={cn(
                            "size-4 shrink-0",
                            active ? "text-brand" : "text-transparent",
                          )}
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div className="rounded-sm border border-border bg-card p-6">
                <p className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-brand-ink">
                  Licensed to serve
                </p>
                <ul className="mt-4 grid grid-cols-5 gap-1.5" aria-label="States served">
                  {licensedStates.map((code) => (
                    <li
                      key={code}
                      title={STATE_NAMES[code] ?? code}
                      className="rounded-sm border border-border bg-background py-2 text-center font-display text-sm font-semibold tracking-[0.08em] text-brand-ink"
                    >
                      {code}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            {/* Detail */}
            <Reveal delay={120} className="lg:col-span-7">
              <div
                id="office-detail"
                role="tabpanel"
                className="flex h-full flex-col overflow-hidden rounded-sm border border-border bg-card shadow-card"
              >
                <div className="surface-dark relative flex min-h-64 flex-col items-center justify-center gap-5 bg-navy-deep px-6 pb-5 pt-8 sm:px-10">
                  <div className="diagonal-lines absolute inset-0 opacity-40" aria-hidden="true" />
                  <div className="relative w-full max-w-xl">
                    <img
                      src={contact.images.map}
                      alt="Map of the United States showing the states Right Angle Solutions is licensed to serve and its five offices"
                      loading="lazy"
                      className="w-full"
                    />
                    {offices.map((item, index) => {
                      const active = index === officeIndex;
                      return (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() => setOfficeIndex(index)}
                          aria-label={`${item.city}, ${item.stateName} — ${item.region}`}
                          aria-pressed={active}
                          className="group absolute -translate-x-1/2 -translate-y-1/2 p-2.5"
                          style={{ left: `${item.map.x}%`, top: `${item.map.y}%` }}
                        >
                          {active ? (
                            <span
                              className="absolute inset-0 m-auto size-7 animate-ping rounded-full bg-safety-red/50 motion-reduce:hidden"
                              aria-hidden="true"
                            />
                          ) : null}
                          <span
                            className={cn(
                              "relative block rounded-full border-2 border-white bg-safety-red shadow-[0_3px_10px_rgb(0_0_0/0.45)] transition-transform group-hover:scale-125",
                              index === 0 ? "size-4" : "size-3.5",
                              active && "scale-125",
                            )}
                            aria-hidden="true"
                          />
                          <span
                            className={cn(
                              "pointer-events-none absolute bottom-full left-1/2 mb-1 -translate-x-1/2 whitespace-nowrap rounded-sm bg-white px-2 py-1 font-display text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-navy-deep shadow-card transition-opacity",
                              active ? "opacity-100" : "opacity-0 group-hover:opacity-100",
                            )}
                            aria-hidden="true"
                          >
                            {item.city}, {item.state}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="relative flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-display text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-on-dark-muted">
                    <span className="flex items-center gap-2">
                      <span
                        className="size-3 rounded-full border-2 border-white bg-safety-red"
                        aria-hidden="true"
                      />
                      RAS offices
                    </span>
                    <span className="flex items-center gap-2">
                      <MapPin className="size-3.5 text-[#0ea5e9]" aria-hidden="true" />
                      States we’re licensed to serve
                    </span>
                  </p>
                </div>
                <div
                  key={office.name}
                  className="flex flex-1 flex-col p-7 animate-in fade-in duration-300 sm:p-8"
                >
                  <span className="inline-flex w-fit rounded-sm bg-brand/10 px-2.5 py-1 font-display text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-brand">
                    {office.region}
                  </span>
                  <h3 className="mt-3 font-display text-3xl font-semibold uppercase leading-tight text-brand-ink">
                    {officeIndex === 0 ? "Corporate Office" : `${office.city}, ${office.state}`}
                  </h3>
                  <address className="mt-3 not-italic text-lg leading-relaxed text-muted-foreground">
                    {office.lines.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </address>
                  <a
                    href={office.href}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex w-fit items-center gap-1.5 font-display text-sm font-semibold uppercase tracking-[0.14em] text-brand hover:underline"
                  >
                    View on map <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                  <div className="mt-auto grid gap-3 pt-7 sm:grid-cols-2">
                    <a
                      href={OFFICE_TEL}
                      className="flex min-h-12 items-center justify-center gap-2 rounded-sm bg-brand px-5 font-display font-semibold tracking-[0.04em] text-primary-foreground transition-colors hover:bg-primary-hover"
                    >
                      <Phone className="size-4" aria-hidden="true" /> Call {OFFICE_PHONE}
                    </a>
                    <a
                      href={SERVICE_REQUEST_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="flex min-h-12 items-center justify-center gap-2 rounded-sm border border-brand/40 px-5 font-display text-sm font-semibold uppercase tracking-[0.12em] text-brand transition-colors hover:bg-brand/5"
                    >
                      Request Service <ArrowUpRight className="size-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </Anchor>

      {/* Careers */}
      <Anchor id="careers" label="Careers" className="border-t border-border bg-card">
        <div className="site-container py-12 lg:py-16">
          <Reveal className="surface-dark relative isolate grid overflow-hidden rounded-sm bg-navy-deep lg:grid-cols-2">
            <div className="flex flex-col justify-center p-8 sm:p-12">
              <p className="eyebrow">Careers</p>
              <h2 className="display-title mt-3 text-4xl text-on-dark sm:text-5xl">
                A team that shows up.
              </h2>
              <p className="mt-4 max-w-md text-lg leading-relaxed text-on-dark/85">
                Join the people behind every project. Explore current openings and build what’s next
                with RAS.
              </p>
              <ButtonLink href={CAREERS_URL} icon="external" className="mt-8 self-start">
                View openings
              </ButtonLink>
            </div>
            <img
              src={contact.images.careers}
              alt="RAS crew members in RAS safety vests reviewing equipment on site at sunrise"
              loading="lazy"
              className="h-full min-h-64 w-full object-cover"
            />
          </Reveal>
        </div>
      </Anchor>

      <StatBand
        label="RAS coverage by the numbers"
        stats={[
          {
            icon: Building2,
            value: String(offices.length),
            label: "Locations",
            caption: "Corporate & field offices",
          },
          {
            icon: MapPin,
            value: String(licensedStates.length),
            label: "States",
            caption: "Licensed coverage",
          },
          { icon: Earth, value: "OCONUS", caption: "& nationwide deployment" },
          { icon: Siren, value: "24/7/365", caption: "Emergency response" },
        ]}
      />

      <PartnerBand
        eyebrow="Get help now"
        title="We’re ready when you are."
        text={
          <>
            Planned project or emergency right now—call {EMERGENCY_PHONE}, request service online,
            or send us a message.
          </>
        }
        primary={{ label: "Send a message", href: "#enquiry" }}
        promises={actionPromises}
      />
    </>
  );
}

function FieldLabel({ label, required }: { label: string; required?: boolean }) {
  return (
    <span className="font-display text-sm font-semibold uppercase tracking-[0.12em] text-brand-ink">
      {label}
      {required ? <span className="ml-1 text-brand">*</span> : null}
    </span>
  );
}

function Field({
  name,
  label,
  type = "text",
  required,
  autoComplete,
  className,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  className?: string;
}) {
  return (
    <label className={cn("grid gap-2", className)}>
      <FieldLabel label={label} required={required ?? false} />
      <input
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        className="form-field"
      />
    </label>
  );
}

function ContactTile({
  icon: Icon,
  label,
  value,
  href,
  external,
}: {
  icon: typeof Phone;
  label: string;
  value: string;
  href: string;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      className="group flex min-w-0 items-center gap-5 rounded-sm border border-border bg-card px-6 py-5 transition-[border-color,box-shadow] hover:border-brand/40 hover:shadow-card"
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-sm bg-brand/8 text-brand transition-colors group-hover:bg-brand group-hover:text-primary-foreground">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          {label}
        </span>
        <span className="mt-0.5 block font-display text-lg font-semibold leading-snug text-brand-ink sm:text-xl">
          {value.includes("@") ? <Email address={value} /> : value}
        </span>
      </span>
      <ArrowUpRight
        className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-brand"
        aria-hidden="true"
      />
    </a>
  );
}

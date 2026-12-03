import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardCheck,
  Handshake,
  Mail,
  MapPin,
  MessageSquareText,
  Navigation,
  Phone,
  PhoneCall,
  Send,
  Siren,
  UserRoundCheck,
} from "lucide-react";

import { contact, contactForm, offices } from "@/data/content";
import {
  CAREERS_URL,
  CONTACT_EMAIL,
  EMERGENCY_PHONE,
  EMERGENCY_TEL,
  OFFICE_PHONE,
  OFFICE_TEL,
  SERVICE_REQUEST_URL,
  divisions,
} from "@/data/site";
import { cn } from "@/lib/utils";
import { Anchor, SectionNav } from "./Enterprise";
import { ButtonLink, PageHero, Reveal, SectionHeading } from "./Shared";

const labels = contactForm.fields;
const interestOptions = [
  ...divisions.map((division) => division.title),
  "Becoming a Service Partner",
  "Other",
];

export function ContactPage() {
  const [sent, setSent] = useState(false);
  const [interest, setInterest] = useState("");
  const [office, setOffice] = useState(0);
  const currentOffice = offices[office] ?? offices[0]!;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? "").trim();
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
    setSent(true);
  };

  const startPartnerEnquiry = () => {
    setInterest("Becoming a Service Partner");
    setSent(false);
  };

  return (
    <>
      <PageHero
        eyebrow={contact.eyebrow}
        title={contact.title}
        description="Talk with our team about your facility, project, or ongoing service needs—or reach our 24-hour emergency line any time."
        image={contact.images.hero}
        crumbs={[{ label: "Contact" }]}
        overlapBelow
        actions={
          <>
            <ButtonLink href="#enquiry" icon="arrow">
              Send a message
            </ButtonLink>
            <ButtonLink href={SERVICE_REQUEST_URL} variant="outline" icon="external">
              Request Service
            </ButtonLink>
          </>
        }
        aside={
          <>
            <p className="eyebrow flex items-center gap-2.5">
              <span className="relative flex size-2.5" aria-hidden="true">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#ff4d5e] opacity-75 motion-reduce:hidden" />
                <span className="relative inline-flex size-2.5 rounded-full bg-[#ff4d5e]" />
              </span>
              {contact.emergency.kicker}
            </p>
            <p className="mt-3 font-display text-3xl font-semibold uppercase leading-tight text-on-dark">
              {contact.emergency.title}
            </p>
            <a
              href={EMERGENCY_TEL}
              className="mt-6 flex items-center justify-center gap-3 rounded-sm bg-on-dark px-5 py-4 font-display text-2xl font-bold tracking-[0.03em] text-navy-deep transition-colors hover:bg-mist"
            >
              <PhoneCall className="size-5" aria-hidden="true" /> {EMERGENCY_PHONE}
            </a>
            <a
              href={SERVICE_REQUEST_URL}
              target="_blank"
              rel="noreferrer"
              className="mt-3 flex items-center justify-center gap-2 rounded-sm border border-on-dark/30 px-5 py-3 font-display text-sm font-semibold uppercase tracking-[0.14em] text-on-dark transition-colors hover:bg-on-dark/10"
            >
              {contact.emergency.label} <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
            <dl className="mt-6 divide-y divide-on-dark/12 border-t border-on-dark/12 text-sm">
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-on-dark-muted">
                  Office
                </dt>
                <dd>
                  <a href={OFFICE_TEL} className="font-semibold text-on-dark hover:text-mist">
                    {OFFICE_PHONE}
                  </a>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-on-dark-muted">
                  Email
                </dt>
                <dd className="min-w-0">
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="block truncate font-semibold text-on-dark hover:text-mist"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </dd>
              </div>
            </dl>
          </>
        }
      />

      {/* Quick actions */}
      <section aria-label="How can we help" className="relative z-10 bg-background">
        <div className="site-container -mt-px grid gap-4 pt-10 sm:grid-cols-2 lg:-mt-16 lg:grid-cols-4 lg:pt-0">
          {[
            {
              icon: Siren,
              title: "Emergency service",
              text: "Call our 24-hour team for immediate response.",
              action: EMERGENCY_PHONE,
              href: EMERGENCY_TEL,
            },
            {
              icon: ClipboardCheck,
              title: "Request service",
              text: "Submit a work request through our client hub.",
              action: "Open request form",
              href: SERVICE_REQUEST_URL,
              external: true,
            },
            {
              icon: Handshake,
              title: "Become a partner",
              text: "Interested in becoming a service partner? Schedule a call with our team today!",
              action: "Start enquiry",
              href: "#enquiry",
              onClick: startPartnerEnquiry,
            },
            {
              icon: BriefcaseBusiness,
              title: contact.careers.title,
              text: contact.careers.text,
              action: contact.careers.label,
              href: CAREERS_URL,
              external: true,
            },
          ].map((card, index) => (
            <Reveal key={card.title} delay={index * 80} className="h-full">
              <a
                href={card.href}
                onClick={card.onClick}
                {...(card.external ? { target: "_blank", rel: "noreferrer" } : {})}
                className={cn(
                  "group flex h-full flex-col rounded-sm border bg-card p-6 shadow-card transition-[transform,border-color] duration-300 hover:-translate-y-1",
                  index === 0 ? "border-brand/50" : "border-border hover:border-brand/40",
                )}
              >
                <span className="flex items-center justify-between">
                  <span
                    className={cn(
                      "grid size-12 place-items-center rounded-sm transition-colors",
                      index === 0
                        ? "bg-brand text-primary-foreground"
                        : "bg-brand/8 text-brand group-hover:bg-brand group-hover:text-primary-foreground",
                    )}
                  >
                    <card.icon className="size-6" strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <span className="font-display text-xs font-bold tabular-nums text-brand/40">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </span>
                <span className="mt-5 font-display text-xl font-semibold uppercase leading-tight text-brand-ink">
                  {card.title}
                </span>
                <span className="mt-2 flex-1 text-[0.95rem] leading-relaxed text-muted-foreground">
                  {card.text}
                </span>
                <span className="mt-5 flex items-center justify-between border-t border-border pt-4 font-display text-sm font-semibold uppercase tracking-[0.12em] text-brand">
                  {card.action}
                  {card.external ? (
                    <ArrowUpRight
                      className="size-4 transition-transform group-hover:-translate-y-px group-hover:translate-x-px"
                      aria-hidden="true"
                    />
                  ) : (
                    <ArrowRight
                      className="size-4 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  )}
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </section>

      <div className="mt-12 lg:mt-16">
        <SectionNav
          items={[
            { id: "enquiry", label: "Send a message" },
            { id: "offices", label: "Offices" },
            { id: "careers", label: "Careers" },
          ]}
          cta={
            <a
              href={EMERGENCY_TEL}
              className="inline-flex items-center gap-2 rounded-sm bg-brand px-4 py-2 font-display text-xs font-semibold uppercase tracking-[0.14em] text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              <Phone className="size-3.5" aria-hidden="true" /> 24/7: {EMERGENCY_PHONE}
            </a>
          }
        />
      </div>

      {/* Enquiry */}
      <Anchor id="enquiry" label="Send a message" className="bg-background">
        <div className="site-container grid grid-cols-[minmax(0,1fr)] gap-8 py-16 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-10 lg:py-20">
          <Reveal className="rounded-sm border border-border border-t-4 border-t-brand bg-card p-7 shadow-card sm:p-10">
            <p className="eyebrow">Start a conversation</p>
            <h2 className="display-title mt-3 text-4xl text-brand-ink sm:text-[2.8rem]">
              Send us a message
            </h2>
            {sent ? (
              <div className="mt-8 rounded-sm border border-brand/30 bg-brand/5 p-6" role="status">
                <p className="flex items-center gap-3 font-display text-xl font-semibold uppercase text-brand">
                  <CheckCircle2 className="size-6" aria-hidden="true" /> Your message is ready to
                  send
                </p>
                <p className="mt-3 text-muted-foreground">
                  We opened your email app with your details filled in—just press send. If nothing
                  opened, email us directly at{" "}
                  <a
                    className="font-semibold text-brand underline-offset-4 hover:underline"
                    href={`mailto:${CONTACT_EMAIL}`}
                  >
                    {CONTACT_EMAIL}
                  </a>{" "}
                  or call {OFFICE_PHONE}.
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
                className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2"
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
                <Field
                  name="business"
                  label={labels.business}
                  autoComplete="organization"
                  required
                />
                <Field
                  name="phone"
                  label={labels.phone}
                  type="tel"
                  autoComplete="tel"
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
                              : "border-input bg-card hover:border-brand/50",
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
                              width={36}
                              height={50}
                              className="h-6 w-auto shrink-0"
                            />
                          ) : (
                            <span className="grid h-6 w-[1.1rem] shrink-0 place-items-center text-brand">
                              {option === "Other" ? (
                                <MessageSquareText className="size-4" />
                              ) : (
                                <Handshake className="size-4" />
                              )}
                            </span>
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
                <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-muted-foreground">
                    <span className="text-brand">*</span> Required. Need help now? Call{" "}
                    <a href={EMERGENCY_TEL} className="font-semibold text-brand hover:underline">
                      {EMERGENCY_PHONE}
                    </a>
                    .
                  </p>
                  <button
                    type="submit"
                    className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-sm bg-brand px-8 font-display font-semibold uppercase tracking-[0.1em] text-primary-foreground transition-colors hover:bg-primary-hover"
                  >
                    Submit{" "}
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
            <div className="rounded-sm border border-border bg-card p-7 sm:p-9">
              <p className="eyebrow">What happens next</p>
              <ol className="mt-6 space-y-0">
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
                    <span className="relative grid size-12 shrink-0 place-items-center rounded-full border border-brand/30 bg-brand/8 text-brand">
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
                label="Email"
                value={CONTACT_EMAIL}
                href={`mailto:${CONTACT_EMAIL}`}
              />
              <ContactTile
                icon={MapPin}
                label="Corporate Headquarters"
                value="3818 E Coronado Street, Anaheim CA"
                href={offices[0]?.href ?? "#"}
                external
              />
            </div>
          </Reveal>
        </div>
      </Anchor>

      {/* Offices */}
      <Anchor id="offices" label="Offices" className="border-y border-border bg-card">
        <div className="site-container py-16 lg:py-24">
          <Reveal className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-16">
            <SectionHeading
              eyebrow="Regional presence"
              title="Corporate headquarters & regional offices."
            />
            <p className="text-lg leading-relaxed text-muted-foreground lg:pb-2">
              Licensed to serve across the West, Southwest, Midwest, Southeast and Northeast—with a
              single number that reaches our team: {OFFICE_PHONE}.
            </p>
          </Reveal>

          {/* Desktop: office selector + detail over map */}
          <Reveal
            delay={120}
            className="mt-12 hidden overflow-hidden rounded-sm border border-border shadow-card lg:grid lg:grid-cols-[22rem_minmax(0,1fr)]"
          >
            <div
              role="tablist"
              aria-label="Offices"
              aria-orientation="vertical"
              className="flex flex-col bg-background"
            >
              {offices.map((item, index) => (
                <button
                  key={item.name}
                  type="button"
                  role="tab"
                  aria-selected={index === office}
                  aria-controls="office-panel"
                  onClick={() => setOffice(index)}
                  className={cn(
                    "group relative flex flex-1 items-center gap-4 border-b border-border px-6 py-5 text-left transition-colors last:border-b-0",
                    index === office ? "bg-card" : "hover:bg-card/70",
                  )}
                >
                  <span
                    className={cn(
                      "absolute inset-y-0 left-0 w-1",
                      index === office ? "bg-brand" : "bg-transparent",
                    )}
                    aria-hidden="true"
                  />
                  <MapPin
                    className={cn(
                      "size-5 shrink-0",
                      index === office ? "text-brand" : "text-brand/40",
                    )}
                    aria-hidden="true"
                  />
                  <span className="min-w-0">
                    <span
                      className={cn(
                        "block font-display text-lg font-semibold uppercase leading-tight",
                        index === office
                          ? "text-brand-ink"
                          : "text-muted-foreground group-hover:text-brand-ink",
                      )}
                    >
                      {item.name}
                    </span>
                    <span className="mt-0.5 block text-xs tracking-wide text-muted-foreground">
                      {item.states.length ? item.states.join(" · ") : "Anaheim, California"}
                    </span>
                  </span>
                </button>
              ))}
            </div>
            <div
              id="office-panel"
              role="tabpanel"
              className="surface-dark relative isolate flex min-h-[30rem] items-end overflow-hidden bg-navy-deep p-10"
            >
              <div
                className="diagonal-lines absolute inset-0 -z-10 opacity-40"
                aria-hidden="true"
              />
              <img
                src={contact.images.map}
                alt="Map of Right Angle Solutions service coverage"
                className="absolute inset-x-10 top-8 -z-10 mx-auto w-[calc(100%-5rem)] max-w-3xl opacity-90"
              />
              <div
                key={currentOffice.name}
                className="w-full max-w-md animate-in fade-in slide-in-from-bottom-2 rounded-sm border border-on-dark/15 bg-navy-deep/85 p-7 backdrop-blur-md duration-300"
              >
                <p className="eyebrow">{office === 0 ? "Headquarters" : "Regional office"}</p>
                <p className="mt-2 font-display text-3xl font-semibold uppercase leading-tight text-on-dark">
                  {currentOffice.name}
                </p>
                <div className="mt-3 text-on-dark/85">
                  {currentOffice.lines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
                {currentOffice.states.length ? (
                  <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="States served">
                    {currentOffice.states.map((state) => (
                      <li
                        key={state}
                        className="rounded-sm bg-mist/15 px-2.5 py-1 font-display text-sm font-semibold tracking-[0.08em] text-mist"
                      >
                        {state}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <a
                    href={OFFICE_TEL}
                    className="flex items-center justify-center gap-2 rounded-sm bg-on-dark px-4 py-3 font-display text-sm font-bold tracking-[0.04em] text-navy-deep hover:bg-mist"
                  >
                    <Phone className="size-4" aria-hidden="true" /> {OFFICE_PHONE}
                  </a>
                  <a
                    href={currentOffice.href}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 rounded-sm border border-on-dark/30 px-4 py-3 font-display text-sm font-semibold uppercase tracking-[0.12em] text-on-dark hover:bg-on-dark/10"
                  >
                    <Navigation className="size-4" aria-hidden="true" /> Map
                  </a>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Mobile / tablet: office cards */}
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:hidden">
            {offices.map((item, index) => (
              <li
                key={item.name}
                className={cn(
                  "flex flex-col rounded-sm border bg-background p-6",
                  index === 0 ? "border-brand/40" : "border-border",
                )}
              >
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-display text-xl font-semibold uppercase leading-tight text-brand-ink">
                    {item.name}
                  </h3>
                  <MapPin className="size-5 shrink-0 text-brand" aria-hidden="true" />
                </div>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 flex-1 text-muted-foreground hover:text-brand"
                >
                  {item.lines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </a>
                <a
                  href={OFFICE_TEL}
                  className="mt-4 inline-flex items-center gap-2 border-t border-border pt-3 font-display font-semibold text-brand-ink"
                >
                  <Phone className="size-4 text-brand" aria-hidden="true" /> {OFFICE_PHONE}
                </a>
              </li>
            ))}
          </ul>
          <img
            src={contact.images.map}
            alt="Map of Right Angle Solutions service coverage"
            loading="lazy"
            className="mt-6 w-full rounded-sm bg-navy-deep p-6 lg:hidden"
          />
        </div>
      </Anchor>

      {/* Careers */}
      <Anchor id="careers" label="Careers" className="bg-background">
        <div className="site-container py-16 lg:py-20">
          <Reveal className="surface-dark relative isolate grid overflow-hidden rounded-sm bg-navy-deep lg:grid-cols-2">
            <div className="flex flex-col justify-center p-8 sm:p-12">
              <p className="eyebrow">Careers</p>
              <h2 className="display-title mt-3 text-5xl text-on-dark">{contact.careers.title}</h2>
              <p className="mt-4 max-w-md text-lg leading-relaxed text-on-dark/85">
                {contact.careers.text}
              </p>
              <ButtonLink href={CAREERS_URL} icon="external" className="mt-8 self-start">
                {contact.careers.label}
              </ButtonLink>
            </div>
            <img
              src={contact.images.careers}
              alt="Right Angle Solutions team members on a job site"
              loading="lazy"
              className="h-full min-h-64 w-full object-cover"
            />
          </Reveal>
        </div>
      </Anchor>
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
        <span className="mt-0.5 block truncate font-display text-xl font-semibold text-brand-ink">
          {value}
        </span>
      </span>
      <ArrowUpRight
        className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-brand"
        aria-hidden="true"
      />
    </a>
  );
}

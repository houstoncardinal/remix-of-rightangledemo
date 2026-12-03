import type { FormEvent } from "react";
import { ArrowUpRight, Mail, MapPin, Phone, Users } from "lucide-react";

import {
  CAREERS_URL,
  CONTACT_EMAIL,
  EMERGENCY_PHONE,
  MAP_URL,
  OFFICE_PHONE,
  SERVICE_REQUEST_URL,
  divisions,
  offices,
} from "@/data/site";
import { ButtonLink, EmergencyStrip, PageHero, SectionHeading } from "./Shared";

export function ContactPage() {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = `Website enquiry from ${data.get("firstName")} ${data.get("lastName")} — ${data.get("business")}`;
    const body = [
      `Name: ${data.get("firstName")} ${data.get("lastName")}`,
      `Business: ${data.get("business")}`,
      `Email: ${data.get("email")}`,
      `Phone: ${data.get("phone")}`,
      `Interested in: ${data.get("interest")}`,
      "",
      "Message:",
      String(data.get("message") || "No additional message provided."),
    ].join("\n");
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="How can we help you?"
        description="Tell us about your facility, project, or emergency service need. Our team is ready to connect you with the right RAS division."
        image="https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/iStock-1174965989-1920x1281.jpg"
        current="Contact"
      />

      <section className="section-space bg-background">
        <div className="site-container grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <SectionHeading
              eyebrow="Start a conversation"
              title="One team. The right solution."
              description="For general enquiries and partnership conversations, contact our corporate team. For urgent service needs, call our 24-hour line."
            />
            <div className="mt-8 space-y-4">
              <a href="tel:9519343081" className="flex items-center gap-4 border border-border bg-card p-5 shadow-card transition-colors hover:border-primary">
                <Phone className="size-6 shrink-0 text-primary" aria-hidden="true" />
                <div><p className="text-sm text-muted-foreground">Corporate office</p><p className="font-display text-2xl font-semibold">{OFFICE_PHONE}</p></div>
              </a>
              <a href={`mailto:${CONTACT_EMAIL}`} className="flex items-center gap-4 border border-border bg-card p-5 shadow-card transition-colors hover:border-primary">
                <Mail className="size-6 shrink-0 text-primary" aria-hidden="true" />
                <div className="min-w-0"><p className="text-sm text-muted-foreground">Email</p><p className="break-all font-display text-xl font-semibold">{CONTACT_EMAIL}</p></div>
              </a>
              <a href={MAP_URL} target="_blank" rel="noreferrer" className="flex items-center gap-4 border border-border bg-card p-5 shadow-card transition-colors hover:border-primary">
                <MapPin className="size-6 shrink-0 text-primary" aria-hidden="true" />
                <div><p className="text-sm text-muted-foreground">Corporate headquarters</p><p className="font-display text-xl font-semibold uppercase">Anaheim, California</p></div>
              </a>
            </div>
            <div className="mt-8 bg-navy p-6 text-on-dark">
              <p className="font-display text-2xl font-semibold uppercase">Need service now?</p>
              <p className="mt-2 text-on-dark-muted">Use our existing secure service-request portal for the fastest response.</p>
              <ButtonLink href={SERVICE_REQUEST_URL} className="mt-5">Request service</ButtonLink>
            </div>
          </div>

          <div className="border-t-4 border-primary bg-card p-6 shadow-card sm:p-9">
            <p className="eyebrow">General enquiry</p>
            <h2 className="display-title mt-3 text-4xl">Send our team a message</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Submitting opens your email application with a pre-filled message to {CONTACT_EMAIL}. Review and send it there to complete your enquiry.
            </p>
            <form onSubmit={handleSubmit} className="mt-7 grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="firstName" className="mb-2 block text-sm font-semibold">First name *</label>
                <input id="firstName" name="firstName" autoComplete="given-name" required maxLength={80} className="form-field" />
              </div>
              <div>
                <label htmlFor="lastName" className="mb-2 block text-sm font-semibold">Last name *</label>
                <input id="lastName" name="lastName" autoComplete="family-name" required maxLength={80} className="form-field" />
              </div>
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-semibold">Email *</label>
                <input id="email" name="email" type="email" autoComplete="email" required maxLength={160} className="form-field" />
              </div>
              <div>
                <label htmlFor="phone" className="mb-2 block text-sm font-semibold">Phone *</label>
                <input id="phone" name="phone" type="tel" autoComplete="tel" required maxLength={40} className="form-field" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="business" className="mb-2 block text-sm font-semibold">Business *</label>
                <input id="business" name="business" autoComplete="organization" required maxLength={140} className="form-field" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="interest" className="mb-2 block text-sm font-semibold">Interested in? *</label>
                <select id="interest" name="interest" required defaultValue="" className="form-field">
                  <option value="" disabled>Select a division or service</option>
                  {divisions.map((division) => <option key={division.path} value={division.title}>{division.title}</option>)}
                  <option value="Service partnership">Becoming a service partner</option>
                  <option value="General enquiry">General enquiry</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="message" className="mb-2 block text-sm font-semibold">Message</label>
                <textarea id="message" name="message" rows={5} maxLength={3000} className="form-field resize-y" />
              </div>
              <div className="sm:col-span-2">
                <button type="submit" className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-sm bg-primary px-6 py-3 font-display font-semibold uppercase tracking-wider text-primary-foreground transition-colors hover:bg-primary-hover sm:w-auto">
                  Prepare email <ArrowUpRight className="size-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      <EmergencyStrip />

      <section className="section-space bg-steel">
        <div className="site-container">
          <SectionHeading
            eyebrow="Regional presence"
            title="Coast-to-coast coverage"
            description={`Call ${OFFICE_PHONE} to connect with any of our regional teams.`}
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {offices.map((office) => {
              const content = (
                <>
                  <MapPin className="size-6 shrink-0 text-primary" aria-hidden="true" />
                  <div className="mt-5">
                    <h3 className="font-display text-2xl font-semibold uppercase">{office.name}</h3>
                    <p className="mt-2 text-muted-foreground">{office.detail}</p>
                    <p className="mt-4 font-display text-lg font-semibold text-foreground">{OFFICE_PHONE}</p>
                  </div>
                </>
              );
              return office.href ? (
                <a key={office.name} href={office.href} target="_blank" rel="noreferrer" className="block border border-border bg-card p-6 shadow-card transition-colors hover:border-primary">{content}</a>
              ) : (
                <article key={office.name} className="border border-border bg-card p-6 shadow-card">{content}</article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-navy-deep text-on-dark">
        <div className="site-container grid gap-8 py-14 md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center">
          <Users className="size-12 shrink-0 text-primary" strokeWidth={1.4} aria-hidden="true" />
          <div className="min-w-0">
            <h2 className="display-title text-4xl">Join our team</h2>
            <p className="mt-2 text-on-dark-muted">Explore current job openings with Right Angle Solutions, Inc. on Indeed.</p>
          </div>
          <ButtonLink href={CAREERS_URL} className="shrink-0">View job openings</ButtonLink>
        </div>
      </section>
    </>
  );
}

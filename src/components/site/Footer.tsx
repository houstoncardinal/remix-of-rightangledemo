import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { Link } from "@tanstack/react-router";

import {
  CAREERS_URL,
  CONTACT_EMAIL,
  EMERGENCY_PHONE,
  HEADQUARTERS,
  MAP_URL,
  OFFICE_PHONE,
  REVIEW_URL,
  SERVICE_REQUEST_URL,
  divisions,
} from "@/data/site";

export function Footer() {
  return (
    <footer className="bg-navy-deep text-on-dark">
      <div className="site-container grid gap-12 py-14 md:grid-cols-2 lg:grid-cols-[1.05fr_1.2fr_1fr_auto] lg:gap-10 lg:py-20">
        <div>
          <Link to="/" aria-label="Right Angle Solutions home" className="inline-block">
            <img
              src="https://www.rightanglesolutionsinc.com/wp-content/uploads/2025/01/Group-42.svg"
              alt="RAS — Right Angle Solutions"
              className="h-20 w-auto"
              loading="lazy"
            />
          </Link>
          <p className="mt-6 max-w-sm text-on-dark-muted">
            Integrated facility maintenance, construction, environmental, safety, and specialty services for partners nationwide.
          </p>
          <a
            href={REVIEW_URL}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-wider text-on-dark hover:text-primary"
          >
            Leave us a review <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </div>

        <div>
          <h2 className="font-display text-xl font-semibold uppercase tracking-wide">Our divisions</h2>
          <ul className="mt-5 space-y-3">
            {divisions.map((division) => (
              <li key={division.path}>
                <Link to={division.path} className="text-sm text-on-dark-muted transition-colors hover:text-on-dark">
                  {division.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-display text-xl font-semibold uppercase tracking-wide">Contact</h2>
          <div className="mt-5 space-y-5 text-sm">
            <a href={MAP_URL} target="_blank" rel="noreferrer" className="flex gap-3 text-on-dark-muted hover:text-on-dark">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>{HEADQUARTERS}</span>
            </a>
            <a href="tel:9519343081" className="flex items-center gap-3 text-on-dark-muted hover:text-on-dark">
              <Phone className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>Office: {OFFICE_PHONE}</span>
            </a>
            <a href="tel:8552180440" className="flex items-center gap-3 text-on-dark-muted hover:text-on-dark">
              <Phone className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>24/7 service: {EMERGENCY_PHONE}</span>
            </a>
            <a href={`mailto:${CONTACT_EMAIL}`} className="flex items-center gap-3 break-all text-on-dark-muted hover:text-on-dark">
              <Mail className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>{CONTACT_EMAIL}</span>
            </a>
          </div>
        </div>

        <div>
          <h2 className="font-display text-xl font-semibold uppercase tracking-wide">Get started</h2>
          <div className="mt-5 flex flex-col items-start gap-4 text-sm">
            <a
              href={SERVICE_REQUEST_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-sm bg-primary px-5 py-3 font-display font-semibold uppercase tracking-wide text-primary-foreground hover:bg-primary-hover"
            >
              Request service <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
            <Link to="/contact" className="text-on-dark-muted hover:text-on-dark">Contact our team</Link>
            <Link to="/about-us" className="text-on-dark-muted hover:text-on-dark">Who we are</Link>
            <Link to="/why-choose-us" className="text-on-dark-muted hover:text-on-dark">Why choose us</Link>
            <a href={CAREERS_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-on-dark-muted hover:text-on-dark">
              Join our team <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-on-dark/15">
        <div className="site-container flex flex-col gap-4 py-6 text-sm text-on-dark-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Right Angle Solutions, Inc.® All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/privacy-policy" className="hover:text-on-dark">Privacy policy</Link>
            <Link to="/terms-conditions" className="hover:text-on-dark">Terms & conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

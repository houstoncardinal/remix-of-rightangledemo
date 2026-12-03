import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { CAREERS_URL, SERVICE_REQUEST_URL, divisions, type SitePath } from "@/data/site";
import { markets } from "@/data/markets";
import { PageHero } from "./Shared";

const groups: { title: string; links: { label: string; to: SitePath }[] }[] = [
  {
    title: "Company",
    links: [
      { label: "Home", to: "/" },
      { label: "Who we are", to: "/about-us" },
      { label: "Why choose us", to: "/why-choose-us" },
      { label: "Contact", to: "/contact" },
    ],
  },
  {
    title: "Divisions",
    links: [
      { label: "All divisions", to: "/divisions" },
      ...divisions.map((division) => ({ label: division.title, to: division.path as SitePath })),
    ],
  },
  {
    title: "Markets",
    links: [
      { label: "All markets", to: "/markets" },
      ...markets.map((market) => ({ label: market.title, to: market.path as SitePath })),
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy policy", to: "/privacy-policy" },
      { label: "Terms of use", to: "/terms-conditions" },
    ],
  },
];

export function SiteMapPage() {
  return (
    <>
      <PageHero
        eyebrow="Find your way"
        title="Site map"
        description="Every page on the Right Angle Solutions website, in one place."
        image="/images/partner-mountains.jpg"
        crumbs={[{ label: "Site map" }]}
      />
      <section className="section-space bg-background">
        <div className="site-container grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {groups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="eyebrow">{group.title}</h2>
              <ul className="mt-4 divide-y divide-border border-y border-border">
                {group.links.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="group flex items-center justify-between gap-4 py-3.5 font-display text-lg font-semibold uppercase text-foreground transition-colors hover:text-brand"
                    >
                      {link.label}
                      <ArrowRight
                        className="size-4 shrink-0 text-brand transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="site-container mt-12 flex flex-wrap gap-x-8 gap-y-3 text-sm text-muted-foreground">
          <a
            href={SERVICE_REQUEST_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-brand"
          >
            Request service <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
          <a
            href={CAREERS_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-brand"
          >
            Careers <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>
    </>
  );
}

import { HeartHandshake, ShieldCheck, Users, Workflow } from "lucide-react";

import { values } from "@/data/site";
import { PageHero, PartnerCta, SectionHeading } from "./Shared";

const valueIcons = [Workflow, HeartHandshake, ShieldCheck, Users];
const communityPartners = [
  {
    name: "Disney VoluntEARS",
    image: "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/10/disney-voluntEARS.png",
    href: "https://disneyconnect.com/disneyland/our-impact/disney-voluntears/",
  },
  {
    name: "Feeding America",
    image: "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/10/Feeding_America_logo.svg.png",
    href: "https://www.feedingamerica.org/",
  },
  {
    name: "Habitat for Humanity",
    image: "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/10/HallCounty_Hz_2clr-.png",
    href: "https://www.habitat.org/",
  },
  {
    name: "St. Jude",
    image: "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/10/St.-Jude-Logo-2002.png",
    href: "https://www.stjude.org/",
  },
  {
    name: "Waterkeeper Alliance",
    image: "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/10/WKA_Logo_Blue_on_Transparent_903x.png",
    href: "https://waterkeeper.org/",
  },
  {
    name: "Wounded Warrior Project",
    image: "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/10/wounded-warrior-project-vector-logo.png",
    href: "https://www.woundedwarriorproject.org/",
  },
];

export function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Who we serve"
        title="Our mission"
        description="Reliable, best-in-class professional services that help our partners meet their business goals—delivered with thoroughness, trust, and integrity."
        image="https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/Ware-Construciton-2-scaled-1-1920x1440.webp"
        current="Who We Are"
      />

      <section className="section-space bg-background">
        <div className="site-container grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="eyebrow">A 15-year legacy</p>
            <h2 className="display-title mt-3 text-5xl sm:text-6xl">Here today. Here for the long haul.</h2>
          </div>
          <div className="space-y-5 text-lg text-muted-foreground">
            <p>
              In a world driven by instant gratification and short-term gains, RAS stands apart. With nearly two decades of industry experience, we are committed to long-term stability in our team, finances, and operations.
            </p>
            <p>
              That’s how we ensure we’re here for you—not just today, but tomorrow, next year, and well into the future. We look ahead through the lens of long-term partnership.
            </p>
          </div>
        </div>
      </section>

      <section className="section-space bg-steel">
        <div className="site-container">
          <SectionHeading
            eyebrow="Our values"
            title="The standards behind every solution."
            description="Our values guide how we serve, communicate, work safely, and build relationships."
          />
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {values.map((value, index) => {
              const Icon = valueIcons[index] ?? Workflow;
              return (
                <article key={value.title} className="group border-l-4 border-primary bg-card p-7 shadow-card sm:p-9">
                  <Icon className="size-10 text-primary" strokeWidth={1.5} aria-hidden="true" />
                  <h3 className="mt-6 font-display text-3xl font-semibold uppercase">{value.title}</h3>
                  <p className="mt-4 text-muted-foreground">{value.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-space bg-background">
        <div className="site-container grid gap-10 lg:grid-cols-[0.65fr_1.35fr]">
          <div>
            <p className="eyebrow">Our leadership</p>
            <h2 className="display-title mt-3 text-5xl">Duane E. Cook</h2>
            <p className="mt-3 font-display text-xl font-semibold uppercase tracking-wide text-primary">Founder & CEO</p>
          </div>
          <div className="border-l-2 border-primary pl-7 text-lg leading-relaxed text-muted-foreground sm:pl-10">
            <p>
              Duane Cook, founder of Right Angle Solutions Inc.®, is a seasoned leader in facilities management who established the company with a steadfast commitment to integrity, safety, and practical solutions.
            </p>
            <p className="mt-5">
              Beginning with a hands-on approach, Duane developed RAS into the trusted “easy button” for clients, emphasizing long-term partnerships over quick transactions. Known for transparency and dedication, he ensures every project meets high standards without overcharging. His focus on understanding and aligning with partners’ goals has earned respect for a straightforward, results-driven approach.
            </p>
          </div>
        </div>
      </section>

      <section className="section-space border-y border-border bg-steel">
        <div className="site-container">
          <SectionHeading
            eyebrow="Giving back"
            title="To our community"
            description="RAS reinvests financially in our hometowns and commits time and energy to organizations that enrich communities and serve people in need. Together, we can and do make a difference."
            align="center"
          />
          <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden border border-border bg-border md:grid-cols-3">
            {communityPartners.map((partner) => (
              <a
                key={partner.name}
                href={partner.href}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-36 items-center justify-center bg-card p-7 transition-colors hover:bg-accent"
              >
                <img src={partner.image} alt={partner.name} className="max-h-20 w-auto object-contain" loading="lazy" />
              </a>
            ))}
          </div>
        </div>
      </section>

      <PartnerCta
        title="Build a lasting partnership with RAS."
        text="Schedule a call with our team to learn about tailored, turnkey solutions for your organization."
      />
    </>
  );
}

import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  Hammer,
  HardHat,
  Leaf,
  MapPinned,
  Quote,
  ShieldCheck,
  ShieldPlus,
  TrendingUp,
  UsersRound,
} from "lucide-react";

import heroAsset from "@/assets/ras-industrial-hero.webp.asset.json";
import {
  SERVICE_REQUEST_URL,
  certifications,
  divisions,
  markets,
  testimonials,
  type DivisionPath,
} from "@/data/site";
import { ButtonLink, PartnerCta, SectionHeading } from "./Shared";

const pillars: {
  title: string;
  lines: string[];
  path: DivisionPath;
  icon: typeof ShieldPlus;
}[] = [
  {
    title: "Safety",
    lines: ["Protecting people.", "Protecting operations."],
    path: "/divisions/safety-rescue",
    icon: ShieldPlus,
  },
  {
    title: "Services",
    lines: ["Building. Maintaining.", "Executing."],
    path: "/divisions/facility-maintenance-and-construction",
    icon: Hammer,
  },
  {
    title: "Specialty",
    lines: ["When ordinary", "construction isn’t enough."],
    path: "/divisions/fabrication-welding-and-erection",
    icon: HardHat,
  },
  {
    title: "Strategic",
    lines: ["Planning for continuity.", "Designing for resilience."],
    path: "/divisions/water-infrastructure",
    icon: TrendingUp,
  },
  {
    title: "Support",
    lines: ["Specialized people.", "Deployed where they’re needed."],
    path: "/divisions/amusement-park-novel-venue-services",
    icon: UsersRound,
  },
  {
    title: "Sustainables",
    lines: ["Critical resources.", "Resilient infrastructure."],
    path: "/divisions/environmental-services",
    icon: Leaf,
  },
];

export function HomePage() {
  return (
    <>
      <section className="relative isolate flex min-h-[560px] items-center overflow-hidden bg-navy-deep py-16 sm:min-h-[610px] lg:min-h-[650px]">
        <img
          src={heroAsset.url}
          alt="An RAS construction professional overlooking an industrial construction site at sunset"
          className="absolute inset-0 -z-20 size-full object-cover object-[62%_center]"
          fetchPriority="high"
        />
        <div className="hero-overlay absolute inset-0 -z-10" aria-hidden="true" />
        <div className="absolute inset-0 -z-10 bg-navy-deep/15" aria-hidden="true" />
        <div className="site-container relative w-full">
          <div className="max-w-2xl">
            <p className="font-display text-lg font-medium uppercase leading-snug tracking-[0.19em] text-on-dark sm:text-xl">
              Complex challenges.<br />
              <span className="text-primary">Real solutions.</span>
            </p>
            <h1 className="display-title mt-4 text-[4.1rem] text-on-dark sm:text-8xl lg:text-[7.1rem]">
              Built for<br />what’s next.
            </h1>
            <div className="mt-6 h-1 w-12 bg-primary" aria-hidden="true" />
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-on-dark-muted">
              Right Angle Solutions delivers integrated construction, technical services, and workforce solutions to the most demanding commercial, industrial, and government organizations.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <ButtonLink to="/divisions">Our capabilities</ButtonLink>
              <ButtonLink to="/contact" variant="outline">Partner with RAS</ButtonLink>
            </div>
          </div>
          <div className="absolute bottom-0 right-0 hidden w-56 xl:block">
            <div className="ml-auto mb-5 h-1 w-10 bg-primary" aria-hidden="true" />
            <p className="font-display text-2xl font-semibold uppercase leading-tight text-on-dark">
              People.<br />Expertise.<br />Execution.<br />
              <span className="mt-3 block text-xl">One accountable partner.</span>
            </p>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-background">
        <div className="site-container section-space !pb-10">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(18rem,0.75fr)] lg:items-center">
            <div>
              <p className="eyebrow">One relationship.</p>
              <h2 className="display-title mt-2 text-4xl sm:text-5xl">
                Six divisions. One accountable partner.
              </h2>
            </div>
            <p className="border-l-2 border-primary pl-6 text-lg text-muted-foreground">
              A multidisciplinary platform built to solve complex challenges and deliver lasting value.
            </p>
          </div>
          <div className="mt-12 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
            {pillars.map((pillar, index) => {
              const Icon = pillar.icon;
              return (
                <Link
                  key={pillar.title}
                  to={pillar.path}
                  className={`group flex min-h-64 flex-col items-center border-border px-4 py-7 text-center transition-colors hover:bg-accent ${
                    index % 2 === 0 ? "border-r" : "md:border-r"
                  } ${index < 4 ? "border-b md:border-b" : ""} xl:border-b-0 xl:border-r xl:last:border-r-0`}
                >
                  <Icon className={`size-12 ${pillar.title === "Safety" ? "text-safety-red" : "text-navy"}`} strokeWidth={1.5} aria-hidden="true" />
                  <h3 className="mt-5 font-display text-2xl font-semibold uppercase text-foreground group-hover:text-primary">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-snug text-muted-foreground">
                    {pillar.lines.map((line) => <span key={line} className="block">{line}</span>)}
                  </p>
                  <span className="mt-auto pt-5 font-display text-sm font-semibold uppercase tracking-wider text-foreground">
                    + <span className="group-hover:text-primary">Explore</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-navy-deep text-on-dark">
        <div className="diagonal-lines absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="site-container section-space relative">
          <div className="grid gap-7 lg:grid-cols-2 lg:items-end">
            <div>
              <p className="eyebrow">Our markets</p>
              <h2 className="display-title mt-3 max-w-2xl text-4xl sm:text-5xl lg:text-6xl">
                Solutions for a more resilient tomorrow.
              </h2>
            </div>
            <p className="max-w-xl text-lg text-on-dark-muted lg:justify-self-end">
              From mission-critical government facilities to complex industrial environments, we deliver the people, expertise, and execution to keep our customers moving forward.
            </p>
          </div>
          <div className="mt-12 grid gap-7 md:grid-cols-3">
            {markets.map((market) => (
              <article key={market.title} className="group">
                <div className="market-clip relative aspect-[4/3] overflow-hidden bg-navy">
                  <img
                    src={market.image}
                    alt={market.title}
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="market-shade absolute inset-0" aria-hidden="true" />
                  <h3 className="absolute bottom-5 left-8 right-8 font-display text-3xl font-semibold uppercase leading-none">
                    {market.title}
                  </h3>
                </div>
                <p className="mt-5 px-2 text-on-dark-muted">{market.description}</p>
              </article>
            ))}
          </div>
          <div className="mt-10 flex justify-end">
            <ButtonLink to="/why-choose-us" variant="outline">Explore our markets</ButtonLink>
          </div>
        </div>
      </section>

      <section className="section-space bg-background">
        <div className="site-container">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              eyebrow="Integrated expertise"
              title="Specialized divisions. Seamless delivery."
              description="Six focused teams work as one partner, bringing the right expertise to every facility challenge."
            />
            <ButtonLink to="/divisions" variant="dark" className="shrink-0">View all divisions</ButtonLink>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {divisions.map((division, index) => (
              <article key={division.path} className="group flex flex-col border border-border bg-card shadow-card">
                <Link to={division.path} className="relative block aspect-[4/3] overflow-hidden" tabIndex={-1} aria-hidden="true">
                  <img
                    src={division.cardImage}
                    alt=""
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <span className="absolute left-0 top-0 bg-navy px-4 py-2 font-display text-lg font-semibold text-on-dark">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </Link>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-3xl font-semibold uppercase leading-none text-foreground">
                    <Link to={division.path} className="transition-colors group-hover:text-primary">
                      {division.title}
                    </Link>
                  </h3>
                  <p className="mt-4 flex-1 text-muted-foreground">{division.overview}</p>
                  <Link
                    to={division.path}
                    className="mt-6 inline-flex items-center gap-3 font-display text-sm font-semibold uppercase tracking-wider text-primary"
                  >
                    Explore division <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="overflow-hidden bg-steel">
        <div className="grid lg:grid-cols-2">
          <div className="relative min-h-[420px] lg:min-h-[650px]">
            <img
              src="https://www.rightanglesolutionsinc.com/wp-content/uploads/2025/07/Facility-Main-7-scaled-min-1152x1536.webp"
              alt="RAS technician performing facility maintenance"
              className="absolute inset-0 size-full object-cover"
              loading="lazy"
            />
            <div className="absolute bottom-0 right-0 max-w-xs bg-primary p-7 text-primary-foreground">
              <p className="font-display text-5xl font-bold">15+</p>
              <p className="mt-1 font-display text-xl font-semibold uppercase">A legacy built for the long haul</p>
            </div>
          </div>
          <div className="flex items-center px-6 py-16 sm:px-12 lg:px-16 lg:py-20">
            <div className="max-w-2xl">
              <p className="eyebrow">Who we are</p>
              <h2 className="display-title mt-3 text-5xl sm:text-6xl">Built on trust. Proven in the field.</h2>
              <p className="mt-6 text-lg text-muted-foreground">
                Right Angle Solutions Inc.® strives to provide reliable, best-in-class, consistent professional services that help our partners meet their business goals. We deliver exceptional service, thorough work, and lasting partnerships built on trust and integrity.
              </p>
              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                {[
                  "Exceptional workmanship",
                  "Assurance of safety",
                  "Transparent partnership",
                  "Consistent execution",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3 font-display text-xl font-semibold uppercase">
                    <Check className="size-5 shrink-0 text-primary" aria-hidden="true" /> {item}
                  </div>
                ))}
              </div>
              <ButtonLink to="/about-us" variant="dark" className="mt-9">Discover who we are</ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <section className="section-space bg-background">
        <div className="site-container grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <div>
            <p className="eyebrow">Coast-to-coast services</p>
            <h2 className="display-title mt-3 text-5xl sm:text-6xl">Nationwide reach. Local accountability.</h2>
            <p className="mt-6 text-lg text-muted-foreground">
              RAS offers nationwide services through a lean, qualified team known for agility and rapid response. Our compact, highly efficient team delivers exceptional results with minimal resources, ensuring adaptability across the United States.
            </p>
            <div className="mt-8 grid gap-5 border-y border-border py-6 sm:grid-cols-2">
              <div className="flex items-center gap-4">
                <Clock3 className="size-9 shrink-0 text-primary" strokeWidth={1.5} aria-hidden="true" />
                <div><p className="font-display text-2xl font-semibold uppercase">24/7 response</p><p className="text-sm text-muted-foreground">Emergency service availability</p></div>
              </div>
              <div className="flex items-center gap-4">
                <MapPinned className="size-9 shrink-0 text-primary" strokeWidth={1.5} aria-hidden="true" />
                <div><p className="font-display text-2xl font-semibold uppercase">Coast to coast</p><p className="text-sm text-muted-foreground">Regional teams nationwide</p></div>
              </div>
            </div>
            <div className="mt-8 flex flex-wrap gap-4">
              <ButtonLink to="/contact">Let’s chat</ButtonLink>
              <ButtonLink href={SERVICE_REQUEST_URL} variant="dark">Request service</ButtonLink>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 -z-0 bg-accent" aria-hidden="true" />
            <img
              src="https://www.rightanglesolutionsinc.com/wp-content/uploads/2025/07/RAS-Map2-scaled-1-1920x1246.png"
              alt="Right Angle Solutions nationwide service coverage map"
              className="relative w-full border border-border bg-card object-cover shadow-card"
              loading="lazy"
            />
          </div>
        </div>
        <div className="site-container mt-16 border-t border-border pt-10">
          <p className="text-center font-display text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Safety, training & compliance credentials
          </p>
          <div className="mt-8 grid grid-cols-2 items-center gap-8 md:grid-cols-4">
            {certifications.map((certification) => (
              <div key={certification.name} className="flex h-20 items-center justify-center bg-card p-4">
                <img src={certification.image} alt={certification.name} className="max-h-16 w-auto object-contain" loading="lazy" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-space bg-steel">
        <div className="site-container">
          <SectionHeading
            eyebrow="Partner perspectives"
            title="Relationships that stand the test of time."
            description="Our partners value the consistency, professionalism, and problem-solving we bring to their operations."
            align="center"
          />
          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {testimonials.slice(0, 2).map((testimonial) => (
              <blockquote key={testimonial.name} className="relative border-l-4 border-primary bg-card p-7 shadow-card sm:p-9">
                <Quote className="absolute right-7 top-7 size-10 text-accent" aria-hidden="true" />
                <p className="relative text-xl leading-relaxed text-foreground">“{testimonial.quote}”</p>
                <footer className="mt-7">
                  <p className="font-display text-xl font-semibold uppercase">{testimonial.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{testimonial.role}</p>
                </footer>
              </blockquote>
            ))}
          </div>
          <div className="mt-9 text-center">
            <ButtonLink to="/why-choose-us" variant="dark">Why partners choose RAS</ButtonLink>
          </div>
        </div>
      </section>

      <PartnerCta
        title="Complex challenge? Let’s solve it together."
        text="Talk with our team about a tailored, turnkey solution for your facility, project, or ongoing service needs."
      />
    </>
  );
}

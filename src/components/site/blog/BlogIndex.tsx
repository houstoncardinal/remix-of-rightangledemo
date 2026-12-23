/**
 * /blog — RAS Insights. An editorial front page: the lead story, the latest
 * articles, topics and search, then a path from reading to a conversation
 * (capabilities and a call to action). Linked from the footer, not the main
 * navigation.
 */
import { Link, useNavigate } from "@tanstack/react-router";
import { Rss, Search, Siren, X } from "lucide-react";
import { ArrowRight, ArrowUpRight, Phone } from "@/components/site/icons";
import { useMemo, useState } from "react";

import { capabilities } from "@/data/capabilities";
import { BLOG_CATEGORIES, BLOG_NAME, categoryLabel } from "@/data/blog";
import {
  EMERGENCY_PHONE,
  EMERGENCY_TEL,
  OFFICE_PHONE,
  OFFICE_TEL,
  SERVICE_REQUEST_URL,
} from "@/data/site";
import { cn } from "@/lib/utils";
import { HeroBreadcrumbs, Reveal, ServicePartnerCta } from "../Shared";
import { FeatureCard, PostCard, PostRow, type CardPost } from "./BlogCards";

export function BlogIndex({ posts, topic }: { posts: CardPost[]; topic: string }) {
  const navigate = useNavigate({ from: "/blog/" });
  const [query, setQuery] = useState("");

  const topics = BLOG_CATEGORIES.map((item) => ({
    ...item,
    count: posts.filter((post) => post.category === item.id).length,
  })).filter((item) => item.count > 0);

  const filtering = Boolean(topic || query.trim());
  const results = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return posts.filter((post) => {
      if (topic && post.category !== topic) return false;
      if (!terms.length) return true;
      const haystack =
        `${post.title} ${post.dek} ${post.excerpt} ${categoryLabel(post.category)}`.toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });
  }, [posts, topic, query]);

  const lead = posts.find((post) => post.featured) ?? posts[0];
  const latest = posts.filter((post) => post !== lead).slice(0, 4);
  const more = posts.filter((post) => post !== lead && !latest.includes(post));

  const setTopic = (next: string) =>
    void navigate({ search: next ? { topic: next } : {}, resetScroll: false, replace: true });
  const clear = () => {
    setQuery("");
    setTopic("");
  };

  return (
    <div>
      {/* ------------------------------------------------------ Masthead -- */}
      <section className="surface-dark relative isolate overflow-hidden bg-navy-deep">
        <div className="diagonal-lines absolute inset-0 -z-10 opacity-50" aria-hidden="true" />
        <div
          className="absolute -right-40 -top-40 -z-10 size-[34rem] rounded-full bg-brand/40 blur-3xl"
          aria-hidden="true"
        />
        <div className="site-container grid gap-8 py-9 sm:py-11 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-end lg:gap-16 lg:py-14">
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-700">
            <HeroBreadcrumbs crumbs={[{ label: "Insights" }]} />
            <p className="eyebrow mt-5 flex items-center gap-3">
              <span className="h-px w-8 bg-current opacity-60" aria-hidden="true" />
              {BLOG_NAME}
            </p>
            <h1 className="display-title mt-3 text-[2.9rem] text-on-dark sm:text-[4rem] lg:text-[4.6rem]">
              Insight from the field.
            </h1>
            <p className="mt-4 max-w-2xl font-serif text-[1.12rem] leading-relaxed text-on-dark/90 sm:text-[1.25rem]">
              Practical guidance on emergency response, federal facilities, water infrastructure and
              facility operations—from the crews and project leads who do the work every day.
            </p>
          </div>

          <aside
            data-placement="Blog · Masthead"
            aria-label="Talk to RAS"
            className="surface-light rounded-sm bg-white p-5 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)] animate-in fade-in slide-in-from-bottom-3 delay-150 duration-700 fill-mode-both sm:p-6"
          >
            <p className="font-display text-[0.78rem] font-semibold uppercase tracking-[0.2em] text-eyebrow">
              Have a project or an emergency?
            </p>
            <p className="mt-1.5 font-display text-[1.6rem] font-bold uppercase leading-[1.02] text-brand-ink">
              Talk to the people who do the work.
            </p>
            <div className="mt-4 grid gap-2">
              <a
                href={SERVICE_REQUEST_URL}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex min-h-11 items-center justify-between gap-3 rounded-sm bg-brand px-4 font-display text-[0.9rem] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-primary-hover"
              >
                Request service
                <ArrowUpRight
                  className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
              <a
                href={EMERGENCY_TEL}
                className="inline-flex min-h-11 items-center justify-between gap-3 rounded-sm border border-safety-red/25 bg-safety-red/[0.06] px-4 font-display text-[0.9rem] font-semibold uppercase tracking-[0.08em] text-safety-red transition-colors hover:bg-safety-red/10"
              >
                <span className="inline-flex items-center gap-2">
                  <Siren className="size-4" aria-hidden="true" /> 24/7 emergency
                </span>
                <span className="phone-number">{EMERGENCY_PHONE}</span>
              </a>
            </div>
          </aside>
        </div>
      </section>

      {/* ---------------------------------------------------- Topic bar -- */}
      <div className="sticky top-[var(--header-h,7.5rem)] z-30 border-b border-border bg-white/92 backdrop-blur-xl">
        <div className="site-container flex flex-col gap-2.5 py-3 md:flex-row md:items-center md:gap-6">
          <div
            role="group"
            aria-label="Topics"
            className="-mx-1 flex min-w-0 flex-1 gap-1.5 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {[{ id: "", label: "All insights", count: posts.length }, ...topics].map((item) => {
              const active = topic === item.id;
              return (
                <button
                  key={item.id || "all"}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTopic(item.id)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 font-display text-[0.82rem] font-semibold uppercase tracking-[0.1em] transition-colors",
                    active
                      ? "border-brand bg-brand text-white"
                      : "border-border bg-white text-muted-foreground hover:border-brand/40 hover:text-brand",
                  )}
                >
                  {item.label}
                  <span className={cn("tabular-nums", active ? "text-mist" : "text-brand/50")}>
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>
          <label className="relative md:w-72">
            <span className="sr-only">Search articles</span>
            <Search
              className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search insights"
              className="h-10 w-full rounded-full border border-border bg-tint pl-9 pr-4 text-[0.95rem] outline-none transition focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/10"
            />
          </label>
        </div>
      </div>

      {/* -------------------------------------------------- Front page -- */}
      {!filtering && lead ? (
        <section aria-label="Latest insights" className="bg-white">
          <div className="site-container grid gap-10 py-10 sm:py-12 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-12 lg:py-14 xl:gap-16">
            <Reveal>
              <FeatureCard post={lead} />
            </Reveal>
            {latest.length ? (
              <Reveal delay={120} className="lg:border-l lg:border-border lg:pl-10 xl:pl-12">
                <h2 className="flex items-center gap-3 border-b-2 border-brand-ink pb-3 font-display text-[0.9rem] font-bold uppercase tracking-[0.22em] text-brand-ink">
                  Latest
                </h2>
                <div className="divide-y divide-border">
                  {latest.map((post, index) => (
                    <PostRow key={post.slug} post={post} number={index + 1} />
                  ))}
                </div>
                <div
                  data-placement="Blog · Ask our team"
                  className="mt-6 rounded-sm border border-border bg-tint p-5"
                >
                  <p className="font-display text-[0.78rem] font-semibold uppercase tracking-[0.2em] text-eyebrow">
                    Ask our team
                  </p>
                  <p className="mt-1.5 font-display text-[1.35rem] font-bold uppercase leading-[1.05] text-brand-ink">
                    Have a question about your facility?
                  </p>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-muted-foreground">
                    Send it to a project lead. We answer every message—and the best questions become
                    future articles.
                  </p>
                  <Link
                    to="/contact"
                    hash="enquiry"
                    className="mt-4 inline-flex items-center gap-2 font-display text-[0.85rem] font-semibold uppercase tracking-[0.14em] text-brand hover:text-brand-ink"
                  >
                    Ask a question <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </Reveal>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* ---------------------------------------------------- Articles -- */}
      {filtering || more.length ? (
        <section
          id="all-articles"
          aria-label={filtering ? "Search results" : "More insights"}
          className={cn(
            "scroll-mt-[calc(var(--header-h,7.5rem)+4rem)]",
            filtering ? "bg-white" : "border-t border-border bg-tint",
          )}
        >
          <div className="site-container py-10 sm:py-12 lg:py-14">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow tracking-[0.24em]">
                  {filtering ? "Showing" : "More insights"}
                </p>
                <h2 className="display-title mt-2 text-[2.2rem] text-brand-ink sm:text-[2.8rem]">
                  {filtering
                    ? `${results.length} article${results.length === 1 ? "" : "s"}${topic ? ` in ${categoryLabel(topic)}` : ""}`
                    : "Keep reading."}
                </h2>
              </div>
              {filtering ? (
                <button
                  type="button"
                  onClick={clear}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-3.5 py-1.5 font-display text-[0.82rem] font-semibold uppercase tracking-[0.12em] text-brand hover:border-brand"
                >
                  <X className="size-3.5" aria-hidden="true" /> Clear
                </button>
              ) : null}
            </div>
            {(filtering ? results : more).length ? (
              <div className="mt-8 grid gap-x-8 gap-y-11 sm:grid-cols-2 lg:grid-cols-3">
                {(filtering ? results : more).map((post) => (
                  <PostCard key={post.slug} post={post} />
                ))}
              </div>
            ) : (
              <div className="mt-8 rounded-sm border border-dashed border-border bg-white px-6 py-12 text-center">
                <p className="font-display text-xl font-semibold uppercase tracking-[0.04em] text-brand-ink">
                  No articles match that yet.
                </p>
                <p className="mx-auto mt-2 max-w-md text-muted-foreground">
                  Try another topic—or ask us directly. A project lead can answer your question.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={clear}
                    className="rounded-sm border border-brand/30 px-4 py-2 font-display text-sm font-semibold uppercase tracking-[0.12em] text-brand hover:bg-brand/5"
                  >
                    Show all articles
                  </button>
                  <Link
                    to="/contact"
                    hash="enquiry"
                    className="rounded-sm bg-brand px-4 py-2 font-display text-sm font-semibold uppercase tracking-[0.12em] text-white hover:bg-primary-hover"
                  >
                    Ask a question
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>
      ) : (
        <span id="all-articles" className="block scroll-mt-[calc(var(--header-h,7.5rem)+4rem)]" />
      )}

      {/* ----------------------------------------- From reading to doing -- */}
      <section aria-labelledby="blog-capabilities" className="border-t border-border bg-white">
        <div className="site-container py-10 sm:py-12 lg:py-14">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div>
              <p className="eyebrow tracking-[0.24em]">Put insight into action</p>
              <h2
                id="blog-capabilities"
                className="display-title mt-2 text-[2.2rem] text-brand-ink sm:text-[2.8rem]"
              >
                What RAS delivers.
              </h2>
            </div>
            <a
              href="/blog/rss.xml"
              className="inline-flex items-center gap-2 font-display text-[0.85rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground hover:text-brand"
            >
              <Rss className="size-4" aria-hidden="true" /> RSS feed
            </a>
          </div>
          <ul className="mt-7 grid gap-px overflow-hidden rounded-sm border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {capabilities.map((capability) => (
              <li key={capability.path} className="bg-white">
                <Link
                  to={capability.path}
                  className="group flex h-full items-start gap-3.5 p-5 transition-colors hover:bg-tint"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-mist-soft text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                    <capability.icon className="size-[1.15rem]" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-[1.08rem] font-bold uppercase leading-tight tracking-[0.02em] text-brand-ink">
                      {capability.title}
                    </span>
                    <span className="mt-1 block text-[0.9rem] leading-snug text-muted-foreground">
                      {capability.summary}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.95rem] text-muted-foreground">
            Prefer to talk it through?
            <a
              href={OFFICE_TEL}
              className="inline-flex items-center gap-1.5 font-semibold text-brand hover:text-brand-ink"
            >
              <Phone className="size-4" aria-hidden="true" /> Office{" "}
              <span className="phone-number">{OFFICE_PHONE}</span>
            </a>
            <Link
              to="/contact"
              hash="enquiry"
              className="inline-flex items-center gap-1.5 font-semibold text-brand hover:text-brand-ink"
            >
              Send a message <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </p>
        </div>
      </section>

      <ServicePartnerCta
        title="Ready when you are."
        text="From a single repair to a multi-site program, one accountable team plans, self-performs and delivers—with 24/7/365 emergency response nationwide."
        image="/images/field/crew-sunrise-equipment.jpg"
      />
    </div>
  );
}

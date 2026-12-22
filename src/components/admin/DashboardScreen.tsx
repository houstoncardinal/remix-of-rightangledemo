/**
 * Command center: the whole RAS platform at a glance — traffic, leads
 * (calls, Request Service, form submissions), where visitors are versus where
 * RAS operates, how each division / market / capability page performs,
 * hiring, and what needs attention.
 */
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Eye,
  FileText,
  Inbox,
  LifeBuoy,
  MapPin,
  Megaphone,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import { EVENTS, ticketRef } from "@/data/admin";
import { applicationRef, isLive } from "@/data/careers";
import { capabilities } from "@/data/capabilities";
import { about, offices, serviceRegions, servedStates } from "@/data/content";
import { markets } from "@/data/markets";
import { CSLB_LICENSE, EMERGENCY_PHONE, OFFICE_PHONE, divisions, registrations } from "@/data/site";
import { officePins, usStates, US_MAP_VIEWBOX } from "@/data/us-map";
import { cn } from "@/lib/utils";
import { conversionsOf, TrafficChart } from "./AnalyticsScreen";
import {
  Empty,
  Kpi,
  Loading,
  Panel,
  Pill,
  Segmented,
  Sparkline,
  mergeCounts,
  pageLabel,
  sumBy,
  timeAgo,
  useAdminData,
  useAnalytics,
  useCareers,
  type Analytics,
} from "./kit";
import { seoIssues, sitePages } from "./WebsiteScreen";

type Days = Analytics["current"];

const ev = (rows: Days, name: string) => sumBy(rows, (d) => d.events[name] ?? 0);
const callsOf = (rows: Days) => ev(rows, "call_emergency") + ev(rows, "call_office");

const STATE_NAMES = Object.fromEntries(usStates.map((state) => [state.code, state.name]));

export function DashboardScreen() {
  const { data, isLoading } = useAdminData();
  const month = useAnalytics(30);
  const careers = useCareers();
  if (isLoading || !data || month.isLoading || !month.data)
    return <Loading label="Loading your command center…" />;

  const days = month.data.current;
  const today = days.at(-1);
  // Compare the last 7 complete days with the 7 before them (today is still in progress).
  const week = days.slice(-8, -1);
  const lastWeek = days.slice(-15, -8);
  const spark = (pick: (d: Days[number]) => number) => days.slice(-15).map(pick);

  const visitors = sumBy(week, (d) => d.visitorCount);
  const requestOpens = ev(week, "request_service");
  const calls = callsOf(week);
  const real = data.submissions.filter((s) => !s.spam);
  const age = (iso: string) => Date.now() - new Date(iso).getTime();
  const formsWeek = real.filter((s) => age(s.createdAt) < 7 * 86_400_000).length;
  const formsPrev = real.filter(
    (s) => age(s.createdAt) >= 7 * 86_400_000 && age(s.createdAt) < 14 * 86_400_000,
  ).length;
  const formSpark = Array.from({ length: 15 }, (_, index) => {
    const day = new Date(Date.now() - (14 - index) * 86_400_000).toISOString().slice(0, 10);
    return real.filter((s) => s.createdAt.slice(0, 10) === day).length;
  });

  const unread = real.filter((s) => !s.read);
  const emergencies = unread.filter((s) => s.tags?.includes("emergency"));
  const openTickets = data.tickets.filter((t) => t.status !== "resolved");
  const seoProblems = sitePages.filter((page) => seoIssues(page).length).length;
  const jobs = careers.data?.jobs ?? [];
  const applicants = (careers.data?.applications ?? []).filter((a) => !a.spam);
  const newApplicants = applicants.filter((a) => !a.read);
  const liveJobs = jobs.filter((job) => isLive(job));
  const liveNow = days.flatMap((d) => d.recent).filter((entry) => age(entry.t) < 5 * 60_000).length;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const leads = requestOpens + calls + formsWeek;

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-[linear-gradient(120deg,#0f1a33_0%,#1b2c52_55%,#334a76_100%)] p-5 text-white shadow-[0_30px_60px_-40px_rgb(15_26_51/0.8)] sm:p-7 lg:p-8">
        <div
          className="pointer-events-none absolute -right-24 -top-32 size-[28rem] rounded-full bg-[radial-gradient(circle,rgb(185_192_216/0.22),transparent_65%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:36px_36px] [mask-image:linear-gradient(90deg,transparent,black)]"
          aria-hidden="true"
        />
        <div className="relative grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div>
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-mist">
              {new Date().toLocaleDateString(undefined, {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </p>
            <h1 className="mt-2 font-display text-[2.1rem] font-semibold uppercase leading-[0.95] tracking-[0.01em] sm:text-[2.6rem]">
              {greeting}.
            </h1>
            <p className="mt-3 max-w-2xl text-[0.98rem] leading-relaxed text-white/75">
              In the last 7 days,{" "}
              <strong className="text-white">{visitors.toLocaleString()}</strong> people visited the
              site and RAS received <strong className="text-white">{leads.toLocaleString()}</strong>{" "}
              leads: {calls} calls, {requestOpens} Request Service opens and {formsWeek} form
              submissions.
              {emergencies.length ? (
                <span className="ml-1 font-semibold text-[#ffb4bf]">
                  {emergencies.length} emergency request{emergencies.length === 1 ? "" : "s"}{" "}
                  waiting.
                </span>
              ) : null}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <HeroLink to="/admin/requests" icon={<Inbox className="size-4" />} primary>
                {unread.length ? `${unread.length} unread` : "Form submissions"}
              </HeroLink>
              <HeroLink to="/admin/careers" icon={<Plus className="size-4" />} search={{ new: 1 }}>
                Post a job
              </HeroLink>
              <HeroLink to="/admin/website" icon={<Megaphone className="size-4" />}>
                Announcement
              </HeroLink>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/10 ring-1 ring-white/10 sm:grid-cols-4 lg:grid-cols-2">
            {[
              { label: "On the site now", value: liveNow, live: true },
              { label: "Visitors today", value: today?.visitorCount ?? 0 },
              { label: "Request opens today", value: today?.events["request_service"] ?? 0 },
              { label: "Calls today", value: today ? callsOf([today]) : 0 },
            ].map((stat) => (
              <div key={stat.label} className="bg-[#0f1a33]/40 px-4 py-3 lg:min-w-40">
                <dt className="flex items-center gap-1.5 text-[0.72rem] text-white/60">
                  {stat.live ? (
                    <span className="relative flex size-1.5">
                      <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                      <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
                    </span>
                  ) : null}
                  {stat.label}
                </dt>
                <dd className="mt-0.5 text-2xl font-semibold tabular-nums">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Kpi
          label="Visitors"
          value={visitors.toLocaleString()}
          current={visitors}
          previous={sumBy(lastWeek, (d) => d.visitorCount)}
          hint="7 days vs prior 7"
          icon={<Users className="size-4" />}
          spark={spark((d) => d.visitorCount)}
        />
        <Kpi
          label="Request Service opens"
          value={requestOpens.toLocaleString()}
          current={requestOpens}
          previous={ev(lastWeek, "request_service")}
          hint={`${ev(week, "request_sent")} sent in Jobber`}
          icon={<ClipboardCheck className="size-4" />}
          spark={spark((d) => d.events["request_service"] ?? 0)}
        />
        <Kpi
          label="Phone calls"
          value={calls.toLocaleString()}
          current={calls}
          previous={callsOf(lastWeek)}
          hint={`${ev(week, "call_emergency")} to the 24/7 line`}
          icon={<Phone className="size-4" />}
          spark={spark((d) => callsOf([d]))}
        />
        <Kpi
          label="Form submissions"
          value={formsWeek}
          current={formsWeek}
          previous={formsPrev}
          hint={`${unread.length} unread`}
          icon={<Inbox className="size-4" />}
          spark={formSpark}
          tone={emergencies.length ? "alert" : "default"}
        />
      </div>

      {/* Traffic + attention */}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Panel
          title="Website traffic"
          subtitle="Visitors and page views, last 30 days"
          action={<MoreLink to="/admin/analytics">Analytics</MoreLink>}
        >
          {sumBy(days, (d) => d.views) ? (
            <TrafficChart rows={days} height={270} />
          ) : (
            <Empty title="Collecting your first visitors" icon={<Eye className="size-5" />}>
              Traffic appears here as soon as people visit the website.
            </Empty>
          )}
        </Panel>
        <Panel title="Needs attention" flush>
          <ul className="divide-y divide-slate-100">
            <Task
              done={!unread.length}
              urgent={emergencies.length > 0}
              to="/admin/requests"
              icon={<Inbox className="size-4" />}
              title={
                unread.length
                  ? `${unread.length} unread form submission${unread.length === 1 ? "" : "s"}`
                  : "All form submissions read"
              }
              body={
                emergencies.length
                  ? `${emergencies.length} marked emergency. Call them back first.`
                  : unread.length
                    ? "Potential customers are waiting for a reply."
                    : "Nothing waiting."
              }
            />
            <Task
              done={!newApplicants.length}
              to="/admin/careers"
              icon={<BriefcaseBusiness className="size-4" />}
              title={
                newApplicants.length
                  ? `${newApplicants.length} new applicant${newApplicants.length === 1 ? "" : "s"}`
                  : liveJobs.length
                    ? `${liveJobs.length} job${liveJobs.length === 1 ? "" : "s"} live`
                    : "No live job listings"
              }
              body={
                newApplicants.length
                  ? "Review resumes and move them along."
                  : liveJobs.length
                    ? "No applicants waiting for review."
                    : "The careers page shows “no current openings.”"
              }
            />
            <Task
              done={!openTickets.length}
              to="/admin/support"
              icon={<LifeBuoy className="size-4" />}
              title={
                openTickets.length
                  ? `${openTickets.length} open support ticket${openTickets.length === 1 ? "" : "s"}`
                  : "No open support tickets"
              }
              body={
                openTickets.length
                  ? `Latest: ${ticketRef(openTickets[0]!.number)} ${openTickets[0]!.subject}`
                  : "Need a website change? Submit a ticket anytime."
              }
            />
            <Task
              done={!seoProblems}
              to="/admin/website"
              icon={<Search className="size-4" />}
              title={
                seoProblems
                  ? `${seoProblems} page${seoProblems === 1 ? "" : "s"} need search-snippet fixes`
                  : "Every search snippet is healthy"
              }
              body={
                seoProblems
                  ? "Titles or descriptions are longer than Google displays."
                  : "Titles and descriptions fit Google’s limits."
              }
            />
          </ul>
        </Panel>
      </div>

      {/* Lead mix + coverage map */}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]">
        <LeadMix week={week} formsWeek={formsWeek} />
        <CoverageMap days={days} />
      </div>

      {/* Site sections */}
      <SectionPerformance days={days} interests={real.map((s) => s.fields.interest)} />

      {/* Activity */}
      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <Panel
          title="Latest form submissions"
          flush
          action={<MoreLink to="/admin/requests">All</MoreLink>}
        >
          {real.length ? (
            <ul className="divide-y divide-slate-100">
              {real.slice(0, 5).map((item) => (
                <li key={item.id}>
                  <Link
                    to="/admin/requests"
                    className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-slate-50"
                  >
                    <Initials
                      text={(item.fields.firstName[0] ?? "") + (item.fields.lastName[0] ?? "")}
                      strong={!item.read}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span
                          className={cn(
                            "truncate text-sm text-brand-ink",
                            !item.read && "font-semibold",
                          )}
                        >
                          {item.fields.firstName} {item.fields.lastName}
                        </span>
                        {item.tags?.includes("emergency") ? (
                          <Pill tone="red">Emergency</Pill>
                        ) : !item.read ? (
                          <Pill tone="blue">New</Pill>
                        ) : null}
                      </span>
                      <span className="block truncate text-xs text-slate-500">
                        {item.fields.interest || "General inquiry"}
                        {item.fields.business ? ` · ${item.fields.business}` : ""}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs text-slate-400">
                      {timeAgo(item.createdAt)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-5">
              <Empty title="No form submissions yet" icon={<Inbox className="size-5" />}>
                Messages from the Contact page appear here.
              </Empty>
            </div>
          )}
        </Panel>

        <Panel
          title="Hiring"
          subtitle={`${liveJobs.length} live job${liveJobs.length === 1 ? "" : "s"} · ${applicants.length} applicants`}
          flush
          action={<MoreLink to="/admin/careers">Careers</MoreLink>}
        >
          {applicants.length ? (
            <ul className="divide-y divide-slate-100">
              {applicants.slice(0, 5).map((item) => (
                <li key={item.id}>
                  <Link
                    to="/admin/careers"
                    className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-slate-50"
                  >
                    <Initials
                      text={(item.firstName[0] ?? "") + (item.lastName[0] ?? "")}
                      strong={!item.read}
                    />
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block truncate text-sm text-brand-ink",
                          !item.read && "font-semibold",
                        )}
                      >
                        {item.firstName} {item.lastName}
                      </span>
                      <span className="block truncate text-xs text-slate-500">
                        {item.jobTitle} · {applicationRef(item.number)}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs text-slate-400">
                      {timeAgo(item.createdAt)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-5">
              <Empty title="No applicants yet" icon={<BriefcaseBusiness className="size-5" />}>
                {liveJobs.length
                  ? "Applications from the careers page appear here."
                  : "Post a job and it goes live on the careers page immediately."}
              </Empty>
              <div className="mt-3 flex justify-center">
                <Link
                  to="/admin/careers"
                  search={{ new: 1 }}
                  className="inline-flex items-center gap-2 rounded-lg bg-brand px-3.5 py-2 text-sm font-medium text-white hover:bg-primary-hover"
                >
                  <Plus className="size-4" /> Post a job
                </Link>
              </div>
            </div>
          )}
        </Panel>

        <ActivityFeed days={days} />
      </div>

      <CompanyProfile />
    </div>
  );
}

/* ------------------------------------------------------------- Pieces -- */

function HeroLink({
  to,
  icon,
  children,
  primary,
  search,
}: {
  to: "/admin/requests" | "/admin/careers" | "/admin/website";
  icon: ReactNode;
  children: ReactNode;
  primary?: boolean;
  search?: { new: number };
}) {
  return (
    <Link
      to={to}
      {...(search ? { search } : {})}
      className={cn(
        "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors",
        primary
          ? "bg-white text-navy-deep hover:bg-mist-soft"
          : "bg-white/10 text-white ring-1 ring-white/15 hover:bg-white/15",
      )}
    >
      {icon} {children}
    </Link>
  );
}

function MoreLink({
  to,
  children,
}: {
  to: "/admin/analytics" | "/admin/requests" | "/admin/careers" | "/admin/service-requests";
  children: ReactNode;
}) {
  return (
    <Link
      to={to}
      className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-brand hover:underline"
    >
      {children} <ArrowRight className="size-3.5" />
    </Link>
  );
}

function Initials({ text, strong }: { text: string; strong: boolean }) {
  return (
    <span
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold uppercase",
        strong ? "bg-brand text-white" : "bg-mist-soft text-brand",
      )}
    >
      {text}
    </span>
  );
}

function Task({
  done,
  urgent,
  to,
  icon,
  title,
  body,
}: {
  done: boolean;
  urgent?: boolean;
  to: "/admin/requests" | "/admin/support" | "/admin/website" | "/admin/careers";
  icon: ReactNode;
  title: string;
  body: string;
}) {
  return (
    <li>
      <Link
        to={to}
        className="flex items-start gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50"
      >
        <span
          className={cn(
            "mt-0.5 grid size-8 shrink-0 place-items-center rounded-full",
            done
              ? "bg-emerald-50 text-emerald-600"
              : urgent
                ? "bg-red-50 text-red-600"
                : "bg-amber-50 text-amber-600",
          )}
        >
          {done ? <CheckCircle2 className="size-4" /> : icon}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium text-brand-ink">{title}</span>
          <span className="block truncate text-xs text-slate-500">{body}</span>
        </span>
        <ArrowRight className="mt-1 size-4 shrink-0 text-slate-300" />
      </Link>
    </li>
  );
}

/** How leads arrive: calls, Request Service (Jobber), forms, email, directions. */
function LeadMix({ week, formsWeek }: { week: Days; formsWeek: number }) {
  const rows = [
    { label: "Request Service opened", value: ev(week, "request_service"), color: "#334a76" },
    { label: "Office calls", value: ev(week, "call_office"), color: "#5a74a8" },
    { label: "24/7 emergency calls", value: ev(week, "call_emergency"), color: "#c8102e" },
    { label: "Form submissions", value: formsWeek, color: "#8ea0c8" },
    { label: "Email clicks", value: ev(week, "email"), color: "#b9c0d8" },
    { label: "Directions", value: ev(week, "directions"), color: "#d7dcea" },
  ];
  const total = Math.max(
    1,
    sumBy(rows, (row) => row.value),
  );
  const sent = ev(week, "request_sent");
  const opens = ev(week, "request_service");
  return (
    <Panel
      title="How leads come in"
      subtitle="Last 7 full days"
      action={<MoreLink to="/admin/service-requests">Requests</MoreLink>}
    >
      <div className="flex h-3 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
        {rows.map((row) =>
          row.value ? (
            <span
              key={row.label}
              style={{ width: `${(row.value / total) * 100}%`, background: row.color }}
            />
          ) : null,
        )}
      </div>
      <ul className="mt-4 space-y-2.5">
        {rows.map((row) => (
          <li key={row.label} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2.5 text-slate-700">
              <span className="size-2.5 rounded-full" style={{ background: row.color }} />
              {row.label}
            </span>
            <span className="tabular-nums">
              <span className="font-semibold text-brand-ink">{row.value}</span>
              <span className="ml-2 inline-block w-9 text-right text-xs text-slate-400">
                {Math.round((row.value / total) * 100)}%
              </span>
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-5 rounded-xl bg-slate-50 p-3.5">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600">Jobber requests completed</span>
          <span className="font-semibold text-brand-ink">
            {sent} of {opens}
            <span className="ml-1.5 text-xs font-medium text-slate-400">
              {opens ? Math.round((sent / opens) * 100) : 0}%
            </span>
          </span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-emerald-600"
            style={{ width: `${opens ? Math.min(100, (sent / opens) * 100) : 0}%` }}
          />
        </div>
      </div>
    </Panel>
  );
}

/** Visitors by US state, with RAS offices and the states RAS serves. */
function CoverageMap({ days }: { days: Days }) {
  const regions = mergeCounts(days.map((d) => d.regions ?? {}));
  const byState: Record<string, number> = {};
  for (const row of regions) if (row.key.startsWith("US-")) byState[row.key.slice(3)] = row.value;
  const peak = Math.max(1, ...Object.values(byState));
  const served = new Set(servedStates);
  const cities = mergeCounts(days.map((d) => d.cities ?? {})).slice(0, 6);
  const top = Object.entries(byState)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const [hover, setHover] = useState<string | null>(null);
  const shade = (code: string) => {
    const value = byState[code] ?? 0;
    if (!value) return served.has(code) ? "#e4e7f0" : "#f1f3f7";
    const t = Math.sqrt(value / peak);
    // mist-soft → brand
    const mix = (a: number, b: number) => Math.round(a + (b - a) * t);
    return `rgb(${mix(200, 51)},${mix(208, 74)},${mix(228, 118)})`;
  };
  const hovered = hover ? `${STATE_NAMES[hover] ?? hover}: ${byState[hover] ?? 0} views` : null;

  return (
    <Panel
      title="Where visitors are"
      subtitle="Page views by state (last 30 days), with RAS offices"
      action={
        <span className="hidden text-xs text-slate-500 sm:block" aria-live="polite">
          {hovered ?? "Hover a state"}
        </span>
      }
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_13rem]">
        <div>
          <svg
            viewBox={US_MAP_VIEWBOX}
            className="h-auto w-full"
            role="img"
            aria-label="Map of visitors by state"
          >
            {usStates.map((state) => (
              <path
                key={state.code}
                d={state.d}
                fill={shade(state.code)}
                stroke={hover === state.code ? "#0f1a33" : "#ffffff"}
                strokeWidth={hover === state.code ? 1.5 : 0.8}
                onMouseEnter={() => setHover(state.code)}
                onMouseLeave={() => setHover(null)}
                className="transition-[fill] duration-300"
              >
                <title>{`${state.name}: ${byState[state.code] ?? 0} views${served.has(state.code) ? " · served by RAS" : ""}`}</title>
              </path>
            ))}
            {offices.map((office) => {
              const pin = officePins[office.city];
              if (!pin) return null;
              const hq = office.region === "Corporate office";
              return (
                <g key={office.name} transform={`translate(${pin[0]},${pin[1]})`}>
                  <circle r={hq ? 13 : 10} fill="#c8102e" opacity={0.18} />
                  <circle r={hq ? 6.5 : 5} fill="#c8102e" stroke="white" strokeWidth={2} />
                  <title>{`${office.name} · ${office.region}`}</title>
                </g>
              );
            })}
          </svg>
          <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
            <span className="flex items-center gap-2">
              <span className="h-2 w-16 rounded-full bg-[linear-gradient(90deg,#c8d0e4,#334a76)]" />
              Fewer → more views
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-[#e4e7f0] ring-1 ring-slate-200" /> States RAS
              serves
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-safety-red" /> Offices
            </span>
          </div>
        </div>
        <div className="space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Top states
            </p>
            <ul className="mt-2 space-y-1.5 text-sm">
              {top.length ? (
                top.map(([code, value]) => (
                  <li key={code} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 truncate text-slate-700">
                      {STATE_NAMES[code] ?? code}
                      {served.has(code) ? (
                        <ShieldCheck
                          className="size-3.5 shrink-0 text-brand"
                          aria-label="Served by RAS"
                        />
                      ) : null}
                    </span>
                    <span className="font-semibold tabular-nums text-brand-ink">{value}</span>
                  </li>
                ))
              ) : (
                <li className="text-slate-500">No location data yet.</li>
              )}
            </ul>
          </div>
          {cities.length ? (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Top cities
              </p>
              <ul className="mt-2 space-y-1.5 text-sm">
                {cities.map((row) => (
                  <li key={row.key} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 truncate text-slate-700">
                      <MapPin className="size-3 shrink-0 text-slate-400" />
                      {row.key}
                    </span>
                    <span className="font-semibold tabular-nums text-brand-ink">{row.value}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </Panel>
  );
}

type SectionKey = "divisions" | "markets" | "capabilities" | "company";

const COMPANY_PAGES = [
  { path: "/", title: "Home" },
  { path: "/about-us", title: "About us" },
  { path: "/why-choose-us", title: "Why choose us" },
  { path: "/divisions", title: "Divisions overview" },
  { path: "/markets", title: "Markets overview" },
  { path: "/capabilities", title: "Capabilities overview" },
  { path: "/contact", title: "Contact" },
  { path: "/careers", title: "Careers" },
];

/** Views, time on page, scroll and Request Service opens for each site section. */
function SectionPerformance({ days, interests }: { days: Days; interests: string[] }) {
  const [section, setSection] = useState<SectionKey>("divisions");
  const pages = Object.fromEntries(
    mergeCounts(days.map((d) => d.pages)).map((r) => [r.key, r.value]),
  );
  const engagement: Record<string, { n: number; seconds: number; scroll: number }> = {};
  for (const day of days)
    for (const [path, value] of Object.entries(day.engagement ?? {})) {
      const row = (engagement[path] ??= { n: 0, seconds: 0, scroll: 0 });
      row.n += value.n;
      row.seconds += value.seconds;
      row.scroll += value.scroll;
    }
  const opens: Record<string, number> = {};
  for (const item of days.flatMap((d) => d.requests ?? []))
    if (item.event === "request_service") opens[item.path] = (opens[item.path] ?? 0) + 1;
  const trend = (path: string) => days.slice(-14).map((d) => d.pages[path] ?? 0);

  const sets: Record<SectionKey, { path: string; title: string; leads?: number }[]> = {
    divisions: divisions.map((d) => ({
      path: d.path,
      title: d.title,
      leads: interests.filter((value) => value.includes(d.title)).length,
    })),
    markets: markets.map((m) => ({ path: m.path, title: m.title })),
    capabilities: capabilities.map((c) => ({ path: c.path, title: c.title })),
    company: COMPANY_PAGES,
  };
  const rows = sets[section]
    .map((row) => {
      const e = engagement[row.path];
      return {
        ...row,
        views: pages[row.path] ?? 0,
        seconds: e?.n ? Math.round(e.seconds / e.n) : null,
        scroll: e?.n ? Math.round(e.scroll / e.n) : null,
        opens: opens[row.path] ?? 0,
      };
    })
    .sort((a, b) => b.views - a.views);
  const peak = Math.max(1, ...rows.map((row) => row.views));
  const time = (s: number | null) =>
    s === null
      ? "—"
      : s >= 60
        ? `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`
        : `${s}s`;

  return (
    <Panel
      title="How each part of the site performs"
      subtitle="Last 30 days: views, time spent, how far people scroll and Request Service opens from each page"
      flush
      action={
        <Segmented
          label="Section"
          value={section}
          onChange={setSection}
          options={[
            { value: "divisions", label: "Divisions" },
            { value: "markets", label: "Markets" },
            { value: "capabilities", label: "Capabilities" },
            { value: "company", label: "Company" },
          ]}
        />
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
              <th className="px-5 py-2.5 font-medium">Page</th>
              <th className="px-3 py-2.5 font-medium">Views</th>
              <th className="hidden px-3 py-2.5 font-medium md:table-cell">Trend (14 days)</th>
              <th className="px-3 py-2.5 text-right font-medium">
                <span className="inline-flex items-center gap-1">
                  <Clock3 className="size-3" /> Avg. time
                </span>
              </th>
              <th className="px-3 py-2.5 text-right font-medium">Scrolled</th>
              <th className="px-3 py-2.5 text-right font-medium">Request opens</th>
              {section === "divisions" ? (
                <th className="px-5 py-2.5 text-right font-medium">Form interest</th>
              ) : null}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <tr key={row.path} className="hover:bg-slate-50/70">
                <td className="px-5 py-2.5">
                  <a
                    href={row.path}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-brand-ink hover:underline"
                  >
                    {row.title}
                  </a>
                </td>
                <td className="px-3 py-2.5">
                  <span className="flex items-center gap-2.5">
                    <span className="w-10 font-semibold tabular-nums text-brand-ink">
                      {row.views.toLocaleString()}
                    </span>
                    <span className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                      <span
                        className="block h-full rounded-full bg-brand"
                        style={{ width: `${(row.views / peak) * 100}%` }}
                      />
                    </span>
                  </span>
                </td>
                <td className="hidden px-3 py-1.5 md:table-cell">
                  <Sparkline values={trend(row.path)} className="h-7 w-28" />
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums text-slate-700">
                  {time(row.seconds)}
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums text-slate-700">
                  {row.scroll === null ? "—" : `${row.scroll}%`}
                </td>
                <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-brand-ink">
                  {row.opens}
                </td>
                {section === "divisions" ? (
                  <td className="px-5 py-2.5 text-right tabular-nums text-slate-700">
                    {row.leads ?? 0}
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

/** Live feed of what visitors are doing right now. */
function ActivityFeed({ days }: { days: Days }) {
  const requests = days
    .flatMap((d) => d.requests ?? [])
    .map((item) => ({
      t: item.t,
      icon: <ClipboardCheck className="size-3.5" />,
      tone:
        item.event === "request_sent"
          ? "text-emerald-600 bg-emerald-50"
          : "text-brand bg-mist-soft",
      text: item.event === "request_sent" ? "Sent a service request" : "Opened Request Service",
      where: `${pageLabel(item.path)}${item.city ? ` · ${item.city}` : ""}`,
    }));
  const contacts = days
    .flatMap((d) => d.contacts ?? [])
    .map((item) => ({
      t: item.t,
      icon: <Phone className="size-3.5" />,
      tone: item.event === "call_emergency" ? "text-red-600 bg-red-50" : "text-brand bg-mist-soft",
      text: EVENTS[item.event as keyof typeof EVENTS] ?? item.event,
      where: `${pageLabel(item.path)}${item.city ? ` · ${item.city}` : ""}`,
    }));
  const views = days
    .flatMap((d) => d.recent)
    .map((item) => ({
      t: item.t,
      icon: <Eye className="size-3.5" />,
      tone: "text-slate-500 bg-slate-100",
      text: `Viewed ${pageLabel(item.path)}`,
      where: [item.device, item.place ?? item.country].filter(Boolean).join(" · "),
    }));
  const feed = [...requests, ...contacts, ...views]
    .sort((a, b) => b.t.localeCompare(a.t))
    .slice(0, 9);
  return (
    <Panel title="Live activity" subtitle="What visitors are doing on the site" flush>
      {feed.length ? (
        <ol className="relative space-y-0 px-5 py-3">
          {feed.map((item, index) => (
            <li key={`${item.t}-${index}`} className="relative flex gap-3 pb-3.5 last:pb-0">
              {index < feed.length - 1 ? (
                <span
                  className="absolute left-[0.81rem] top-7 h-[calc(100%-1.25rem)] w-px bg-slate-200"
                  aria-hidden="true"
                />
              ) : null}
              <span
                className={cn(
                  "relative grid size-[1.65rem] shrink-0 place-items-center rounded-full",
                  item.tone,
                )}
              >
                {item.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm text-slate-800">{item.text}</span>
                <span className="block truncate text-xs text-slate-500">
                  {item.where} · {timeAgo(item.t)}
                </span>
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <div className="p-5">
          <Empty title="Waiting for visitors" icon={<Eye className="size-5" />}>
            Page views, calls and service requests stream in here.
          </Empty>
        </div>
      )}
    </Panel>
  );
}

/** Who RAS is, for quick reference: the facts the site is built on. */
function CompanyProfile() {
  return (
    <Panel
      title="Right Angle Solutions at a glance"
      subtitle="The company the website represents, kept here for reference"
      action={
        <Link
          to="/admin/resources"
          className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline"
        >
          Resources <ArrowRight className="size-3.5" />
        </Link>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <p className="text-sm leading-relaxed text-slate-600">{about.mission}</p>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4 lg:grid-cols-2">
            {[
              { label: "Divisions", value: divisions.length },
              { label: "Markets", value: markets.length },
              { label: "Capabilities", value: capabilities.length },
              { label: "States served", value: servedStates.length },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl bg-slate-50 px-3.5 py-2.5">
                <dt className="text-xs text-slate-500">{stat.label}</dt>
                <dd className="text-xl font-semibold text-brand-ink">{stat.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {divisions.map((division) => (
              <a
                key={division.slug}
                href={division.path}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-mist-soft/70 px-2.5 py-1 text-xs font-medium text-brand hover:bg-mist-soft"
              >
                {division.title}
              </a>
            ))}
          </div>
        </div>

        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
            <Building2 className="size-3.5" /> Offices & regions
          </p>
          <ul className="mt-2.5 space-y-2 text-sm">
            {offices.map((office) => (
              <li key={office.name} className="flex items-start gap-2.5">
                <span
                  className={cn(
                    "mt-1.5 size-2 shrink-0 rounded-full",
                    office.region === "Corporate office" ? "bg-safety-red" : "bg-brand",
                  )}
                />
                <span>
                  <span className="font-medium text-brand-ink">
                    {office.city}, {office.state}
                  </span>
                  <span className="block text-xs text-slate-500">{office.region}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            {serviceRegions.length} regions:{" "}
            {serviceRegions.map((region) => region.short).join(", ")}
          </p>
        </div>

        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
            <FileText className="size-3.5" /> Contact & registrations
          </p>
          <dl className="mt-2.5 divide-y divide-slate-100 rounded-xl border border-slate-200 text-sm">
            {[
              ["24/7 emergency", EMERGENCY_PHONE],
              ["Office", OFFICE_PHONE],
              ["CSLB license", `${CSLB_LICENSE.number} (${CSLB_LICENSE.classes})`],
              ...registrations
                .filter((r) => r.label !== "CSLB Lic.")
                .map((r) => [r.label, r.value]),
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 px-3.5 py-2">
                <dt className="text-slate-500">{label}</dt>
                <dd className="text-right font-medium tabular-nums text-brand-ink">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Panel>
  );
}

import { Link } from "@tanstack/react-router";
import {
  Activity,
  ArrowRight,
  Clock3,
  Eye,
  MousePointerClick,
  Percent,
  Radio,
  Users,
} from "lucide-react";
import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { usStates } from "@/data/us-map";
import { EVENTS, INTERACTIONS, type EventName, type InteractionName } from "@/data/admin";
import {
  Empty,
  Kpi,
  Loading,
  PageHeader,
  Panel,
  RankList,
  Segmented,
  mergeCounts,
  pageLabel,
  sumBy,
  timeAgo,
  useAnalytics,
  type Analytics,
} from "./kit";
import { CallsPanel } from "./CallsPanel";

const BRAND = "#334a76";
const MIST = "#b9c0d8";
const PALETTE = [BRAND, "#6b7fb0", MIST, "#94a3b8"];

const COUNTRY_NAMES: Record<string, string> = {
  US: "United States",
  CA: "Canada",
  MX: "Mexico",
  GB: "United Kingdom",
  UNKNOWN: "Unknown",
};
const flag = (code: string) =>
  /^[A-Z]{2}$/.test(code)
    ? String.fromCodePoint(...[...code].map((c) => 127397 + c.charCodeAt(0)))
    : "🌐";

/** Actions that turn visitors into customers (EVENTS only, not interactions like searches). */
export const conversionsOf = (rows: Analytics["current"]) =>
  sumBy(rows, (day) => sumBy(Object.keys(EVENTS), (name) => day.events[name] ?? 0));

const shortDate = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" });

export function TrafficChart({
  rows,
  height = 280,
}: {
  rows: Analytics["current"];
  height?: number;
}) {
  const data = rows.map((day) => ({
    date: shortDate(day.date),
    Visitors: day.visitorCount,
    "Page views": day.views,
  }));
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="fillViews" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={MIST} stopOpacity={0.55} />
              <stop offset="100%" stopColor={MIST} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="fillVisitors" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={BRAND} stopOpacity={0.28} />
              <stop offset="100%" stopColor={BRAND} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#eef0f4" vertical={false} />
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            minTickGap={24}
          />
          <YAxis
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: "#94a3b8" }}
          />
          <Tooltip contentStyle={{ borderRadius: 10, borderColor: "#e2e8f0", fontSize: 12 }} />
          <Area
            type="monotone"
            dataKey="Page views"
            stroke={MIST}
            strokeWidth={2}
            fill="url(#fillViews)"
          />
          <Area
            type="monotone"
            dataKey="Visitors"
            stroke={BRAND}
            strokeWidth={2.5}
            fill="url(#fillVisitors)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AnalyticsScreen() {
  const [days, setDays] = useState<"7" | "30" | "90">("30");
  const { data, isLoading } = useAnalytics(Number(days));
  if (isLoading || !data) return <Loading label="Loading analytics…" />;

  const { current, previous } = data;
  const visitors = sumBy(current, (d) => d.visitorCount);
  const views = sumBy(current, (d) => d.views);
  const conversions = conversionsOf(current);
  const prevVisitors = sumBy(previous, (d) => d.visitorCount);
  const prevViews = sumBy(previous, (d) => d.views);
  const prevConversions = conversionsOf(previous);
  const rate = visitors ? (conversions / visitors) * 100 : 0;
  const prevRate = prevVisitors ? (prevConversions / prevVisitors) * 100 : 0;

  const pages = mergeCounts(current.map((d) => d.pages)).map((row) => ({
    ...row,
    label: pageLabel(row.key),
  }));
  const sources = mergeCounts(current.map((d) => d.referrers));
  const devices = mergeCounts(current.map((d) => d.devices));
  const browsers = mergeCounts(current.map((d) => d.browsers));
  const countries = mergeCounts(current.map((d) => d.countries)).map((row) => ({
    ...row,
    label: `${flag(row.key.toUpperCase())}  ${COUNTRY_NAMES[row.key.toUpperCase()] ?? row.key}`,
  }));
  const events = (Object.keys(EVENTS) as EventName[])
    .map((name) => ({
      key: name,
      label: EVENTS[name],
      value: sumBy(current, (d) => d.events[name] ?? 0),
    }))
    .sort((a, b) => b.value - a.value);
  const hours = Array.from({ length: 24 }, (_, hour) => ({
    hour: hour === 0 ? "12a" : hour < 12 ? `${hour}a` : hour === 12 ? "12p" : `${hour - 12}p`,
    Views: sumBy(current, (d) => d.hours[hour] ?? 0),
  }));
  const live = current
    .flatMap((d) => d.recent)
    .filter((entry) => Date.now() - new Date(entry.t).getTime() < 30 * 60_000)
    .sort((a, b) => b.t.localeCompare(a.t));
  const recent = current
    .flatMap((d) => d.recent)
    .sort((a, b) => b.t.localeCompare(a.t))
    .slice(0, 12);
  const deviceTotal = Math.max(
    1,
    sumBy(devices, (d) => d.value),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Overview"
        title="Analytics"
        description="Privacy-friendly visitor analytics for rightanglesolutionsinc.com — no cookies, no personal data, bots excluded."
        actions={
          <Segmented
            label="Date range"
            value={days}
            onChange={setDays}
            options={[
              { value: "7", label: "7 days" },
              { value: "30", label: "30 days" },
              { value: "90", label: "90 days" },
            ]}
          />
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
        <Kpi
          label="Visitors"
          value={visitors.toLocaleString()}
          current={visitors}
          previous={prevVisitors}
          hint="vs previous period"
          icon={<Users className="size-4" />}
          spark={current.map((d) => d.visitorCount)}
        />
        <Kpi
          label="Page views"
          value={views.toLocaleString()}
          current={views}
          previous={prevViews}
          hint="vs previous period"
          icon={<Eye className="size-4" />}
          spark={current.map((d) => d.views)}
        />
        <Kpi
          label="Views per visitor"
          value={visitors ? (views / visitors).toFixed(1) : "—"}
          icon={<Activity className="size-4" />}
          hint="Engagement depth"
        />
        <Kpi
          label="Conversions"
          value={conversions.toLocaleString()}
          current={conversions}
          previous={prevConversions}
          hint="Calls, requests, forms"
          icon={<MousePointerClick className="size-4" />}
        />
        <Kpi
          label="Conversion rate"
          value={`${rate.toFixed(1)}%`}
          current={Math.round(rate * 10)}
          previous={Math.round(prevRate * 10)}
          hint="Conversions ÷ visitors"
          icon={<Percent className="size-4" />}
        />
      </div>

      <CallsPanel current={current} previous={previous} />

      <Panel
        title="Traffic"
        subtitle="Daily visitors and page views (Pacific time). Visitors are counted once per day."
        action={
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full" style={{ background: BRAND }} /> Visitors
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full" style={{ background: MIST }} /> Page views
            </span>
          </div>
        }
      >
        {views ? (
          <TrafficChart rows={current} />
        ) : (
          <Empty title="No traffic recorded yet" icon={<Activity className="size-5" />}>
            Visits to the public website appear here within seconds.
          </Empty>
        )}
      </Panel>

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel
          title="Conversions"
          subtitle="Actions that turn visitors into customers"
          className="xl:col-span-1"
        >
          <ul className="divide-y divide-slate-100">
            {events.map((event) => (
              <li key={event.key} className="flex items-center justify-between py-2.5 text-sm">
                <span className="text-slate-700">
                  {event.key === "request_service" ? (
                    <Link
                      to="/admin/service-requests"
                      className="inline-flex items-center gap-1 hover:text-brand hover:underline"
                    >
                      {event.label} <ArrowRight className="size-3" />
                    </Link>
                  ) : (
                    event.label
                  )}
                </span>
                <span className="font-semibold tabular-nums text-brand-ink">{event.value}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Top pages" subtitle="Most viewed pages" className="xl:col-span-2">
          <RankList rows={pages} empty="No page views yet." max={10} />
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-4">
        <Panel title="Traffic sources" subtitle="Where visitors came from">
          <RankList rows={sources} empty="No visits yet." />
        </Panel>
        <Panel title="Devices">
          {devices.length ? (
            <div className="flex flex-col items-center gap-4">
              <div className="size-32 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={devices}
                      dataKey="value"
                      nameKey="key"
                      innerRadius={38}
                      outerRadius={60}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {devices.map((entry, index) => (
                        <Cell key={entry.key} fill={PALETTE[index % PALETTE.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="w-full space-y-2 text-sm">
                {devices.map((entry, index) => (
                  <li key={entry.key} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-slate-700">
                      <span
                        className="size-2.5 rounded-full"
                        style={{ background: PALETTE[index % PALETTE.length] }}
                      />
                      {entry.key}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {Math.round((entry.value / deviceTotal) * 100)}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="py-6 text-center text-sm text-slate-500">No visits yet.</p>
          )}
          <div className="mt-4 border-t border-slate-100 pt-3">
            <p className="mb-1 text-xs font-medium text-slate-500">Browsers</p>
            <RankList rows={browsers} empty="—" max={4} />
          </div>
        </Panel>
        <Panel title="Locations">
          <RankList rows={countries} empty="No visits yet." />
        </Panel>
        <Panel
          title={
            <span className="flex items-center gap-2">
              Live{" "}
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
            </span>
          }
          subtitle={`${live.length} page view${live.length === 1 ? "" : "s"} in the last 30 minutes`}
        >
          {recent.length ? (
            <ul className="space-y-2.5">
              {recent.map((entry, index) => (
                <li
                  key={`${entry.t}-${index}`}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Radio className="size-3.5 shrink-0 text-slate-400" />
                    <span className="truncate text-slate-700">{pageLabel(entry.path)}</span>
                  </span>
                  <span className="shrink-0 text-xs text-slate-500">
                    {flag(entry.country)} {entry.device} · {timeAgo(entry.t)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-sm text-slate-500">Waiting for visitors…</p>
          )}
        </Panel>
      </div>

      <Panel
        title="Busiest hours"
        subtitle="Page views by hour of day, Pacific time — useful for staffing the phones"
      >
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={hours} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
              <CartesianGrid stroke="#eef0f4" vertical={false} />
              <XAxis
                dataKey="hour"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 10, fill: "#94a3b8" }}
                interval={1}
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "#94a3b8" }}
              />
              <Tooltip
                cursor={{ fill: "#f1f5f9" }}
                contentStyle={{ borderRadius: 10, borderColor: "#e2e8f0", fontSize: 12 }}
              />
              <Bar dataKey="Views" fill={BRAND} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>
      <Behavior current={current} />
    </div>
  );
}

/* ---------------------------------------------------------- Behavior -- */

const STATE_NAMES: Record<string, string> = Object.fromEntries(
  usStates.map((state) => [state.code, state.name]),
);
const DEPTH_LABELS = ["Under 25%", "25–49%", "50–74%", "75–100%"];

function Behavior({ current }: { current: Analytics["current"] }) {
  const engagement: Record<string, { n: number; seconds: number; scroll: number }> = {};
  for (const day of current)
    for (const [path, value] of Object.entries(day.engagement ?? {})) {
      const row = (engagement[path] ??= { n: 0, seconds: 0, scroll: 0 });
      row.n += value.n;
      row.seconds += value.seconds;
      row.scroll += value.scroll;
    }
  const measured = Object.values(engagement);
  const totalN = sumBy(measured, (row) => row.n);
  const avgSeconds = totalN ? Math.round(sumBy(measured, (row) => row.seconds) / totalN) : 0;
  const avgScroll = totalN ? Math.round(sumBy(measured, (row) => row.scroll) / totalN) : 0;
  const sessions = sumBy(current, (d) => d.sessions ?? 0);
  // Only days that recorded visits (older days predate visit tracking).
  const views = sumBy(
    current.filter((d) => d.sessions),
    (d) => d.views,
  );
  const depth = [0, 1, 2, 3].map((index) => sumBy(current, (d) => d.depth?.[index] ?? 0));
  const depthTotal = Math.max(
    1,
    sumBy(depth, (n) => n),
  );
  const time = (s: number) =>
    s >= 60 ? `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s` : `${s}s`;

  const engaged = Object.entries(engagement)
    .filter(([, row]) => row.n >= 2)
    .map(([path, row]) => ({
      key: path,
      value: Math.round(row.seconds / row.n),
      label: (
        <span className="flex items-center gap-2">
          <span className="truncate">{pageLabel(path)}</span>
          <span className="shrink-0 text-xs text-slate-400">
            {Math.round(row.scroll / row.n)}% scrolled
          </span>
        </span>
      ),
    }))
    .sort((a, b) => b.value - a.value);
  const labelled = (rows: { key: string; value: number }[]) =>
    rows.map((row) => ({ ...row, label: pageLabel(row.key) }));
  const entries = labelled(mergeCounts(current.map((d) => d.entries ?? {})));
  const exits = labelled(mergeCounts(current.map((d) => d.exits ?? {})));
  const regions = mergeCounts(current.map((d) => d.regions ?? {})).map((row) => ({
    ...row,
    label: row.key.startsWith("US-")
      ? (STATE_NAMES[row.key.slice(3)] ?? row.key.slice(3))
      : row.key,
  }));
  const cities = mergeCounts(current.map((d) => d.cities ?? {}));
  const campaigns = mergeCounts(current.map((d) => d.campaigns ?? {}));
  const searches = mergeCounts(current.map((d) => d.searches ?? {})).map((row) => ({
    ...row,
    label: `“${row.key}”`,
  }));
  const downloads = mergeCounts(current.map((d) => d.downloads ?? {}));
  const outbound = mergeCounts(current.map((d) => d.outbound ?? {}));
  const missing = mergeCounts(current.map((d) => d.missing ?? {}));
  const interactions = (Object.keys(INTERACTIONS) as InteractionName[])
    .map((name) => ({
      key: name,
      label: INTERACTIONS[name],
      value: sumBy(current, (d) => d.events[name] ?? 0),
    }))
    .sort((a, b) => b.value - a.value);

  return (
    <>
      <div className="pt-2">
        <h2 className="font-display text-xl font-semibold uppercase tracking-[0.03em] text-brand-ink">
          Visitor behavior
        </h2>
        <p className="text-sm text-slate-500">
          How people move through the site: where they start, how long they stay, how far they read
          and where they leave.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Kpi
          label="Visits"
          value={sessions.toLocaleString()}
          hint="Started on the site"
          icon={<Users className="size-4" />}
          spark={current.map((d) => d.sessions ?? 0)}
        />
        <Kpi
          label="Pages per visit"
          value={sessions ? (views / sessions).toFixed(1) : "—"}
          hint="Page views ÷ visits"
          icon={<Activity className="size-4" />}
        />
        <Kpi
          label="Avg. time on page"
          value={totalN ? time(avgSeconds) : "—"}
          hint="Active reading time"
          icon={<Clock3 className="size-4" />}
        />
        <Kpi
          label="Avg. scroll depth"
          value={totalN ? `${avgScroll}%` : "—"}
          hint="How far down pages people read"
          icon={<Percent className="size-4" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <Panel title="Most engaging pages" subtitle="Average time on page">
          <RankList
            rows={engaged.map((row) => ({ ...row, value: row.value }))}
            empty="Measuring—check back soon."
          />
          {engaged.length ? (
            <p className="mt-2 text-xs text-slate-400">Values in seconds.</p>
          ) : null}
        </Panel>
        <Panel title="Where visits start" subtitle="First page of each visit">
          <RankList rows={entries} empty="No visits yet." />
        </Panel>
        <Panel title="Where visits end" subtitle="Last page before leaving">
          <RankList rows={exits} empty="No visits yet." />
        </Panel>
        <Panel
          title="How far people scroll"
          subtitle="Share of page views by deepest point reached"
        >
          <ul className="space-y-3">
            {DEPTH_LABELS.map((label, index) => (
              <li key={label}>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-700">{label}</span>
                  <span className="font-semibold tabular-nums text-brand-ink">
                    {Math.round(((depth[index] ?? 0) / depthTotal) * 100)}%
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${((depth[index] ?? 0) / depthTotal) * 100}%`,
                      background: PALETTE[3 - index],
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="States & regions" subtitle="Page views by state">
          <RankList rows={regions} empty="No location data yet." />
        </Panel>
        <Panel title="Cities" subtitle="City-level, from the visitor’s network">
          <RankList rows={cities} empty="No location data yet." />
        </Panel>
        <Panel title="What people search for" subtitle="Typed into the site search">
          <RankList rows={searches} empty="No searches yet." />
        </Panel>
        <Panel title="Campaigns" subtitle="Visits tagged with utm_campaign">
          <RankList rows={campaigns} empty="No campaign visits yet." />
        </Panel>
        <Panel title="Downloads & outbound links">
          <p className="mb-1 text-xs font-medium text-slate-500">Files downloaded</p>
          <RankList rows={downloads} empty="No downloads yet." max={4} />
          <p className="mb-1 mt-4 text-xs font-medium text-slate-500">
            Other sites visitors left for
          </p>
          <RankList rows={outbound} empty="No outbound clicks yet." max={4} />
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Other interactions" subtitle="Tracked, but not counted as conversions">
          <ul className="divide-y divide-slate-100">
            {interactions.map((item) => (
              <li key={item.key} className="flex items-center justify-between py-2 text-sm">
                <span className="text-slate-700">{item.label}</span>
                <span className="font-semibold tabular-nums text-brand-ink">{item.value}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel
          title="Missing pages (404)"
          subtitle="Broken links or old URLs people tried. Ask Support to redirect them."
        >
          <RankList rows={missing} empty="No missing pages visited. 🎉" />
        </Panel>
      </div>
    </>
  );
}

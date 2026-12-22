import { Activity, Eye, MousePointerClick, Percent, Radio, Users } from "lucide-react";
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

import { EVENTS, type EventName } from "@/data/admin";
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

export const conversionsOf = (rows: Analytics["current"]) =>
  sumBy(rows, (day) => sumBy(Object.values(day.events), (n) => n));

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

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">
        <Kpi
          label="Visitors"
          value={visitors.toLocaleString()}
          current={visitors}
          previous={prevVisitors}
          hint="vs previous period"
          icon={<Users className="size-4" />}
        />
        <Kpi
          label="Page views"
          value={views.toLocaleString()}
          current={views}
          previous={prevViews}
          hint="vs previous period"
          icon={<Eye className="size-4" />}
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
                <span className="text-slate-700">{event.label}</span>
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
    </div>
  );
}

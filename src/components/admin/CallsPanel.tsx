/**
 * Phone-call analytics for /admin/analytics: every click on a phone number
 * across the public site, with where it happened and the visit around it.
 */
import { Download, MapPin, MonitorSmartphone, Phone, PhoneCall, Siren } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { csvEscape, type ContactClick } from "@/data/admin";
import { Button, Kpi, Panel, RankList, Segmented, pageLabel, sumBy, type Analytics } from "./kit";

const RED = "#c8102e";
const BRAND = "#334a76";

type Rows = Analytics["current"];

const callsOf = (day: Rows[number]) =>
  (day.events["call_emergency"] ?? 0) + (day.events["call_office"] ?? 0);

function rank(items: ContactClick[], keyOf: (item: ContactClick) => string) {
  const totals = new Map<string, number>();
  for (const item of items) {
    const key = keyOf(item) || "Unknown";
    totals.set(key, (totals.get(key) ?? 0) + 1);
  }
  return [...totals.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([key, value]) => ({ key, label: key, value }));
}

const place = (item: ContactClick) =>
  [item.city, item.region].filter(Boolean).join(", ") || item.country || "Unknown";

const when = (iso: string) =>
  new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

const duration = (seconds: number) =>
  seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m ${seconds % 60}s`;

const hourLabel = (hour: number) =>
  hour === 0 ? "12a" : hour < 12 ? `${hour}a` : hour === 12 ? "12p" : `${hour - 12}p`;

function downloadCsv(items: ContactClick[]) {
  const columns: [string, (item: ContactClick) => unknown][] = [
    ["Time", (item) => item.t],
    ["Type", (item) => item.kind],
    ["Line / address", (item) => item.line],
    ["Number / target", (item) => item.target],
    ["Page", (item) => item.path],
    ["Page title", (item) => item.title],
    ["Where on page", (item) => item.placement],
    ["Section", (item) => item.section],
    ["Link text", (item) => item.label],
    ["Device", (item) => item.device],
    ["OS", (item) => item.os],
    ["Browser", (item) => item.browser],
    ["Input", (item) => item.input],
    ["Viewport", (item) => item.viewport],
    ["City", (item) => item.city],
    ["Region", (item) => item.region],
    ["Country", (item) => item.country],
    ["Scroll %", (item) => item.scroll],
    ["Seconds on page", (item) => item.seconds],
    ["Pages in visit", (item) => item.pages],
    ["Landing page", (item) => item.landing],
    ["Visit source", (item) => item.source],
    ["Campaign", (item) => item.campaign],
    ["Language", (item) => item.language],
    ["Hour (Pacific)", (item) => item.hour],
    ["Visitor (daily id)", (item) => item.visitor],
  ];
  const csv = [
    columns.map(([name]) => name).join(","),
    ...items.map((item) => columns.map(([, value]) => csvEscape(value(item))).join(",")),
  ].join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `ras-contact-clicks-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function CallsPanel({ current, previous }: { current: Rows; previous: Rows }) {
  const [line, setLine] = useState<"all" | "emergency" | "office">("all");
  const [showAll, setShowAll] = useState(false);

  const contacts = useMemo(
    () => current.flatMap((day) => day.contacts ?? []).sort((a, b) => b.t.localeCompare(a.t)),
    [current],
  );
  const calls = contacts.filter(
    (item) =>
      item.kind === "call" &&
      (line === "all" ||
        (line === "emergency" ? item.event === "call_emergency" : item.event === "call_office")),
  );

  const total = sumBy(current, callsOf);
  const prevTotal = sumBy(previous, callsOf);
  const emergency = sumBy(current, (day) => day.events["call_emergency"] ?? 0);
  const office = sumBy(current, (day) => day.events["call_office"] ?? 0);
  const visitors = sumBy(current, (day) => day.visitorCount);
  const mobileShare = calls.length
    ? Math.round((calls.filter((item) => item.device !== "Desktop").length / calls.length) * 100)
    : 0;

  const daily = current.map((day) => ({
    date: new Date(`${day.date}T12:00:00`).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    }),
    "24/7 Emergency": day.events["call_emergency"] ?? 0,
    Office: day.events["call_office"] ?? 0,
  }));
  const hours = Array.from({ length: 24 }, (_, hour) => ({
    hour: hourLabel(hour),
    Calls: calls.filter((item) => item.hour === hour).length,
  }));

  const log = showAll ? calls : calls.slice(0, 12);

  return (
    <section aria-labelledby="calls-title" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-t border-slate-200 pt-6">
        <div>
          <h2
            id="calls-title"
            className="flex items-center gap-2 text-lg font-semibold text-brand-ink"
          >
            <PhoneCall className="size-5 text-brand" /> Phone calls
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Every tap or click on a phone number anywhere on the website — which page, where on the
            page, and the visit around it.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Segmented
            label="Phone line"
            value={line}
            onChange={setLine}
            options={[
              { value: "all", label: "All lines" },
              { value: "emergency", label: "24/7 Emergency" },
              { value: "office", label: "Office" },
            ]}
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => downloadCsv(contacts)}
            disabled={!contacts.length}
          >
            <Download className="size-4" /> Export CSV
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">
        <Kpi
          label="Phone clicks"
          value={total.toLocaleString()}
          current={total}
          previous={prevTotal}
          hint="vs previous period"
          icon={<Phone className="size-4" />}
        />
        <Kpi
          label="24/7 Emergency line"
          value={emergency.toLocaleString()}
          hint="(855) 218-0440"
          icon={<Siren className="size-4" />}
        />
        <Kpi
          label="Office line"
          value={office.toLocaleString()}
          hint="(951) 934-3081"
          icon={<Phone className="size-4" />}
        />
        <Kpi
          label="Calls per 100 visitors"
          value={visitors ? ((total / visitors) * 100).toFixed(1) : "—"}
          hint="Phone clicks ÷ visitors"
          icon={<PhoneCall className="size-4" />}
        />
        <Kpi
          label="From phones & tablets"
          value={calls.length ? `${mobileShare}%` : "—"}
          hint="Share of logged calls"
          icon={<MonitorSmartphone className="size-4" />}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel title="Calls by day" subtitle="Emergency and office lines" className="xl:col-span-2">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={daily} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <CartesianGrid stroke="#eef0f4" vertical={false} />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: "#94a3b8" }}
                  minTickGap={20}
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
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="24/7 Emergency" stackId="calls" fill={RED} />
                <Bar dataKey="Office" stackId="calls" fill={BRAND} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Pages calls come from" subtitle="The page the visitor was on">
          <RankList
            rows={rank(calls, (item) => pageLabel(item.path))}
            empty="No calls logged yet."
            max={8}
          />
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-4">
        <Panel title="Where on the page" subtitle="Header bar, footer, a section…">
          <RankList rows={rank(calls, (item) => item.placement)} empty="No calls logged yet." />
        </Panel>
        <Panel title="Caller locations" subtitle="City-level, from the network">
          <RankList rows={rank(calls, place)} empty="No calls logged yet." />
        </Panel>
        <Panel title="Devices & systems">
          <RankList
            rows={rank(calls, (item) => `${item.device} · ${item.os}`)}
            empty="No calls logged yet."
            max={6}
          />
          <div className="mt-4 border-t border-slate-100 pt-3">
            <p className="mb-1 text-xs font-medium text-slate-500">Browsers</p>
            <RankList rows={rank(calls, (item) => item.browser)} empty="—" max={4} />
          </div>
        </Panel>
        <Panel title="How callers found us" subtitle="Source of the visit">
          <RankList rows={rank(calls, (item) => item.source)} empty="No calls logged yet." />
          <div className="mt-4 border-t border-slate-100 pt-3">
            <p className="mb-1 text-xs font-medium text-slate-500">Landing page</p>
            <RankList rows={rank(calls, (item) => pageLabel(item.landing))} empty="—" max={4} />
          </div>
        </Panel>
      </div>

      <Panel title="Calls by hour" subtitle="Pacific time — when to staff the phones">
        <div className="h-44">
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
              <Bar dataKey="Calls" fill={BRAND} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <Panel
        title="Call log"
        subtitle={`${calls.length.toLocaleString()} logged call${calls.length === 1 ? "" : "s"} in this period, newest first`}
        flush
        action={
          calls.length > 12 ? (
            <Button variant="ghost" size="sm" onClick={() => setShowAll((value) => !value)}>
              {showAll ? "Show latest 12" : `Show all ${calls.length}`}
            </Button>
          ) : null
        }
      >
        {log.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[60rem] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-2.5 font-medium">When</th>
                  <th className="px-3 py-2.5 font-medium">Line</th>
                  <th className="px-3 py-2.5 font-medium">Page &amp; placement</th>
                  <th className="px-3 py-2.5 font-medium">Device</th>
                  <th className="px-3 py-2.5 font-medium">Location</th>
                  <th className="px-5 py-2.5 font-medium">Visit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {log.map((item, index) => (
                  <tr key={`${item.t}-${index}`} className="align-top">
                    <td className="whitespace-nowrap px-5 py-3 text-slate-700">{when(item.t)}</td>
                    <td className="px-3 py-3">
                      <span
                        className={
                          item.event === "call_emergency"
                            ? "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700"
                            : "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-brand-ink"
                        }
                      >
                        {item.line}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-medium text-brand-ink">{pageLabel(item.path)}</p>
                      <p className="text-xs text-slate-500">
                        {item.placement}
                        {item.section && !item.placement.includes(item.section)
                          ? ` · ${item.section}`
                          : ""}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-slate-700">
                      <p>
                        {item.device} · {item.os}
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.browser} · {item.viewport} · {item.input}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-slate-700">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="size-3.5 text-slate-400" />
                        {place(item)}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs leading-relaxed text-slate-500">
                      <p>
                        <span className="text-slate-700">{item.source || "Direct"}</span> → landed
                        on {pageLabel(item.landing || item.path)}
                      </p>
                      <p>
                        Page {item.pages} of visit · {duration(item.seconds)} on page ·{" "}
                        {item.scroll}% scrolled
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="px-5 py-10 text-center text-sm text-slate-500">
            No phone clicks logged in this period yet. They appear here within seconds of a visitor
            tapping a number.
          </p>
        )}
      </Panel>
    </section>
  );
}

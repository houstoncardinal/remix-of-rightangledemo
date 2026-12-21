/** Data hooks and UI primitives shared by every /admin screen. */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDownRight, ArrowUpRight, Check, Copy, Loader2, Minus } from "lucide-react";
import { useState, type ReactNode } from "react";

import type { SiteSettings, Submission, Ticket } from "@/data/admin";
import {
  deleteSubmission,
  deleteTicket,
  getAdminData,
  getAnalytics,
  saveSettings,
  setDemoMode,
  updateSubmission,
  updateTicket,
} from "@/lib/admin-api";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------- Data -- */

type AdminData = Awaited<ReturnType<typeof getAdminData>>;
export type Analytics = Awaited<ReturnType<typeof getAnalytics>>;
const KEY = ["admin-data"] as const;

export function useAdminData() {
  return useQuery({ queryKey: KEY, queryFn: () => getAdminData(), refetchInterval: 30_000 });
}

export function useAnalytics(days: number) {
  return useQuery({
    queryKey: ["admin-analytics", days],
    queryFn: () => getAnalytics({ data: { days } }),
    refetchInterval: 60_000,
  });
}

function useOptimistic<TVars>(
  mutate: (vars: TVars) => Promise<unknown>,
  apply: (data: AdminData, vars: TVars) => AdminData,
) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: mutate,
    onMutate: async (vars: TVars) => {
      await client.cancelQueries({ queryKey: KEY });
      const previous = client.getQueryData<AdminData>(KEY);
      if (previous) client.setQueryData<AdminData>(KEY, apply(previous, vars));
      return { previous };
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) client.setQueryData(KEY, context.previous);
    },
    onSettled: () => client.invalidateQueries({ queryKey: KEY }),
  });
}

type SubmissionPatch = Partial<Pick<Submission, "status" | "read" | "spam" | "notes">> & {
  id: string;
};

export function useUpdateSubmission() {
  return useOptimistic(
    (patch: SubmissionPatch) => updateSubmission({ data: patch }),
    (data, patch) => ({
      ...data,
      submissions: data.submissions.map((item) =>
        item.id === patch.id ? { ...item, ...patch } : item,
      ),
    }),
  );
}

export function useDeleteSubmission() {
  return useOptimistic(
    (id: string) => deleteSubmission({ data: { id } }),
    (data, id) => ({ ...data, submissions: data.submissions.filter((item) => item.id !== id) }),
  );
}

export function useSaveSettings() {
  return useOptimistic(
    (settings: SiteSettings) => saveSettings({ data: settings }),
    (data, settings) => ({ ...data, settings }),
  );
}

export function useDeleteTicket() {
  return useOptimistic(
    (id: string) => deleteTicket({ data: { id } }),
    (data, id) => ({ ...data, tickets: data.tickets.filter((ticket) => ticket.id !== id) }),
  );
}

type TicketPatch = {
  id: string;
  status?: Ticket["status"];
  reply?: { author: string; text: string };
};

export function useUpdateTicket() {
  return useOptimistic(
    (patch: TicketPatch) => updateTicket({ data: patch }),
    (data, patch) => ({
      ...data,
      tickets: data.tickets.map((ticket) =>
        ticket.id === patch.id
          ? {
              ...ticket,
              ...(patch.status ? { status: patch.status } : {}),
              replies: patch.reply
                ? [
                    ...ticket.replies,
                    { id: "pending", at: new Date().toISOString(), ...patch.reply },
                  ]
                : ticket.replies,
            }
          : ticket,
      ),
    }),
  );
}

export function useSetDemoMode() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (enabled: boolean) => setDemoMode({ data: { enabled } }),
    onSettled: async () => {
      await client.invalidateQueries({ queryKey: KEY });
      await client.invalidateQueries({ queryKey: ["admin-analytics"] });
    },
  });
}

/* ---------------------------------------------------------------- UI -- */

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[1.65rem] font-semibold leading-tight tracking-tight text-brand-ink">
          {title}
        </h1>
        {description ? (
          <p className="mt-1 max-w-2xl text-[0.95rem] text-slate-500">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function Panel({
  title,
  subtitle,
  action,
  children,
  className,
  flush = false,
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  flush?: boolean;
}) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgb(15_23_42/0.04)]",
        className,
      )}
    >
      {title ? (
        <header className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-[0.98rem] font-semibold text-brand-ink">{title}</h2>
            {subtitle ? <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p> : null}
          </div>
          {action}
        </header>
      ) : null}
      <div className={flush ? "" : "p-5"}>{children}</div>
    </section>
  );
}

/** KPI tile with an optional change versus the previous period. */
export function Kpi({
  label,
  value,
  previous,
  current,
  hint,
  icon,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  current?: number;
  previous?: number;
  hint?: ReactNode;
  icon?: ReactNode;
  tone?: "default" | "alert";
}) {
  const change =
    current !== undefined && previous !== undefined
      ? previous === 0
        ? current === 0
          ? 0
          : null
        : Math.round(((current - previous) / previous) * 100)
      : undefined;
  return (
    <div
      className={cn(
        "rounded-xl border bg-white p-4 shadow-[0_1px_2px_rgb(15_23_42/0.04)]",
        tone === "alert" ? "border-red-200 bg-red-50/60" : "border-slate-200",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[0.8rem] font-medium text-slate-500">{label}</p>
        {icon ? <span className="text-slate-400">{icon}</span> : null}
      </div>
      <p
        className={cn(
          "mt-2 font-display text-[2.1rem] font-semibold leading-none tracking-tight",
          tone === "alert" ? "text-red-700" : "text-brand-ink",
        )}
      >
        {value}
      </p>
      <div className="mt-2 flex items-center gap-2 text-xs">
        {change === undefined ? null : change === null ? (
          <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-1.5 py-0.5 font-medium text-emerald-700">
            <ArrowUpRight className="size-3" /> New
          </span>
        ) : (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-medium",
              change > 0
                ? "bg-emerald-50 text-emerald-700"
                : change < 0
                  ? "bg-rose-50 text-rose-700"
                  : "bg-slate-100 text-slate-500",
            )}
          >
            {change > 0 ? (
              <ArrowUpRight className="size-3" />
            ) : change < 0 ? (
              <ArrowDownRight className="size-3" />
            ) : (
              <Minus className="size-3" />
            )}
            {Math.abs(change)}%
          </span>
        )}
        {hint ? <span className="text-slate-500">{hint}</span> : null}
      </div>
    </div>
  );
}

const pillTones = {
  slate: "bg-slate-100 text-slate-700 ring-slate-200",
  blue: "bg-blue-50 text-blue-700 ring-blue-200",
  amber: "bg-amber-50 text-amber-800 ring-amber-200",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  red: "bg-rose-50 text-rose-700 ring-rose-200",
  brand: "bg-mist-soft text-brand ring-mist",
} as const;
export type PillTone = keyof typeof pillTones;

export function Pill({
  tone = "slate",
  children,
  dot = false,
}: {
  tone?: PillTone;
  children: ReactNode;
  dot?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[0.72rem] font-medium ring-1 ring-inset",
        pillTones[tone],
      )}
    >
      {dot ? <span className="size-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
            value === option.value
              ? "bg-white text-brand-ink shadow-sm"
              : "text-slate-500 hover:text-brand-ink",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Empty({
  title,
  children,
  icon,
}: {
  title: string;
  children?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 px-6 py-10 text-center">
      {icon ? (
        <span className="mb-3 grid size-10 place-items-center rounded-full bg-slate-100 text-slate-400">
          {icon}
        </span>
      ) : null}
      <p className="text-sm font-semibold text-brand-ink">{title}</p>
      {children ? <p className="mt-1 max-w-sm text-sm text-slate-500">{children}</p> : null}
    </div>
  );
}

export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 py-24 text-sm text-slate-500">
      <Loader2 className="size-5 animate-spin" aria-hidden="true" /> {label}
    </div>
  );
}

export const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-[0_1px_1px_rgb(15_23_42/0.03)] outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-brand/10 disabled:bg-slate-50";

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-[0.82rem] font-medium text-slate-700">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-slate-500">{hint}</span> : null}
    </label>
  );
}

export function Button({
  children,
  onClick,
  variant = "primary",
  type = "button",
  disabled,
  className,
  size = "md",
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
  size?: "sm" | "md";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        size === "sm" ? "px-2.5 py-1.5 text-[0.8rem]" : "px-3.5 py-2 text-sm",
        variant === "primary" && "bg-brand text-white shadow-sm hover:bg-primary-hover",
        variant === "secondary" &&
          "border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50",
        variant === "ghost" && "text-slate-600 hover:bg-slate-100",
        variant === "danger" && "border border-rose-200 bg-white text-rose-700 hover:bg-rose-50",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function CopyButton({ value, label }: { value: string; label?: string | undefined }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1500);
        } catch {
          window.prompt("Copy:", value);
        }
      }}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"
      aria-label={`Copy ${label ?? value}`}
    >
      {copied ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

/** Horizontal share bars for ranked lists (pages, sources…). */
export function RankList({
  rows,
  empty,
  max = 8,
}: {
  rows: { label: ReactNode; value: number; key: string }[];
  empty: string;
  max?: number;
}) {
  const top = rows.slice(0, max);
  const peak = Math.max(1, ...top.map((row) => row.value));
  if (!top.length) return <p className="py-6 text-center text-sm text-slate-500">{empty}</p>;
  return (
    <ul className="space-y-1">
      {top.map((row) => (
        <li
          key={row.key}
          className="relative flex items-center justify-between gap-3 overflow-hidden rounded-md px-2.5 py-1.5 text-sm"
        >
          <span
            className="absolute inset-y-0 left-0 rounded-md bg-mist-soft/70"
            style={{ width: `${(row.value / peak) * 100}%` }}
            aria-hidden="true"
          />
          <span className="relative min-w-0 truncate text-slate-700">{row.label}</span>
          <span className="relative shrink-0 font-semibold tabular-nums text-brand-ink">
            {row.value.toLocaleString()}
          </span>
        </li>
      ))}
    </ul>
  );
}

export const timeAgo = (iso: string) => {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return days < 30 ? `${days}d ago` : new Date(iso).toLocaleDateString();
};

export const sumBy = <T,>(rows: T[], pick: (row: T) => number) =>
  rows.reduce((total, row) => total + pick(row), 0);

/** Merges per-day count maps (pages, referrers…) into a ranked list. */
export function mergeCounts(maps: Record<string, number>[]) {
  const totals = new Map<string, number>();
  for (const map of maps)
    for (const [key, value] of Object.entries(map)) totals.set(key, (totals.get(key) ?? 0) + value);
  return [...totals.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([key, value]) => ({ key, label: key, value }));
}

export const PAGE_NAMES: Record<string, string> = {
  "/": "Home",
  "/about-us": "About",
  "/why-choose-us": "Why Choose Us",
  "/contact": "Contact",
  "/divisions": "Divisions",
  "/capabilities": "Capabilities",
  "/markets": "Markets",
  "/site-map": "Site map",
  "/privacy-policy": "Privacy policy",
  "/terms-conditions": "Terms",
};

export const pageLabel = (path: string) =>
  PAGE_NAMES[path] ??
  path
    .split("/")
    .filter(Boolean)
    .map((part) => part.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()))
    .join(" › ");

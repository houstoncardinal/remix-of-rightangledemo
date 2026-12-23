/** Data hooks and UI primitives shared by every /admin screen. */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDownRight, ArrowUpRight, Check, Copy, Loader2, Minus, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

import type { SiteSettings, Submission, Ticket } from "@/data/admin";
import type { Application, Interview, Job, JobInput } from "@/data/careers";
import {
  deleteApplication,
  deleteJob,
  duplicateJob,
  getCareersAdmin,
  saveJob,
  setJobStatus,
  updateApplication,
} from "@/lib/careers-api";
import {
  deleteSubmission,
  getAdminData,
  getAnalytics,
  saveSettings,
  setDemoMode,
  updateSubmission,
} from "@/lib/admin-api";
import { deleteTicket, updateTicket } from "@/lib/support-api";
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
  priority?: Ticket["priority"];
  reply?: {
    author: string;
    email: string;
    side: "requester" | "support";
    text: string;
    files: NonNullable<Ticket["files"]>;
  };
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
              ...(patch.priority ? { priority: patch.priority } : {}),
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

/* ----------------------------------------------------------- Careers -- */

type CareersData = Awaited<ReturnType<typeof getCareersAdmin>>;
const CAREERS_KEY = ["admin-careers"] as const;

export function useCareers() {
  return useQuery({
    queryKey: CAREERS_KEY,
    queryFn: () => getCareersAdmin(),
    refetchInterval: 30_000,
  });
}

function useCareersMutation<TVars, TResult>(
  mutate: (vars: TVars) => Promise<TResult>,
  apply?: (data: CareersData, vars: TVars) => CareersData,
) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: mutate,
    onMutate: async (vars: TVars) => {
      await client.cancelQueries({ queryKey: CAREERS_KEY });
      const previous = client.getQueryData<CareersData>(CAREERS_KEY);
      if (previous && apply) client.setQueryData<CareersData>(CAREERS_KEY, apply(previous, vars));
      return { previous };
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) client.setQueryData(CAREERS_KEY, context.previous);
    },
    onSettled: () => client.invalidateQueries({ queryKey: CAREERS_KEY }),
  });
}

export const useSaveJob = () =>
  useCareersMutation((job: JobInput & { id?: string }) =>
    saveJob({
      data: {
        ...job,
        closesAt: job.closesAt ?? "",
        ...(job.id ? { id: job.id } : {}),
      },
    }),
  );

export const useSetJobStatus = () =>
  useCareersMutation(
    (vars: { id: string; status: Job["status"] }) => setJobStatus({ data: vars }),
    (data, vars) => ({
      ...data,
      jobs: data.jobs.map((job) => (job.id === vars.id ? { ...job, status: vars.status } : job)),
    }),
  );

export const useDuplicateJob = () =>
  useCareersMutation((id: string) => duplicateJob({ data: { id } }));

export const useDeleteJob = () =>
  useCareersMutation(
    (id: string) => deleteJob({ data: { id } }),
    (data, id) => ({ ...data, jobs: data.jobs.filter((job) => job.id !== id) }),
  );

type ApplicationPatch = Partial<
  Pick<Application, "stage" | "rating" | "notes" | "read" | "spam">
> & { id: string; interview?: Interview | null };

export const useUpdateApplication = () =>
  useCareersMutation(
    (patch: ApplicationPatch) => updateApplication({ data: patch }),
    (data, patch) => ({
      ...data,
      applications: data.applications.map((item) => {
        if (item.id !== patch.id) return item;
        const { interview, ...rest } = patch;
        const next: Application = { ...item, ...rest };
        if (interview === null) delete next.interview;
        else if (interview) next.interview = interview;
        if (patch.stage && patch.stage !== item.stage) next.stageAt = new Date().toISOString();
        return next;
      }),
    }),
  );

export const useDeleteApplication = () =>
  useCareersMutation(
    (id: string) => deleteApplication({ data: { id } }),
    (data, id) => ({
      ...data,
      applications: data.applications.filter((item) => item.id !== id),
    }),
  );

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

/**
 * Screen title row: compact, so the screen's own data sits above the fold.
 * `eyebrow` is accepted for older callers and ignored.
 */
export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  eyebrow?: ReactNode;
}) {
  return (
    <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-[1.35rem] font-semibold leading-tight tracking-tight text-slate-900">
          {title}
        </h1>
        {description ? (
          <p className="mt-0.5 max-w-3xl text-[0.85rem] leading-snug text-slate-500 lg:truncate">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

/**
 * A whole screen. On desktop it fills the window exactly (no page scroll):
 * put the main content in a <Fill> and long lists in <Panel fill>, which
 * scroll inside themselves. Phones and tablets scroll normally.
 */
export function Screen({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-4 lg:h-full lg:min-h-0", className)}>{children}</div>
  );
}

/** Takes the remaining height of a <Screen> on desktop. */
export function Fill({
  children,
  className,
}: {
  children: ReactNode;
  className?: string | undefined;
}) {
  return <div className={cn("min-w-0 lg:min-h-0 lg:flex-1", className)}>{children}</div>;
}

export function Panel({
  title,
  subtitle,
  action,
  children,
  className,
  flush = false,
  fill = false,
  bodyClassName,
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string | undefined;
  flush?: boolean;
  /** Fill the available height on desktop and scroll the body inside. */
  fill?: boolean;
  bodyClassName?: string | undefined;
}) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgb(15_23_42/0.04)]",
        fill && "flex flex-col lg:h-full lg:min-h-0",
        className,
      )}
    >
      {title ? (
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-slate-100 px-4 py-2.5">
          <div className="min-w-0 flex-1 basis-40">
            <h2 className="text-[0.9rem] font-semibold tracking-tight text-slate-900">{title}</h2>
            {subtitle ? <p className="truncate text-[0.75rem] text-slate-500">{subtitle}</p> : null}
          </div>
          {action ? <div className="min-w-0 max-w-full">{action}</div> : null}
        </header>
      ) : null}
      <div
        className={cn(
          flush ? "" : "p-4",
          fill && "lg:min-h-0 lg:flex-1 lg:overflow-y-auto",
          bodyClassName,
        )}
      >
        {children}
      </div>
    </section>
  );
}

/** KPI tile with an optional change versus the previous period. Compact. */
export function Kpi({
  label,
  value,
  previous,
  current,
  hint,
  icon,
  tone = "default",
  spark,
}: {
  label: string;
  value: ReactNode;
  current?: number;
  previous?: number;
  hint?: ReactNode;
  icon?: ReactNode;
  tone?: "default" | "alert";
  /** Daily values for a small trend line. */
  spark?: number[];
}) {
  const change =
    current !== undefined && previous !== undefined
      ? previous === 0
        ? current === 0
          ? undefined
          : null
        : Math.round(((current - previous) / previous) * 100)
      : undefined;
  return (
    <div
      className={cn(
        "relative min-w-0 overflow-hidden rounded-xl border bg-white px-3.5 py-3 shadow-[0_1px_2px_rgb(15_23_42/0.04)]",
        tone === "alert" ? "border-red-200 bg-red-50/60" : "border-slate-200",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="flex min-w-0 items-center gap-1.5 truncate text-[0.75rem] font-medium text-slate-500">
          {icon ? (
            <span
              className={cn(
                "shrink-0 [&_svg]:size-3.5",
                tone === "alert" ? "text-red-600" : "text-slate-400",
              )}
            >
              {icon}
            </span>
          ) : null}
          <span className="truncate">{label}</span>
        </p>
        {change === undefined ? null : change === null ? (
          <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-emerald-50 px-1.5 py-px text-[0.68rem] font-medium text-emerald-700">
            <ArrowUpRight className="size-3" /> New
          </span>
        ) : (
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-px text-[0.68rem] font-medium",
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
      </div>
      <div className="mt-1 flex items-end justify-between gap-3">
        <p
          className={cn(
            "text-[1.55rem] font-semibold leading-none tracking-tight tabular-nums",
            tone === "alert" ? "text-red-700" : "text-slate-900",
          )}
        >
          {value}
        </p>
        {spark && spark.length > 1 ? (
          <Sparkline
            values={spark}
            className="h-7 w-20 shrink-0"
            tone={tone === "alert" ? "red" : "brand"}
          />
        ) : null}
      </div>
      {hint ? <p className="mt-1 truncate text-[0.72rem] text-slate-500">{hint}</p> : null}
    </div>
  );
}

/** A row of KPI tiles. */
export function KpiRow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("grid shrink-0 grid-cols-2 gap-3 md:grid-cols-4", className)}>
      {children}
    </div>
  );
}

/** A tiny trend line (no axes) for KPI cards and tables. */
export function Sparkline({
  values,
  className,
  tone = "brand",
}: {
  values: number[];
  className?: string;
  tone?: "brand" | "red" | "green" | "light";
}) {
  const id = useId();
  const width = 120;
  const height = 32;
  const peak = Math.max(1, ...values);
  const step = values.length > 1 ? width / (values.length - 1) : width;
  const points = values.map((value, index) => [
    index * step,
    height - 2 - (value / peak) * (height - 6),
  ]);
  const line = points
    .map(([x, y], index) => `${index ? "L" : "M"}${x!.toFixed(1)},${y!.toFixed(1)}`)
    .join("");
  const color =
    tone === "red"
      ? "#dc2626"
      : tone === "green"
        ? "#059669"
        : tone === "light"
          ? "#b9c0d8"
          : "#334a76";
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.22} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={`${line}L${width},${height}L0,${height}Z`} fill={`url(#${id})`} />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth={1.75}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** A slide-over panel from the right (full screen on phones). */
export function Drawer({
  title,
  subtitle,
  onClose,
  children,
  footer,
  width = "max-w-xl",
  label,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  width?: string;
  label: string;
}) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const previous = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [onClose]);
  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={label}
    >
      <button
        type="button"
        className="absolute inset-0 bg-slate-950/35 backdrop-blur-[2px] animate-in fade-in duration-200"
        onClick={onClose}
        aria-label="Close"
        tabIndex={-1}
      />
      <div
        ref={panel}
        tabIndex={-1}
        className={cn(
          "relative flex h-full w-full flex-col bg-white shadow-2xl outline-none animate-in slide-in-from-right-8 duration-200",
          width,
        )}
      >
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="text-lg font-semibold tracking-tight text-brand-ink">{title}</div>
            {subtitle ? <div className="mt-0.5 text-sm text-slate-500">{subtitle}</div> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer ? (
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/60 px-5 py-3.5 sm:px-6">
            {footer}
          </footer>
        ) : null}
      </div>
    </div>
  );
}

/** Underlined tabs for switching views within a screen. */
export function Tabs<T extends string>({
  value,
  onChange,
  tabs,
  label,
  className,
}: {
  value: T;
  onChange: (value: T) => void;
  tabs: { value: T; label: ReactNode; count?: number }[];
  label: string;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn(
        "flex shrink-0 gap-1 overflow-x-auto border-b border-slate-200 [scrollbar-width:none]",
        className,
      )}
    >
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={value === tab.value}
          onClick={() => onChange(tab.value)}
          className={cn(
            "relative -mb-px flex shrink-0 items-center gap-2 border-b-2 px-3 py-2 text-[0.85rem] font-medium transition-colors",
            value === tab.value
              ? "border-brand text-brand-ink"
              : "border-transparent text-slate-500 hover:text-brand-ink",
          )}
        >
          {tab.label}
          {tab.count !== undefined ? (
            <span
              className={cn(
                "rounded-full px-1.5 py-px text-[0.7rem] font-semibold tabular-nums",
                value === tab.value ? "bg-brand text-white" : "bg-slate-100 text-slate-500",
              )}
            >
              {tab.count}
            </span>
          ) : null}
        </button>
      ))}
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
      className="inline-flex max-w-full overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-0.5"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-[0.8rem] font-medium transition-colors",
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
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 px-6 py-8 text-center">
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
        size === "sm" ? "px-2.5 py-1.5 text-[0.8rem]" : "px-3 py-[0.45rem] text-[0.85rem]",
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
  "/careers": "Careers",
  "/blog": "Blog",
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

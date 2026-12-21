import { Link, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  ExternalLink,
  FolderOpen,
  Globe2,
  Inbox,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  Sparkles,
  TriangleAlert,
  X,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import { useAdminData, useSetDemoMode } from "./kit";

export type AdminPath =
  | "/admin"
  | "/admin/analytics"
  | "/admin/requests"
  | "/admin/website"
  | "/admin/support"
  | "/admin/resources";

const SECTIONS: {
  heading: string;
  items: { to: AdminPath; label: string; icon: typeof Inbox }[];
}[] = [
  {
    heading: "Overview",
    items: [
      { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
      { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    heading: "Manage",
    items: [
      { to: "/admin/requests", label: "Website requests", icon: Inbox },
      { to: "/admin/website", label: "Website", icon: Globe2 },
      { to: "/admin/resources", label: "Company resources", icon: FolderOpen },
    ],
  },
  {
    heading: "Help",
    items: [{ to: "/admin/support", label: "Support", icon: LifeBuoy }],
  },
];

const TITLES: Record<AdminPath, string> = {
  "/admin": "Dashboard",
  "/admin/analytics": "Analytics",
  "/admin/requests": "Website requests",
  "/admin/website": "Website",
  "/admin/support": "Support",
  "/admin/resources": "Company resources",
};

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname =
    useRouterState({ select: (state) => state.location.pathname }).replace(/\/$/, "") || "/admin";
  const { data } = useAdminData();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const unread = data?.submissions.filter((item) => !item.read && !item.spam).length ?? 0;
  const openTickets = data?.tickets.filter((ticket) => ticket.status !== "resolved").length ?? 0;
  const bannerLive = data?.settings.announcement.enabled ?? false;
  const current =
    (Object.keys(TITLES) as AdminPath[]).find((path) => path === pathname) ?? "/admin";

  const nav = (
    <nav aria-label="Dashboard" className="space-y-6">
      {SECTIONS.map((section) => (
        <div key={section.heading}>
          <p className="px-3 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-slate-400">
            {section.heading}
          </p>
          <ul className="mt-2 space-y-0.5">
            {section.items.map((item) => {
              const active = item.to === current;
              const count =
                item.to === "/admin/requests"
                  ? unread
                  : item.to === "/admin/support"
                    ? openTickets
                    : 0;
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[0.9rem] font-medium transition-colors",
                      active
                        ? "bg-mist-soft text-brand"
                        : "text-slate-600 hover:bg-slate-100 hover:text-brand-ink",
                    )}
                  >
                    {active ? (
                      <span
                        className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-brand"
                        aria-hidden="true"
                      />
                    ) : null}
                    <item.icon
                      className={cn(
                        "size-[1.1rem] shrink-0",
                        active ? "text-brand" : "text-slate-400 group-hover:text-slate-600",
                      )}
                      aria-hidden="true"
                    />
                    <span className="flex-1">{item.label}</span>
                    {count ? (
                      <span className="grid min-w-5 place-items-center rounded-full bg-brand px-1.5 text-[0.68rem] font-semibold text-white">
                        {count}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const brand = (
    <Link to="/admin" className="flex items-center gap-3 px-1">
      <img src="/brand/ras-logo.svg" alt="RAS" width={176} height={87} className="h-9 w-auto" />
      <span className="border-l border-slate-200 pl-3">
        <span className="block text-sm font-semibold leading-tight text-brand-ink">
          Client Portal
        </span>
        <span className="block text-[0.72rem] text-slate-500">Right Angle Solutions</span>
      </span>
    </Link>
  );

  return (
    <div className="min-h-screen bg-[#f6f7fa] font-sans text-slate-900 lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
      {/* Sidebar */}
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-slate-200 bg-white px-4 py-5 lg:flex">
        {brand}
        <div className="mt-8 flex-1 overflow-y-auto">{nav}</div>
        <div className="space-y-3 border-t border-slate-100 pt-4">
          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
            <p className="flex items-center gap-2 font-medium text-slate-700">
              <span
                className={cn(
                  "size-2 rounded-full",
                  data?.storage === "memory" ? "bg-amber-500" : "bg-emerald-500",
                )}
              />
              {data?.storage === "memory" ? "Temporary storage" : "All systems normal"}
            </p>
            <p className="mt-1">Announcement banner {bannerLive ? "is live" : "is off"}.</p>
          </div>
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            View website <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        </div>
      </aside>

      <div className="min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/85 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="grid size-9 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
            <nav aria-label="Breadcrumb" className="text-sm">
              <span className="text-slate-400">Client Portal</span>
              <span className="mx-2 text-slate-300">/</span>
              <span className="font-medium text-brand-ink">{TITLES[current]}</span>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-slate-500 sm:inline">
              {new Date().toLocaleDateString(undefined, {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}
            </span>
            <Link
              to="/admin/support"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
            >
              <LifeBuoy className="size-4 text-slate-500" /> Get support
            </Link>
          </div>
        </header>

        {open ? (
          <div className="border-b border-slate-200 bg-white px-4 py-5 lg:hidden">{nav}</div>
        ) : null}

        {data?.settings.demo ? <SampleDataBar /> : null}

        {data?.storage === "memory" ? (
          <div className="flex items-start gap-3 border-b border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:px-6 lg:px-8">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p>
              <strong className="font-semibold">Temporary storage.</strong> This preview environment
              can’t save data permanently, so changes reset when it restarts. Everything is saved
              permanently on the live site.
            </p>
          </div>
        ) : null}

        <main className="mx-auto max-w-[88rem] px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}

function SampleDataBar() {
  const setDemo = useSetDemoMode();
  return (
    <div className="flex flex-col gap-2 border-b border-blue-100 bg-blue-50 px-4 py-2.5 text-sm text-blue-900 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
      <p className="flex items-center gap-2">
        <Sparkles className="size-4 shrink-0 text-blue-600" aria-hidden="true" />
        <span>
          <strong className="font-semibold">Sample data is on.</strong> The example requests,
          tickets and traffic show how the portal works — real activity appears alongside them.
        </span>
      </p>
      <button
        type="button"
        disabled={setDemo.isPending}
        onClick={() => {
          if (
            window.confirm(
              "Remove all sample requests, tickets and traffic? Real data is not affected.",
            )
          )
            setDemo.mutate(false);
        }}
        className="shrink-0 self-start rounded-md border border-blue-200 bg-white px-3 py-1 text-xs font-medium text-blue-800 hover:bg-blue-100 disabled:opacity-50 sm:self-auto"
      >
        {setDemo.isPending ? "Removing…" : "Remove sample data"}
      </button>
    </div>
  );
}

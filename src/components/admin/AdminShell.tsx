/**
 * The RAS Command Center frame: navy sidebar (desktop), top bar with search
 * (⌘K), a bottom tab bar on phones, and the notices that apply everywhere
 * (sample data, temporary storage).
 */
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  BriefcaseBusiness,
  ClipboardCheck,
  Command,
  CornerDownLeft,
  ExternalLink,
  FileText,
  FolderOpen,
  Globe2,
  Inbox,
  LayoutDashboard,
  LifeBuoy,
  Megaphone,
  Menu,
  Newspaper,
  PenLine,
  Plus,
  Search,
  Sparkles,
  TriangleAlert,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { searchItems } from "@/data/site";
import { cn } from "@/lib/utils";
import { useAdminData, useAnalytics, useCareers, useSetDemoMode } from "./kit";

export type AdminPath =
  | "/admin"
  | "/admin/analytics"
  | "/admin/requests"
  | "/admin/service-requests"
  | "/admin/careers"
  | "/admin/blog"
  | "/admin/website"
  | "/admin/support"
  | "/admin/resources";

type NavItem = {
  to: AdminPath;
  label: string;
  icon: typeof Inbox;
  hint: string;
};

const SECTIONS: { heading: string; items: NavItem[] }[] = [
  {
    heading: "Overview",
    items: [
      {
        to: "/admin",
        label: "Command center",
        icon: LayoutDashboard,
        hint: "Today at a glance",
      },
      {
        to: "/admin/analytics",
        label: "Analytics",
        icon: BarChart3,
        hint: "Visitors, pages and behavior",
      },
    ],
  },
  {
    heading: "Pipeline",
    items: [
      {
        to: "/admin/requests",
        label: "Form submissions",
        icon: Inbox,
        hint: "Contact form leads",
      },
      {
        to: "/admin/service-requests",
        label: "Service requests",
        icon: ClipboardCheck,
        hint: "Request Service (Jobber) activity",
      },
      {
        to: "/admin/careers",
        label: "Careers",
        icon: BriefcaseBusiness,
        hint: "Job listings and applicants",
      },
    ],
  },
  {
    heading: "Website",
    items: [
      {
        to: "/admin/website",
        label: "Website & SEO",
        icon: Globe2,
        hint: "Announcement banner, pages, search snippets",
      },
      {
        to: "/admin/blog",
        label: "Blog",
        icon: Newspaper,
        hint: "Articles that bring in new clients",
      },
      {
        to: "/admin/resources",
        label: "Company resources",
        icon: FolderOpen,
        hint: "Registrations, codes and brand assets",
      },
    ],
  },
  {
    heading: "Help",
    items: [
      { to: "/admin/support", label: "Support", icon: LifeBuoy, hint: "Tickets to your web team" },
    ],
  },
];

const ALL_ITEMS = SECTIONS.flatMap((section) => section.items);
const TITLES = Object.fromEntries(ALL_ITEMS.map((item) => [item.to, item.label])) as Record<
  AdminPath,
  string
>;

/** Phones: the four places people go most, plus the full menu. */
const TAB_BAR: AdminPath[] = [
  "/admin",
  "/admin/requests",
  "/admin/service-requests",
  "/admin/careers",
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname =
    useRouterState({ select: (state) => state.location.pathname }).replace(/\/$/, "") || "/admin";
  const { data } = useAdminData();
  const careers = useCareers();
  const today = useAnalytics(1);
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  useEffect(() => setMenuOpen(false), [pathname]);

  // ⌘K / Ctrl+K opens search from anywhere in the portal.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((value) => !value);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const unread = data?.submissions.filter((item) => !item.read && !item.spam).length ?? 0;
  const openTickets = data?.tickets.filter((ticket) => ticket.status !== "resolved").length ?? 0;
  const newApplicants =
    careers.data?.applications.filter((item) => !item.read && !item.spam).length ?? 0;
  const requestsToday = today.data?.current.at(-1)?.events["request_service"] ?? 0;
  const liveNow =
    today.data?.current
      .flatMap((day) => day.recent)
      .filter((entry) => Date.now() - new Date(entry.t).getTime() < 5 * 60_000).length ?? 0;
  const bannerLive = data?.settings.announcement.enabled ?? false;
  const current = ALL_ITEMS.find((item) => item.to === pathname)?.to ?? "/admin";

  const counts: Partial<Record<AdminPath, number>> = {
    "/admin/requests": unread,
    "/admin/support": openTickets,
    "/admin/careers": newApplicants,
    "/admin/service-requests": requestsToday,
  };

  const nav = (
    <nav aria-label="Command center" className="space-y-6">
      {SECTIONS.map((section) => (
        <div key={section.heading}>
          <p className="px-3 text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-white/40">
            {section.heading}
          </p>
          <ul className="mt-2 space-y-0.5">
            {section.items.map((item) => {
              const active = item.to === current;
              const count = counts[item.to] ?? 0;
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[0.9rem] font-medium transition-colors",
                      active
                        ? "bg-white/[0.09] text-white"
                        : "text-white/65 hover:bg-white/[0.05] hover:text-white",
                    )}
                  >
                    {active ? (
                      <span
                        className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-mist"
                        aria-hidden="true"
                      />
                    ) : null}
                    <item.icon
                      className={cn(
                        "size-[1.1rem] shrink-0",
                        active ? "text-mist" : "text-white/45 group-hover:text-white/75",
                      )}
                      aria-hidden="true"
                    />
                    <span className="flex-1">{item.label}</span>
                    {count ? (
                      <span
                        className={cn(
                          "grid min-w-5 place-items-center rounded-full px-1.5 text-[0.68rem] font-semibold tabular-nums",
                          item.to === "/admin/service-requests"
                            ? "bg-white/10 text-white/80"
                            : "bg-mist text-navy-deep",
                        )}
                        title={
                          item.to === "/admin/service-requests" ? "Opened today" : "Need attention"
                        }
                      >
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
      <img
        src="/brand/ras-logo-white.svg"
        alt="RAS"
        width={176}
        height={87}
        className="h-9 w-auto"
      />
      <span className="border-l border-white/15 pl-3">
        <span className="block text-sm font-semibold leading-tight text-white">Command Center</span>
        <span className="block text-[0.7rem] text-white/50">Right Angle Solutions</span>
      </span>
    </Link>
  );

  const sidebarFooter = (
    <div className="space-y-2.5 border-t border-white/10 pt-4">
      <div className="rounded-xl bg-white/[0.05] p-3 text-xs text-white/70 ring-1 ring-white/10">
        <p className="flex items-center gap-2 font-medium text-white">
          <span className="relative flex size-2">
            {liveNow ? (
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            ) : null}
            <span
              className={cn(
                "relative inline-flex size-2 rounded-full",
                liveNow ? "bg-emerald-400" : "bg-white/30",
              )}
            />
          </span>
          {liveNow ? `${liveNow} on the site now` : "No one on the site right now"}
        </p>
        <p className="mt-1.5 flex items-center gap-2">
          <span
            className={cn(
              "size-1.5 rounded-full",
              data?.storage === "memory" ? "bg-amber-400" : "bg-emerald-400",
            )}
          />
          {data?.storage === "memory" ? "Temporary storage" : "All systems normal"}
        </p>
        <p className="mt-1 flex items-center gap-2">
          <Megaphone className="size-3" aria-hidden="true" />
          Banner {bannerLive ? "is live" : "is off"}
        </p>
      </div>
      <a
        href="/"
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-white/70 hover:bg-white/[0.05] hover:text-white"
      >
        View website <ExternalLink className="size-3.5" aria-hidden="true" />
      </a>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f3f5f9] font-sans text-slate-900 lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      {/* Sidebar */}
      <aside className="sticky top-0 hidden h-screen flex-col bg-[linear-gradient(180deg,#0f1a33_0%,#14223f_55%,#1a2a4d_100%)] px-4 py-5 lg:flex">
        {brand}
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="mt-6 flex items-center gap-2.5 rounded-lg bg-white/[0.06] px-3 py-2 text-sm text-white/55 ring-1 ring-white/10 transition-colors hover:bg-white/[0.09] hover:text-white/80"
        >
          <Search className="size-4" aria-hidden="true" />
          <span className="flex-1 text-left">Search…</span>
          <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-sans text-[0.68rem] text-white/60">
            ⌘K
          </kbd>
        </button>
        <div className="mt-6 flex-1 overflow-y-auto pr-1">{nav}</div>
        {sidebarFooter}
      </aside>

      <div className="min-w-0 pb-20 lg:pb-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="grid size-9 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="size-5" />
            </button>
            <img
              src="/brand/ras-logo.svg"
              alt=""
              width={176}
              height={87}
              className="h-7 w-auto sm:hidden"
            />
            <nav aria-label="Breadcrumb" className="hidden min-w-0 text-sm sm:block">
              <span className="text-slate-400">Command Center</span>
              <span className="mx-2 text-slate-300">/</span>
              <span className="font-medium text-brand-ink">
                {current === "/admin" ? "Overview" : TITLES[current]}
              </span>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="grid size-9 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Search"
            >
              <Search className="size-5" />
            </button>
            <span className="hidden items-center gap-2 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200 md:inline-flex">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              {liveNow} live
            </span>
            <span className="hidden text-sm text-slate-500 xl:inline">
              {new Date().toLocaleDateString(undefined, {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}
            </span>
            <Link
              to="/admin/support"
              className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 sm:inline-flex"
            >
              <LifeBuoy className="size-4 text-slate-500" /> Get support
            </Link>
          </div>
        </header>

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

        <main className="mx-auto max-w-[90rem] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">{children}</main>
      </div>

      {/* Phone tab bar */}
      <nav
        aria-label="Quick navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      >
        {TAB_BAR.map((path) => {
          const item = ALL_ITEMS.find((entry) => entry.to === path)!;
          const active = current === path;
          const count = path === "/admin/service-requests" ? 0 : (counts[path] ?? 0);
          return (
            <Link
              key={path}
              to={path}
              className={cn(
                "relative flex flex-col items-center gap-0.5 py-2 text-[0.66rem] font-medium",
                active ? "text-brand" : "text-slate-500",
              )}
            >
              <span className="relative">
                <item.icon className="size-5" aria-hidden="true" />
                {count ? (
                  <span className="absolute -right-2 -top-1.5 grid min-w-4 place-items-center rounded-full bg-safety-red px-1 text-[0.6rem] font-semibold text-white">
                    {count}
                  </span>
                ) : null}
              </span>
              {path === "/admin"
                ? "Home"
                : path === "/admin/requests"
                  ? "Leads"
                  : path === "/admin/service-requests"
                    ? "Requests"
                    : "Careers"}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="flex flex-col items-center gap-0.5 py-2 text-[0.66rem] font-medium text-slate-500"
        >
          <Menu className="size-5" aria-hidden="true" />
          More
        </button>
      </nav>

      {/* Phone / tablet menu */}
      {menuOpen ? (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px]"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
            tabIndex={-1}
          />
          <div className="absolute inset-y-0 left-0 flex w-[min(20rem,86vw)] flex-col bg-[linear-gradient(180deg,#0f1a33_0%,#1a2a4d_100%)] px-4 py-5 shadow-2xl animate-in slide-in-from-left-8 duration-200">
            <div className="flex items-center justify-between">
              {brand}
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="grid size-9 place-items-center rounded-lg text-white/70 hover:bg-white/10"
                aria-label="Close menu"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="mt-6 flex-1 overflow-y-auto">{nav}</div>
            {sidebarFooter}
          </div>
        </div>
      ) : null}

      {paletteOpen ? <CommandPalette onClose={() => setPaletteOpen(false)} /> : null}
    </div>
  );
}

/* --------------------------------------------------- Command palette -- */

type PaletteItem = {
  id: string;
  group: string;
  label: string;
  hint: string;
  icon: typeof Inbox;
  run: () => void;
};

function CommandPalette({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const list = useRef<HTMLUListElement>(null);

  const items = useMemo<PaletteItem[]>(() => {
    const go = (to: AdminPath, search?: Record<string, number>) => () => {
      onClose();
      void navigate({ to, ...(search ? { search } : {}) } as never);
    };
    const open = (path: string) => () => {
      onClose();
      window.open(path, "_blank", "noreferrer");
    };
    return [
      {
        id: "new-job",
        group: "Actions",
        label: "Post a new job",
        hint: "Careers",
        icon: Plus,
        run: go("/admin/careers", { new: 1 }),
      },
      {
        id: "new-article",
        group: "Actions",
        label: "Write a blog article",
        hint: "Blog",
        icon: PenLine,
        run: go("/admin/blog", { new: 1 }),
      },
      {
        id: "banner",
        group: "Actions",
        label: "Post an announcement banner",
        hint: "Website & SEO",
        icon: Megaphone,
        run: go("/admin/website"),
      },
      {
        id: "ticket",
        group: "Actions",
        label: "Ask the web team for a change",
        hint: "Support",
        icon: LifeBuoy,
        run: go("/admin/support"),
      },
      ...ALL_ITEMS.map((item) => ({
        id: item.to,
        group: "Command center",
        label: item.label,
        hint: item.hint,
        icon: item.icon,
        run: go(item.to),
      })),
      ...searchItems.map((item) => ({
        id: `site-${item.path}`,
        group: "Website pages",
        label: item.title,
        hint: item.path,
        icon: FileText,
        run: open(item.path),
      })),
    ];
  }, [navigate, onClose]);

  const results = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const found = terms.length
      ? items.filter((item) =>
          terms.every((term) =>
            `${item.label} ${item.hint} ${item.group}`.toLowerCase().includes(term),
          ),
        )
      : items
          .filter((item) => item.group !== "Website pages")
          .concat(items.filter((item) => item.group === "Website pages").slice(0, 6));
    return found.slice(0, 40);
  }, [items, query]);

  useEffect(() => setActive(0), [query]);
  useEffect(() => {
    list.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  let lastGroup = "";
  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center p-3 pt-[12vh] sm:p-6 sm:pt-[14vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Search the command center"
    >
      <button
        type="button"
        className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Close"
        tabIndex={-1}
      />
      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center gap-3 border-b border-slate-200 px-4">
          <Search className="size-5 text-slate-400" aria-hidden="true" />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") onClose();
              else if (event.key === "ArrowDown") {
                event.preventDefault();
                setActive((index) => Math.min(results.length - 1, index + 1));
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setActive((index) => Math.max(0, index - 1));
              } else if (event.key === "Enter") {
                event.preventDefault();
                results[active]?.run();
              }
            }}
            placeholder="Search screens, actions and website pages…"
            aria-label="Search"
            className="h-14 flex-1 bg-transparent text-[0.98rem] text-slate-900 outline-none placeholder:text-slate-400"
          />
          <kbd className="hidden rounded border border-slate-200 px-1.5 py-0.5 text-[0.7rem] text-slate-500 sm:inline">
            Esc
          </kbd>
        </div>
        <ul ref={list} className="max-h-[55vh] overflow-y-auto p-2" role="listbox">
          {results.length ? (
            results.map((item, index) => {
              const header = item.group !== lastGroup ? item.group : null;
              lastGroup = item.group;
              return (
                <li key={item.id} role="none">
                  {header ? (
                    <p className="px-3 pb-1 pt-3 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-slate-400 first:pt-1">
                      {header}
                    </p>
                  ) : null}
                  <button
                    type="button"
                    role="option"
                    aria-selected={index === active}
                    data-index={index}
                    onMouseEnter={() => setActive(index)}
                    onClick={item.run}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left",
                      index === active ? "bg-mist-soft/80" : "hover:bg-slate-50",
                    )}
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-brand ring-1 ring-slate-200">
                      <item.icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-brand-ink">
                        {item.label}
                      </span>
                      <span className="block truncate text-xs text-slate-500">{item.hint}</span>
                    </span>
                    {index === active ? (
                      <CornerDownLeft className="size-4 text-slate-400" aria-hidden="true" />
                    ) : item.group === "Website pages" ? (
                      <ExternalLink className="size-3.5 text-slate-300" aria-hidden="true" />
                    ) : null}
                  </button>
                </li>
              );
            })
          ) : (
            <li className="px-3 py-10 text-center text-sm text-slate-500">
              Nothing matches “{query}”.
            </li>
          )}
        </ul>
        <p className="flex items-center gap-2 border-t border-slate-100 bg-slate-50 px-4 py-2 text-[0.72rem] text-slate-500">
          <Command className="size-3" aria-hidden="true" /> K to open anywhere · ↑↓ to move · Enter
          to go
        </p>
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

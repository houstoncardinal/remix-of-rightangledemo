/**
 * /admin › Website & SEO.
 *
 * Pages & SEO runs a live audit of every page in the sitemaps, reading the
 * same HTML Google receives. Settings & data shows where everything is
 * stored, what's on record, the public contact details (live from
 * Locations) and the files search engines and AI assistants read.
 */
import { Link } from "@tanstack/react-router";
import {
  AlertOctagon,
  CheckCircle2,
  ChevronDown,
  Download,
  ExternalLink,
  FileSearch,
  Gauge,
  Loader2,
  PencilLine,
  RefreshCw,
  Search,
  TriangleAlert,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { isLivePost } from "@/data/blog";
import {
  CONTACT_EMAIL,
  EMERGENCY_PHONE,
  INFO_EMAIL,
  OFFICE_PHONE,
  SERVICE_REQUEST_URL,
} from "@/data/site";
import { addressLines, servedStates } from "@/lib/locations/model";
import { cn } from "@/lib/utils";
import { useBlog } from "./blog-data";
import { credentialAlerts, useAdminCredentials } from "./credentials-data";
import { DatabasePanel } from "./DatabasePanel";
import {
  Button,
  Empty,
  Fill,
  Kpi,
  KpiRow,
  Loading,
  PageHeader,
  Panel,
  Pill,
  Screen,
  Segmented,
  Tabs,
  inputClass,
  timeAgo,
  useAdminData,
  useAnalytics,
  useCareers,
  useSetDemoMode,
} from "./kit";
import { useAdminLocations } from "./locations-data";
import {
  GROUP_ORDER,
  cacheAudit,
  cachedAudit,
  runAudit,
  type AuditResult,
  type Check,
  type PageAudit,
} from "./seo-audit";

export { keywordCoverage, seoIssues, sitePages } from "./seo-pages";

type Tab = "pages" | "settings";

export function WebsiteScreen() {
  const [tab, setTab] = useState<Tab>("pages");
  return (
    <Screen>
      <PageHeader
        title="Website & SEO"
        description="A live check of every page as Google sees it, plus where your data lives and what’s on record."
      />
      <Tabs
        label="Website sections"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "pages", label: "Pages & SEO" },
          { value: "settings", label: "Settings & data" },
        ]}
      />
      {tab === "pages" ? <PagesAudit /> : <SettingsData />}
    </Screen>
  );
}

/* ------------------------------------------------------- Pages & SEO -- */

type StatusFilter = "all" | "errors" | "warnings" | "good";

function useAudit() {
  const [result, setResult] = useState<AuditResult | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [failed, setFailed] = useState("");
  const running = useRef(false);

  const run = useCallback(async () => {
    if (running.current) return;
    running.current = true;
    setFailed("");
    setProgress({ done: 0, total: 0 });
    try {
      const next = await runAudit((done, total) => setProgress({ done, total }));
      cacheAudit(next);
      setResult(next);
    } catch (cause) {
      setFailed(cause instanceof Error ? cause.message : "The audit couldn’t run.");
    } finally {
      running.current = false;
      setProgress(null);
    }
  }, []);

  useEffect(() => {
    const cached = cachedAudit();
    if (cached && Date.now() - Date.parse(cached.at) < 10 * 60_000) setResult(cached);
    else void run();
  }, [run]);

  return { result, progress, failed, run };
}

const scoreTone = (score: number) =>
  score >= 90
    ? "text-emerald-700 bg-emerald-50 ring-emerald-200"
    : score >= 70
      ? "text-amber-800 bg-amber-50 ring-amber-200"
      : "text-rose-700 bg-rose-50 ring-rose-200";

function PagesAudit() {
  const { result, progress, failed, run } = useAudit();
  const [group, setGroup] = useState("All");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const pages = useMemo(() => result?.pages ?? [], [result]);
  const groups = useMemo(
    () => ["All", ...GROUP_ORDER.filter((name) => pages.some((page) => page.group === name))],
    [pages],
  );
  const count = (page: PageAudit, level: Check["level"]) =>
    page.checks.filter((check) => check.level === level).length;

  const shown = useMemo(() => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    return pages
      .filter((page) => group === "All" || page.group === group)
      .filter((page) =>
        status === "errors"
          ? count(page, "error") > 0
          : status === "warnings"
            ? count(page, "warning") > 0
            : status === "good"
              ? page.score >= 90
              : true,
      )
      .filter((page) =>
        terms.every((term) =>
          `${page.name} ${page.path} ${page.title} ${page.description}`
            .toLowerCase()
            .includes(term),
        ),
      )
      .sort((a, b) => a.score - b.score || a.path.localeCompare(b.path));
  }, [pages, group, status, query]);

  if (!result && progress)
    return (
      <Panel className="shrink-0">
        <AuditProgress progress={progress} />
      </Panel>
    );
  if (!result)
    return (
      <Empty title="The audit couldn’t run" icon={<FileSearch className="size-5" />}>
        {failed || "Check your connection."}{" "}
        <button
          type="button"
          onClick={() => void run()}
          className="font-medium text-brand underline"
        >
          Try again
        </button>
      </Empty>
    );

  const errors = pages.reduce((sum, page) => sum + count(page, "error"), 0);
  const warnings = pages.reduce((sum, page) => sum + count(page, "warning"), 0);
  const withSchema = pages.filter((page) => page.schemaTypes.length).length;
  const withImage = pages.filter((page) => page.ogImage).length;
  const totalWords = pages.reduce((sum, page) => sum + page.words, 0);
  // The most common problems across the site, so fixes can be batched.
  const common = [
    ...pages
      .flatMap((page) => page.checks.filter((check) => check.level !== "pass"))
      .reduce((map, check) => {
        const key = `${check.level}:${check.id}`;
        const entry = map.get(key) ?? { check, pages: 0 };
        entry.pages++;
        return map.set(key, entry);
      }, new Map<string, { check: Check; pages: number }>())
      .values(),
  ]
    .sort((a, b) =>
      a.check.level === b.check.level ? b.pages - a.pages : a.check.level === "error" ? -1 : 1,
    )
    .slice(0, 5);

  return (
    <>
      <KpiRow className="md:grid-cols-5">
        <div
          className={cn(
            "col-span-2 flex items-center gap-4 rounded-xl px-4 py-3 ring-1 ring-inset md:col-span-1",
            scoreTone(result.score),
          )}
        >
          <ScoreRing score={result.score} />
          <div className="min-w-0">
            <p className="text-[0.75rem] font-medium opacity-80">SEO health</p>
            <p className="text-[0.82rem] font-semibold leading-tight">
              {result.score >= 90
                ? "Excellent"
                : result.score >= 70
                  ? "Good, with fixes to make"
                  : "Needs attention"}
            </p>
          </div>
        </div>
        <Kpi
          label="Pages checked"
          icon={<FileSearch />}
          value={pages.length}
          hint={`${totalWords.toLocaleString()} words of content`}
        />
        <Kpi
          label="Problems"
          icon={<AlertOctagon />}
          value={errors}
          tone={errors ? "alert" : "default"}
          hint={errors ? "Fix these first" : "None found"}
        />
        <Kpi label="Improvements" icon={<TriangleAlert />} value={warnings} hint="Smaller wins" />
        <Kpi
          label="Rich results ready"
          icon={<Gauge />}
          value={`${pages.length ? Math.round((withSchema / pages.length) * 100) : 0}%`}
          hint={`${withImage} of ${pages.length} have a share image`}
        />
      </KpiRow>

      <div className="grid shrink-0 gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex flex-wrap content-start items-start gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5">
          {result.site.map((check) => (
            <a
              key={check.id}
              href={check.href}
              target="_blank"
              rel="noreferrer"
              title={check.detail}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.76rem] font-medium ring-1 ring-inset",
                check.ok
                  ? "bg-emerald-50 text-emerald-800 ring-emerald-200"
                  : "bg-rose-50 text-rose-700 ring-rose-200",
              )}
            >
              {check.ok ? <CheckCircle2 className="size-3.5" /> : <XCircle className="size-3.5" />}
              {check.label}
              <span className="font-normal opacity-75">· {check.detail}</span>
            </a>
          ))}
        </div>
        <div className="flex flex-wrap content-start items-start gap-x-3 gap-y-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-[0.78rem]">
          <span className="font-medium text-slate-700">Most common:</span>
          {common.length ? (
            common.map(({ check, pages: n }) => (
              <span
                key={`${check.level}${check.id}`}
                className="inline-flex items-center gap-1 text-slate-600"
              >
                {check.level === "error" ? (
                  <AlertOctagon className="size-3.5 text-rose-600" />
                ) : (
                  <TriangleAlert className="size-3.5 text-amber-600" />
                )}
                {check.label.replace(/\s*\(.*\)$/, "").replace(/\d+ /, "")} ({n})
              </span>
            ))
          ) : (
            <span className="text-emerald-700">No problems on any page.</span>
          )}
        </div>
      </div>

      <Fill className="flex flex-col">
        <Panel
          fill
          flush
          title={
            <span className="flex items-center gap-2">
              Pages{" "}
              <span className="text-[0.75rem] font-normal text-slate-500">
                Checked {timeAgo(result.at)}
                {progress ? ` · re-checking ${progress.done}/${progress.total}…` : ""}
              </span>
            </span>
          }
          action={
            <div className="flex flex-wrap items-center gap-2">
              <label className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  className={cn(inputClass, "h-8 min-h-8 w-44 py-1 pl-8 text-sm")}
                  placeholder="Find a page"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  aria-label="Find a page"
                />
              </label>
              <Segmented
                label="Status"
                value={status}
                onChange={setStatus}
                options={[
                  { value: "all", label: "All" },
                  { value: "errors", label: "Problems" },
                  { value: "warnings", label: "Improvements" },
                  { value: "good", label: "Good" },
                ]}
              />
              <Button
                size="sm"
                variant="secondary"
                onClick={() => void run()}
                disabled={Boolean(progress)}
              >
                {progress ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="size-3.5" />
                )}
                Re-check
              </Button>
            </div>
          }
        >
          <div className="sticky top-0 z-[1] border-b border-slate-100 bg-white px-3 py-2">
            <Segmented
              label="Page group"
              value={group}
              onChange={setGroup}
              options={groups.map((value) => ({
                value,
                label: `${value} ${value === "All" ? pages.length : pages.filter((page) => page.group === value).length}`,
              }))}
            />
          </div>
          {shown.length ? (
            <ul className="divide-y divide-slate-100">
              {shown.map((page) => (
                <PageRowItem
                  key={page.path}
                  page={page}
                  open={open === page.path}
                  onToggle={() => setOpen(open === page.path ? null : page.path)}
                />
              ))}
            </ul>
          ) : (
            <div className="p-4">
              <Empty title="No pages match" icon={<Search className="size-5" />}>
                Try another filter or search.
              </Empty>
            </div>
          )}
        </Panel>
      </Fill>
    </>
  );
}

function AuditProgress({ progress }: { progress: { done: number; total: number } }) {
  const percent = progress.total ? Math.round((progress.done / progress.total) * 100) : 4;
  return (
    <div className="mx-auto max-w-md py-10 text-center">
      <Loader2 className="mx-auto size-6 animate-spin text-brand" />
      <p className="mt-3 text-sm font-medium text-slate-800">
        {progress.total
          ? `Checking page ${progress.done} of ${progress.total}…`
          : "Reading the sitemaps…"}
      </p>
      <p className="mt-1 text-xs text-slate-500">Each page is loaded the way Google loads it.</p>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-brand transition-[width]"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function ScoreRing({ score }: { score: number }) {
  const r = 20;
  const c = 2 * Math.PI * r;
  return (
    <span className="relative grid size-14 shrink-0 place-items-center">
      <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle
          cx="24"
          cy="24"
          r={r}
          className="fill-none stroke-current opacity-15"
          strokeWidth="5"
        />
        <circle
          cx="24"
          cy="24"
          r={r}
          className="fill-none stroke-current transition-[stroke-dashoffset] duration-700"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - score / 100)}
        />
      </svg>
      <span className="text-[1.05rem] font-bold tabular-nums">{score}</span>
    </span>
  );
}

/** Google's desktop result, sized like Google: ~600px title, ~920px description. */
function SerpPreview({ page }: { page: PageAudit }) {
  return (
    <div className="min-w-0 max-w-[600px]">
      <p className="truncate text-[0.72rem] text-slate-600">
        rightanglesolutionsinc.com
        <span className="text-slate-400">
          {page.path === "/" ? "" : page.path.replace(/\//g, " › ").replace(/^ › /, " › ")}
        </span>
      </p>
      <p className="truncate text-[1rem] leading-snug text-[#1a0dab]">
        {page.title || <em className="text-rose-600">No title</em>}
      </p>
      <p className="line-clamp-2 text-[0.78rem] leading-snug text-slate-600">
        {page.description || (
          <em className="text-rose-600">No description: Google will pick text from the page.</em>
        )}
      </p>
    </div>
  );
}

function PageRowItem({
  page,
  open,
  onToggle,
}: {
  page: PageAudit;
  open: boolean;
  onToggle: () => void;
}) {
  const issues = page.checks.filter((check) => check.level !== "pass");
  const errors = issues.filter((check) => check.level === "error").length;
  const warnings = issues.length - errors;
  return (
    <li className={cn(open && "bg-slate-50/70")}>
      <div className="flex items-start gap-3 px-3 py-3 sm:px-4">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-start gap-3 text-left"
        >
          <span
            className={cn(
              "grid size-10 shrink-0 place-items-center rounded-lg text-[0.9rem] font-bold tabular-nums ring-1 ring-inset",
              scoreTone(page.score),
            )}
            title="Page score out of 100"
          >
            {page.score}
          </span>
          <span className="grid min-w-0 flex-1 gap-2 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-5">
            <span className="min-w-0">
              <span className="block truncate text-[0.88rem] font-semibold text-slate-900">
                {page.name}
              </span>
              <span className="block truncate text-[0.74rem] text-slate-500">{page.path}</span>
              <span className="mt-1 flex flex-wrap gap-1">
                {errors ? (
                  <Pill tone="red">
                    {errors} problem{errors === 1 ? "" : "s"}
                  </Pill>
                ) : null}
                {warnings ? <Pill tone="amber">{warnings} to improve</Pill> : null}
                {!issues.length ? <Pill tone="green">All checks pass</Pill> : null}
              </span>
            </span>
            <SerpPreview page={page} />
          </span>
          <ChevronDown
            className={cn(
              "mt-2.5 size-4 shrink-0 text-slate-400 transition-transform",
              open && "rotate-180",
            )}
          />
        </button>
        <span className="hidden shrink-0 flex-col gap-1 sm:flex">
          <a
            href={page.path}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
          >
            View <ExternalLink className="size-3" />
          </a>
          <Link
            to="/admin/support"
            search={{ page: page.path, subject: `SEO fixes for ${page.name}` }}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-brand hover:bg-mist-soft"
          >
            <PencilLine className="size-3" /> Request fix
          </Link>
        </span>
      </div>
      {open ? <PageDetail page={page} /> : null}
    </li>
  );
}

function PageDetail({ page }: { page: PageAudit }) {
  const order: Check["level"][] = ["error", "warning", "pass"];
  const checks = [...page.checks].sort((a, b) => order.indexOf(a.level) - order.indexOf(b.level));
  const facts: [string, ReactNode][] = [
    ["Main heading", page.h1[0] ?? "—"],
    ["Sections (H2)", page.h2],
    ["Words", page.words.toLocaleString()],
    ["Images", `${page.images}${page.imagesNoAlt ? ` (${page.imagesNoAlt} without alt)` : ""}`],
    ["Internal links", page.internalLinks],
    ["Structured data", page.schemaTypes.join(", ") || "None"],
    ["HTML size", `${Math.round(page.bytes / 1024)} KB`],
    ["Canonical", page.canonical || "—"],
  ];
  return (
    <div className="grid gap-4 border-t border-slate-100 px-3 pb-4 pt-3 sm:px-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:pl-[4.25rem]">
      <ul className="space-y-1.5">
        {checks.map((check) => (
          <li key={check.id + check.label} className="flex items-start gap-2 text-[0.82rem]">
            {check.level === "error" ? (
              <AlertOctagon className="mt-0.5 size-4 shrink-0 text-rose-600" />
            ) : check.level === "warning" ? (
              <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-600" />
            ) : (
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
            )}
            <span className="min-w-0">
              <span
                className={cn(
                  check.level === "pass" ? "text-slate-600" : "font-medium text-slate-900",
                )}
              >
                {check.label}
              </span>
              {check.detail ? (
                <span className="block break-words text-[0.75rem] text-slate-500">
                  {check.detail}
                </span>
              ) : null}
            </span>
          </li>
        ))}
      </ul>
      <div className="space-y-3">
        {page.keywords.length ? (
          <div>
            <p className="mb-1 text-[0.74rem] font-medium text-slate-500">Target keywords</p>
            <div className="flex flex-wrap gap-1">
              {page.keywords.map((keyword) => (
                <span
                  key={keyword.phrase}
                  title={
                    keyword.found
                      ? "In the title or description"
                      : "Not in the title or description"
                  }
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[0.72rem] ring-1 ring-inset",
                    keyword.found
                      ? "bg-emerald-50 text-emerald-800 ring-emerald-200"
                      : "bg-white text-slate-600 ring-slate-200",
                  )}
                >
                  {keyword.found ? "✓ " : ""}
                  {keyword.name}
                </span>
              ))}
            </div>
          </div>
        ) : null}
        <dl className="grid grid-cols-[8rem_minmax(0,1fr)] gap-x-3 gap-y-1 text-[0.78rem]">
          {facts.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-slate-500">{label}</dt>
              <dd className="break-words text-slate-800">{value}</dd>
            </div>
          ))}
        </dl>
        {page.ogImage ? (
          <figure className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <img
              src={page.ogImage}
              alt=""
              loading="lazy"
              className="aspect-[1.91/1] w-full object-cover"
            />
            <figcaption className="px-3 py-2">
              <span className="block text-[0.68rem] uppercase text-slate-400">
                rightanglesolutionsinc.com
              </span>
              <span className="block truncate text-[0.8rem] font-semibold text-slate-900">
                {page.ogTitle || page.title}
              </span>
              <span className="block truncate text-[0.74rem] text-slate-500">
                {page.ogDescription || page.description}
              </span>
            </figcaption>
          </figure>
        ) : null}
        <div className="flex gap-2 sm:hidden">
          <a
            href={page.path}
            target="_blank"
            rel="noreferrer"
            className="text-xs font-medium text-slate-600 underline"
          >
            View page
          </a>
          <Link
            to="/admin/support"
            search={{ page: page.path, subject: `SEO fixes for ${page.name}` }}
            className="text-xs font-medium text-brand underline"
          >
            Request fix
          </Link>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------- Settings & data -- */

function SettingsData() {
  const admin = useAdminData();
  const careers = useCareers();
  const blog = useBlog();
  const credentials = useAdminCredentials();
  const locations = useAdminLocations();
  const analytics = useAnalytics(30);
  const setDemo = useSetDemoMode();

  if (admin.isLoading || !admin.data) return <Loading />;
  const data = admin.data;
  const now = Date.now();

  const submissions = data.submissions.filter((item) => !item.spam);
  const tickets = data.tickets;
  const jobs = careers.data?.jobs ?? [];
  const applications = (careers.data?.applications ?? []).filter((item) => !item.spam);
  const posts = blog.data?.posts ?? [];
  const items = (credentials.data?.items ?? []).filter((item) => !item.deletedAt);
  const alerts = credentialAlerts(items);
  const set = locations.data;
  const days = analytics.data?.current ?? [];
  const views = days.reduce(
    (sum, day) => sum + Object.values(day.pages).reduce((a, b) => a + b, 0),
    0,
  );
  const tracked = days.filter((day) => Object.keys(day.pages).length).length;

  const inventory: {
    label: string;
    value: ReactNode;
    detail: string;
    to: string;
    loading?: boolean;
  }[] = [
    {
      label: "Form submissions",
      value: submissions.length,
      detail: `${submissions.filter((item) => !item.read).length} unread`,
      to: "/admin/requests",
    },
    {
      label: "Job openings",
      value: jobs.length,
      detail: `${jobs.filter((job) => job.status === "open").length} live · ${applications.length} applications`,
      to: "/admin/careers",
      loading: careers.isLoading,
    },
    {
      label: "Blog articles",
      value: posts.length,
      detail: `${posts.filter((post) => isLivePost(post, now)).length} live · ${posts.filter((post) => post.status === "draft").length} drafts`,
      to: "/admin/blog",
      loading: blog.isLoading,
    },
    {
      label: "Licenses & credentials",
      value: items.length,
      detail: `${items.filter((item) => item.isPublished).length} on the website${alerts.expiring.length + alerts.expired.length ? ` · ${alerts.expiring.length + alerts.expired.length} need renewal` : ""}`,
      to: "/admin/credentials",
      loading: credentials.isLoading,
    },
    {
      label: "Locations",
      value: set ? set.offices.length : "—",
      detail: set
        ? `${set.areas.length} service areas · ${servedStates(set.areas).length} states${set.source === "seed" ? " · not saved yet" : ""}`
        : "Loading…",
      to: "/admin/locations",
      loading: locations.isLoading,
    },
    {
      label: "Support tickets",
      value: tickets.length,
      detail: `${tickets.filter((ticket) => ticket.status !== "resolved").length} open`,
      to: "/admin/support",
    },
    {
      label: "Page views (30 days)",
      value: views.toLocaleString(),
      detail: `${tracked} days with visits`,
      to: "/admin/analytics",
      loading: analytics.isLoading,
    },
  ];

  const hq = set?.offices.find((office) => office.kind === "headquarters");
  const contactRows: [string, ReactNode][] = [
    ["24/7 emergency line", EMERGENCY_PHONE],
    ["Office phone", OFFICE_PHONE],
    ["Service email", CONTACT_EMAIL],
    ["General email", INFO_EMAIL],
    [
      "Headquarters",
      hq ? (
        <>
          {addressLines(hq).join(", ")}{" "}
          <Link
            to="/admin/locations"
            className="ml-1 text-xs font-medium text-brand hover:underline"
          >
            Edit
          </Link>
        </>
      ) : (
        "—"
      ),
    ],
    [
      "Request Service link",
      <a
        key="jobber"
        href={SERVICE_REQUEST_URL}
        target="_blank"
        rel="noreferrer"
        className="text-brand hover:underline"
      >
        Jobber client hub ↗
      </a>,
    ],
  ];

  const backup = () => {
    const content = {
      exportedAt: new Date().toISOString(),
      note: "Website content backup from /admin. Includes private notes; store it safely.",
      locations: set ?? null,
      credentials: credentials.data?.items ?? [],
      jobs,
      blogPosts: posts,
      settings: data.settings,
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(content, null, 2)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `ras-website-content-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
      <div className="grid gap-4">
        <DatabasePanel />
        <Panel
          title="What’s on record"
          subtitle="Live counts from the database."
          flush
          action={
            <Button size="sm" variant="secondary" onClick={backup}>
              <Download className="size-3.5" /> Content backup
            </Button>
          }
        >
          <ul className="divide-y divide-slate-100">
            {inventory.map((row) => (
              <li key={row.label}>
                <Link
                  to={row.to as never}
                  className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-slate-50"
                >
                  <span className="w-16 shrink-0 text-right text-[1.15rem] font-semibold tabular-nums text-slate-900">
                    {row.loading ? (
                      <Loader2 className="ml-auto size-4 animate-spin text-slate-300" />
                    ) : (
                      row.value
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[0.86rem] font-medium text-slate-800">
                      {row.label}
                    </span>
                    <span className="block truncate text-[0.75rem] text-slate-500">
                      {row.detail}
                    </span>
                  </span>
                  <ChevronDown className="size-4 -rotate-90 text-slate-300" />
                </Link>
              </li>
            ))}
          </ul>
          <p className="border-t border-slate-100 px-4 py-2.5 text-[0.74rem] text-slate-500">
            The backup has your website content (locations, credentials, jobs, articles, settings).
            Form submissions and applications stay in the database.
          </p>
        </Panel>
      </div>

      <div className="grid gap-4">
        <Panel
          title="Contact details on the website"
          subtitle="Header, footer, contact page, maps and Google’s business data."
          action={
            <Link
              to="/admin/support"
              search={{ subject: "Update contact details on the website", page: "/contact" }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
            >
              <PencilLine className="size-4" /> Request a change
            </Link>
          }
        >
          <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {contactRows.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs font-medium text-slate-500">{label}</dt>
                <dd className="mt-0.5 text-sm font-medium text-slate-800">{value}</dd>
              </div>
            ))}
          </dl>
        </Panel>

        <SiteFiles />

        <Panel
          title="Portal sample data"
          subtitle="Example requests, support tickets and 90 days of traffic for demonstrating the portal. Real data is never changed."
          action={
            <Button
              size="sm"
              variant={data.settings.demo ? "secondary" : "primary"}
              disabled={setDemo.isPending}
              onClick={() => {
                if (
                  data.settings.demo &&
                  !window.confirm("Remove all sample data? Real data is not affected.")
                )
                  return;
                setDemo.mutate(!data.settings.demo);
              }}
            >
              {setDemo.isPending
                ? "Updating…"
                : data.settings.demo
                  ? "Remove sample data"
                  : "Show sample data"}
            </Button>
          }
        >
          <p className="flex items-center gap-2 text-sm text-slate-600">
            <Pill tone={data.settings.demo ? "blue" : "slate"} dot>
              {data.settings.demo ? "On" : "Off"}
            </Pill>
            {data.settings.demo
              ? "Sample records are marked internally and can be removed in one click."
              : "Only real website activity is shown."}
          </p>
        </Panel>
      </div>
    </div>
  );
}

/** The files search engines and AI assistants read, checked live. */
function SiteFiles() {
  const files = [
    { path: "/sitemap.xml", label: "Sitemap", count: /<loc>/g, unit: "pages" },
    { path: "/blog/sitemap.xml", label: "Blog sitemap", count: /<loc>/g, unit: "pages" },
    { path: "/robots.txt", label: "robots.txt", count: null, unit: "" },
    { path: "/llms.txt", label: "AI profile", count: null, unit: "" },
    { path: "/llms-full.txt", label: "AI profile (full)", count: null, unit: "" },
  ];
  const [state, setState] = useState<Record<string, { ok: boolean; detail: string }>>({});
  useEffect(() => {
    let live = true;
    for (const file of files)
      void fetch(file.path, { cache: "no-store" })
        .then(async (response) => {
          const text = await response.text();
          const detail = !response.ok
            ? `Error ${response.status}`
            : file.count
              ? `${(text.match(file.count) ?? []).length} ${file.unit}`
              : `${(text.length / 1024).toFixed(1)} KB`;
          if (live)
            setState((current) => ({ ...current, [file.path]: { ok: response.ok, detail } }));
        })
        .catch(
          () =>
            live &&
            setState((current) => ({
              ...current,
              [file.path]: { ok: false, detail: "Unreachable" },
            })),
        );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <Panel
      title="Search engine & AI files"
      subtitle="Checked live. These update themselves when content changes."
      flush
    >
      <ul className="divide-y divide-slate-100">
        {files.map((file) => {
          const status = state[file.path];
          return (
            <li key={file.path} className="flex items-center gap-3 px-4 py-2.5 text-sm">
              {!status ? (
                <Loader2 className="size-4 animate-spin text-slate-300" />
              ) : status.ok ? (
                <CheckCircle2 className="size-4 text-emerald-600" />
              ) : (
                <XCircle className="size-4 text-rose-600" />
              )}
              <span className="min-w-0 flex-1">
                <span className="font-medium text-slate-800">{file.label}</span>{" "}
                <span className="text-xs text-slate-500">{file.path}</span>
              </span>
              <span className="text-xs tabular-nums text-slate-500">
                {status?.detail ?? "Checking…"}
              </span>
              <a
                href={file.path}
                target="_blank"
                rel="noreferrer"
                aria-label={`Open ${file.label}`}
                className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <ExternalLink className="size-3.5" />
              </a>
            </li>
          );
        })}
      </ul>
      <p className="border-t border-slate-100 px-4 py-2.5 text-[0.74rem] text-slate-500">
        Next step after launch: submit the sitemap in Google Search Console and Bing Webmaster
        Tools.
      </p>
    </Panel>
  );
}

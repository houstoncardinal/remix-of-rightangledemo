import { Link } from "@tanstack/react-router";
import { CheckCircle2, ExternalLink, Megaphone, PencilLine, TriangleAlert } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import type { SiteSettings } from "@/data/admin";
import { capabilities } from "@/data/capabilities";
import { markets } from "@/data/markets";
import {
  CONTACT_EMAIL,
  INFO_EMAIL,
  EMERGENCY_PHONE,
  HEADQUARTERS,
  OFFICE_PHONE,
  SERVICE_REQUEST_URL,
  divisions,
} from "@/data/site";
import { cn } from "@/lib/utils";
import {
  Button,
  Field,
  Loading,
  Fill,
  PageHeader,
  Panel,
  Screen,
  Tabs,
  Pill,
  Segmented,
  inputClass,
  useAdminData,
  useSaveSettings,
  useSetDemoMode,
} from "./kit";
import { DatabasePanel } from "./DatabasePanel";
import { PAGE_KEYWORDS, SBA_KEYWORDS } from "@/data/keywords";

type PageRow = {
  group: string;
  title: string;
  path: string;
  metaTitle?: string;
  description?: string;
};

export const sitePages: PageRow[] = [
  { group: "Core", title: "Home", path: "/" },
  { group: "Core", title: "About — Who We Are", path: "/about-us" },
  { group: "Core", title: "Why Choose Us", path: "/why-choose-us" },
  { group: "Core", title: "Contact", path: "/contact" },
  { group: "Core", title: "Divisions", path: "/divisions" },
  { group: "Core", title: "Capabilities", path: "/capabilities" },
  { group: "Core", title: "Markets", path: "/markets" },
  ...divisions.map((d) => ({
    group: "Divisions",
    title: d.title,
    path: d.path,
    metaTitle: d.metaTitle,
    description: d.metaDescription,
  })),
  ...capabilities.map((c) => ({
    group: "Capabilities",
    title: c.title,
    path: c.path,
    metaTitle: c.metaTitle,
    description: c.metaDescription,
  })),
  ...markets.map((m) => ({
    group: "Markets",
    title: m.title,
    path: m.path,
    metaTitle: m.metaTitle,
    description: m.metaDescription,
  })),
];

const normalize = (text: string) =>
  ` ${text.toLowerCase().replace(/&/g, " and ").replace(/\s+/g, " ")} `;

/**
 * The search keywords a page targets (from the RAS SBA profile, see
 * src/data/keywords.ts) and whether its Google title or description uses each.
 */
export const keywordCoverage = (row: PageRow) => {
  const text = normalize(`${row.metaTitle ?? ""} ${row.description ?? ""}`);
  return (PAGE_KEYWORDS[row.path as keyof typeof PAGE_KEYWORDS] ?? []).map((phrase) => {
    const keyword = SBA_KEYWORDS.find((item) => item.phrase === phrase);
    const words = [phrase, ...(keyword?.also ?? [])];
    return {
      phrase,
      name: keyword?.name ?? phrase,
      found: words.some((word) => text.includes(normalize(word).trim())),
    };
  });
};

/** Google typically shows ~60 title and ~160 description characters. */
export const seoIssues = (row: PageRow) => {
  const issues: string[] = [];
  const main = keywordCoverage(row)[0];
  if (row.metaTitle && main && !main.found)
    issues.push(`Main keyword “${main.phrase}” isn’t in the title or description`);
  if (row.metaTitle && row.metaTitle.length > 65)
    issues.push(`Title is ${row.metaTitle.length} characters (aim for 60)`);
  if (row.description && row.description.length > 165)
    issues.push(`Description is ${row.description.length} characters (aim for 160)`);
  if (row.description && row.description.length < 70) issues.push("Description is short");
  return issues;
};

export function WebsiteScreen() {
  const { data, isLoading } = useAdminData();
  const save = useSaveSettings();
  const setDemo = useSetDemoMode();
  const [draft, setDraft] = useState<SiteSettings | null>(null);
  const [tab, setTab] = useState<"banner" | "pages" | "settings">("banner");
  const [group, setGroup] = useState<"All" | "Core" | "Divisions" | "Capabilities" | "Markets">(
    "All",
  );
  useEffect(() => {
    if (data && !draft) setDraft(data.settings);
  }, [data, draft]);
  const rows = useMemo(
    () => sitePages.filter((row) => group === "All" || row.group === group),
    [group],
  );
  if (isLoading || !data || !draft) return <Loading />;

  const announcement = draft.announcement;
  const setAnnouncement = (patch: Partial<SiteSettings["announcement"]>) =>
    setDraft({ ...draft, announcement: { ...announcement, ...patch } });
  const dirty = JSON.stringify(draft.announcement) !== JSON.stringify(data.settings.announcement);
  const audited = sitePages.filter((row) => row.metaTitle);
  const healthy = audited.filter((row) => !seoIssues(row).length).length;

  const contactRows: [string, string][] = [
    ["24/7 emergency line", EMERGENCY_PHONE],
    ["Office phone", OFFICE_PHONE],
    ["Service email", CONTACT_EMAIL],
    ["General email", INFO_EMAIL],
    ["Headquarters", HEADQUARTERS],
    ["Request Service link", "Jobber client hub"],
  ];

  return (
    <Screen>
      <PageHeader
        title="Website & SEO"
        description="Publish site-wide announcements, check how every page appears in Google and manage portal settings."
      />
      <Tabs
        label="Website sections"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "banner", label: "Announcement banner" },
          {
            value: "pages",
            label: "Pages & SEO",
            ...(audited.length - healthy ? { count: audited.length - healthy } : {}),
          },
          { value: "settings", label: "Settings & data" },
        ]}
      />

      {tab === "banner" ? (
        <Panel
          title={
            <span className="flex items-center gap-2">
              <Megaphone className="size-4 text-brand" /> Announcement banner
            </span>
          }
          subtitle="A message shown at the top of every page — holiday hours, new services, hiring, weather alerts."
          action={
            <div className="flex items-center gap-3">
              <Pill tone={data.settings.announcement.enabled ? "green" : "slate"} dot>
                {data.settings.announcement.enabled ? "Live" : "Off"}
              </Pill>
              <Button disabled={!dirty || save.isPending} onClick={() => save.mutate(draft)}>
                {save.isPending ? "Publishing…" : dirty ? "Publish" : "Published"}
              </Button>
            </div>
          }
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="grid gap-4">
              <label className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3">
                <span>
                  <span className="block text-sm font-medium text-slate-800">
                    Show banner on the website
                  </span>
                  <span className="block text-xs text-slate-500">
                    Visitors can dismiss it for their visit.
                  </span>
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={announcement.enabled}
                  onClick={() => setAnnouncement({ enabled: !announcement.enabled })}
                  className={cn(
                    "relative h-6 w-11 rounded-full transition-colors",
                    announcement.enabled ? "bg-brand" : "bg-slate-300",
                  )}
                >
                  <span
                    className={cn(
                      "absolute left-0 top-0.5 size-5 rounded-full bg-white shadow transition-transform",
                      announcement.enabled ? "translate-x-[1.375rem]" : "translate-x-0.5",
                    )}
                  />
                </button>
              </label>
              <Field label="Message" hint={`${announcement.text.length}/240 characters`}>
                <input
                  className={inputClass}
                  maxLength={240}
                  value={announcement.text}
                  onChange={(e) => setAnnouncement({ text: e.target.value })}
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Button text (optional)">
                  <input
                    className={inputClass}
                    value={announcement.linkLabel}
                    onChange={(e) => setAnnouncement({ linkLabel: e.target.value })}
                  />
                </Field>
                <Field label="Button link">
                  <input
                    className={inputClass}
                    value={announcement.linkUrl}
                    onChange={(e) => setAnnouncement({ linkUrl: e.target.value })}
                    placeholder="/contact or https://…"
                  />
                </Field>
              </div>
              <Field label="Style">
                <Segmented
                  label="Banner style"
                  value={announcement.tone}
                  onChange={(tone) => setAnnouncement({ tone })}
                  options={[
                    { value: "info", label: "Information" },
                    { value: "alert", label: "Urgent alert" },
                  ]}
                />
              </Field>
            </div>
            <div>
              <p className="mb-2 text-xs font-medium text-slate-500">Preview</p>
              <div className="overflow-hidden rounded-lg border border-slate-200">
                <div className="bg-[#0b1328] px-4 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-white/80">
                  24/7 Emergency: {EMERGENCY_PHONE}
                </div>
                <div
                  className={cn(
                    "px-4 py-2.5 text-center text-sm transition-opacity",
                    announcement.tone === "alert"
                      ? "bg-red-700 text-white"
                      : "bg-mist text-navy-deep",
                    !announcement.enabled && "opacity-35",
                  )}
                >
                  <span className="font-semibold">{announcement.text || "Your message"}</span>
                  {announcement.linkLabel ? (
                    <span className="ml-2 font-semibold uppercase tracking-[0.08em] underline underline-offset-2">
                      {announcement.linkLabel} →
                    </span>
                  ) : null}
                </div>
                <div className="flex items-center justify-between bg-white px-4 py-3">
                  <img src="/brand/ras-logo.svg" alt="" className="h-7 w-auto" />
                  <span className="h-2 w-40 rounded-full bg-slate-100" />
                </div>
                <div className="h-16 bg-[linear-gradient(135deg,#1a2747,#334a76)]" />
              </div>
              <p className="mt-2 text-xs text-slate-500">
                {announcement.enabled
                  ? "Will appear on every page once published."
                  : "Turn the banner on, then publish."}
              </p>
            </div>
          </div>
        </Panel>
      ) : null}

      {tab === "pages" ? (
        <Fill className="flex flex-col">
          <Panel
            fill
            title="Pages & Google search appearance"
            subtitle={`${healthy} of ${audited.length} search snippets are within Google’s display limits`}
            flush
            action={
              <Segmented
                label="Page group"
                value={group}
                onChange={setGroup}
                options={(["All", "Core", "Divisions", "Capabilities", "Markets"] as const).map(
                  (value) => ({ value, label: value }),
                )}
              />
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm max-md:block md:min-w-[56rem]">
                <thead className="sticky top-0 z-[1] border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500 max-md:hidden">
                  <tr>
                    <th className="px-5 py-3 font-medium">Page</th>
                    <th className="px-5 py-3 font-medium">How it appears in Google</th>
                    <th className="px-5 py-3 font-medium">Health</th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 max-md:block">
                  {rows.map((row) => {
                    const issues = seoIssues(row);
                    return (
                      <tr
                        key={row.path}
                        className="align-top max-md:grid max-md:grid-cols-[minmax(0,1fr)_auto] max-md:gap-x-3 max-md:gap-y-2 max-md:px-4 max-md:py-3.5"
                      >
                        <td className="px-5 py-3.5 max-md:min-w-0 max-md:p-0">
                          <span className="block font-medium text-brand-ink">{row.title}</span>
                          <span className="text-xs text-slate-500">{row.path}</span>
                        </td>
                        <td className="max-w-lg px-5 py-3.5 max-md:col-span-2 max-md:min-w-0 max-md:p-0">
                          {row.metaTitle ? (
                            <>
                              <span className="block truncate text-[0.95rem] text-[#1a0dab]">
                                {row.metaTitle}
                              </span>
                              <span className="block text-xs text-emerald-800">
                                rightanglesolutionsinc.com{row.path}
                              </span>
                              <span className="mt-0.5 line-clamp-2 block text-xs text-slate-600">
                                {row.description}
                              </span>
                            </>
                          ) : (
                            <span className="text-xs text-slate-400">
                              Custom page — managed by your web team
                            </span>
                          )}
                          <KeywordChips row={row} />
                        </td>
                        <td
                          className={`px-5 py-3.5 text-xs max-md:col-span-2 max-md:p-0 ${row.metaTitle ? "" : "max-md:hidden"}`}
                        >
                          {!row.metaTitle ? (
                            <span className="text-slate-400">—</span>
                          ) : issues.length ? (
                            <span className="flex items-start gap-1.5 text-amber-700">
                              <TriangleAlert className="mt-px size-3.5 shrink-0" />
                              {issues.join("; ")}
                            </span>
                          ) : (
                            <span className="flex items-center gap-1.5 text-emerald-700">
                              <CheckCircle2 className="size-3.5" /> Good
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-right max-md:col-start-2 max-md:row-start-1 max-md:p-0">
                          <div className="flex justify-end gap-1">
                            <a
                              href={row.path}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                            >
                              View <ExternalLink className="size-3" />
                            </a>
                            <Link
                              to="/admin/support"
                              search={{ page: row.path, subject: `Update the ${row.title} page` }}
                              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-brand hover:bg-mist-soft"
                            >
                              <PencilLine className="size-3" /> Request change
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
        </Fill>
      ) : null}

      {tab === "settings" ? (
        <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
          <DatabasePanel />
          <div className="grid gap-4">
            <Panel
              title="Portal sample data"
              subtitle="Example requests, support tickets and 90 days of traffic used to demonstrate the portal. Real data is never changed."
              action={
                <Button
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

            <Panel
              title="Contact details shown on the website"
              subtitle="Used in the header, footer, contact page and Google’s business data."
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
                    <dd className="mt-0.5 text-sm font-medium text-slate-800">
                      {label === "Request Service link" ? (
                        <a
                          href={SERVICE_REQUEST_URL}
                          target="_blank"
                          rel="noreferrer"
                          className="text-brand hover:underline"
                        >
                          {value} ↗
                        </a>
                      ) : (
                        value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </Panel>
          </div>
        </div>
      ) : null}
    </Screen>
  );
}

/** The page's target keywords: green when the Google title or description uses it. */
function KeywordChips({ row }: { row: PageRow }) {
  const coverage = keywordCoverage(row);
  if (!coverage.length) return null;
  return (
    <span className="mt-2 flex flex-wrap items-center gap-1" aria-label="Target keywords">
      <span className="mr-0.5 text-[0.7rem] text-slate-500">Targets:</span>
      {coverage.map((item) => (
        <span
          key={item.phrase}
          title={
            item.found
              ? "Used in the Google title or description"
              : "Used in the page copy; not in the Google title or description"
          }
          className={
            item.found
              ? "rounded-full bg-emerald-50 px-2 py-0.5 text-[0.7rem] text-emerald-800 ring-1 ring-inset ring-emerald-200"
              : "rounded-full bg-slate-50 px-2 py-0.5 text-[0.7rem] text-slate-600 ring-1 ring-inset ring-slate-200"
          }
        >
          {item.name}
        </span>
      ))}
    </span>
  );
}

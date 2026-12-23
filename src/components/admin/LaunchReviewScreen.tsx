/**
 * /admin › Launch readiness: what clients do on the website review page
 * (/site-review). Pending edits (boxed screenshots plus a note), page
 * approvals and recent activity, so the team can work through it before launch.
 */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Check,
  Crop,
  Download,
  ExternalLink,
  ImageOff,
  LayoutGrid,
  LocateFixed,
  MapPin,
  MessagesSquare,
  PenLine,
  Monitor,
  RotateCcw,
  Rocket,
  Smartphone,
  Tablet,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { useMemo, useState } from "react";

import {
  FEEDBACK_KINDS,
  REVIEW_PATH,
  editLink,
  feedbackRef,
  type FeedbackStatus,
  type ReviewFeedback,
} from "@/data/site-review";
import {
  deleteReviewFeedback,
  getReview,
  resetReview,
  updateReviewFeedback,
} from "@/lib/review-api";
import { getPublicSettings, setReviewMode } from "@/lib/admin-api";
import { cn } from "@/lib/utils";
import {
  Button,
  CopyButton,
  Empty,
  Fill,
  Loading,
  PageHeader,
  Panel,
  Screen,
  Pill,
  Segmented,
  Tabs,
  inputClass,
  pageLabel,
  timeAgo,
  type PillTone,
} from "./kit";

type ReviewData = Awaited<ReturnType<typeof getReview>>;
const KEY = ["site-review"] as const;

export function useLaunchReview() {
  return useQuery({ queryKey: KEY, queryFn: () => getReview(), refetchInterval: 20_000 });
}

type Tab = "edits" | "pages" | "activity";

const isMarked = (item: ReviewFeedback) => Boolean(item.shot || item.spot);
const kindLabel = (item: ReviewFeedback) =>
  FEEDBACK_KINDS.find((kind) => kind.id === item.kind)?.label ?? "Edit";
const KIND_TONE: Record<ReviewFeedback["kind"], PillTone> = {
  change: "brand",
  fact: "amber",
  remove: "red",
  add: "green",
  question: "blue",
};
const kindTone = (item: ReviewFeedback): PillTone => KIND_TONE[item.kind] ?? "slate";
const statusTone: Record<FeedbackStatus, PillTone> = {
  open: "amber",
  resolved: "green",
  dismissed: "slate",
};
const DEVICE_LABEL: Record<string, string> = {
  desktop: "Desktop",
  laptop: "Laptop",
  tablet: "Tablet",
  phone: "Phone",
};
const reviewLink = (path: string) => `${REVIEW_PATH}?page=${encodeURIComponent(path)}`;

export function LaunchReviewScreen() {
  const { data, isLoading } = useLaunchReview();
  const [tab, setTab] = useState<Tab>("edits");
  if (isLoading || !data) return <Loading label="Loading launch readiness…" />;
  return <Readiness data={data} tab={tab} onTab={setTab} />;
}

function Readiness({
  data,
  tab,
  onTab,
}: {
  data: ReviewData;
  tab: Tab;
  onTab: (tab: Tab) => void;
}) {
  const { decisions, feedback, inventory } = data;
  const titleOf = (path: string) =>
    path === "site"
      ? "Whole website"
      : (inventory?.pages.find((page) => page.path === path)?.title ?? pageLabel(path));

  const pagePaths = inventory?.pages.map((page) => page.path) ?? Object.keys(decisions.pages);
  const total = pagePaths.length;
  const approved = pagePaths.filter((path) => decisions.pages[path]?.status === "approved").length;
  const changes = pagePaths.filter((path) => decisions.pages[path]?.status === "changes").length;
  const todo = Math.max(0, total - approved - changes);
  const open = feedback.filter((item) => item.status === "open");
  const resolved = feedback.filter((item) => item.status === "resolved").length;
  const percent = total ? Math.round((approved / total) * 100) : 0;
  const latest = [
    ...Object.values(decisions.pages).map((mark) => mark.at),
    ...feedback.map((item) => item.resolvedAt || item.at),
  ]
    .sort()
    .at(-1);

  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const link = `${origin}${REVIEW_PATH}`;

  const exportReport = () => {
    const lines = [
      "RIGHT ANGLE SOLUTIONS — LAUNCH READINESS",
      `Exported ${new Date().toLocaleString("en-US")}`,
      `Pages: ${approved} of ${total} approved (${percent}%), ${changes} need changes, ${todo} to review`,
      `Edits: ${open.length} pending, ${resolved} resolved, ${feedback.length - open.length - resolved} closed`,
      "",
      "EDITS",
      ...feedback.map((item) => {
        const where = item.spot
          ? `\n  Where: ${DEVICE_LABEL[item.spot.device] ?? item.spot.device} (${item.spot.width}px), ${Math.round(item.spot.y)}px down the page`
          : "";
        return `\n${feedbackRef(item.number)} [${item.status.toUpperCase()}] ${kindLabel(item)} — ${titleOf(
          item.path,
        )}${item.path !== "site" ? ` (${item.path})` : ""}\n  ${item.by}, ${new Date(
          item.at,
        ).toLocaleString(
          "en-US",
        )}${where}${item.shot ? `\n  Screenshot: ${origin}${item.shot}` : ""}${
          item.quote ? `\n  About: “${item.quote}”` : ""
        }${item.context ? `\n  Where: ${item.context.where}\n  To do: ${item.context.summary}` : ""}\n  Note: ${item.body.replace(/\n/g, "\n  ")}${item.response ? `\n  Reply: ${item.response}` : ""}`;
      }),
      "",
      "PAGES",
      ...(inventory?.pages ?? []).map((page) => {
        const mark = decisions.pages[page.path];
        return `  ${mark ? (mark.status === "approved" ? "[✓]" : "[!]") : "[ ]"} ${page.title} (${page.path})${
          mark ? ` — ${mark.by}` : ""
        }`;
      }),
    ];
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `RAS launch readiness ${new Date().toISOString().slice(0, 10)}.txt`;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <Screen>
      <PageHeader
        title="Launch readiness"
        description="Edits your client marks on the website (a boxed screenshot plus a note) and every page approval."
        actions={
          <>
            <CopyButton value={link} label="Copy client link" />
            <a
              href={REVIEW_PATH}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <ExternalLink className="size-4" /> Review page
            </a>
            <Button onClick={exportReport}>
              <Download className="size-4" /> Export
            </Button>
          </>
        }
      />

      {data.storage === "memory" ? (
        <p className="flex shrink-0 items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[0.8rem] text-amber-900">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          Temporary storage: review activity is kept until the server restarts.
        </p>
      ) : null}

      {/* Readiness */}
      <section className="grid shrink-0 gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-[0_1px_2px_rgb(15_23_42/0.04)] lg:grid-cols-[auto_minmax(0,1fr)_auto_auto] lg:items-center lg:gap-6">
        <div>
          <p className="text-[0.75rem] font-medium text-slate-500">Pages approved</p>
          <p className="flex items-baseline gap-2">
            <span className="text-[1.6rem] font-semibold leading-tight text-slate-900 tabular-nums">
              {percent}%
            </span>
            <span className="text-sm text-slate-500">
              {approved} of {total || "—"}
            </span>
          </p>
        </div>
        <div className="min-w-0">
          <div
            className="flex h-2 overflow-hidden rounded-full bg-slate-100"
            role="img"
            aria-label={`${approved} approved, ${changes} need changes, ${todo} to review`}
          >
            {total ? (
              <>
                <span
                  className="bg-emerald-500"
                  style={{ width: `${(approved / total) * 100}%` }}
                />
                <span className="bg-safety-red" style={{ width: `${(changes / total) * 100}%` }} />
              </>
            ) : null}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[0.8rem] text-slate-600">
            <Legend dot="bg-emerald-500" value={approved} label="approved" />
            <Legend dot="bg-safety-red" value={changes} label="need changes" />
            <Legend dot="bg-slate-300" value={todo} label="to review" />
            <span className="text-slate-400">
              {latest ? `Last activity ${timeAgo(latest)}` : "No activity yet"}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onTab("edits")}
            className="rounded-lg border border-rose-100 bg-rose-50/60 px-3 py-1.5 text-left transition hover:border-rose-200"
          >
            <span className="block text-xl font-semibold leading-tight text-rose-600 tabular-nums">
              {open.length}
            </span>
            <span className="block text-[0.72rem] font-medium text-rose-900/70">Pending edits</span>
          </button>
          <button
            type="button"
            onClick={() => onTab("activity")}
            className="rounded-lg border border-emerald-100 bg-emerald-50/60 px-3 py-1.5 text-left transition hover:border-emerald-200"
          >
            <span className="block text-xl font-semibold leading-tight text-emerald-600 tabular-nums">
              {resolved}
            </span>
            <span className="block text-[0.72rem] font-medium text-emerald-900/70">Resolved</span>
          </button>
        </div>
        <ReviewModeSwitch />
      </section>

      <Tabs
        label="Launch readiness"
        value={tab}
        onChange={onTab}
        tabs={[
          { value: "edits", label: "Pending edits", count: open.length },
          { value: "pages", label: "Pages", count: todo + changes },
          { value: "activity", label: "Activity" },
        ]}
      />

      <Fill className="flex flex-col">
        {tab === "edits" ? <EditsTab feedback={feedback} titleOf={titleOf} /> : null}
        {tab === "pages" ? <PagesTab data={data} /> : null}
        {tab === "activity" ? <ActivityTab data={data} titleOf={titleOf} /> : null}
      </Fill>
    </Screen>
  );
}

function Legend({ dot, value, label }: { dot: string; value: number; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn("size-2 rounded-full", dot)} />
      <span className="font-semibold text-brand-ink tabular-nums">{value}</span> {label}
    </span>
  );
}

/* ----------------------------------------------------------- Feedback -- */

function useUpdateFeedback() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: string; status: FeedbackStatus; response?: string }) =>
      updateReviewFeedback({ data: { ...vars, by: "RAS team" } }),
    onSuccess: (item) => {
      const current = client.getQueryData<ReviewData>(KEY);
      if (current)
        client.setQueryData<ReviewData>(KEY, {
          ...current,
          feedback: current.feedback.map((entry) => (entry.id === item.id ? item : entry)),
        });
    },
  });
}

function useDeleteFeedback() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteReviewFeedback({ data: { id } }),
    onMutate: (id) => {
      const current = client.getQueryData<ReviewData>(KEY);
      if (current)
        client.setQueryData<ReviewData>(KEY, {
          ...current,
          feedback: current.feedback.filter((entry) => entry.id !== id),
        });
    },
  });
}

function EditsTab({
  feedback,
  titleOf,
}: {
  feedback: ReviewFeedback[];
  titleOf: (path: string) => string;
}) {
  const [filter, setFilter] = useState<"open" | "closed" | "all">("open");
  const [page, setPage] = useState("all");
  const [kind, setKind] = useState<"all" | ReviewFeedback["kind"]>("all");
  const pages = [...new Set(feedback.map((item) => item.path))];
  const shown = feedback
    .filter(
      (item) =>
        (filter === "all" ||
          (filter === "open" ? item.status === "open" : item.status !== "open")) &&
        (page === "all" || item.path === page) &&
        (kind === "all" || item.kind === kind),
    )
    .sort((a, b) => b.at.localeCompare(a.at));

  return (
    <Panel
      fill
      title="Edits"
      subtitle="What the client boxed on the page and what they want changed."
      flush
      action={
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            label="Edit filter"
            value={filter}
            onChange={setFilter}
            options={[
              {
                value: "open",
                label: `Pending (${feedback.filter((item) => item.status === "open").length})`,
              },
              { value: "closed", label: "Done" },
              { value: "all", label: "All" },
            ]}
          />
          <select
            value={page}
            onChange={(event) => setPage(event.target.value)}
            aria-label="Filter by page"
            className={cn(inputClass, "w-auto py-1.5")}
          >
            <option value="all">All pages</option>
            {pages.map((path) => (
              <option key={path} value={path}>
                {titleOf(path)}
              </option>
            ))}
          </select>
          <select
            value={kind}
            onChange={(event) => setKind(event.target.value as typeof kind)}
            aria-label="Filter by kind of edit"
            className={cn(inputClass, "w-auto py-1.5")}
          >
            <option value="all">All kinds</option>
            {FEEDBACK_KINDS.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.label}
              </option>
            ))}
          </select>
        </div>
      }
    >
      {shown.length ? (
        <ul className="divide-y divide-slate-100">
          {shown.map((item) => (
            <EditRow key={item.id} item={item} title={titleOf(item.path)} />
          ))}
        </ul>
      ) : (
        <div className="p-6">
          <Empty
            title={filter === "open" ? "No pending edits" : "Nothing here yet"}
            icon={<Crop className="size-5" />}
          >
            {filter === "open"
              ? "When your client boxes something on a page and leaves a note, it shows up here with the screenshot."
              : "Resolved and closed edits are kept here for reference."}
          </Empty>
        </div>
      )}
    </Panel>
  );
}

function EditRow({ item, title }: { item: ReviewFeedback; title: string }) {
  const update = useUpdateFeedback();
  const remove = useDeleteFeedback();
  const [replying, setReplying] = useState(false);
  const [reply, setReply] = useState(item.response);
  const spot = item.spot;
  const context = item.context;
  const DeviceIcon =
    spot?.device === "phone" ? Smartphone : spot?.device === "tablet" ? Tablet : Monitor;
  return (
    <li className="grid gap-4 px-4 py-4 sm:grid-cols-[14rem_minmax(0,1fr)] sm:px-5 lg:grid-cols-[18rem_minmax(0,1fr)]">
      {item.shot ? (
        <a
          href={item.shot}
          target="_blank"
          rel="noreferrer"
          className="group relative block h-40 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 lg:h-44"
          title="Open the full screenshot"
        >
          <img
            src={item.shot}
            alt={`Area marked on ${title}`}
            loading="lazy"
            className="size-full object-contain transition group-hover:scale-[1.02]"
          />
          <span className="absolute bottom-2 right-2 rounded-md bg-navy-deep/85 px-1.5 py-0.5 text-[0.65rem] font-semibold text-white opacity-0 transition group-hover:opacity-100">
            Full size
          </span>
        </a>
      ) : (
        <div className="grid h-24 place-items-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-xs text-slate-400 sm:h-40 lg:h-44">
          <span className="flex flex-col items-center gap-1.5">
            {isMarked(item) ? (
              <ImageOff className="size-5" />
            ) : (
              <MessagesSquare className="size-5" />
            )}
            {isMarked(item) ? "No screenshot" : "Written note"}
          </span>
        </div>
      )}
      <div className="min-w-0 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400">{feedbackRef(item.number)}</span>
          <Pill tone={kindTone(item)}>{kindLabel(item)}</Pill>
          {item.source === "site" ? <Pill tone="slate">From the live site</Pill> : null}
          <Pill tone={statusTone[item.status]} dot>
            {item.status === "open"
              ? "Pending"
              : item.status === "resolved"
                ? "Resolved"
                : "Closed"}
          </Pill>
          <span className="ml-auto text-xs text-slate-500">
            {item.by} · {timeAgo(item.at)}
          </span>
        </div>
        {context ? (
          <p className="text-[0.95rem] font-semibold leading-snug text-brand-ink">
            {context.summary}
          </p>
        ) : null}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="inline-flex items-center gap-1 font-medium text-slate-700">
            <MapPin className="size-3.5 text-slate-400" />
            {context?.where ?? title}
          </span>
          {item.path !== "site" ? (
            <span className="font-mono text-xs text-slate-400">{item.path}</span>
          ) : null}
          {spot ? (
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <DeviceIcon className="size-3.5" />
              {DEVICE_LABEL[spot.device] ?? spot.device} · {context?.viewport ?? `${spot.width}px`}{" "}
              · {Math.round(spot.y).toLocaleString()}px down
              {context?.browser ? ` · ${context.browser}` : ""}
            </span>
          ) : null}
        </div>
        {item.quote ? (
          <blockquote className="border-l-4 border-mist pl-3 text-sm italic text-slate-600">
            <span className="mb-0.5 block text-[0.7rem] font-semibold not-italic text-slate-400">
              Text in the box
            </span>
            <span className="line-clamp-4">{item.quote}</span>
          </blockquote>
        ) : null}
        <div>
          <p className="text-[0.7rem] font-semibold text-slate-400">{item.by}’s note</p>
          <p className="whitespace-pre-line text-[0.95rem] leading-relaxed text-slate-900">
            {item.body}
          </p>
        </div>
        {context ? <TechnicalDetails context={context} /> : null}
        {item.status !== "open" && item.response ? (
          <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
            <span className="font-semibold">Reply:</span> {item.response}
          </p>
        ) : null}
        {replying ? (
          <div className="space-y-2">
            <textarea
              value={reply}
              onChange={(event) => setReply(event.target.value)}
              rows={2}
              placeholder="Optional reply the client will see, e.g. “Swapped the photo.”"
              className={inputClass}
              autoFocus
            />
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                onClick={() => {
                  update.mutate({ id: item.id, status: "resolved", response: reply });
                  setReplying(false);
                }}
              >
                <Check className="size-4" /> Mark resolved
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  update.mutate({ id: item.id, status: "dismissed", response: reply });
                  setReplying(false);
                }}
              >
                Close without change
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setReplying(false)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2 pt-0.5">
            {item.status === "open" ? (
              <Button size="sm" onClick={() => setReplying(true)}>
                <Check className="size-4" /> Resolve
              </Button>
            ) : (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => update.mutate({ id: item.id, status: "open" })}
              >
                <RotateCcw className="size-4" /> Reopen
              </Button>
            )}
            {item.path !== "site" ? (
              <>
                <a
                  href={editLink(item)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-brand hover:bg-mist-soft"
                  title="Opens the page with this edit highlighted"
                >
                  <LocateFixed className="size-4" /> Show on live site
                </a>
                <a
                  href={reviewLink(item.path)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  <ExternalLink className="size-4" /> Review dashboard
                </a>
              </>
            ) : null}
            <Button
              size="sm"
              variant="ghost"
              onClick={() =>
                window.confirm("Delete this edit and its screenshot permanently?") &&
                remove.mutate(item.id)
              }
            >
              <Trash2 className="size-4" /> Delete
            </Button>
          </div>
        )}
      </div>
    </li>
  );
}

/** Exact location details, for whoever makes the change. */
function TechnicalDetails({ context }: { context: NonNullable<ReviewFeedback["context"]> }) {
  const rows: [string, string][] = [
    ["Page", context.pageTitle],
    ["Address", context.url],
    [
      "Section",
      context.section
        ? `${context.section}${context.sectionId ? ` (#${context.sectionId})` : ""}`
        : "",
    ],
    ["Nearest heading", context.heading],
    ["Element", context.element],
    ["CSS path", context.selector],
    ...context.images.map((image, index): [string, string] => [
      `Image ${index + 1}`,
      [image.alt && `“${image.alt}”`, image.src].filter(Boolean).join(" · "),
    ]),
    ...context.links.map((link, index): [string, string] => [
      `Link ${index + 1}`,
      [link.text, link.href].filter(Boolean).join(" → "),
    ]),
  ].filter((row): row is [string, string] => Boolean(row[1]));
  return (
    <details className="group rounded-lg border border-slate-200 bg-slate-50/60 text-xs">
      <summary className="cursor-pointer select-none px-3 py-2 font-medium text-slate-600 hover:text-slate-900">
        Location details
      </summary>
      <dl className="grid gap-x-4 gap-y-1.5 border-t border-slate-200 px-3 py-2.5 sm:grid-cols-[8rem_minmax(0,1fr)]">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-slate-400">{label}</dt>
            <dd className="break-words font-mono text-[0.72rem] text-slate-700">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex justify-end border-t border-slate-200 px-3 py-2">
        <CopyButton
          value={`${context.summary}\nWhere: ${context.where}\n${rows.map(([label, value]) => `${label}: ${value}`).join("\n")}`}
          label="Copy details"
        />
      </div>
    </details>
  );
}

/* -------------------------------------------------------------- Pages -- */

function PagesTab({ data }: { data: ReviewData }) {
  const { decisions, feedback, inventory } = data;
  const [filter, setFilter] = useState<"all" | "todo" | "changes" | "approved">("all");
  const rows = (inventory?.pages ?? []).filter((page) => {
    const status = decisions.pages[page.path]?.status;
    if (filter === "todo") return !status;
    if (filter === "changes") return status === "changes";
    if (filter === "approved") return status === "approved";
    return true;
  });
  return (
    <Panel
      fill
      title="Pages"
      subtitle="Every page and its review status."
      flush
      action={
        <Segmented
          label="Page filter"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "All" },
            { value: "todo", label: "To review" },
            { value: "changes", label: "Needs changes" },
            { value: "approved", label: "Approved" },
          ]}
        />
      }
    >
      {inventory ? (
        <ul className="divide-y divide-slate-100">
          {rows.map((page) => {
            const mark = decisions.pages[page.path];
            const open = feedback.filter(
              (item) => item.path === page.path && item.status === "open",
            ).length;
            return (
              <li
                key={page.path}
                className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-3 sm:px-5"
              >
                <div className="min-w-0 flex-1 basis-56">
                  <p className="truncate font-medium text-brand-ink">{page.title}</p>
                  <p className="truncate font-mono text-xs text-slate-400">{page.path}</p>
                </div>
                {open ? (
                  <Pill tone="red">
                    {open} pending {open === 1 ? "edit" : "edits"}
                  </Pill>
                ) : null}
                <Pill tone={mark ? (mark.status === "approved" ? "green" : "red") : "slate"} dot>
                  {mark ? (mark.status === "approved" ? "Approved" : "Needs changes") : "To review"}
                </Pill>
                <span className="w-36 text-right text-xs text-slate-500">
                  {mark ? `${mark.by} · ${timeAgo(mark.at)}` : "—"}
                </span>
                <a
                  href={reviewLink(page.path)}
                  target="_blank"
                  rel="noreferrer"
                  className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-brand"
                  aria-label={`Open ${page.title} in the review`}
                >
                  <ExternalLink className="size-4" />
                </a>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="p-6">
          <Empty title="No page list yet" icon={<LayoutGrid className="size-5" />}>
            Open the website review once and it will list every page here.
          </Empty>
        </div>
      )}
    </Panel>
  );
}

/* ----------------------------------------------------------- Activity -- */

function ActivityTab({ data, titleOf }: { data: ReviewData; titleOf: (path: string) => string }) {
  const events = useMemo(() => {
    const list: { at: string; by: string; text: string; tone: PillTone; label: string }[] = [];
    for (const [path, mark] of Object.entries(data.decisions.pages))
      list.push({
        at: mark.at,
        by: mark.by,
        text: titleOf(path),
        tone: mark.status === "approved" ? "green" : "red",
        label: mark.status === "approved" ? "Approved page" : "Needs changes",
      });
    for (const item of data.feedback) {
      list.push({
        at: item.at,
        by: item.by,
        text: `${titleOf(item.path)}: ${item.body}`,
        tone: kindTone(item),
        label: kindLabel(item),
      });
      if (item.resolvedAt)
        list.push({
          at: item.resolvedAt,
          by: item.resolvedBy,
          text: `${feedbackRef(item.number)} ${item.response || ""}`,
          tone: "brand",
          label: item.status === "resolved" ? "Resolved" : "Closed",
        });
    }
    return list.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 150);
  }, [data, titleOf]);
  return (
    <Panel
      fill
      title="Recent activity"
      subtitle="The latest 150 actions in the review."
      flush
      action={<ResetButton />}
    >
      {events.length ? (
        <ul className="divide-y divide-slate-100">
          {events.map((event, index) => (
            <li key={index} className="flex items-center gap-3 px-4 py-2.5 text-sm sm:px-5">
              <Pill tone={event.tone}>{event.label}</Pill>
              <span className="min-w-0 flex-1 truncate text-slate-700">{event.text}</span>
              <span className="shrink-0 text-xs text-slate-500">
                {event.by} · {timeAgo(event.at)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="p-6">
          <Empty title="No activity yet" icon={<Rocket className="size-5" />}>
            Share the review link with your client to get started.
          </Empty>
        </div>
      )}
    </Panel>
  );
}

/* -------------------------------------------------------- Review mode -- */

/** The "Suggest edits" button on the public site: on for pre-launch review, off at launch. */
function ReviewModeSwitch() {
  const client = useQueryClient();
  const settings = useQuery({
    queryKey: ["public-settings"],
    queryFn: () => getPublicSettings(),
  });
  const toggle = useMutation({
    mutationFn: (enabled: boolean) => setReviewMode({ data: { enabled } }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["public-settings"] }),
  });
  const on = settings.data?.reviewMode ?? false;
  return (
    <div className="flex items-center gap-3 border-slate-100 lg:border-l lg:pl-6">
      <span className="min-w-0">
        <span className="flex items-center gap-1.5 text-sm font-medium text-slate-800">
          <PenLine className="size-3.5 text-slate-400" /> “Suggest edits” tab on the website
        </span>
        <span className="block text-[0.72rem] text-slate-500">
          {settings.isLoading
            ? "Checking…"
            : on
              ? "Anyone can mark edits. Turn off before launch."
              : "Only people with the review link see it."}
        </span>
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label="Show the Suggest edits tab to everyone"
        disabled={toggle.isPending || settings.isLoading}
        onClick={() => toggle.mutate(!on)}
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-50",
          on ? "bg-brand" : "bg-slate-300",
        )}
      >
        <span
          className={cn(
            "absolute left-0 top-0.5 size-5 rounded-full bg-white shadow transition-transform",
            on ? "translate-x-[1.375rem]" : "translate-x-0.5",
          )}
        />
      </button>
    </div>
  );
}

/* -------------------------------------------------------------- Reset -- */

function ResetButton() {
  const client = useQueryClient();
  const reset = useMutation({
    mutationFn: () => resetReview({ data: { confirm: "RESET" } }),
    onSuccess: () => client.invalidateQueries({ queryKey: KEY }),
  });
  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={reset.isPending}
      onClick={() => {
        const typed = window.prompt(
          "This clears every approval, edit and screenshot. Type RESET to start the review over.",
        );
        if (typed === "RESET") reset.mutate();
      }}
    >
      <Trash2 className="size-4" /> Start over
    </Button>
  );
}

/**
 * One page in the client website review. "Live page" shows the real page at
 * any screen size; "Mark an edit" lets the reviewer box anything on it and
 * leave a note (sent with a screenshot). The other tabs list the page's text,
 * images, links and how it appears on Google and when shared.
 */
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Crop,
  ExternalLink,
  Laptop,
  LocateFixed,
  MapPin,
  MessageSquarePlus,
  Monitor,
  RotateCw,
  Smartphone,
  Tablet,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { editLink, feedbackRef, groupFor, type ReviewFeedback } from "@/data/site-review";
import { cn } from "@/lib/utils";
import type { PageScan } from "./review-extract";
import { MarkupLayer } from "./ReviewMarkup";
import { KindPill } from "./review-kinds";
import { TextDocument } from "./ReviewText";
import { StatusPill, Tabs, timeAgo, useComposer } from "./ReviewParts";
import { useReview } from "./useReview";

export type PageTab = "review" | "text" | "media" | "links" | "search";

const DEVICES = [
  { id: "desktop", label: "Desktop", width: 1440, icon: Monitor },
  { id: "laptop", label: "Laptop", width: 1280, icon: Laptop },
  { id: "tablet", label: "Tablet", width: 820, icon: Tablet },
  { id: "phone", label: "Phone", width: 390, icon: Smartphone },
] as const;
type Device = (typeof DEVICES)[number]["id"];

const SITE = "rightanglesolutionsinc.com";

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

export function ReviewPage({
  scan,
  title,
  path,
  tab,
  onTab,
  onOpenPage,
  prev,
  next,
  nextToReview,
  query,
}: {
  scan: PageScan | undefined;
  title: string;
  path: string;
  tab: PageTab;
  onTab: (tab: PageTab) => void;
  onOpenPage: (path: string) => void;
  prev: string | null;
  next: string | null;
  /** The next page nobody has decided on yet. */
  nextToReview: string | null;
  query?: string | undefined;
}) {
  const { decisions, feedback, decide } = useReview();
  const group = groupFor(path);
  const status = decisions.pages[path]?.status;
  const pageFeedback = useMemo(
    () => feedback.filter((item) => item.path === path),
    [feedback, path],
  );
  const open = pageFeedback.filter((item) => item.status === "open").length;
  const [marking, setMarking] = useState(false);

  const approve = () => {
    decide([{ type: "page", key: path, status: "approved" }]);
    const target = nextToReview ?? next;
    if (target) onOpenPage(target);
  };
  const mark = () => {
    if (tab !== "review") onTab("review");
    setMarking((value) => !value);
  };

  // Keyboard: A approve & next, E mark an edit, ← → previous / next page.
  const actions = useRef({ approve, mark, prev, next });
  actions.current = { approve, mark, prev, next };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || isTyping(event.target)) return;
      if (document.querySelector('[aria-modal="true"]')) return;
      const { approve, mark, prev, next } = actions.current;
      const key = event.key.toLowerCase();
      if (key === "a") approve();
      else if (key === "e") mark();
      else if (event.key === "ArrowLeft" && prev) onOpenPage(prev);
      else if (event.key === "ArrowRight" && next) onOpenPage(next);
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onOpenPage]);

  return (
    <div className="space-y-4 pb-24">
      {/* Page header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-brand">
            {group.label}
          </p>
          <h1 className="mt-0.5 font-display text-[1.65rem] font-bold uppercase leading-tight tracking-[0.01em] text-brand-ink sm:text-[2rem]">
            {scan ? title : "Loading…"}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
            <a
              href={path}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-w-0 items-center gap-1.5 break-all font-mono text-[0.78rem] text-slate-500 hover:text-brand"
            >
              {SITE}
              {path === "/" ? "" : path}
              <ExternalLink className="size-3.5 shrink-0" />
            </a>
            <StatusPill status={status} />
            {open ? (
              <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[0.75rem] font-semibold text-rose-700 ring-1 ring-inset ring-rose-200">
                {open} open {open === 1 ? "edit" : "edits"}
              </span>
            ) : null}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!prev}
            onClick={() => prev && onOpenPage(prev)}
            className="grid size-10 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm hover:bg-slate-50 disabled:opacity-40"
            aria-label="Previous page"
            title="Previous page (←)"
          >
            <ArrowLeft className="size-4" />
          </button>
          <button
            type="button"
            disabled={!next}
            onClick={() => next && onOpenPage(next)}
            className="grid size-10 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm hover:bg-slate-50 disabled:opacity-40"
            aria-label="Next page"
            title="Next page (→)"
          >
            <ArrowRight className="size-4" />
          </button>
        </div>
      </div>

      <Tabs
        value={tab}
        onChange={(value) => {
          setMarking(false);
          onTab(value);
        }}
        tabs={[
          { id: "review", label: "Live page" },
          {
            id: "text",
            label: "Text",
            count: scan?.sections.reduce((sum, section) => sum + section.blocks.length, 0),
          },
          {
            id: "media",
            label: "Images",
            count: scan ? scan.images.length + scan.videos.length : undefined,
          },
          { id: "links", label: "Links", count: scan?.links.length },
          { id: "search", label: "Google & sharing" },
        ]}
      />

      {tab === "review" ? (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <Preview path={path} marking={marking} onMarking={setMarking} feedback={pageFeedback} />
          <aside className="space-y-4 xl:sticky xl:top-[5.25rem] xl:max-h-[calc(100vh-10.5rem)] xl:overflow-y-auto">
            <HowTo marking={marking} onMark={mark} path={path} />
            <FeedbackList path={path} feedback={pageFeedback} title="Edits on this page" />
          </aside>
        </div>
      ) : null}
      {!scan && tab !== "review" ? (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
          Reading this page…
        </p>
      ) : null}
      {scan && tab === "text" ? (
        <TextTab scan={scan} query={query} feedback={pageFeedback} />
      ) : null}
      {scan && tab === "media" ? <MediaTab scan={scan} /> : null}
      {scan && tab === "links" ? <LinksTab scan={scan} onOpenPage={onOpenPage} /> : null}
      {scan && tab === "search" ? <SearchTab scan={scan} path={path} /> : null}

      {/* Decision bar */}
      <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-[0_-10px_30px_-20px_rgb(15_23_42/0.35)] backdrop-blur md:bottom-0 lg:left-72">
        <div className="mx-auto flex max-w-6xl items-center gap-2.5 sm:gap-3">
          <div className="hidden min-w-0 flex-1 items-center gap-3 text-sm text-slate-600 sm:flex">
            <StatusPill status={status} />
            {status ? (
              <button
                type="button"
                onClick={() => decide([{ type: "page", key: path, status: null }])}
                className="text-xs font-medium text-slate-500 underline-offset-2 hover:text-brand hover:underline"
                title="Set this page back to “To review”"
              >
                Reset
              </button>
            ) : null}
            <span className="hidden truncate text-xs text-slate-400 lg:inline">
              Keys: <kbd className="font-semibold text-slate-500">E</kbd> mark an edit ·{" "}
              <kbd className="font-semibold text-slate-500">A</kbd> approve ·{" "}
              <kbd className="font-semibold text-slate-500">← →</kbd> pages
            </span>
          </div>
          <button
            type="button"
            onClick={mark}
            aria-pressed={marking}
            className={cn(
              "inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition sm:flex-none",
              marking
                ? "bg-navy-deep text-white"
                : "border border-slate-300 bg-white text-brand-ink hover:border-brand hover:text-brand",
            )}
          >
            <Crop className="size-4 shrink-0" />
            <span className="whitespace-nowrap">{marking ? "Cancel marking" : "Mark an edit"}</span>
          </button>
          <button
            type="button"
            onClick={approve}
            className={cn(
              "inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold text-white transition sm:flex-none",
              status === "approved" ? "bg-emerald-700" : "bg-emerald-600 hover:bg-emerald-700",
            )}
          >
            <Check className="size-4" strokeWidth={3} />
            <span className="whitespace-nowrap">
              {status === "approved" ? "Approved" : "Approve"}
              <span className="max-[400px]:hidden">
                {status === "approved" ? " · next" : " & next"}
              </span>
            </span>
            <ArrowRight className="size-4 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
}

/** The three steps, with the main action. */
function HowTo({ marking, onMark, path }: { marking: boolean; onMark: () => void; path: string }) {
  const compose = useComposer();
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgb(15_23_42/0.04)]">
      <ol className="space-y-2.5 text-[0.84rem] leading-snug text-slate-600">
        {[
          ["Look it over", "Scroll the live page. Try each screen size."],
          ["Mark anything to change", "Drag a box over it and add a note."],
          ["Approve the page", "When it’s right, approve and move on."],
        ].map(([heading, body], index) => (
          <li key={heading} className="flex gap-3">
            <span
              className={cn(
                "grid size-6 shrink-0 place-items-center rounded-full text-[0.72rem] font-bold",
                index === 1 ? "bg-safety-red text-white" : "bg-mist-soft text-brand-ink",
              )}
            >
              {index + 1}
            </span>
            <span>
              <span className="block font-semibold text-slate-900">{heading}</span>
              {body}
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onMark}
          className={cn(
            "inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-sm font-semibold transition",
            marking ? "bg-navy-deep text-white" : "bg-brand text-white hover:bg-brand-ink",
          )}
        >
          <Crop className="size-4" /> {marking ? "Marking…" : "Mark an edit"}
        </button>
        <button
          type="button"
          onClick={() => compose({ path, kind: "change", title: "Add a note" })}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <MessageSquarePlus className="size-4" /> Add a note
        </button>
      </div>
    </section>
  );
}

/** Feedback on a page (or site-wide), with a button to add more. */
export function FeedbackList({
  path,
  feedback,
  title = "Feedback on this page",
}: {
  path: string;
  feedback: ReviewFeedback[];
  title?: string;
}) {
  const { reviewer, withdraw } = useReview();
  const compose = useComposer();
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-2.5">
        <h2 className="text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-slate-700">
          {title} <span className="text-slate-400">({feedback.length})</span>
        </h2>
        <button
          type="button"
          onClick={() => compose({ path, kind: "change" })}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[0.8rem] font-semibold text-brand hover:bg-mist-soft"
        >
          <MessageSquarePlus className="size-4" /> Add
        </button>
      </div>
      {feedback.length ? (
        <ul className="divide-y divide-slate-100">
          {feedback.map((item) => (
            <FeedbackCard
              key={item.id}
              item={item}
              canWithdraw={item.status === "open" && item.by === reviewer}
              onWithdraw={() => window.confirm("Withdraw this feedback?") && withdraw(item.id)}
            />
          ))}
        </ul>
      ) : (
        <p className="px-4 py-4 text-sm text-slate-500">
          Nothing yet. Use <strong className="text-slate-700">Mark an edit</strong> to box anything
          on the page, or add a note.
        </p>
      )}
    </section>
  );
}

export function FeedbackCard({
  item,
  canWithdraw,
  onWithdraw,
  showPage,
  onOpenPage,
}: {
  item: ReviewFeedback;
  canWithdraw?: boolean;
  onWithdraw?: () => void;
  showPage?: string | undefined;
  onOpenPage?: (() => void) | undefined;
}) {
  return (
    <li className="space-y-2 px-4 py-3">
      <div className="flex flex-wrap items-center gap-2 text-[0.75rem]">
        <span className="font-semibold text-slate-500">{feedbackRef(item.number)}</span>
        <KindPill kind={item.kind} />
        <span
          className={cn(
            "rounded-full px-2 py-0.5 font-semibold",
            item.status === "open"
              ? "bg-slate-100 text-slate-600"
              : "bg-emerald-50 text-emerald-700",
          )}
        >
          {item.status === "open" ? "Open" : item.status === "resolved" ? "Resolved" : "Closed"}
        </span>
        {showPage ? (
          <button
            type="button"
            onClick={onOpenPage}
            className="truncate font-semibold text-brand hover:underline"
          >
            {showPage}
          </button>
        ) : null}
        <span className="ml-auto text-slate-400">
          {item.by} · {timeAgo(item.at)}
        </span>
      </div>
      {item.shot ? (
        <a
          href={item.shot}
          target="_blank"
          rel="noreferrer"
          className="block overflow-hidden rounded-lg border border-slate-200 bg-slate-50 transition hover:border-brand/40"
          title="Open the full screenshot"
        >
          <img
            src={item.shot}
            alt="The area marked on the page"
            loading="lazy"
            className="max-h-44 w-full object-contain"
          />
        </a>
      ) : null}
      {item.context ? (
        <p className="flex items-start gap-1.5 text-[0.75rem] font-medium text-slate-500">
          <MapPin className="mt-px size-3.5 shrink-0 text-slate-400" />
          {item.context.where}
        </p>
      ) : null}
      {item.quote ? (
        <blockquote className="line-clamp-3 border-l-4 border-mist pl-3 text-[0.82rem] italic text-slate-600">
          {item.quote}
        </blockquote>
      ) : null}
      <p className="whitespace-pre-line text-sm text-slate-800">{item.body}</p>
      {item.status !== "open" ? (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-[0.82rem] text-emerald-900">
          <span className="font-semibold">
            ✓ {item.status === "resolved" ? "Resolved" : "Closed"} by {item.resolvedBy || "RAS"}
          </span>
          {item.response ? `: ${item.response}` : ""}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        {item.spot && item.path.startsWith("/") ? (
          <a
            href={editLink(item)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[0.75rem] font-semibold text-brand hover:underline"
          >
            <LocateFixed className="size-3.5" /> Show on live site
          </a>
        ) : null}
        {canWithdraw ? (
          <button
            type="button"
            onClick={onWithdraw}
            className="inline-flex items-center gap-1 text-[0.75rem] font-semibold text-slate-400 hover:text-rose-700"
          >
            <Trash2 className="size-3.5" /> Withdraw
          </button>
        ) : null}
      </div>
    </li>
  );
}

/* ------------------------------------------------------------ Preview -- */

function Preview({
  path,
  marking,
  onMarking,
  feedback,
}: {
  path: string;
  marking: boolean;
  onMarking: (value: boolean) => void;
  feedback: ReviewFeedback[];
}) {
  const [device, setDevice] = useState<Device>("desktop");
  const [key, setKey] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [boxWidth, setBoxWidth] = useState(1000);
  const [scrollY, setScrollY] = useState(0);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (window.innerWidth < 640) setDevice("phone");
  }, []);
  useEffect(() => {
    const node = box.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setBoxWidth(entry?.contentRect.width ?? 1000));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const width = DEVICES.find((item) => item.id === device)!.width;
  const scale = Math.min(1, boxWidth / width);
  const height = Math.max(
    460,
    Math.min(860, (typeof window === "undefined" ? 900 : window.innerHeight) - 250),
  );

  // Follow the page's scroll so marked edits stay pinned where they were drawn.
  const onLoad = useCallback(() => {
    setLoaded(true);
    const win = frame.current?.contentWindow;
    if (!win) return;
    setScrollY(win.scrollY);
    win.addEventListener("scroll", () => setScrollY(win.scrollY), { passive: true });
  }, []);
  // The frame can finish loading before React hydrates and misses onLoad.
  useEffect(() => {
    const doc = frame.current?.contentDocument;
    if (doc?.readyState === "complete" && doc.URL !== "about:blank") onLoad();
  }, [onLoad, device, key, path]);
  const pins = feedback.filter((item) => item.spot && item.spot.width === width);

  return (
    <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_1px_2px_rgb(15_23_42/0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-3 py-2.5 sm:px-4">
        <div
          className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5"
          role="group"
          aria-label="Screen size"
        >
          {DEVICES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onMarking(false);
                setLoaded(false);
                setDevice(item.id);
              }}
              aria-pressed={device === item.id}
              title={`${item.label} (${item.width}px)`}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[0.8rem] font-semibold",
                device === item.id
                  ? "bg-white text-brand-ink shadow-sm"
                  : "text-slate-500 hover:text-brand-ink",
              )}
            >
              <item.icon className="size-3.5" />
              <span className="hidden sm:inline">{item.label}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 text-xs text-slate-500">
          <span className="hidden px-1 tabular-nums md:inline">
            {width}px{scale < 1 ? ` · ${Math.round(scale * 100)}%` : ""}
          </span>
          <button
            type="button"
            onClick={() => onMarking(!marking)}
            aria-pressed={marking}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-semibold",
              marking ? "bg-navy-deep text-white" : "text-brand hover:bg-mist-soft",
            )}
          >
            <Crop className="size-3.5" /> {marking ? "Cancel" : "Mark an edit"}
          </button>
          <button
            type="button"
            onClick={() => {
              setLoaded(false);
              setKey((value) => value + 1);
            }}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 font-semibold text-slate-600 hover:bg-slate-100"
            title="Reload"
          >
            <RotateCw className="size-3.5" />
            <span className="sr-only sm:not-sr-only">Reload</span>
          </button>
          <a
            href={path}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 font-semibold text-slate-600 hover:bg-slate-100"
            title="Open in a new tab"
          >
            <ExternalLink className="size-3.5" />
            <span className="sr-only sm:not-sr-only">Open</span>
          </a>
        </div>
      </div>
      <div ref={box} className="bg-[linear-gradient(180deg,#eef1f7,#e6eaf3)] p-0">
        <div
          className="relative mx-auto overflow-hidden bg-white"
          style={{ width: width * scale, height }}
        >
          <iframe
            ref={frame}
            key={`${path}-${device}-${key}`}
            src={path}
            title={`Live preview of ${path}`}
            onLoad={onLoad}
            className="origin-top-left border-0 bg-white"
            style={{ width, height: height / scale, transform: `scale(${scale})` }}
          />
          {/* Edits already marked here (at this screen size). */}
          {loaded && !marking
            ? pins.map((item) => {
                const spot = item.spot!;
                const top = (spot.y - scrollY) * scale;
                const boxHeight = spot.h * scale;
                if (top + boxHeight < 0 || top > height) return null;
                return (
                  <div
                    key={item.id}
                    className={cn(
                      "pointer-events-none absolute rounded-[3px] border-2 border-dashed",
                      item.status === "open" ? "border-safety-red" : "border-emerald-500",
                    )}
                    style={{
                      left: spot.x * scale,
                      top,
                      width: spot.w * scale,
                      height: boxHeight,
                    }}
                  >
                    <span
                      className={cn(
                        "absolute -left-2 -top-2.5 rounded-full px-1.5 py-0.5 text-[0.65rem] font-bold text-white shadow",
                        item.status === "open" ? "bg-safety-red" : "bg-emerald-600",
                      )}
                    >
                      {feedbackRef(item.number)}
                    </span>
                  </div>
                );
              })
            : null}
          {marking ? (
            <MarkupLayer
              frame={frame.current}
              scale={scale}
              device={device}
              path={path}
              onDone={() => onMarking(false)}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- Text -- */

function TextTab({
  scan,
  query,
  feedback,
}: {
  scan: PageScan;
  query?: string | undefined;
  feedback: ReviewFeedback[];
}) {
  const compose = useComposer();
  return (
    <TextDocument
      sections={scan.sections}
      feedback={feedback}
      query={query}
      onComment={(quote) => compose({ path: scan.path, kind: "change", quote })}
    />
  );
}

/* -------------------------------------------------------------- Media -- */

function MediaTab({ scan }: { scan: PageScan }) {
  const groups = [
    { id: "photo", label: "Photos" },
    { id: "logo", label: "Logos & badges" },
    { id: "icon", label: "Icons & graphics" },
  ] as const;
  return (
    <div className="space-y-6">
      {scan.videos.length ? (
        <div>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-[0.12em] text-slate-600">
            Video
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {scan.videos.map((video) => (
              <figure
                key={video.src}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <video
                  src={video.src}
                  poster={video.poster}
                  controls
                  muted
                  playsInline
                  preload="none"
                  className="aspect-video w-full bg-black"
                />
                <figcaption className="px-3 py-2 font-mono text-xs text-slate-500">
                  {video.src}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      ) : null}
      {groups.map((group) => {
        const items = scan.images.filter((image) => image.kind === group.id);
        if (!items.length) return null;
        return (
          <div key={group.id}>
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-[0.12em] text-slate-600">
              {group.label} <span className="text-slate-400">({items.length})</span>
            </h3>
            <ImageGrid images={items} path={scan.path} />
          </div>
        );
      })}
      {!scan.images.length && !scan.videos.length ? (
        <p className="text-sm text-slate-500">This page has no images.</p>
      ) : null}
    </div>
  );
}

export function ImageGrid({
  images,
  path,
}: {
  images: { src: string; alt: string; kind: string; context?: string; pages?: string[] }[];
  /** Where feedback on an image is filed ("site" for the media library). */
  path: string;
}) {
  const compose = useComposer();
  const [open, setOpen] = useState<string | null>(null);
  const current = images.find((image) => image.src === open);
  const fileOf = (src: string) => src.split("/").pop()?.split("?")[0] ?? src;
  const comment = (image: { src: string; alt: string }) =>
    compose({
      path,
      kind: "change",
      quote: `Image: ${fileOf(image.src)}${image.alt ? ` (“${image.alt}”)` : ""}`,
      placeholder: "e.g. Use a different photo here, or update the description.",
    });
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        {images.map((image, index) => (
          <figure
            key={`${image.src}-${index}`}
            className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
          >
            <button
              type="button"
              onClick={() => setOpen(image.src)}
              className={cn(
                "block w-full",
                image.kind === "photo"
                  ? "bg-slate-100"
                  : "bg-[repeating-conic-gradient(#f1f5f9_0_25%,#fff_0_50%)] bg-[length:16px_16px]",
              )}
              aria-label={`Enlarge ${image.alt || fileOf(image.src)}`}
            >
              <img
                src={image.src}
                alt=""
                loading="lazy"
                className={cn(
                  "aspect-[4/3] w-full",
                  image.kind === "photo" ? "object-cover" : "object-contain p-4",
                )}
              />
            </button>
            <figcaption className="flex flex-1 flex-col gap-1 px-3 py-2.5">
              <p
                className={cn(
                  "text-[0.8rem] leading-snug",
                  image.alt ? "text-slate-700" : "italic text-slate-400",
                )}
              >
                {image.alt || (image.kind === "photo" ? "No description (alt text)" : "Decorative")}
              </p>
              <p className="truncate font-mono text-[0.68rem] text-slate-400" title={image.src}>
                {fileOf(image.src)}
              </p>
              {image.pages ? (
                <p className="text-[0.7rem] text-slate-500">
                  Used on {image.pages.length} {image.pages.length === 1 ? "page" : "pages"}
                </p>
              ) : null}
              <button
                type="button"
                onClick={() => comment(image)}
                className="mt-auto inline-flex items-center gap-1 self-start pt-1 text-[0.75rem] font-semibold text-brand hover:underline"
              >
                <MessageSquarePlus className="size-3.5" /> Comment
              </button>
            </figcaption>
          </figure>
        ))}
      </div>
      {current ? (
        <div
          className="fixed inset-0 z-[90] grid place-items-center bg-navy-deep/85 p-4 backdrop-blur-sm"
          onClick={() => setOpen(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Image"
        >
          <figure
            className="max-h-full max-w-5xl overflow-auto rounded-xl bg-white"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={current.src}
              alt={current.alt}
              className="max-h-[75vh] w-auto object-contain"
            />
            <figcaption className="space-y-1 p-4 text-sm">
              <p className="text-slate-800">{current.alt || "No description (alt text)"}</p>
              <p className="font-mono text-xs text-slate-500">{current.src}</p>
              {current.pages ? (
                <p className="text-xs text-slate-500">Used on: {current.pages.join(", ")}</p>
              ) : null}
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(null);
                    comment(current);
                  }}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-brand"
                >
                  Comment on this image
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(null)}
                  className="rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Close
                </button>
              </div>
            </figcaption>
          </figure>
        </div>
      ) : null}
    </>
  );
}

/* -------------------------------------------------------------- Links -- */

const KIND_LABEL = {
  page: "Pages on this site",
  section: "Jump to a section",
  external: "Other websites",
  phone: "Phone calls",
  email: "Emails",
  file: "File downloads",
} as const;

function LinksTab({ scan, onOpenPage }: { scan: PageScan; onOpenPage: (path: string) => void }) {
  const unique = useMemo(() => {
    const map = new Map<string, { text: Set<string>; kind: keyof typeof KIND_LABEL }>();
    for (const link of scan.links) {
      if (link.href.startsWith("mailto:?")) continue;
      const entry = map.get(link.href) ?? { text: new Set<string>(), kind: link.kind };
      entry.text.add(link.text);
      map.set(link.href, entry);
    }
    return [...map.entries()];
  }, [scan.links]);
  const order: (keyof typeof KIND_LABEL)[] = [
    "phone",
    "email",
    "page",
    "external",
    "section",
    "file",
  ];
  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-600">
        Every link in this page’s content. Click a page link to review that page; open the others to
        make sure they go to the right place.
      </p>
      {order.map((kind) => {
        const rows = unique.filter(([, entry]) => entry.kind === kind);
        if (!rows.length) return null;
        return (
          <div key={kind} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <p className="border-b border-slate-100 bg-slate-50/80 px-4 py-2.5 text-[0.78rem] font-semibold uppercase tracking-[0.12em] text-slate-600">
              {KIND_LABEL[kind]} <span className="text-slate-400">({rows.length})</span>
            </p>
            <ul className="divide-y divide-slate-100">
              {rows.map(([href, entry]) => {
                const internal = kind === "page" && href.startsWith("/");
                return (
                  <li
                    key={href}
                    className="grid gap-1 px-4 py-2.5 text-sm sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:gap-4"
                  >
                    <span className="text-slate-800">{[...entry.text].join(" · ")}</span>
                    {internal ? (
                      <button
                        type="button"
                        onClick={() => onOpenPage(href.split("#")[0]!.split("?")[0]!)}
                        className="truncate text-left font-mono text-[0.78rem] text-brand hover:underline"
                      >
                        {href}
                      </button>
                    ) : (
                      <a
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        className="truncate font-mono text-[0.78rem] text-brand hover:underline"
                      >
                        {href.replace(/^tel:|^mailto:/, "")}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------- Search -- */

function SearchTab({ scan, path }: { scan: PageScan; path: string }) {
  const compose = useComposer();
  const { meta } = scan;
  const count = (value: string, min: number, max: number) => (
    <span
      className={cn(
        "text-xs font-medium",
        value.length < min || value.length > max ? "text-amber-700" : "text-emerald-700",
      )}
    >
      {value.length} characters (ideal {min}–{max})
    </span>
  );
  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <div className="space-y-5">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-slate-500">
            How it appears on Google
          </p>
          <div className="mt-3 rounded-lg border border-slate-100 p-4">
            <p className="text-[0.8rem] text-slate-600">
              {SITE} {path === "/" ? "" : `› ${path.slice(1).split("/").join(" › ")}`}
            </p>
            <p className="mt-0.5 text-[1.15rem] leading-snug text-[#1a0dab]">{meta.title}</p>
            <p className="mt-1 text-[0.86rem] leading-snug text-slate-600">{meta.description}</p>
          </div>
          <button
            type="button"
            onClick={() =>
              compose({
                path,
                kind: "change",
                quote: `Google listing: ${meta.title} — ${meta.description}`,
                placeholder: "e.g. Mention our Anaheim headquarters in the description.",
              })
            }
            className="mt-3 inline-flex items-center gap-1 text-[0.8rem] font-semibold text-brand hover:underline"
          >
            <MessageSquarePlus className="size-4" /> Comment on the Google listing
          </button>
        </div>
        <dl className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 text-sm">
          <div>
            <dt className="font-semibold text-slate-800">Page title</dt>
            <dd className="mt-0.5 text-slate-700">{meta.title}</dd>
            <dd>{count(meta.title, 30, 60)}</dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-800">Description</dt>
            <dd className="mt-0.5 text-slate-700">{meta.description}</dd>
            <dd>{count(meta.description, 110, 160)}</dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-800">Search engines</dt>
            <dd className="mt-0.5 text-slate-700">
              {meta.robots.startsWith("noindex")
                ? "Hidden from search results"
                : "Shown in search results"}
            </dd>
          </div>
          {meta.schema.length ? (
            <div>
              <dt className="font-semibold text-slate-800">Structured data for Google</dt>
              <dd className="mt-1 flex flex-wrap gap-1">
                {meta.schema.map((type) => (
                  <span
                    key={type}
                    className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.7rem] text-slate-600"
                  >
                    {type}
                  </span>
                ))}
              </dd>
            </div>
          ) : null}
        </dl>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-slate-500">
          When this link is shared (LinkedIn, Facebook, X, texts)
        </p>
        <div className="mt-3 overflow-hidden rounded-lg border border-slate-200">
          {meta.ogImage ? (
            <img
              src={meta.ogImage}
              alt={meta.ogAlt}
              className="aspect-[1.91/1] w-full object-cover"
            />
          ) : null}
          <div className="border-t border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-[0.72rem] uppercase text-slate-500">{SITE}</p>
            <p className="mt-0.5 font-semibold leading-snug text-slate-900">{meta.title}</p>
            <p className="mt-0.5 line-clamp-2 text-[0.82rem] text-slate-600">{meta.description}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            compose({
              path,
              kind: "change",
              quote: `Share image: ${meta.ogImage.split("?")[0]}`,
              placeholder: "e.g. Use a different photo on this share image.",
            })
          }
          className="mt-3 inline-flex items-center gap-1 text-[0.8rem] font-semibold text-brand hover:underline"
        >
          <MessageSquarePlus className="size-4" /> Comment on the share image
        </button>
      </div>
    </div>
  );
}

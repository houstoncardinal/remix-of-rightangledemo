import { Download, Inbox, Mail, Phone, Search, ShieldAlert, Siren, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import {
  SUBMISSION_STATUSES,
  SUBMISSION_TAGS,
  csvEscape,
  submissionRef,
  type Submission,
  type SubmissionStatus,
  type SubmissionTag,
} from "@/data/admin";
import { cn } from "@/lib/utils";
import {
  Button,
  Empty,
  Field,
  Loading,
  PageHeader,
  Pill,
  Segmented,
  inputClass,
  timeAgo,
  useAdminData,
  useDeleteSubmission,
  useUpdateSubmission,
  type PillTone,
} from "./kit";

const statusTone: Record<SubmissionStatus, PillTone> = {
  new: "blue",
  in_progress: "amber",
  closed: "slate",
};
const statusLabel = (status: SubmissionStatus) =>
  SUBMISSION_STATUSES.find((s) => s.id === status)?.label ?? status;
const fullName = (item: Submission) => `${item.fields.firstName} ${item.fields.lastName}`.trim();

const tagTone: Record<SubmissionTag, PillTone> = {
  emergency: "red",
  partner: "green",
  government: "brand",
  repeat: "slate",
};

const reference = (item: Submission) => (item.number ? submissionRef(item.number) : "");

/** "Riverside, CA" / "Riverside, CA, US" from the stored visit details. */
const placeOf = (item: Submission) => {
  const c = item.context;
  if (!c) return "";
  return [c.city, c.region, c.country && c.country !== "US" ? c.country : ""]
    .filter(Boolean)
    .join(", ");
};

/** "Desktop · Chrome · Windows" */
const deviceLine = (item: Submission) =>
  [item.context?.device, item.context?.browser, item.context?.os].filter(Boolean).join(" · ");

const duration = (seconds?: number) =>
  seconds === undefined
    ? ""
    : seconds < 60
      ? `${seconds} sec`
      : `${Math.floor(seconds / 60)} min ${seconds % 60 ? `${seconds % 60} sec` : ""}`.trim();

function Tags({ item }: { item: Submission }) {
  if (!item.tags?.length) return null;
  return (
    <span className="flex flex-wrap gap-1">
      {item.tags.map((tag) => (
        <Pill key={tag} tone={tagTone[tag]}>
          {tag === "emergency" ? <Siren className="size-3" aria-hidden="true" /> : null}
          {SUBMISSION_TAGS[tag]}
        </Pill>
      ))}
    </span>
  );
}

type View = "all" | SubmissionStatus | "emergency" | "spam";

export function RequestsScreen() {
  const { data, isLoading } = useAdminData();
  const update = useUpdateSubmission();
  const remove = useDeleteSubmission();
  const [view, setView] = useState<View>("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.submissions ?? []).filter((item) => {
      if (view === "spam" ? !item.spam : item.spam) return false;
      if (view === "emergency" && !item.tags?.includes("emergency")) return false;
      if (view !== "all" && view !== "spam" && view !== "emergency" && item.status !== view)
        return false;
      if (!q) return true;
      const haystack = [
        ...Object.values(item.fields),
        reference(item),
        ...(item.tags ?? []).map((tag) => SUBMISSION_TAGS[tag]),
        item.page ?? "",
        item.context?.source ?? "",
        placeOf(item),
        item.notes,
      ];
      return haystack.join(" ").toLowerCase().includes(q);
    });
  }, [data?.submissions, view, query]);

  if (isLoading || !data) return <Loading />;
  const selected = data.submissions.find((item) => item.id === openId);
  const count = (status: SubmissionStatus) =>
    data.submissions.filter((s) => !s.spam && s.status === status).length;
  const emergencies = data.submissions.filter(
    (s) => !s.spam && s.status !== "closed" && s.tags?.includes("emergency"),
  ).length;

  const exportCsv = () => {
    const header = [
      "Reference",
      "Received",
      "Status",
      "Tags",
      "First name",
      "Last name",
      "Email",
      "Phone",
      "Business",
      "Location",
      "Interested in",
      "Timeline",
      "Message",
      "Notes",
      "Sent from page",
      "Visit source",
      "Campaign",
      "Landing page",
      "Device",
      "Visitor location",
      "Time to complete",
    ];
    const lines = rows.map((item) => [
      reference(item),
      new Date(item.createdAt).toLocaleString(),
      statusLabel(item.status),
      (item.tags ?? []).map((tag) => SUBMISSION_TAGS[tag]).join("; "),
      item.fields.firstName,
      item.fields.lastName,
      item.fields.email,
      item.fields.phone,
      item.fields.business,
      item.fields.location ?? "",
      item.fields.interest,
      item.fields.timeline ?? "",
      item.fields.message,
      item.notes,
      item.page ?? "",
      item.context?.source ?? "",
      item.context?.campaign ?? "",
      item.context?.landing ?? "",
      deviceLine(item),
      placeOf(item),
      duration(item.context?.seconds),
    ]);
    const csv = [header, ...lines].map((line) => line.map(csvEscape).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    Object.assign(document.createElement("a"), {
      href: url,
      download: `ras-form-submissions-${new Date().toISOString().slice(0, 10)}.csv`,
    }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHeader
        title="Form submissions"
        description="Every message sent through the website’s Contact form, with a reference number, smart tags and how the visitor found you. Track each one from new to closed and keep notes for your team."
        actions={
          <Button variant="secondary" onClick={exportCsv} disabled={!rows.length}>
            <Download className="size-4" /> Export CSV
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Segmented
          label="Filter by status"
          value={view}
          onChange={setView}
          options={[
            { value: "all", label: `All (${data.submissions.filter((s) => !s.spam).length})` },
            { value: "new", label: `New (${count("new")})` },
            { value: "in_progress", label: `In progress (${count("in_progress")})` },
            { value: "closed", label: `Closed (${count("closed")})` },
            ...(emergencies
              ? [{ value: "emergency" as const, label: `Emergency (${emergencies})` }]
              : []),
            { value: "spam", label: "Spam" },
          ]}
        />
        <label className="relative w-full lg:w-80">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            className={cn(inputClass, "pl-9")}
            placeholder="Search name, company, reference, message…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgb(15_23_42/0.04)]">
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Contact</th>
                  <th className="px-5 py-3 font-medium">Interested in</th>
                  <th className="px-5 py-3 font-medium">Message</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => {
                      setOpenId(item.id);
                      if (!item.read) update.mutate({ id: item.id, read: true });
                    }}
                    className="cursor-pointer transition-colors hover:bg-slate-50"
                  >
                    <td className="px-5 py-3.5">
                      <span className="flex items-center gap-2">
                        {!item.read ? (
                          <span
                            className="size-2 shrink-0 rounded-full bg-brand"
                            aria-label="Unread"
                          />
                        ) : (
                          <span className="size-2 shrink-0" />
                        )}
                        <span>
                          <span
                            className={cn("block text-brand-ink", !item.read && "font-semibold")}
                          >
                            {fullName(item)}
                          </span>
                          <span className="block text-xs text-slate-500">
                            {item.fields.business || item.fields.email}
                            {reference(item) ? (
                              <span className="text-slate-400"> · {reference(item)}</span>
                            ) : null}
                          </span>
                        </span>
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      <span className="block">{item.fields.interest || "—"}</span>
                      {item.tags?.length ? (
                        <span className="mt-1.5 block">
                          <Tags item={item} />
                        </span>
                      ) : null}
                    </td>
                    <td className="max-w-sm px-5 py-3.5">
                      <span className="line-clamp-2 text-slate-600">
                        {item.fields.message || "—"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <Pill tone={statusTone[item.status]} dot>
                        {statusLabel(item.status)}
                      </Pill>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs text-slate-500">
                      {timeAgo(item.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6">
            <Empty
              title={view === "spam" ? "No spam caught" : "No requests here yet"}
              icon={<Inbox className="size-5" />}
            >
              {view === "spam"
                ? "Spam bots are filtered automatically."
                : view === "emergency"
                  ? "No open emergency requests."
                  : "Messages from the website’s Contact form appear here the moment they’re sent."}
            </Empty>
          </div>
        )}
      </div>

      {selected ? (
        <RequestPanel
          item={selected}
          onClose={() => setOpenId(null)}
          onDelete={() => {
            remove.mutate(selected.id);
            setOpenId(null);
          }}
        />
      ) : null}
    </div>
  );
}

function RequestPanel({
  item,
  onClose,
  onDelete,
}: {
  item: Submission;
  onClose: () => void;
  onDelete: () => void;
}) {
  const update = useUpdateSubmission();
  const [notes, setNotes] = useState(item.notes);
  useEffect(() => setNotes(item.notes), [item.id, item.notes]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const details: [string, string][] = [
    ["Email", item.fields.email],
    ["Phone", item.fields.phone],
    ["Business", item.fields.business],
    ["Project location", item.fields.location || "—"],
    ["Interested in", item.fields.interest],
    ["Timeline", item.fields.timeline || "—"],
    ["Reference", reference(item) || "—"],
    ["Received", new Date(item.createdAt).toLocaleString()],
  ];
  const c = item.context ?? {};
  const visit: [string, string][] = (
    [
      ["Sent from page", item.page ?? "/contact"],
      ["Found you via", c.source ?? ""],
      ["Campaign", c.campaign ?? ""],
      ["First page of visit", c.landing ?? ""],
      ["Pages viewed", c.pages ? String(c.pages) : ""],
      ["Time to complete", duration(c.seconds)],
      ["Device", deviceLine(item)],
      ["Visitor location", placeOf(item)],
    ] as [string, string][]
  ).filter(([, value]) => value);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Request from ${fullName(item)}`}
    >
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/30 backdrop-blur-[1px]"
        onClick={onClose}
        aria-label="Close"
      />
      <div className="relative flex h-full w-full max-w-xl flex-col bg-white shadow-2xl animate-in slide-in-from-right-8 duration-200">
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div>
            <Pill tone={statusTone[item.status]} dot>
              {statusLabel(item.status)}
            </Pill>
            <h2 className="mt-2 text-xl font-semibold text-brand-ink">{fullName(item)}</h2>
            <p className="text-sm text-slate-500">
              {item.fields.business || "No company provided"}
            </p>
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

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {item.spam && item.spamReason ? (
            <p className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900">
              <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              Caught by the spam filter: {item.spamReason.toLowerCase()}.
            </p>
          ) : null}
          {item.tags?.length ? <Tags item={item} /> : null}
          <div className="flex flex-wrap gap-2">
            {item.fields.email ? (
              <a
                href={`mailto:${item.fields.email}?subject=${encodeURIComponent(`Re: your request to Right Angle Solutions${reference(item) ? ` (${reference(item)})` : ""}`)}`}
                className="inline-flex items-center gap-2 rounded-lg bg-brand px-3.5 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-hover"
              >
                <Mail className="size-4" /> Reply by email
              </a>
            ) : null}
            {item.fields.phone ? (
              <a
                href={`tel:${item.fields.phone.replace(/[^\d+]/g, "")}`}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
              >
                <Phone className="size-4" /> Call {item.fields.phone}
              </a>
            ) : null}
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
            <p className="text-xs font-medium text-slate-500">Message</p>
            <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
              {item.fields.message || "—"}
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
            {details.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs font-medium text-slate-500">{label}</dt>
                <dd className="mt-0.5 break-words text-sm text-slate-800">{value || "—"}</dd>
              </div>
            ))}
          </dl>

          {visit.length ? (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Visit details
              </p>
              <dl className="mt-2 grid grid-cols-2 gap-x-6 gap-y-3 rounded-lg border border-slate-200 p-4">
                {visit.map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs font-medium text-slate-500">{label}</dt>
                    <dd className="mt-0.5 break-words text-sm text-slate-800">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-1.5 text-xs text-slate-400">
                Collected without cookies. Location is city-level; no IP address is stored.
              </p>
            </div>
          ) : null}

          <Field label="Status">
            <Segmented
              label="Status"
              value={item.status}
              onChange={(status) => update.mutate({ id: item.id, status })}
              options={SUBMISSION_STATUSES.map((s) => ({ value: s.id, label: s.label }))}
            />
          </Field>

          <Field label="Internal notes" hint="Only visible in this portal.">
            <textarea
              rows={4}
              className={inputClass}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Called back 12/21 — site walk scheduled for Tuesday."
            />
          </Field>
          <Button
            variant="secondary"
            disabled={notes === item.notes}
            onClick={() => update.mutate({ id: item.id, notes })}
          >
            Save notes
          </Button>
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-slate-200 px-6 py-4">
          <Button variant="ghost" onClick={() => update.mutate({ id: item.id, spam: !item.spam })}>
            <ShieldAlert className="size-4" /> {item.spam ? "Not spam" : "Mark as spam"}
          </Button>
          <Button
            variant="danger"
            onClick={() => window.confirm("Delete this request permanently?") && onDelete()}
          >
            <Trash2 className="size-4" /> Delete
          </Button>
        </footer>
      </div>
    </div>
  );
}

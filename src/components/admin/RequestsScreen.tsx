import { Download, Inbox, Mail, Phone, Search, ShieldAlert, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import {
  SUBMISSION_STATUSES,
  csvEscape,
  type Submission,
  type SubmissionStatus,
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

type View = "all" | SubmissionStatus | "spam";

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
      if (view !== "all" && view !== "spam" && item.status !== view) return false;
      return !q || Object.values(item.fields).join(" ").toLowerCase().includes(q);
    });
  }, [data?.submissions, view, query]);

  if (isLoading || !data) return <Loading />;
  const selected = data.submissions.find((item) => item.id === openId);
  const count = (status: SubmissionStatus) =>
    data.submissions.filter((s) => !s.spam && s.status === status).length;

  const exportCsv = () => {
    const header = [
      "Received",
      "Status",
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
    ];
    const lines = rows.map((item) => [
      new Date(item.createdAt).toLocaleString(),
      statusLabel(item.status),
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
    ]);
    const csv = [header, ...lines].map((line) => line.map(csvEscape).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    Object.assign(document.createElement("a"), {
      href: url,
      download: `ras-website-requests-${new Date().toISOString().slice(0, 10)}.csv`,
    }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHeader
        title="Website requests"
        description="Every message sent through the Contact page. Track each one from new to closed and keep notes for your team."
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
            { value: "spam", label: "Spam" },
          ]}
        />
        <label className="relative w-full lg:w-80">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            className={cn(inputClass, "pl-9")}
            placeholder="Search name, company, message…"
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
                          </span>
                        </span>
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{item.fields.interest || "—"}</td>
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
                : "Messages from the website’s Contact page appear here the moment they’re sent."}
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
    ["Sent from", item.page ?? "/contact"],
    ["Received", new Date(item.createdAt).toLocaleString()],
  ];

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
          <div className="flex flex-wrap gap-2">
            {item.fields.email ? (
              <a
                href={`mailto:${item.fields.email}?subject=${encodeURIComponent("Re: your request to Right Angle Solutions")}`}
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

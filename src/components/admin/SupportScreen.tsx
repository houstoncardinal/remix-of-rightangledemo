import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, LifeBuoy, MessageSquare, Plus, Send, Trash2, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import {
  PORTAL_OWNER,
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  ticketRef,
  type Ticket,
  type TicketCategory,
  type TicketPriority,
  type TicketStatus,
} from "@/data/admin";
import { createTicket } from "@/lib/admin-api";
import { notifyByEmail } from "@/lib/notify";
import { cn } from "@/lib/utils";
import {
  Button,
  Empty,
  Field,
  Loading,
  PageHeader,
  Panel,
  Pill,
  Segmented,
  inputClass,
  timeAgo,
  useAdminData,
  useDeleteTicket,
  useUpdateTicket,
  type PillTone,
} from "./kit";

const statusTone: Record<TicketStatus, PillTone> = {
  open: "blue",
  in_progress: "amber",
  resolved: "green",
};
const priorityTone: Record<TicketPriority, PillTone> = {
  low: "slate",
  normal: "brand",
  high: "amber",
  urgent: "red",
};
const statusLabel = (id: TicketStatus) => TICKET_STATUSES.find((s) => s.id === id)?.label ?? id;
const priorityLabel = (id: TicketPriority) =>
  TICKET_PRIORITIES.find((p) => p.id === id)?.label ?? id;

const NAME_KEY = "ras-portal-name";
const EMAIL_KEY = "ras-portal-email";
const remembered = (key: string, fallback: string) => {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
};

export function SupportScreen({
  page,
  subject,
}: {
  page?: string | undefined;
  subject?: string | undefined;
}) {
  const { data, isLoading } = useAdminData();
  const [filter, setFilter] = useState<"active" | "resolved">("active");
  const [openId, setOpenId] = useState<string | null>(null);
  const [composing, setComposing] = useState(Boolean(page || subject));
  if (isLoading || !data) return <Loading />;

  const active = data.tickets.filter((t) => t.status !== "resolved");
  const resolved = data.tickets.filter((t) => t.status === "resolved");
  const list = filter === "active" ? active : resolved;
  const selected = data.tickets.find((t) => t.id === openId);

  return (
    <div>
      <PageHeader
        title="Support"
        description="Need a change to the website or found something broken? Send a ticket straight to your web team and follow it here."
        actions={
          <Button onClick={() => setComposing(true)}>
            <Plus className="size-4" /> New ticket
          </Button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-6">
          {composing ? (
            <NewTicket
              initialPage={page ?? ""}
              initialSubject={subject ?? ""}
              onCancel={() => setComposing(false)}
              onCreated={(ticket) => {
                setComposing(false);
                setOpenId(ticket.id);
              }}
            />
          ) : null}

          <Panel
            title="Your tickets"
            flush
            action={
              <Segmented
                label="Ticket filter"
                value={filter}
                onChange={setFilter}
                options={[
                  { value: "active", label: `Active (${active.length})` },
                  { value: "resolved", label: `Resolved (${resolved.length})` },
                ]}
              />
            }
          >
            {list.length ? (
              <ul className="divide-y divide-slate-100">
                {list.map((ticket) => (
                  <li key={ticket.id}>
                    <button
                      type="button"
                      onClick={() => setOpenId(ticket.id)}
                      className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50"
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-mist-soft text-brand">
                        <MessageSquare className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="text-xs font-medium text-slate-400">
                            {ticketRef(ticket.number)}
                          </span>
                          <span className="truncate font-medium text-brand-ink">
                            {ticket.subject}
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-slate-500">
                          {ticket.category} · opened {timeAgo(ticket.createdAt)} ·{" "}
                          {ticket.replies.length} repl{ticket.replies.length === 1 ? "y" : "ies"}
                        </span>
                      </span>
                      <Pill tone={priorityTone[ticket.priority]}>
                        {priorityLabel(ticket.priority)}
                      </Pill>
                      <Pill tone={statusTone[ticket.status]} dot>
                        {statusLabel(ticket.status)}
                      </Pill>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-6">
                <Empty
                  title={filter === "active" ? "No open tickets" : "No resolved tickets yet"}
                  icon={<LifeBuoy className="size-5" />}
                >
                  {filter === "active"
                    ? "Everything’s running smoothly. Create a ticket whenever you need a hand."
                    : "Resolved tickets are kept here for reference."}
                </Empty>
              </div>
            )}
          </Panel>
        </div>

        <aside className="space-y-6">
          <Panel title="How support works">
            <ol className="space-y-4 text-sm">
              {[
                [
                  "Submit a ticket",
                  "Describe what you need and which page it’s on. Screenshots or links help.",
                ],
                [
                  "We’re notified instantly",
                  "Your web team receives the ticket by email with its reference number.",
                ],
                [
                  "Track progress here",
                  "Status updates and replies appear on the ticket. Reply anytime.",
                ],
              ].map(([title, body], index) => (
                <li key={title} className="flex gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand text-xs font-semibold text-white">
                    {index + 1}
                  </span>
                  <span>
                    <span className="block font-medium text-brand-ink">{title}</span>
                    <span className="text-slate-500">{body}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Panel>
          <Panel title="Response times">
            <ul className="space-y-2.5 text-sm">
              {TICKET_PRIORITIES.map((priority) => (
                <li key={priority.id} className="flex items-center justify-between gap-3">
                  <Pill tone={priorityTone[priority.id]}>{priority.label}</Pill>
                  <span className="text-right text-slate-500">{priority.hint}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </aside>
      </div>

      {selected ? <TicketPanel ticket={selected} onClose={() => setOpenId(null)} /> : null}
    </div>
  );
}

function NewTicket({
  initialPage,
  initialSubject,
  onCancel,
  onCreated,
}: {
  initialPage: string;
  initialSubject: string;
  onCancel: () => void;
  onCreated: (ticket: Ticket) => void;
}) {
  const client = useQueryClient();
  const [form, setForm] = useState({
    subject: initialSubject,
    category: "Content update" as TicketCategory,
    priority: "normal" as TicketPriority,
    page: initialPage,
    description: "",
    name: "",
    email: "",
  });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    setForm((current) => ({
      ...current,
      name: remembered(NAME_KEY, PORTAL_OWNER.name),
      email: remembered(EMAIL_KEY, PORTAL_OWNER.email),
    }));
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSending(true);
    setError("");
    try {
      const ticket = await createTicket({ data: form });
      try {
        localStorage.setItem(NAME_KEY, form.name);
        localStorage.setItem(EMAIL_KEY, form.email);
      } catch {
        /* optional convenience */
      }
      void notifyByEmail("support-ticket", {
        ticket: ticketRef(ticket.number),
        subject: form.subject,
        category: form.category,
        priority: form.priority,
        page: form.page,
        name: form.name,
        email: form.email,
        description: form.description,
        dashboard: `${window.location.origin}/admin/support`,
      });
      await client.invalidateQueries({ queryKey: ["admin-data"] });
      onCreated(ticket);
    } catch {
      setError("The ticket couldn’t be sent. Check the required fields and try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <Panel
      title="New support ticket"
      subtitle="Goes straight to your web team"
      action={
        <Button variant="ghost" size="sm" onClick={onCancel}>
          <X className="size-4" /> Cancel
        </Button>
      }
    >
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="Subject" className="sm:col-span-2">
          <input
            required
            minLength={3}
            maxLength={160}
            className={inputClass}
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="e.g. Update the office phone number in the footer"
          />
        </Field>
        <Field label="Category">
          <select
            className={inputClass}
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value as TicketCategory })}
          >
            {TICKET_CATEGORIES.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </Field>
        <Field label="Priority">
          <select
            className={inputClass}
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value as TicketPriority })}
          >
            {TICKET_PRIORITIES.map((priority) => (
              <option key={priority.id} value={priority.id}>
                {priority.label} — {priority.hint}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label="Page (optional)"
          className="sm:col-span-2"
          hint="The page address, e.g. /contact or /divisions/safety"
        >
          <input
            className={inputClass}
            value={form.page}
            onChange={(e) => setForm({ ...form, page: e.target.value })}
            placeholder="/contact"
          />
        </Field>
        <Field label="Details" className="sm:col-span-2">
          <textarea
            required
            minLength={5}
            rows={5}
            className={inputClass}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="What should change? Include new wording, links to photos, or steps to reproduce a problem."
          />
        </Field>
        <Field label="Your name">
          <input
            required
            className={inputClass}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </Field>
        <Field label="Your email" hint="Replies and updates go here.">
          <input
            required
            type="email"
            className={inputClass}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </Field>
        {error ? <p className="text-sm text-rose-700 sm:col-span-2">{error}</p> : null}
        <div className="flex justify-end gap-2 sm:col-span-2">
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={sending}>
            <Send className="size-4" /> {sending ? "Sending…" : "Submit ticket"}
          </Button>
        </div>
      </form>
    </Panel>
  );
}

function TicketPanel({ ticket, onClose }: { ticket: Ticket; onClose: () => void }) {
  const update = useUpdateTicket();
  const remove = useDeleteTicket();
  const [reply, setReply] = useState("");
  const [author, setAuthor] = useState("");
  useEffect(() => setAuthor(remembered(NAME_KEY, PORTAL_OWNER.name)), []);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const thread = [
    { id: "original", at: ticket.createdAt, author: ticket.name, text: ticket.description },
    ...ticket.replies,
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Ticket ${ticketRef(ticket.number)}`}
    >
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/30 backdrop-blur-[1px]"
        onClick={onClose}
        aria-label="Close"
      />
      <div className="relative flex h-full w-full max-w-xl flex-col bg-white shadow-2xl animate-in slide-in-from-right-8 duration-200">
        <header className="border-b border-slate-200 px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-400">
                {ticketRef(ticket.number)} · {ticket.category}
              </p>
              <h2 className="mt-1 text-xl font-semibold text-brand-ink">{ticket.subject}</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              aria-label="Close"
            >
              <X className="size-5" />
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Pill tone={priorityTone[ticket.priority]}>
              {priorityLabel(ticket.priority)} priority
            </Pill>
            {ticket.page ? (
              <a
                href={ticket.page}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-medium text-brand hover:underline"
              >
                {ticket.page} ↗
              </a>
            ) : null}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <Segmented
              label="Ticket status"
              value={ticket.status}
              onChange={(status) => update.mutate({ id: ticket.id, status })}
              options={TICKET_STATUSES.map((s) => ({ value: s.id, label: s.label }))}
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (
                  window.confirm(`Delete ticket ${ticketRef(ticket.number)}? This can’t be undone.`)
                ) {
                  remove.mutate(ticket.id);
                  onClose();
                }
              }}
            >
              <Trash2 className="size-3.5" /> Delete
            </Button>
          </div>
        </header>

        <ol className="flex-1 space-y-4 overflow-y-auto bg-slate-50/60 px-6 py-5">
          {thread.map((entry, index) => (
            <li
              key={`${entry.id}-${index}`}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgb(15_23_42/0.04)]"
            >
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="flex items-center gap-2 font-medium text-brand-ink">
                  <span className="grid size-6 place-items-center rounded-full bg-brand text-[0.65rem] font-semibold text-white">
                    {entry.author
                      .split(" ")
                      .map((p) => p[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </span>
                  {entry.author}
                </span>
                <span className="text-slate-400">{new Date(entry.at).toLocaleString()}</span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                {entry.text}
              </p>
            </li>
          ))}
          {ticket.status === "resolved" ? (
            <li className="flex items-center justify-center gap-2 py-2 text-sm text-emerald-700">
              <CheckCircle2 className="size-4" /> Marked resolved
            </li>
          ) : null}
        </ol>

        <form
          className="space-y-2 border-t border-slate-200 px-6 py-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (!reply.trim() || !author.trim()) return;
            update.mutate({ id: ticket.id, reply: { author: author.trim(), text: reply.trim() } });
            setReply("");
          }}
        >
          <textarea
            rows={3}
            className={inputClass}
            placeholder="Write a reply…"
            value={reply}
            onChange={(e) => setReply(e.target.value)}
          />
          <div className="flex items-center justify-between gap-3">
            <input
              className={cn(inputClass, "w-48 py-1.5 text-xs")}
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              aria-label="Reply as"
              placeholder="Your name"
            />
            <Button type="submit" disabled={!reply.trim()}>
              <Send className="size-4" /> Send reply
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

/**
 * /admin › Support: tickets from RAS to the web team. An inbox (left) and the
 * selected ticket (right) fit on one screen; new tickets are emailed to the
 * support address and every reply emails the other side.
 */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlarmClock,
  ArrowLeft,
  CheckCircle2,
  CircleDot,
  Clock3,
  ExternalLink,
  FileText,
  Inbox,
  LifeBuoy,
  Loader2,
  Mail,
  MailCheck,
  MailWarning,
  Paperclip,
  Plus,
  Search,
  Send,
  Settings2,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  ticketDue,
  ticketRef,
  type Ticket,
  type TicketCategory,
  type TicketFile,
  type TicketPriority,
  type TicketSide,
  type TicketStatus,
} from "@/data/admin";
import { notifyByEmail } from "@/lib/notify";
import {
  createTicket,
  getSupportSettings,
  saveSupportSettings,
  sendSupportTestEmail,
  uploadSupportFile,
} from "@/lib/support-api";
import { cn } from "@/lib/utils";
import {
  Button,
  Drawer,
  Empty,
  Field,
  Fill,
  Kpi,
  KpiRow,
  Loading,
  PageHeader,
  Panel,
  Pill,
  Screen,
  Segmented,
  inputClass,
  timeAgo,
  useAdminData,
  useDeleteTicket,
  useUpdateTicket,
  type PillTone,
} from "./kit";
import { sitePages } from "./WebsiteScreen";

const statusTone: Record<TicketStatus, PillTone> = {
  open: "blue",
  in_progress: "amber",
  waiting: "brand",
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

/* ------------------------------------------------- Remembered contact -- */

type Contact = { name: string; email: string };
const contactKey = (side: TicketSide) => `ras-support-contact:${side}`;
const SIDE_KEY = "ras-support-side";

function readContact(side: TicketSide): Contact {
  try {
    const raw = localStorage.getItem(contactKey(side));
    if (raw) return { name: "", email: "", ...(JSON.parse(raw) as Partial<Contact>) };
  } catch {
    /* storage blocked */
  }
  return { name: "", email: "" };
}
function saveContact(side: TicketSide, contact: Contact) {
  try {
    localStorage.setItem(contactKey(side), JSON.stringify(contact));
  } catch {
    /* storage blocked */
  }
}

const dueLabel = (due: Date) => {
  const hours = (due.getTime() - Date.now()) / 3_600_000;
  if (hours < 0) return { text: `Overdue ${Math.max(1, Math.round(-hours))}h`, late: true };
  if (hours < 24) return { text: `Due in ${Math.max(1, Math.round(hours))}h`, late: false };
  return { text: `Due in ${Math.round(hours / 24)}d`, late: false };
};

const isActive = (ticket: Ticket) => ticket.status !== "resolved";

/* -------------------------------------------------------------- Screen -- */

export function SupportScreen({
  page,
  subject,
  startNew,
}: {
  page?: string | undefined;
  subject?: string | undefined;
  startNew?: boolean;
}) {
  const { data, isLoading } = useAdminData();
  const settings = useQuery({
    queryKey: ["support-settings"],
    queryFn: () => getSupportSettings(),
  });
  const [composing, setComposing] = useState(Boolean(page || subject || startNew));
  const [showSettings, setShowSettings] = useState(false);
  const [view, setView] = useState<"active" | "waiting" | "resolved" | "all">("active");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);

  const tickets = useMemo(() => data?.tickets ?? [], [data]);
  const shown = useMemo(() => {
    const terms = query.trim().toLowerCase();
    return tickets
      .filter((ticket) =>
        view === "all"
          ? true
          : view === "active"
            ? isActive(ticket)
            : view === "waiting"
              ? ticket.status === "waiting"
              : ticket.status === "resolved",
      )
      .filter(
        (ticket) =>
          !terms ||
          `${ticketRef(ticket.number)} ${ticket.subject} ${ticket.description} ${ticket.name} ${ticket.category}`
            .toLowerCase()
            .includes(terms),
      )
      .sort((a, b) => {
        // Overdue and urgent first, then most recently updated.
        const rank = (ticket: Ticket) => {
          const due = ticketDue(ticket);
          return (
            (due && due.getTime() < Date.now() ? 0 : 2) + (ticket.priority === "urgent" ? 0 : 1)
          );
        };
        return rank(a) - rank(b) || b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [tickets, view, query]);

  useEffect(() => {
    if (selected && !tickets.some((ticket) => ticket.id === selected)) setSelected(null);
  }, [tickets, selected]);
  // Desktop: always show a ticket when there is one.
  useEffect(() => {
    if (!selected && shown[0] && window.matchMedia("(min-width: 1024px)").matches)
      setSelected(shown[0].id);
  }, [shown, selected]);

  if (isLoading || !data) return <Loading label="Loading support…" />;

  const active = tickets.filter(isActive);
  const overdue = active.filter((ticket) => {
    const due = ticketDue(ticket);
    return due && due.getTime() < Date.now();
  });
  const monthAgo = Date.now() - 30 * 86_400_000;
  const resolved30 = tickets.filter(
    (ticket) => ticket.status === "resolved" && new Date(ticket.updatedAt).getTime() > monthAgo,
  );
  const firstResponses = tickets
    .map((ticket) => {
      const reply = ticket.replies.find((item) => item.side === "support");
      return reply ? new Date(reply.at).getTime() - new Date(ticket.createdAt).getTime() : null;
    })
    .filter((value): value is number => value !== null);
  const avgResponse = firstResponses.length
    ? firstResponses.reduce((sum, value) => sum + value, 0) / firstResponses.length / 3_600_000
    : null;
  const current = tickets.find((ticket) => ticket.id === selected) ?? null;

  return (
    <Screen>
      <PageHeader
        title="Support"
        description={
          <>
            Ask your web team for changes and track every request. New tickets are emailed to{" "}
            <strong className="font-medium text-slate-700">
              {settings.data?.supportEmail ?? "your support address"}
            </strong>
            .
          </>
        }
        actions={
          <>
            <Button variant="secondary" onClick={() => setShowSettings(true)}>
              <Settings2 className="size-4" /> Email settings
            </Button>
            <Button onClick={() => setComposing(true)}>
              <Plus className="size-4" /> New ticket
            </Button>
          </>
        }
      />

      {settings.data && !settings.data.emailReady ? (
        <button
          type="button"
          onClick={() => setShowSettings(true)}
          className="flex shrink-0 items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-left text-[0.8rem] text-amber-900 hover:bg-amber-100/70"
        >
          <MailWarning className="size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">
            Tickets are saved here, but emailing them needs one setting: add an email API key.
          </span>
          <span className="shrink-0 font-semibold">Set up email</span>
        </button>
      ) : null}

      <KpiRow>
        <Kpi
          label="Active tickets"
          value={active.length}
          icon={<Inbox />}
          hint={`${tickets.length} all time`}
        />
        <Kpi
          label="Overdue"
          value={overdue.length}
          icon={<AlarmClock />}
          tone={overdue.length ? "alert" : "default"}
          hint={overdue.length ? "Past their response target" : "Everything on time"}
        />
        <Kpi
          label="Waiting on RAS"
          value={tickets.filter((ticket) => ticket.status === "waiting").length}
          icon={<Clock3 />}
          hint="Need an answer from your team"
        />
        <Kpi
          label="Resolved (30 days)"
          value={resolved30.length}
          icon={<CheckCircle2 />}
          hint={
            avgResponse === null
              ? "No responses yet"
              : `Avg. first response ${avgResponse < 1 ? "<1" : Math.round(avgResponse)}h`
          }
        />
      </KpiRow>

      <Fill className="grid gap-4 lg:grid-cols-[minmax(19rem,24rem)_minmax(0,1fr)]">
        {/* Inbox */}
        <Panel
          fill
          flush
          className={cn(current && "hidden lg:flex")}
          bodyClassName="flex flex-col lg:overflow-hidden"
        >
          <div className="shrink-0 space-y-2 border-b border-slate-100 p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search tickets"
                aria-label="Search tickets"
                className={cn(inputClass, "pl-9")}
              />
            </div>
            <Segmented
              label="Show"
              value={view}
              onChange={setView}
              options={[
                { value: "active", label: `Active (${active.length})` },
                { value: "waiting", label: "Waiting" },
                { value: "resolved", label: "Resolved" },
                { value: "all", label: "All" },
              ]}
            />
          </div>
          {shown.length ? (
            <ul className="divide-y divide-slate-100 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
              {shown.map((ticket) => (
                <TicketRow
                  key={ticket.id}
                  ticket={ticket}
                  active={ticket.id === selected}
                  onSelect={() => setSelected(ticket.id)}
                />
              ))}
            </ul>
          ) : (
            <div className="p-4">
              <Empty
                title={tickets.length ? "No tickets here" : "No tickets yet"}
                icon={<LifeBuoy className="size-5" />}
              >
                {tickets.length
                  ? "Try another filter or search."
                  : "Need a website change or found something broken? Send your web team a ticket."}
              </Empty>
              {!tickets.length ? (
                <div className="mt-3 flex justify-center">
                  <Button onClick={() => setComposing(true)}>
                    <Plus className="size-4" /> New ticket
                  </Button>
                </div>
              ) : null}
            </div>
          )}
        </Panel>

        {/* Ticket */}
        {current ? (
          <TicketDetail key={current.id} ticket={current} onBack={() => setSelected(null)} />
        ) : (
          <Panel fill className="hidden lg:flex">
            <div className="grid h-full place-items-center py-16 text-center text-sm text-slate-500">
              <div>
                <LifeBuoy className="mx-auto mb-2 size-6 text-slate-300" />
                Select a ticket to see the conversation.
              </div>
            </div>
          </Panel>
        )}
      </Fill>

      {composing ? (
        <NewTicket
          page={page}
          subject={subject}
          supportEmail={settings.data?.supportEmail}
          onClose={() => setComposing(false)}
          onCreated={(ticket) => {
            setView("active");
            setSelected(ticket.id);
          }}
        />
      ) : null}
      {showSettings ? <EmailSettings onClose={() => setShowSettings(false)} /> : null}
    </Screen>
  );
}

/* ---------------------------------------------------------------- Rows -- */

function TicketRow({
  ticket,
  active,
  onSelect,
}: {
  ticket: Ticket;
  active: boolean;
  onSelect: () => void;
}) {
  const due = ticketDue(ticket);
  const label = due ? dueLabel(due) : null;
  const last = ticket.replies.at(-1);
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        aria-current={active ? "true" : undefined}
        className={cn(
          "block w-full px-3.5 py-3 text-left transition-colors",
          active ? "bg-brand/[0.06] shadow-[inset_3px_0_0_var(--brand)]" : "hover:bg-slate-50",
        )}
      >
        <span className="flex items-center gap-2 text-[0.72rem]">
          <span className="font-semibold text-slate-400">{ticketRef(ticket.number)}</span>
          <Pill tone={statusTone[ticket.status]}>{statusLabel(ticket.status)}</Pill>
          {ticket.priority === "urgent" || ticket.priority === "high" ? (
            <Pill tone={priorityTone[ticket.priority]}>{priorityLabel(ticket.priority)}</Pill>
          ) : null}
          <span className="ml-auto shrink-0 text-slate-400">{timeAgo(ticket.updatedAt)}</span>
        </span>
        <span className="mt-1 block truncate text-sm font-medium text-slate-900">
          {ticket.subject}
        </span>
        <span className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
          <span className="min-w-0 flex-1 truncate">
            {last ? `${last.author}: ${last.text}` : `${ticket.name} · ${ticket.category}`}
          </span>
          {label ? (
            <span
              className={cn("shrink-0 font-medium", label.late ? "text-red-600" : "text-slate-500")}
            >
              {label.text}
            </span>
          ) : null}
        </span>
      </button>
    </li>
  );
}

/* -------------------------------------------------------------- Detail -- */

function TicketDetail({ ticket, onBack }: { ticket: Ticket; onBack: () => void }) {
  const update = useUpdateTicket();
  const remove = useDeleteTicket();
  const due = ticketDue(ticket);
  const label = due ? dueLabel(due) : null;
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = end.current?.parentElement;
    if (box) box.scrollTop = box.scrollHeight;
  }, [ticket.replies.length]);

  return (
    <Panel fill flush bodyClassName="flex flex-col lg:overflow-hidden">
      <header className="shrink-0 border-b border-slate-100 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="-ml-1 grid size-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Back to tickets"
          >
            <ArrowLeft className="size-4" />
          </button>
          <span className="text-xs font-semibold text-slate-400">{ticketRef(ticket.number)}</span>
          <h2 className="min-w-0 flex-1 truncate text-[0.98rem] font-semibold text-slate-900">
            {ticket.subject}
          </h2>
          <select
            value={ticket.status}
            onChange={(event) =>
              update.mutate({ id: ticket.id, status: event.target.value as TicketStatus })
            }
            aria-label="Status"
            className={cn(inputClass, "w-auto py-1 text-[0.8rem]")}
          >
            {TICKET_STATUSES.map((status) => (
              <option key={status.id} value={status.id}>
                {status.label}
              </option>
            ))}
          </select>
          <select
            value={ticket.priority}
            onChange={(event) =>
              update.mutate({ id: ticket.id, priority: event.target.value as TicketPriority })
            }
            aria-label="Priority"
            className={cn(inputClass, "w-auto py-1 text-[0.8rem]")}
          >
            {TICKET_PRIORITIES.map((priority) => (
              <option key={priority.id} value={priority.id}>
                {priority.label} priority
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              if (window.confirm(`Delete ${ticketRef(ticket.number)} and its attachments?`))
                remove.mutate(ticket.id);
            }}
            className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
            aria-label="Delete ticket"
            title="Delete ticket"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
          <span>
            <strong className="font-medium text-slate-700">{ticket.name}</strong> ·{" "}
            <a href={`mailto:${ticket.email}`} className="hover:text-brand hover:underline">
              {ticket.email}
            </a>
          </span>
          <span>{ticket.category}</span>
          {ticket.page ? (
            <a
              href={ticket.page.startsWith("/") ? ticket.page : undefined}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-brand hover:underline"
            >
              {ticket.page} <ExternalLink className="size-3" />
            </a>
          ) : null}
          <span>Opened {timeAgo(ticket.createdAt)}</span>
          {label ? (
            <span className={cn("font-medium", label.late ? "text-red-600" : "text-slate-600")}>
              {label.text}
            </span>
          ) : null}
        </p>
      </header>

      <div className="space-y-3 bg-slate-50/50 px-4 py-4 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
        <Message
          side="requester"
          author={ticket.name}
          at={ticket.createdAt}
          text={ticket.description}
          files={ticket.files}
        />
        {ticket.replies.map((reply) => (
          <Message
            key={reply.id}
            side={reply.side ?? "requester"}
            author={reply.author}
            at={reply.at}
            text={reply.text}
            files={reply.files}
          />
        ))}
        {ticket.emails?.length ? (
          <ul className="space-y-1 pt-1">
            {ticket.emails.map((email, index) => (
              <li
                key={`${email.at}-${index}`}
                className={cn(
                  "flex items-center justify-center gap-1.5 text-[0.72rem]",
                  email.ok ? "text-slate-400" : "text-amber-700",
                )}
                title={email.error}
              >
                {email.ok ? (
                  <MailCheck className="size-3.5" />
                ) : (
                  <MailWarning className="size-3.5" />
                )}
                {email.ok ? `Emailed ${email.to}` : `Not emailed to ${email.to}: ${email.error}`} ·{" "}
                {timeAgo(email.at)}
              </li>
            ))}
          </ul>
        ) : null}
        <div ref={end} />
      </div>

      <ReplyBox ticket={ticket} />
    </Panel>
  );
}

function Message({
  side,
  author,
  at,
  text,
  files,
}: {
  side: TicketSide;
  author: string;
  at: string;
  text: string;
  files?: TicketFile[] | undefined;
}) {
  const support = side === "support";
  return (
    <div className={cn("flex", support ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[min(36rem,92%)] rounded-2xl px-4 py-3 text-sm shadow-sm",
          support
            ? "rounded-br-md bg-brand text-white"
            : "rounded-bl-md border border-slate-200 bg-white text-slate-800",
        )}
      >
        <p
          className={cn(
            "mb-1 text-[0.72rem] font-medium",
            support ? "text-white/70" : "text-slate-400",
          )}
        >
          {author} · {support ? "Web team" : "RAS"} · {timeAgo(at)}
        </p>
        <p className="whitespace-pre-line leading-relaxed">{text}</p>
        {files?.length ? <Files files={files} light={support} /> : null}
      </div>
    </div>
  );
}

function Files({ files, light }: { files: TicketFile[]; light?: boolean }) {
  return (
    <ul className="mt-2 flex flex-wrap gap-2">
      {files.map((file) => (
        <li key={file.url}>
          <a
            href={file.url}
            target="_blank"
            rel="noreferrer"
            className={cn(
              "flex items-center gap-2 rounded-lg border px-2 py-1.5 text-xs",
              light
                ? "border-white/25 hover:bg-white/10"
                : "border-slate-200 bg-slate-50 hover:bg-slate-100",
            )}
          >
            {file.type.startsWith("image/") ? (
              <img src={file.url} alt="" className="size-8 rounded object-cover" />
            ) : (
              <FileText className="size-4" />
            )}
            <span className="max-w-40 truncate">{file.name}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/* --------------------------------------------------------------- Reply -- */

function ReplyBox({ ticket }: { ticket: Ticket }) {
  const update = useUpdateTicket();
  const [side, setSide] = useState<TicketSide>("requester");
  const [contact, setContact] = useState<Contact>({ name: "", email: "" });
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const attach = useAttachments();

  useEffect(() => {
    let stored: TicketSide = "requester";
    try {
      stored = localStorage.getItem(SIDE_KEY) === "support" ? "support" : "requester";
    } catch {
      /* storage blocked */
    }
    setSide(stored);
    setContact(readContact(stored));
  }, []);

  const send = (resolve: boolean) => {
    setError("");
    if (!text.trim()) return setError("Write a reply first.");
    if (!contact.name.trim() || !/\S+@\S+\.\S+/.test(contact.email))
      return setError("Add your name and email so the other side can reply.");
    saveContact(side, contact);
    update.mutate(
      {
        id: ticket.id,
        ...(resolve ? { status: "resolved" as const } : {}),
        reply: {
          author: contact.name.trim(),
          email: contact.email.trim(),
          side,
          text: text.trim(),
          files: attach.files,
        },
      },
      {
        onSuccess: () => {
          setText("");
          attach.clear();
        },
        onError: (problem) =>
          setError(problem instanceof Error ? problem.message : "Couldn't send."),
      },
    );
  };

  return (
    <div className="shrink-0 border-t border-slate-200 bg-white p-3">
      <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
        <span className="text-slate-500">Reply as</span>
        <Segmented
          label="Reply as"
          value={side}
          onChange={(next) => {
            setSide(next);
            setContact(readContact(next));
            try {
              localStorage.setItem(SIDE_KEY, next);
            } catch {
              /* storage blocked */
            }
          }}
          options={[
            { value: "requester", label: "RAS" },
            { value: "support", label: "Web team" },
          ]}
        />
        <input
          value={contact.name}
          onChange={(event) => setContact({ ...contact, name: event.target.value })}
          placeholder="Your name"
          aria-label="Your name"
          autoComplete="name"
          className={cn(inputClass, "w-36 py-1 text-[0.8rem]")}
        />
        <input
          value={contact.email}
          onChange={(event) => setContact({ ...contact, email: event.target.value })}
          placeholder="Reply-to email"
          aria-label="Your email"
          type="email"
          autoComplete="email"
          className={cn(inputClass, "w-48 py-1 text-[0.8rem]")}
        />
      </div>
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        onPaste={attach.onPaste}
        onKeyDown={(event) => {
          if ((event.metaKey || event.ctrlKey) && event.key === "Enter") send(false);
        }}
        rows={2}
        placeholder={
          side === "support"
            ? "Reply to RAS… (they'll get it by email)"
            : "Add details or answer a question… (your web team gets it by email)"
        }
        className={cn(inputClass, "resize-none")}
      />
      {attach.files.length || attach.busy ? <AttachmentList attach={attach} /> : null}
      {error || attach.error ? (
        <p className="mt-1 text-xs text-rose-600">{error || attach.error}</p>
      ) : null}
      <div className="mt-2 flex items-center gap-2">
        <AttachButton attach={attach} />
        <span className="hidden text-[0.7rem] text-slate-400 sm:inline">
          ⌘ Enter to send · paste screenshots
        </span>
        <div className="ml-auto flex gap-2">
          {ticket.status !== "resolved" && side === "support" ? (
            <Button
              variant="secondary"
              size="sm"
              disabled={update.isPending}
              onClick={() => send(true)}
            >
              <CheckCircle2 className="size-4" /> Send & resolve
            </Button>
          ) : null}
          <Button size="sm" disabled={update.isPending || attach.busy} onClick={() => send(false)}>
            {update.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Send className="size-4" />
            )}
            Send reply
          </Button>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------- Attachments -- */

function useAttachments() {
  const [files, setFiles] = useState<TicketFile[]>([]);
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState("");
  const add = async (list: FileList | File[]) => {
    setError("");
    for (const item of Array.from(list).slice(0, 8)) {
      setBusy((count) => count + 1);
      try {
        const form = new FormData();
        form.set("file", item, item.name || "screenshot.png");
        const uploaded = await uploadSupportFile({ data: form });
        setFiles((current) => [...current, uploaded].slice(0, 8));
      } catch (problem) {
        setError(problem instanceof Error ? problem.message : "Couldn't attach that file.");
      } finally {
        setBusy((count) => count - 1);
      }
    }
  };
  return {
    files,
    busy: busy > 0,
    error,
    add,
    remove: (url: string) => setFiles((current) => current.filter((file) => file.url !== url)),
    clear: () => setFiles([]),
    onPaste: (event: React.ClipboardEvent) => {
      const images = Array.from(event.clipboardData.files).filter((file) =>
        file.type.startsWith("image/"),
      );
      if (images.length) {
        event.preventDefault();
        void add(images);
      }
    },
  };
}
type Attachments = ReturnType<typeof useAttachments>;

function AttachButton({ attach, label = "Attach" }: { attach: Attachments; label?: string }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={input}
        type="file"
        multiple
        accept="image/*,.pdf,.doc,.docx,.txt"
        className="hidden"
        onChange={(event) => {
          if (event.target.files) void attach.add(event.target.files);
          event.target.value = "";
        }}
      />
      <Button
        variant="ghost"
        size="sm"
        onClick={() => input.current?.click()}
        disabled={attach.busy}
      >
        {attach.busy ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Paperclip className="size-4" />
        )}
        {label}
      </Button>
    </>
  );
}

function AttachmentList({ attach }: { attach: Attachments }) {
  return (
    <ul className="mt-2 flex flex-wrap gap-2">
      {attach.files.map((file) => (
        <li
          key={file.url}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-1 text-xs"
        >
          {file.type.startsWith("image/") ? (
            <img src={file.url} alt="" className="size-7 rounded object-cover" />
          ) : (
            <FileText className="size-4 text-slate-500" />
          )}
          <span className="max-w-36 truncate">{file.name}</span>
          <button
            type="button"
            onClick={() => attach.remove(file.url)}
            className="grid size-5 place-items-center rounded text-slate-400 hover:bg-slate-200 hover:text-slate-700"
            aria-label={`Remove ${file.name}`}
          >
            <X className="size-3" />
          </button>
        </li>
      ))}
      {attach.busy ? (
        <li className="flex items-center gap-1.5 px-2 text-xs text-slate-500">
          <Loader2 className="size-3.5 animate-spin" /> Uploading…
        </li>
      ) : null}
    </ul>
  );
}

/* ---------------------------------------------------------- New ticket -- */

function NewTicket({
  page,
  subject,
  supportEmail,
  onClose,
  onCreated,
}: {
  page?: string | undefined;
  subject?: string | undefined;
  supportEmail?: string | undefined;
  onClose: () => void;
  onCreated: (ticket: Ticket) => void;
}) {
  const client = useQueryClient();
  const [form, setForm] = useState({
    subject: subject ?? "",
    description: "",
    category: (subject ? "Content update" : "Content update") as TicketCategory,
    priority: "normal" as TicketPriority,
    page: page ?? "",
  });
  const [contact, setContact] = useState<Contact>({ name: "", email: "" });
  const [error, setError] = useState("");
  const [sent, setSent] = useState<Ticket | null>(null);
  const attach = useAttachments();
  useEffect(() => {
    setContact(readContact("requester"));
  }, []);

  const create = useMutation({
    mutationFn: () =>
      createTicket({
        data: {
          ...form,
          name: contact.name.trim(),
          email: contact.email.trim(),
          files: attach.files,
        },
      }),
    onSuccess: async (ticket) => {
      saveContact("requester", contact);
      // Backup channel: Netlify Forms emails whoever is set in Netlify's form notifications.
      void notifyByEmail("support-ticket", {
        ticket: ticketRef(ticket.number),
        subject: ticket.subject,
        category: ticket.category,
        priority: priorityLabel(ticket.priority),
        page: ticket.page,
        name: ticket.name,
        email: ticket.email,
        description: ticket.description,
        dashboard: `${window.location.origin}/admin/support`,
      });
      await client.invalidateQueries({ queryKey: ["admin-data"] });
      setSent(ticket);
      onCreated(ticket);
    },
    onError: (problem) =>
      setError(
        problem instanceof Error ? readableError(problem.message) : "Couldn't send the ticket.",
      ),
  });

  const submit = () => {
    setError("");
    if (form.subject.trim().length < 3) return setError("Add a short subject.");
    if (form.description.trim().length < 5) return setError("Describe what you need.");
    if (!contact.name.trim()) return setError("Add your name.");
    if (!/\S+@\S+\.\S+/.test(contact.email))
      return setError("Add your email so the web team can reply.");
    create.mutate();
  };

  if (sent) {
    const emailed = sent.emails?.at(-1);
    return (
      <Drawer title="Ticket sent" label="Ticket sent" onClose={onClose} width="max-w-lg">
        <div className="space-y-4 py-6 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="size-6" />
          </span>
          <div>
            <p className="text-lg font-semibold text-slate-900">
              {ticketRef(sent.number)} is with your web team
            </p>
            <p className="mt-1 text-sm text-slate-500">{sent.subject}</p>
          </div>
          <p
            className={cn(
              "mx-auto flex max-w-sm items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm",
              emailed?.ok ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900",
            )}
          >
            {emailed?.ok ? <MailCheck className="size-4" /> : <MailWarning className="size-4" />}
            {emailed?.ok
              ? `Emailed to ${emailed.to}`
              : `Saved. Not emailed yet: ${emailed?.error ?? "email isn't set up"}`}
          </p>
          <p className="text-sm text-slate-500">
            Replies show up on the ticket and are emailed to {sent.email}.
          </p>
          <Button onClick={onClose}>Done</Button>
        </div>
      </Drawer>
    );
  }

  return (
    <Drawer
      title="New support ticket"
      subtitle={
        supportEmail ? `Goes to your web team at ${supportEmail}` : "Goes straight to your web team"
      }
      label="New support ticket"
      onClose={onClose}
      width="max-w-xl"
      footer={
        <>
          <p className="min-w-0 truncate text-xs text-rose-600">{error || attach.error}</p>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={submit} disabled={create.isPending || attach.busy}>
              {create.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Send className="size-4" />
              )}
              Send ticket
            </Button>
          </div>
        </>
      }
    >
      <div className="space-y-4" onPaste={attach.onPaste}>
        <Field label="What do you need?">
          <input
            autoFocus
            value={form.subject}
            onChange={(event) => setForm({ ...form, subject: event.target.value })}
            maxLength={160}
            placeholder="e.g. Update the phone number in the footer"
            className={inputClass}
          />
        </Field>
        <Field
          label="Details"
          hint="What should change, where, and anything the team should know. Paste screenshots right here."
        >
          <textarea
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            rows={5}
            maxLength={8000}
            placeholder="Describe the change or the problem…"
            className={inputClass}
          />
        </Field>
        <div>
          <AttachButton attach={attach} label="Attach screenshots or files" />
          {attach.files.length || attach.busy ? <AttachmentList attach={attach} /> : null}
        </div>
        <ChoiceGroup label="Priority">
          {TICKET_PRIORITIES.map((priority) => (
            <Choice
              key={priority.id}
              active={form.priority === priority.id}
              onClick={() => setForm({ ...form, priority: priority.id })}
              title={priority.label}
              hint={priority.hint}
              tone={priority.id === "urgent" ? "red" : priority.id === "high" ? "amber" : "default"}
            />
          ))}
        </ChoiceGroup>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Type of request">
            <select
              value={form.category}
              onChange={(event) =>
                setForm({ ...form, category: event.target.value as TicketCategory })
              }
              className={inputClass}
            >
              {TICKET_CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </Field>
          <Field label="Page (optional)">
            <input
              value={form.page}
              onChange={(event) => setForm({ ...form, page: event.target.value })}
              list="support-pages"
              placeholder="/contact"
              className={inputClass}
            />
            <datalist id="support-pages">
              {sitePages.map((row) => (
                <option key={row.path} value={row.path}>
                  {row.title}
                </option>
              ))}
            </datalist>
          </Field>
        </div>
        <fieldset className="rounded-xl border border-slate-200 p-3">
          <legend className="px-1 text-[0.82rem] font-medium text-slate-700">Your details</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Your name">
              <input
                value={contact.name}
                onChange={(event) => setContact({ ...contact, name: event.target.value })}
                autoComplete="name"
                placeholder="Full name"
                className={inputClass}
              />
            </Field>
            <Field label="Reply-to email">
              <input
                value={contact.email}
                onChange={(event) => setContact({ ...contact, email: event.target.value })}
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                className={inputClass}
              />
            </Field>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Remembered on this device. Replies from your web team go to this email.
          </p>
        </fieldset>
      </div>
    </Drawer>
  );
}

const readableError = (message: string) => {
  try {
    const parsed = JSON.parse(message) as { message?: string }[];
    return parsed[0]?.message ?? message;
  } catch {
    return message;
  }
};

function ChoiceGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-[0.82rem] font-medium text-slate-700">{label}</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label={label}>
        {children}
      </div>
    </div>
  );
}

function Choice({
  active,
  onClick,
  title,
  hint,
  tone = "default",
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  hint: string;
  tone?: "default" | "amber" | "red";
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={cn(
        "rounded-lg border px-2.5 py-2 text-left transition-colors",
        active
          ? tone === "red"
            ? "border-red-300 bg-red-50 ring-2 ring-red-100"
            : tone === "amber"
              ? "border-amber-300 bg-amber-50 ring-2 ring-amber-100"
              : "border-brand/50 bg-brand/[0.05] ring-2 ring-brand/10"
          : "border-slate-200 hover:border-slate-300",
      )}
    >
      <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
        <CircleDot className={cn("size-3.5", active ? "text-brand" : "text-slate-300")} />
        {title}
      </span>
      <span className="mt-0.5 block text-[0.7rem] leading-snug text-slate-500">{hint}</span>
    </button>
  );
}

/* ------------------------------------------------------ Email settings -- */

function EmailSettings({ onClose }: { onClose: () => void }) {
  const client = useQueryClient();
  const settings = useQuery({
    queryKey: ["support-settings"],
    queryFn: () => getSupportSettings(),
  });
  const [email, setEmail] = useState("");
  useEffect(() => {
    if (settings.data) setEmail(settings.data.supportEmail);
  }, [settings.data]);
  const save = useMutation({
    mutationFn: () => saveSupportSettings({ data: { supportEmail: email.trim() } }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["support-settings"] }),
  });
  const test = useMutation({ mutationFn: () => sendSupportTestEmail() });
  const ready = settings.data?.emailReady;

  return (
    <Drawer title="Email settings" label="Email settings" onClose={onClose} width="max-w-lg">
      <div className="space-y-5">
        <Field
          label="Send new tickets and RAS replies to"
          hint="Web-team replies go to whoever opened the ticket."
        >
          <div className="flex gap-2">
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              type="email"
              className={inputClass}
            />
            <Button
              onClick={() => save.mutate()}
              disabled={
                save.isPending ||
                !/\S+@\S+\.\S+/.test(email) ||
                email === settings.data?.supportEmail
              }
            >
              {save.isSuccess && email === settings.data?.supportEmail ? "Saved" : "Save"}
            </Button>
          </div>
        </Field>

        <div
          className={cn(
            "rounded-xl border p-4 text-sm",
            ready ? "border-emerald-200 bg-emerald-50/60" : "border-amber-200 bg-amber-50/70",
          )}
        >
          <p className="flex items-center gap-2 font-semibold text-slate-900">
            {ready ? (
              <MailCheck className="size-4 text-emerald-600" />
            ) : (
              <MailWarning className="size-4 text-amber-600" />
            )}
            {ready ? "Email sending is on" : "Email sending needs one setting"}
          </p>
          {ready ? (
            <p className="mt-1 text-slate-600">
              Tickets and replies are emailed the moment they're sent.
            </p>
          ) : (
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-slate-700">
              <li>
                Create a free account at <strong>resend.com</strong> using{" "}
                {settings.data?.supportEmail ?? "the address above"}.
              </li>
              <li>Create an API key (Resend › API Keys).</li>
              <li>
                Add it as <code className="rounded bg-white px-1">RESEND_API_KEY</code> in Netlify ›
                Site configuration › Environment variables (and in .env for local testing), then
                redeploy.
              </li>
              <li>To send from your own domain, verify it in Resend and set RESEND_FROM.</li>
            </ol>
          )}
        </div>

        <div className="flex items-center gap-3">
          <Button variant="secondary" onClick={() => test.mutate()} disabled={test.isPending}>
            {test.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Mail className="size-4" />
            )}
            Send a test email
          </Button>
          {test.data ? (
            <span className={cn("text-sm", test.data.ok ? "text-emerald-700" : "text-amber-800")}>
              {test.data.ok ? `Sent to ${test.data.to}` : test.data.error}
            </span>
          ) : null}
        </div>

        <p className="text-xs leading-relaxed text-slate-500">
          Backup: every new ticket is also sent to Netlify Forms (form “support-ticket”). In Netlify
          › Forms › Form notifications, add an email notification for that form to receive a copy
          there too.
        </p>
      </div>
    </Drawer>
  );
}

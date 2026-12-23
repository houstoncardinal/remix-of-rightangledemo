/**
 * The support desk behind /admin › Support: tickets from RAS to the web team,
 * replies on both sides, attachments, and email notifications.
 *
 *   tickets/<id>          Ticket
 *   tickets-counter       ticket numbers (RAS-1001…)
 *   support/files/<id>    attachment (file), served at /media/support/<id>.<ext>
 *
 * New tickets and RAS replies are emailed to the support address (settings,
 * default in ./email); web-team replies and resolutions are emailed to the
 * person who raised the ticket. Every attempt is recorded on the ticket.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUS_IDS,
  ticketRef,
  uid,
  type Ticket,
  type TicketEmail,
  type TicketFile,
} from "@/data/admin";
import { SITE_URL } from "@/data/site";
import { readSettings } from "./admin-api";
import { emailConfigured, emailHtml, sendEmail, supportEmailDefault } from "./email";
import { kv, nextNumber } from "./store";
import { scanUpload } from "./upload-security";

const FILES = "support/files/";
const MAX_FILE = 10 * 1024 * 1024;

const file = z.object({
  url: z.string().regex(/^\/media\/support\/[a-z0-9]{6,40}\.[a-z0-9]{2,5}$/),
  name: z.string().max(160),
  type: z.string().max(100),
  size: z.number().int().min(0).max(MAX_FILE),
});
const person = {
  author: z.string().trim().min(1, "Add your name").max(120),
  email: z.string().trim().email("Add a valid email").max(200),
};

async function supportAddress() {
  const settings = await readSettings();
  return settings.supportEmail || supportEmailDefault();
}

const priorityLabel = (id: Ticket["priority"]) =>
  TICKET_PRIORITIES.find((item) => item.id === id)?.label ?? id;

/** Sends one email for a ticket and returns the record to keep on it. */
async function mail(
  to: string,
  subject: string,
  heading: string,
  facts: [string, string][],
  body: string,
  replyTo?: string,
): Promise<TicketEmail> {
  const link = { label: "Open in the Command Center", href: `${SITE_URL}/admin/support` };
  const result = await sendEmail({
    to: [to],
    subject,
    text: `${heading}\n\n${facts
      .filter(([, value]) => value)
      .map(([label, value]) => `${label}: ${value}`)
      .join("\n")}\n\n${body}\n\n${link.href}`,
    html: emailHtml({ heading, facts, body, link }),
    ...(replyTo ? { replyTo } : {}),
  });
  return {
    at: new Date().toISOString(),
    to,
    subject,
    ok: result.ok,
    ...(result.ok ? {} : { error: result.error }),
  };
}

/* --------------------------------------------------------------- Read -- */

export const getSupportSettings = createServerFn({ method: "GET" }).handler(async () => ({
  supportEmail: await supportAddress(),
  emailReady: emailConfigured(),
}));

export const saveSupportSettings = createServerFn({ method: "POST" })
  .validator(z.object({ supportEmail: z.string().trim().email().max(200) }))
  .handler(async ({ data }) => {
    const store = await kv();
    const settings = await readSettings();
    await store.set("settings", { ...settings, supportEmail: data.supportEmail });
    return { supportEmail: data.supportEmail };
  });

/** Sends a test message to the support address so you can confirm delivery. */
export const sendSupportTestEmail = createServerFn({ method: "POST" }).handler(async () => {
  const to = await supportAddress();
  const record = await mail(
    to,
    "Test email from the RAS Command Center",
    "Support emails are working",
    [["Sent", new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" })]],
    "New support tickets and replies from RAS will arrive at this address.",
  );
  return record;
});

/* -------------------------------------------------------------- Files -- */

/** Uploads an attachment (screenshot, PDF, document), scanned like every upload. */
export const uploadSupportFile = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (!(input instanceof FormData)) throw new Error("Expected form data");
    return input;
  })
  .handler(async ({ data: form }): Promise<TicketFile> => {
    const upload = form.get("file");
    if (!(upload instanceof File) || !upload.size) throw new Error("Choose a file to attach.");
    if (upload.size > MAX_FILE) throw new Error("Files can be up to 10 MB.");
    const bytes = await upload.arrayBuffer();
    const scan = await scanUpload(
      { name: upload.name || "attachment", size: upload.size, data: bytes },
      { min: 16, max: MAX_FILE },
    );
    if (!scan.ok)
      throw new Error("That file type can't be attached. Try a JPG, PNG, PDF or Word file.");
    const id = uid();
    await (await kv()).setFile(`${FILES}${id}`, bytes, { type: scan.mime, name: scan.name });
    return {
      url: `/media/support/${id}.${scan.ext}`,
      name: scan.name,
      type: scan.mime,
      size: upload.size,
    };
  });

/* ------------------------------------------------------------- Create -- */

export const createTicket = createServerFn({ method: "POST" })
  .validator(
    z.object({
      subject: z.string().trim().min(3, "Add a short subject").max(160),
      category: z.enum(TICKET_CATEGORIES),
      priority: z.enum(["low", "normal", "high", "urgent"]),
      page: z.string().trim().max(300).default(""),
      description: z.string().trim().min(5, "Describe what you need").max(8000),
      name: person.author,
      email: person.email,
      files: z.array(file).max(8).default([]),
    }),
  )
  .handler(async ({ data }) => {
    const store = await kv();
    const now = new Date().toISOString();
    const ticket: Ticket = {
      id: uid(),
      number: await nextNumber("tickets-counter", 1000),
      createdAt: now,
      updatedAt: now,
      subject: data.subject,
      category: data.category,
      priority: data.priority,
      status: "open",
      page: data.page,
      description: data.description,
      name: data.name,
      email: data.email,
      replies: [],
      files: data.files,
      emails: [],
    };
    await store.set(`tickets/${ticket.id}`, ticket);

    const ref = ticketRef(ticket.number);
    const record = await mail(
      await supportAddress(),
      `[${ref}] ${priorityLabel(ticket.priority)}: ${ticket.subject}`,
      `New support ticket ${ref}`,
      [
        ["From", `${ticket.name} <${ticket.email}>`],
        ["Priority", priorityLabel(ticket.priority)],
        ["Category", ticket.category],
        ["Page", ticket.page.startsWith("/") ? `${SITE_URL}${ticket.page}` : ticket.page],
        ["Attachments", ticket.files?.map((item) => `${SITE_URL}${item.url}`).join("\n") ?? ""],
      ],
      ticket.description,
      ticket.email,
    );
    const saved = await store.update<Ticket>(`tickets/${ticket.id}`, (current) => ({
      ...(current ?? ticket),
      emails: [...(current?.emails ?? []), record],
    }));
    return saved;
  });

/* ------------------------------------------------------------- Update -- */

export const updateTicket = createServerFn({ method: "POST" })
  .validator(
    z.object({
      id: z.string().min(1).max(64),
      status: z.enum(TICKET_STATUS_IDS).optional(),
      priority: z.enum(["low", "normal", "high", "urgent"]).optional(),
      reply: z
        .object({
          ...person,
          side: z.enum(["requester", "support"]),
          text: z.string().trim().min(1, "Write a reply").max(8000),
          files: z.array(file).max(8).default([]),
        })
        .optional(),
    }),
  )
  .handler(async ({ data }) => {
    const store = await kv();
    const key = `tickets/${data.id}`;
    const now = new Date().toISOString();
    const before = await store.get<Ticket>(key);
    if (!before) throw new Error("Ticket not found");

    let next = await store.update<Ticket>(key, (ticket) => {
      if (!ticket) throw new Error("Ticket not found");
      const reply = data.reply
        ? {
            id: uid(),
            at: now,
            author: data.reply.author,
            email: data.reply.email,
            side: data.reply.side,
            text: data.reply.text,
            ...(data.reply.files.length ? { files: data.reply.files } : {}),
          }
        : null;
      // A web-team reply moves a new ticket along; a RAS reply reopens a waiting one.
      const status =
        data.status ??
        (reply?.side === "support" && ticket.status === "open"
          ? "in_progress"
          : reply?.side === "requester" && ticket.status === "waiting"
            ? "in_progress"
            : ticket.status);
      return {
        ...ticket,
        status,
        ...(data.priority ? { priority: data.priority } : {}),
        replies: reply ? [...ticket.replies, reply] : ticket.replies,
        updatedAt: now,
      };
    });

    // Email the other side.
    const ref = ticketRef(next.number);
    const emails: TicketEmail[] = [];
    if (data.reply) {
      const toSupport = data.reply.side === "requester";
      emails.push(
        await mail(
          toSupport ? await supportAddress() : next.email,
          `Re: [${ref}] ${next.subject}`,
          `${data.reply.author} replied to ${ref}`,
          [
            ["Ticket", `${ref} · ${next.subject}`],
            ["Status", next.status.replace("_", " ")],
          ],
          data.reply.text,
          data.reply.email,
        ),
      );
    } else if (data.status === "resolved" && before.status !== "resolved") {
      emails.push(
        await mail(
          next.email,
          `Resolved: [${ref}] ${next.subject}`,
          `${ref} has been resolved`,
          [["Ticket", `${ref} · ${next.subject}`]],
          "Your web team marked this ticket as resolved. Reply in the Command Center if anything still needs attention.",
        ),
      );
    }
    if (emails.length)
      next = await store.update<Ticket>(key, (ticket) => ({
        ...(ticket ?? next),
        emails: [...(ticket?.emails ?? []), ...emails],
      }));
    return next;
  });

export const deleteTicket = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string().min(1).max(64) }))
  .handler(async ({ data }) => {
    const store = await kv();
    const ticket = await store.get<Ticket>(`tickets/${data.id}`);
    const files = [
      ...(ticket?.files ?? []),
      ...(ticket?.replies.flatMap((reply) => reply.files ?? []) ?? []),
    ];
    await Promise.all([
      store.remove(`tickets/${data.id}`),
      ...files.map((item) => {
        const id = item.url.match(/\/media\/support\/([a-z0-9]+)\./)?.[1];
        return id ? store.remove(`${FILES}${id}`) : null;
      }),
    ]);
    return { ok: true };
  });

/**
 * Sends email from the server (support tickets) through Resend
 * (https://resend.com) when RESEND_API_KEY is set as a secret. Without it,
 * nothing is sent from here and callers record that; the browser still posts
 * each ticket to Netlify Forms, which emails whoever is set in Netlify ›
 * Forms › Form notifications.
 *
 *   RESEND_API_KEY   secret, server only
 *   RESEND_FROM      optional sender, e.g. "RAS Command Center <support@yourdomain.com>"
 *                    (needs a domain verified in Resend; defaults to Resend's
 *                    test sender, which only delivers to the Resend account's
 *                    own email address)
 *   SUPPORT_EMAIL    optional default recipient for new tickets
 *
 * Server only: never import this from browser code.
 */

/** Where new support tickets are emailed unless changed in /admin › Support. */
export const DEFAULT_SUPPORT_EMAIL = "cardinal.hunain@gmail.com";

export type EmailResult =
  | { ok: true; channel: "resend"; id: string }
  | { ok: false; channel: "resend" | "none"; error: string };

export const emailConfigured = () => Boolean(process.env["RESEND_API_KEY"]);

export const supportEmailDefault = () =>
  (process.env["SUPPORT_EMAIL"] || DEFAULT_SUPPORT_EMAIL).trim();

const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!,
  );

/** A plain, readable HTML email: a heading, labelled facts and the message. */
export function emailHtml(input: {
  heading: string;
  facts: [string, string][];
  body: string;
  link?: { label: string; href: string };
}) {
  const facts = input.facts
    .filter(([, value]) => value)
    .map(
      ([label, value]) =>
        `<tr><td style="padding:4px 12px 4px 0;color:#64748b;white-space:nowrap;vertical-align:top">${escapeHtml(label)}</td><td style="padding:4px 0;color:#0f172a">${escapeHtml(value)}</td></tr>`,
    )
    .join("");
  const link = input.link
    ? `<p style="margin:24px 0 0"><a href="${escapeHtml(input.link.href)}" style="display:inline-block;background:#334a76;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:8px;font-weight:600">${escapeHtml(input.link.label)}</a></p>`
    : "";
  return `<!doctype html><html><body style="margin:0;background:#f6f7f9;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif">
<div style="max-width:600px;margin:0 auto;padding:24px">
<div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:24px">
<p style="margin:0 0 4px;color:#334a76;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase">RAS Command Center</p>
<h1 style="margin:0 0 16px;font-size:20px;color:#0f172a">${escapeHtml(input.heading)}</h1>
<table style="border-collapse:collapse;font-size:14px;margin-bottom:16px">${facts}</table>
<div style="font-size:15px;line-height:1.6;color:#0f172a;white-space:pre-wrap;border-top:1px solid #e2e8f0;padding-top:16px">${escapeHtml(input.body)}</div>
${link}
</div></div></body></html>`;
}

export async function sendEmail(input: {
  to: string[];
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}): Promise<EmailResult> {
  const key = process.env["RESEND_API_KEY"];
  const to = [...new Set(input.to.map((address) => address.trim()).filter(Boolean))];
  if (!to.length) return { ok: false, channel: "none", error: "No recipient" };
  if (!key) return { ok: false, channel: "none", error: "Email sending isn't set up yet" };
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env["RESEND_FROM"] || "RAS Command Center <onboarding@resend.dev>",
        to,
        subject: input.subject.slice(0, 200),
        text: input.text,
        html: input.html,
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });
    const result = (await response.json().catch(() => ({}))) as { id?: string; message?: string };
    if (!response.ok || !result.id)
      return {
        ok: false,
        channel: "resend",
        error: result.message || `Email service answered ${response.status}`,
      };
    return { ok: true, channel: "resend", id: result.id };
  } catch (error) {
    return {
      ok: false,
      channel: "resend",
      error: error instanceof Error ? error.message : "Couldn't reach the email service",
    };
  }
}

/**
 * Email notifications via Netlify Forms. Each submission is also posted to a
 * Netlify form (defined in public/__forms.html); Netlify then emails whoever is
 * set under Site configuration › Forms › Form notifications — no email address
 * or API key lives in this codebase. Outside a Netlify deploy this is a no-op.
 */
export async function notifyByEmail(
  form: "support-ticket" | "website-request",
  fields: Record<string, string>,
) {
  try {
    await fetch("/__forms.html", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ "form-name": form, ...fields }).toString(),
    });
  } catch {
    /* the record is already saved in the dashboard */
  }
}

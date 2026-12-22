/**
 * Email notifications via Netlify Forms. Each submission is also posted to a
 * Netlify form (declared in public/__forms.html, listed in netlify-forms.ts);
 * Netlify then emails whoever is set under Site configuration › Forms › Form
 * notifications. No email address or API key lives in this codebase.
 *
 * The record itself is always saved to /admin first, so this is best-effort:
 * outside a Netlify deploy the post simply goes nowhere.
 */
import {
  NETLIFY_FORMS,
  NETLIFY_FORMS_PATH,
  NETLIFY_HONEYPOT,
  type NetlifyFormFields,
  type NetlifyFormName,
} from "./netlify-forms";

export async function notifyByEmail<Form extends NetlifyFormName>(
  form: Form,
  fields: NetlifyFormFields<Form>,
) {
  const body = new URLSearchParams({ "form-name": form, [NETLIFY_HONEYPOT]: "" });
  // Only declared fields: Netlify would drop anything else anyway.
  for (const name of NETLIFY_FORMS[form] as readonly string[]) {
    const value = (fields as Record<string, string | undefined>)[name];
    if (value) body.set(name, value);
  }
  try {
    await fetch(NETLIFY_FORMS_PATH, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
      keepalive: true,
    });
  } catch {
    /* the record is already saved in the dashboard */
  }
}

/**
 * The latest public credentials, for code that runs outside React
 * components: route head() functions (FAQ structured data) and plain
 * helpers. Set by the root route's loader on the server and by the
 * CredentialsProvider in the browser.
 *
 * Credentials are the same for every visitor (public, published records), so
 * one shared copy is safe; it is never per-user data.
 */
import { EMPTY_SET, fillText, phrases, type CredentialSet } from "./model";

let current: CredentialSet & { phrases: Record<string, string> } = { ...EMPTY_SET, phrases: {} };
/** Location values ({{office_summary}}, …), set by the locations provider and loader. */
let locationValues: Record<string, string> = {};

export function setCredentialSnapshot(set: CredentialSet & { phrases?: Record<string, string> }) {
  current = { ...set, phrases: { ...locationValues, ...(set.phrases ?? phrases(set.items)) } };
}

/** Adds the live location values to every {{token}} fill outside React. */
export function setLocationPhrases(values: Record<string, string>) {
  locationValues = values;
  current = { ...current, phrases: { ...current.phrases, ...values } };
}

export const credentialSnapshot = () => current;

/** Fill {{tokens}} in head text (titles, descriptions) from the live records. */
export const fillLive = (text: string) => fillText(text, current.phrases);

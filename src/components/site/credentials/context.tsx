/**
 * Live credentials for the whole site.
 *
 * The root route loads the published credentials on every server render
 * (pages are rendered per request and their HTML isn't cached), so a save in
 * /admin › Credentials shows on the next page load with no redeploy. Open
 * pages also refresh when the tab regains focus and every minute while
 * visible. If a refresh fails, the last loaded data stays on screen; nothing
 * falls back to built-in values.
 */
import { queryOptions, useQuery } from "@tanstack/react-query";
import { createContext, useContext, useMemo, useRef, type ReactNode } from "react";

import { getPublicCredentials } from "@/lib/credentials/api";
import {
  EMPTY_SET,
  fillText,
  phrases,
  todayPacific,
  visible,
  type CredentialSet,
} from "@/lib/credentials/model";
import { setCredentialSnapshot } from "@/lib/credentials/snapshot";
import { useLocations } from "../locations/context";

export const credentialsQuery = queryOptions({
  queryKey: ["public-credentials"] as const,
  queryFn: () => getPublicCredentials(),
  staleTime: 30_000,
  refetchOnWindowFocus: true,
  refetchInterval: 60_000,
  refetchIntervalInBackground: false,
  retry: 1,
});

type Value = CredentialSet & {
  /** Values for {{tokens}} in site copy. */
  phrases: Record<string, string>;
};

const Context = createContext<Value>({ ...EMPTY_SET, phrases: {} });

export function CredentialsProvider({
  initial,
  children,
}: {
  initial: CredentialSet | undefined;
  children: ReactNode;
}) {
  const seed = initial ?? EMPTY_SET;
  const { data } = useQuery({
    ...credentialsQuery,
    initialData: seed,
    initialDataUpdatedAt: Date.parse(seed.loadedAt) || 0,
  });
  // A failed refresh keeps the last good data rather than emptying the page.
  const lastGood = useRef<CredentialSet>(seed);
  const current = data ?? seed;
  if (current.status !== "unavailable") lastGood.current = current;
  const set: CredentialSet =
    current.status === "unavailable" && lastGood.current.items.length
      ? { ...lastGood.current, status: "stale" }
      : current;

  const today = todayPacific();
  // Location values ({{office_summary}}, {{served_state_count}}…) fill the same copy.
  const places = useLocations().phrases;
  const value = useMemo<Value>(() => {
    const items = visible(set.items, today);
    const next = { ...set, items };
    return { ...next, phrases: { ...places, ...phrases(items) } };
  }, [set, today, places]);
  setCredentialSnapshot(value);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** The live, visible credentials (already filtered for expiry in Pacific time). */
export const useCredentials = () => useContext(Context);

/**
 * Fill {{tokens}} in page copy from the live records. A sentence whose
 * credential isn't live is dropped, so copy never cites a hidden record.
 */
export function useFill() {
  const { phrases: values } = useContext(Context);
  return useMemo(() => {
    const fill = (text: string) => fillText(text, values);
    /** Fill a list, dropping entries that come out empty. */
    const list = (items: readonly string[]) => items.map(fill).filter(Boolean);
    return { fill, list };
  }, [values]);
}

/**
 * Live locations for every map and location list on the site.
 *
 * The root route reads the published locations on every server render, so a
 * save in /admin › Locations shows on the next page load with no redeploy.
 * Open pages refresh every 30 seconds while visible and when the tab regains
 * focus, and instantly when an admin saves in another tab of the same
 * browser. If a refresh fails, the last loaded locations stay on screen.
 */
import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";

import { getPublicLocations } from "@/lib/locations/api";
import { SEED_PUBLIC, locationPhrases, type PublicLocations } from "@/lib/locations/model";
import { setLocationPhrases } from "@/lib/credentials/snapshot";
import { setLocationSnapshot } from "@/lib/locations/snapshot";

export const locationsQuery = queryOptions({
  queryKey: ["public-locations"] as const,
  queryFn: () => getPublicLocations(),
  staleTime: 15_000,
  refetchOnWindowFocus: true,
  refetchInterval: 30_000,
  refetchIntervalInBackground: false,
  retry: 1,
});

/** Same-browser signal from /admin › Locations after every save. */
export const LOCATIONS_CHANNEL = "ras-locations";

type Value = PublicLocations & { phrases: Record<string, string> };

const Context = createContext<Value>({ ...SEED_PUBLIC, phrases: locationPhrases(SEED_PUBLIC) });

export function LocationsProvider({
  initial,
  children,
}: {
  initial: PublicLocations | undefined;
  children: ReactNode;
}) {
  const seed = initial ?? SEED_PUBLIC;
  const client = useQueryClient();
  const { data } = useQuery({
    ...locationsQuery,
    initialData: seed,
    initialDataUpdatedAt: Date.parse(seed.updatedAt) || 0,
  });

  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const channel = new BroadcastChannel(LOCATIONS_CHANNEL);
    channel.onmessage = () => void client.invalidateQueries({ queryKey: locationsQuery.queryKey });
    return () => channel.close();
  }, [client]);

  const lastGood = useRef<PublicLocations>(seed);
  const current = data ?? seed;
  if (current.status === "live") lastGood.current = current;
  const set = current.status === "live" ? current : lastGood.current;

  const value = useMemo<Value>(() => ({ ...set, phrases: locationPhrases(set) }), [set]);
  setLocationSnapshot(set);
  setLocationPhrases(value.phrases);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** The published offices and service areas, plus their {{token}} values. */
export const useLocations = () => useContext(Context);

/**
 * Lets /admin preview unsaved or just-saved locations with the real site
 * components (the map), without touching what visitors see.
 */
export function LocationsPreview({
  value,
  children,
}: {
  value: PublicLocations;
  children: ReactNode;
}) {
  const preview = useMemo<Value>(() => ({ ...value, phrases: locationPhrases(value) }), [value]);
  return <Context.Provider value={preview}>{children}</Context.Provider>;
}

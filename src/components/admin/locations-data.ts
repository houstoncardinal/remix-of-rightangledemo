/**
 * Data hooks for /admin › Locations. Every save returns the whole updated
 * set, which replaces the admin copy, updates this tab's website preview,
 * and signals other open tabs of the site (same browser) to refresh now.
 * Other visitors pick it up on their next page load or 30-second refresh.
 */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { LOCATIONS_CHANNEL, locationsQuery } from "@/components/site/locations/context";
import {
  deleteLocationOffice,
  deleteServiceArea,
  getAdminLocations,
  reorderLocations,
  saveLocationOffice,
  saveServiceArea,
  setLocationPublished,
} from "@/lib/locations/api";
import {
  toPublic,
  type LocationSet,
  type ServiceArea,
  type SiteOffice,
} from "@/lib/locations/model";

export const ADMIN_LOCATIONS_KEY = ["admin-locations"] as const;
export type AdminLocations = LocationSet & { storage: string };

export function useAdminLocations() {
  return useQuery({
    queryKey: ADMIN_LOCATIONS_KEY,
    queryFn: () => getAdminLocations(),
    refetchInterval: 30_000,
  });
}

type Result =
  { ok: true; set: LocationSet } | { ok: false; message: string; fields: Record<string, string> };

/** A save the server refused, with per-field messages for the form. */
export class SaveProblem extends Error {
  constructor(
    message: string,
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

export const problemText = (cause: unknown) =>
  cause instanceof Error ? cause.message : "Couldn’t save. Try again.";

function useAction<A>(send: (input: A) => Promise<Result>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (input: A) => {
      const result = await send(input);
      if (!result.ok) throw new SaveProblem(result.message, result.fields);
      return result.set;
    },
    onSuccess: (set) => {
      client.setQueryData<AdminLocations>(ADMIN_LOCATIONS_KEY, (previous) => ({
        ...set,
        storage: previous?.storage ?? "unknown",
      }));
      client.setQueryData(locationsQuery.queryKey, toPublic(set));
      void client.invalidateQueries({ queryKey: locationsQuery.queryKey });
      if (typeof BroadcastChannel !== "undefined") {
        const channel = new BroadcastChannel(LOCATIONS_CHANNEL);
        channel.postMessage({ version: set.version });
        channel.close();
      }
    },
  });
}

export function useLocationActions(actor: string) {
  return {
    saveOffice: useAction((input: { office: SiteOffice; previousId: string | null }) =>
      saveLocationOffice({ data: { ...input, actor } }),
    ),
    deleteOffice: useAction((id: string) => deleteLocationOffice({ data: { id, actor } })),
    saveArea: useAction((input: { area: ServiceArea; previousId: string | null }) =>
      saveServiceArea({ data: { ...input, actor } }),
    ),
    deleteArea: useAction((id: string) => deleteServiceArea({ data: { id, actor } })),
    reorder: useAction((input: { kind: "offices" | "areas"; ids: string[] }) =>
      reorderLocations({ data: { ...input, actor } }),
    ),
    publish: useAction((input: { kind: "offices" | "areas"; id: string; published: boolean }) =>
      setLocationPublished({ data: { ...input, actor } }),
    ),
  };
}

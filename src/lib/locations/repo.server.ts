/**
 * Server-only storage for locations: one document under the "locations" key
 * of the site store (Supabase `app_state` when connected). Every change goes
 * through `store.update`, which re-reads and retries if two people save at
 * the same moment, so edits are never lost.
 */
import { kv } from "../store";
import {
  SEED_LOCATIONS,
  SEED_PUBLIC,
  areaProblems,
  clampPoint,
  officeProblems,
  toPublic,
  uniqueId,
  type LocationSet,
  type PublicLocations,
  type ServiceArea,
  type SiteOffice,
} from "./model";

const KEY = "locations";
const HISTORY = 60;

/** The last set read successfully, served if a later read fails. */
let lastGood: PublicLocations | null = null;

export async function readPublic(): Promise<PublicLocations> {
  try {
    const set = await (await kv()).get<LocationSet>(KEY);
    lastGood = toPublic(set ?? SEED_LOCATIONS);
    return lastGood;
  } catch (error) {
    console.warn("[locations] read failed", error);
    return { ...(lastGood ?? SEED_PUBLIC), status: "unavailable" };
  }
}

export async function readAdmin(): Promise<LocationSet & { storage: string }> {
  const store = await kv();
  const set = (await store.get<LocationSet>(KEY)) ?? SEED_LOCATIONS;
  return { ...set, storage: store.mode };
}

export class LocationError extends Error {
  constructor(
    message: string,
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

async function change(
  actor: string,
  apply: (set: LocationSet) => { set: LocationSet; summary: string },
): Promise<LocationSet> {
  let summary = "";
  const next = await (
    await kv()
  ).update<LocationSet>(KEY, (current) => {
    const result = apply(structuredClone(current ?? SEED_LOCATIONS));
    summary = result.summary;
    const at = new Date().toISOString();
    return {
      ...result.set,
      version: (current?.version ?? 0) + 1,
      updatedAt: at,
      updatedBy: actor,
      source: "database",
      history: [{ at, by: actor, summary }, ...(current?.history ?? [])].slice(0, HISTORY),
    };
  });
  lastGood = toPublic(next);
  return next;
}

const fail = (problems: Record<string, string>) => {
  const first = Object.values(problems)[0];
  if (first) throw new LocationError(first, problems);
};

export function saveOffice(input: SiteOffice, previousId: string | null, actor: string) {
  return change(actor, (set) => {
    const others = set.offices.filter((office) => office.id !== previousId);
    const office: SiteOffice = {
      ...input,
      id:
        previousId ??
        uniqueId(
          input.id || input.city,
          others.map((item) => item.id),
        ),
      phone: input.phone.trim(),
      email: input.email.trim().toLowerCase(),
      pin: clampPoint(input.pin),
      areaId: set.areas.some((area) => area.id === input.areaId) ? input.areaId : "",
    };
    fail(officeProblems(office, others));
    const index = set.offices.findIndex((item) => item.id === previousId);
    if (previousId && index < 0)
      throw new LocationError("That location was deleted by someone else.");
    const was = index >= 0 ? set.offices[index] : undefined;
    if (was?.kind === "headquarters" && office.kind !== "headquarters")
      throw new LocationError("The site needs a headquarters. Keep this one as the headquarters.", {
        kind: "Keep this one as the headquarters.",
      });
    const offices = [...set.offices];
    if (index >= 0) offices[index] = office;
    else offices.push(office);
    return {
      set: { ...set, offices },
      summary: `${was ? "Updated" : "Added"} ${office.city}, ${office.state} (${office.label})`,
    };
  });
}

export function deleteOffice(id: string, actor: string) {
  return change(actor, (set) => {
    const office = set.offices.find((item) => item.id === id);
    if (!office) throw new LocationError("That location was already deleted.");
    if (office.kind === "headquarters")
      throw new LocationError("The headquarters can’t be deleted. Edit it to change its details.");
    return {
      set: { ...set, offices: set.offices.filter((item) => item.id !== id) },
      summary: `Deleted ${office.city}, ${office.state} (${office.label})`,
    };
  });
}

export function saveArea(input: ServiceArea, previousId: string | null, actor: string) {
  return change(actor, (set) => {
    const others = set.areas.filter((area) => area.id !== previousId);
    const area: ServiceArea = {
      ...input,
      id:
        previousId ??
        uniqueId(
          input.id || input.short || input.name,
          others.map((item) => item.id),
        ),
      states: [...new Set(input.states)].sort(),
      phone: input.phone.trim(),
      email: input.email.trim().toLowerCase(),
      labelAt: input.labelAt ? clampPoint(input.labelAt) : null,
    };
    fail(areaProblems(area, others));
    const index = set.areas.findIndex((item) => item.id === previousId);
    if (previousId && index < 0)
      throw new LocationError("That service area was deleted by someone else.");
    const areas = [...set.areas];
    if (index >= 0) areas[index] = area;
    else areas.push(area);
    return {
      set: { ...set, areas },
      summary: `${index >= 0 ? "Updated" : "Added"} the ${area.name} (${area.states.length} state${area.states.length === 1 ? "" : "s"})`,
    };
  });
}

export function deleteArea(id: string, actor: string) {
  return change(actor, (set) => {
    const area = set.areas.find((item) => item.id === id);
    if (!area) throw new LocationError("That service area was already deleted.");
    return {
      set: {
        ...set,
        areas: set.areas.filter((item) => item.id !== id),
        offices: set.offices.map((office) =>
          office.areaId === id ? { ...office, areaId: "" } : office,
        ),
      },
      summary: `Deleted the ${area.name}`,
    };
  });
}

/** Reorder offices or areas (the order lists and maps use). */
export function reorder(kind: "offices" | "areas", ids: string[], actor: string) {
  return change(actor, (set) => {
    const list = set[kind] as { id: string }[];
    const sorted = [...list].sort((a, b) => {
      const ai = ids.indexOf(a.id);
      const bi = ids.indexOf(b.id);
      return (ai < 0 ? 1e6 : ai) - (bi < 0 ? 1e6 : bi);
    });
    return {
      set: { ...set, [kind]: sorted },
      summary: `Reordered ${kind === "offices" ? "locations" : "service areas"}`,
    };
  });
}

/** Quick publish/unpublish from the list. */
export function setPublished(
  kind: "offices" | "areas",
  id: string,
  published: boolean,
  actor: string,
) {
  return change(actor, (set) => {
    const list = set[kind] as (SiteOffice | ServiceArea)[];
    const item = list.find((entry) => entry.id === id);
    if (!item) throw new LocationError("That item was deleted by someone else.");
    if (kind === "offices" && (item as SiteOffice).kind === "headquarters" && !published)
      throw new LocationError("The headquarters always shows on the website.");
    const name = "city" in item ? `${item.city}, ${item.state}` : item.name;
    return {
      set: {
        ...set,
        [kind]: list.map((entry) => (entry.id === id ? { ...entry, published } : entry)),
      },
      summary: `${published ? "Showed" : "Hid"} ${name} ${published ? "on" : "from"} the website`,
    };
  });
}

/**
 * The latest published locations, for code outside React components (route
 * head() structured data). Set by the root loader on the server and by the
 * LocationsProvider in the browser. Locations are public and the same for
 * every visitor, so one shared copy is safe.
 */
import { SEED_PUBLIC, type PublicLocations } from "./model";

let current: PublicLocations = SEED_PUBLIC;

export function setLocationSnapshot(set: PublicLocations) {
  current = set;
}

export const locationSnapshot = () => current;

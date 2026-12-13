import type { MangaStore } from '../types/store';
import { distanceMiles } from '../utils/distance';
import { sanitizeHttpUrl } from '../utils/safeUrl';

const UNNAMED_PATTERN = /^unnamed(\s+shop)?$/i;

export function isNamedStore(store: MangaStore): boolean {
  const name = store.name?.trim() ?? '';
  if (!name) return false;
  return !UNNAMED_PATTERN.test(name);
}

/**
 * Drop unnamed shops, sanitize websites, attach distance from origin, sort nearest-first.
 */
export function finalizeStoreResults(
  stores: MangaStore[],
  origin: { lat: number; lon: number },
): MangaStore[] {
  return stores
    .filter(isNamedStore)
    .map((store) => ({
      ...store,
      website: sanitizeHttpUrl(store.website),
      distanceMiles: distanceMiles(origin.lat, origin.lon, store.lat, store.lon),
    }))
    .sort((a, b) => {
      const da = a.distanceMiles ?? Number.POSITIVE_INFINITY;
      const db = b.distanceMiles ?? Number.POSITIVE_INFINITY;
      if (da !== db) return da - db;
      return a.name.localeCompare(b.name);
    });
}

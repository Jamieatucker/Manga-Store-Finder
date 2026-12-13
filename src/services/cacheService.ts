import Dexie, { type Table } from 'dexie';
import type { CacheEntry, GeoBounds, MangaStore } from '../types/store';

export const CACHE_TTL_MS = 14 * 24 * 60 * 60 * 1000;
export const EMPTY_CACHE_TTL_MS = 60 * 60 * 1000;

class MangaStoreDatabase extends Dexie {
  searches!: Table<CacheEntry, string>;

  constructor() {
    super('mangaStoreFinder');
    this.version(1).stores({
      searches: 'id, queryKey, expiresAt',
    });
  }
}

const db = new MangaStoreDatabase();

export async function getCachedSearch(queryKey: string, now = Date.now()): Promise<CacheEntry | null> {
  const entry = await db.searches.get(queryKey);
  if (!entry) return null;
  if (entry.expiresAt <= now) {
    await db.searches.delete(queryKey);
    return null;
  }
  return entry;
}

export async function putCachedSearch(params: {
  queryKey: string;
  displayName: string;
  bbox: GeoBounds;
  stores: MangaStore[];
  now?: number;
}): Promise<CacheEntry> {
  const now = params.now ?? Date.now();
  const isEmpty = params.stores.length === 0;
  const ttl = isEmpty ? EMPTY_CACHE_TTL_MS : CACHE_TTL_MS;
  const entry: CacheEntry = {
    id: params.queryKey,
    queryKey: params.queryKey,
    displayName: params.displayName,
    bbox: params.bbox,
    stores: params.stores,
    fetchedAt: now,
    expiresAt: now + ttl,
    isEmpty,
  };
  await db.searches.put(entry);
  return entry;
}

export async function clearCache(): Promise<void> {
  await db.searches.clear();
}

/** Exposed for unit tests that need a fresh DB handle strategy. */
export function getCacheDb(): MangaStoreDatabase {
  return db;
}

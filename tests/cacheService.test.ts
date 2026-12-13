import { beforeEach, describe, expect, it } from 'vitest';
import {
  CACHE_TTL_MS,
  EMPTY_CACHE_TTL_MS,
  clearCache,
  getCachedSearch,
  putCachedSearch,
} from '../src/services/cacheService';
import type { GeoBounds, MangaStore } from '../src/types/store';

const bbox: GeoBounds = { south: 1, west: 2, north: 3, east: 4 };
const store: MangaStore = {
  id: 'node/1',
  name: 'Test Shop',
  lat: 1.5,
  lon: 2.5,
  shopType: 'books',
  address: null,
  website: null,
  osmUrl: 'https://www.openstreetmap.org/node/1',
  distanceMiles: 0.7,
};

describe('cacheService', () => {
  beforeEach(async () => {
    await clearCache();
  });

  it('returns a fresh cache hit', async () => {
    const now = 1_000_000;
    await putCachedSearch({
      queryKey: 'city:portland',
      displayName: 'Portland',
      bbox,
      stores: [store],
      now,
    });

    const hit = await getCachedSearch('city:portland', now + 1000);
    expect(hit).not.toBeNull();
    expect(hit?.stores).toHaveLength(1);
    expect(hit?.expiresAt).toBe(now + CACHE_TTL_MS);
  });

  it('misses after TTL expiry and uses short TTL for empty results', async () => {
    const now = 2_000_000;
    await putCachedSearch({
      queryKey: 'zip:00000',
      displayName: 'Nowhere',
      bbox,
      stores: [],
      now,
    });

    const freshEmpty = await getCachedSearch('zip:00000', now + 10);
    expect(freshEmpty?.isEmpty).toBe(true);
    expect(freshEmpty?.expiresAt).toBe(now + EMPTY_CACHE_TTL_MS);

    const expired = await getCachedSearch('zip:00000', now + EMPTY_CACHE_TTL_MS + 1);
    expect(expired).toBeNull();
  });
});

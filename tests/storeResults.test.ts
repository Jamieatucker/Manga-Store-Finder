import { describe, expect, it } from 'vitest';
import { finalizeStoreResults } from '../src/services/storeResults';
import type { MangaStore } from '../src/types/store';

const base = (partial: Partial<MangaStore> & Pick<MangaStore, 'id' | 'name' | 'lat' | 'lon'>): MangaStore => ({
  shopType: null,
  address: null,
  website: null,
  osmUrl: 'https://www.openstreetmap.org/node/1',
  distanceMiles: null,
  ...partial,
});

describe('finalizeStoreResults', () => {
  it('removes unnamed shops, adds distance, and sorts nearest first', () => {
    const origin = { lat: 45.5, lon: -122.6 };
    const result = finalizeStoreResults(
      [
        base({ id: '1', name: 'Far Shop', lat: 45.6, lon: -122.6 }),
        base({ id: '2', name: 'Unnamed shop', lat: 45.5001, lon: -122.6001 }),
        base({ id: '3', name: 'Near Shop', lat: 45.501, lon: -122.601 }),
        base({ id: '4', name: '   ', lat: 45.5, lon: -122.6 }),
      ],
      origin,
    );

    expect(result.map((s) => s.name)).toEqual(['Near Shop', 'Far Shop']);
    expect(result[0].distanceMiles).not.toBeNull();
    expect(result[0].distanceMiles as number).toBeLessThan(result[1].distanceMiles as number);
  });
});

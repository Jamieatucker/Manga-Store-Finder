import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchMangaStores } from '../src/services/overpassService';

const bbox = { south: 1, west: 2, north: 3, east: 4 };

describe('fetchMangaStores failover', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('fails over to the next endpoint after a 429', async () => {
    vi.useFakeTimers();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 429,
        headers: { get: () => null },
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          elements: [{ type: 'node', id: 1, lat: 1.1, lon: 2.2, tags: { name: 'Backup Shop', shop: 'books' } }],
        }),
      });

    vi.stubGlobal('fetch', fetchMock);

    const promise = fetchMangaStores(bbox, [
      'https://primary.example/interpreter',
      'https://backup.example/interpreter',
    ]);

    await vi.runAllTimersAsync();
    const stores = await promise;

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0][0]).toBe('https://primary.example/interpreter');
    expect(fetchMock.mock.calls[1][0]).toBe('https://backup.example/interpreter');
    expect(stores).toHaveLength(1);
    expect(stores[0].name).toBe('Backup Shop');
    expect(stores[0].distanceMiles).toBeNull();
  });
});

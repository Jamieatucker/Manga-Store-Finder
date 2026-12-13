import { describe, expect, it } from 'vitest';
import { buildOverpassQuery, mapOverpassElements } from '../src/services/overpassService';

describe('mapOverpassElements', () => {
  it('maps named nodes/ways and skips elements without coordinates', () => {
    const stores = mapOverpassElements([
      {
        type: 'node',
        id: 1,
        lat: 45.5,
        lon: -122.6,
        tags: { name: 'Manga Mart', shop: 'comics', 'addr:street': 'Main St' },
      },
      {
        type: 'way',
        id: 2,
        tags: { name: 'No Center Shop', shop: 'books' },
      },
      {
        type: 'way',
        id: 3,
        center: { lat: 45.51, lon: -122.61 },
        tags: { name: 'Comic Corner', shop: 'books' },
      },
    ]);

    expect(stores).toHaveLength(2);
    expect(stores[0].name).toBe('Comic Corner');
    expect(stores[1].name).toBe('Manga Mart');
    expect(stores[1].shopType).toBe('comics');
    expect(stores[1].address).toContain('Main St');
    expect(stores[1].osmUrl).toBe('https://www.openstreetmap.org/node/1');
  });

  it('deduplicates by osm type/id and skips unnamed shops', () => {
    const stores = mapOverpassElements([
      { type: 'node', id: 9, lat: 1, lon: 2, tags: { shop: 'anime' } },
      { type: 'node', id: 9, lat: 1, lon: 2, tags: { shop: 'anime', name: 'Dup' } },
      { type: 'node', id: 10, lat: 1.1, lon: 2.1, tags: { shop: 'books', name: '  ' } },
    ]);
    expect(stores).toHaveLength(1);
    expect(stores[0].name).toBe('Dup');
  });

  it('sanitizes dangerous website schemes from OSM tags', () => {
    const stores = mapOverpassElements([
      {
        type: 'node',
        id: 11,
        lat: 1,
        lon: 2,
        tags: { name: 'Safe Shop', website: 'javascript:alert(1)' },
      },
      {
        type: 'node',
        id: 12,
        lat: 1,
        lon: 2,
        tags: { name: 'Https Shop', website: 'https://books.example/' },
      },
    ]);
    expect(stores.find((s) => s.name === 'Safe Shop')?.website).toBeNull();
    expect(stores.find((s) => s.name === 'Https Shop')?.website).toBe('https://books.example/');
  });
});

describe('buildOverpassQuery', () => {
  it('includes bbox and shop/name filters', () => {
    const q = buildOverpassQuery({ south: 1, west: 2, north: 3, east: 4 });
    expect(q).toContain('1,2,3,4');
    expect(q).toContain('shop');
    expect(q).toContain('nwr');
    expect(q).toContain('[Mm]anga');
  });
});

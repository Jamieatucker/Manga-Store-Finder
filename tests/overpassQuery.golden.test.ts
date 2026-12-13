import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { buildOverpassQuery } from '../src/services/overpassService';

const FIXTURE_BBOX = { south: 45.4, west: -122.8, north: 45.6, east: -122.5 };

const fixturesDir = join(dirname(fileURLToPath(import.meta.url)), 'fixtures');

describe('buildOverpassQuery golden fixture', () => {
  it('matches tests/fixtures/overpass-query.golden.txt', () => {
    const expected = readFileSync(join(fixturesDir, 'overpass-query.golden.txt'), 'utf8');
    const actual = `${buildOverpassQuery(FIXTURE_BBOX)}\n`;
    expect(actual).toBe(expected);
  });
});

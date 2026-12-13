import { describe, expect, it } from 'vitest';
import { clampSearchBounds } from '../src/utils/geoBounds';

describe('clampSearchBounds', () => {
  it('leaves small ZIP-sized bounds unchanged', () => {
    const bbox = { south: 40.7, west: -74.02, north: 40.76, east: -73.96 };
    expect(clampSearchBounds(bbox)).toEqual(bbox);
  });

  it('clamps huge city bounds around the center', () => {
    const bbox = { south: 40.47, west: -74.25, north: 40.91, east: -73.7 };
    const clamped = clampSearchBounds(bbox, 0.08);
    expect(clamped.north - clamped.south).toBeCloseTo(0.16, 5);
    expect(clamped.east - clamped.west).toBeCloseTo(0.16, 5);
    expect((clamped.south + clamped.north) / 2).toBeCloseTo((bbox.south + bbox.north) / 2, 5);
  });
});

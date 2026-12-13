import { describe, expect, it } from 'vitest';
import { distanceMiles, formatDistanceMiles } from '../src/utils/distance';

describe('distanceMiles', () => {
  it('returns ~0 for the same point', () => {
    expect(distanceMiles(45.5, -122.6, 45.5, -122.6)).toBeCloseTo(0, 5);
  });

  it('computes a short Portland-area distance in miles', () => {
    const miles = distanceMiles(45.52, -122.68, 45.53, -122.67);
    expect(miles).toBeGreaterThan(0.5);
    expect(miles).toBeLessThan(1.5);
  });
});

describe('formatDistanceMiles', () => {
  it('formats tenths under 10 miles', () => {
    expect(formatDistanceMiles(0.74)).toBe('0.7 miles');
    expect(formatDistanceMiles(1)).toBe('1 mile');
  });

  it('rounds larger distances to whole miles', () => {
    expect(formatDistanceMiles(12.4)).toBe('12 miles');
  });
});

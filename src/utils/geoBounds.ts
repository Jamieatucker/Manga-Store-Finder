import type { GeoBounds } from '../types/store';

/**
 * Nominatim city/state bboxes can span an entire metro area and overwhelm Overpass.
 * Clamp to a max half-span (degrees) around the bbox center for durable queries.
 * ~0.08° latitude ≈ 5.5 miles → ~11 mile search diameter (keeps Overpass queries light).
 */
export function clampSearchBounds(bbox: GeoBounds, maxHalfSpanDegrees = 0.08): GeoBounds {
  const centerLat = (bbox.south + bbox.north) / 2;
  const centerLon = (bbox.west + bbox.east) / 2;
  const latSpan = Math.abs(bbox.north - bbox.south);
  const lonSpan = Math.abs(bbox.east - bbox.west);
  const maxSpan = maxHalfSpanDegrees * 2;

  if (latSpan <= maxSpan && lonSpan <= maxSpan) {
    return bbox;
  }

  return {
    south: centerLat - maxHalfSpanDegrees,
    north: centerLat + maxHalfSpanDegrees,
    west: centerLon - maxHalfSpanDegrees,
    east: centerLon + maxHalfSpanDegrees,
  };
}

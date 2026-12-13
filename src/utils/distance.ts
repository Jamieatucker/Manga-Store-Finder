const EARTH_RADIUS_MILES = 3958.7613;

/** Great-circle distance in miles (Haversine). */
export function distanceMiles(
  fromLat: number,
  fromLon: number,
  toLat: number,
  toLon: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(toLat - fromLat);
  const dLon = toRad(toLon - fromLon);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(fromLat)) * Math.cos(toRad(toLat)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_MILES * c;
}

/** Format miles for the results list, e.g. "0.7 miles" / "12 miles". */
export function formatDistanceMiles(miles: number): string {
  if (!Number.isFinite(miles)) return '—';
  if (miles < 10) {
    const rounded = Math.round(miles * 10) / 10;
    return `${rounded} mile${rounded === 1 ? '' : 's'}`;
  }
  const rounded = Math.round(miles);
  return `${rounded} mile${rounded === 1 ? '' : 's'}`;
}

import type { GeoBounds, MangaStore } from '../types/store';

/** Public Overpass interpreters tried in order on failure / rate-limit. */
export const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://lz4.overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
] as const;

interface OverpassElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

interface OverpassResponse {
  elements?: OverpassElement[];
}

export function buildOverpassQuery(bbox: GeoBounds): string {
  const { south, west, north, east } = bbox;
  const box = `${south},${west},${north},${east}`;
  return `
[out:json][timeout:60];
(
  node["shop"~"^(books|comics|anime)$"](${box});
  way["shop"~"^(books|comics|anime)$"](${box});
  relation["shop"~"^(books|comics|anime)$"](${box});
  node["name"~"[Mm]anga|[Cc]omic"](${box});
  way["name"~"[Mm]anga|[Cc]omic"](${box});
  relation["name"~"[Mm]anga|[Cc]omic"](${box});
);
out center tags;
`.trim();
}

function formatAddress(tags: Record<string, string>): string | null {
  const parts = [
    tags['addr:housenumber'],
    tags['addr:street'],
    tags['addr:city'] ?? tags['addr:town'],
    tags['addr:postcode'],
  ].filter(Boolean);
  if (parts.length === 0) return tags['addr:full'] ?? null;
  return parts.join(' ');
}

export function mapOverpassElements(elements: OverpassElement[]): MangaStore[] {
  const seen = new Set<string>();
  const stores: MangaStore[] = [];

  for (const el of elements) {
    const lat = el.lat ?? el.center?.lat;
    const lon = el.lon ?? el.center?.lon;
    if (lat === undefined || lon === undefined) continue;
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;

    const tags = el.tags ?? {};
    const name = tags.name?.trim() || tags.brand?.trim() || '';
    // Skip unnamed shops — they are not useful in the results list.
    if (!name) continue;

    const id = `${el.type}/${el.id}`;
    if (seen.has(id)) continue;
    seen.add(id);

    stores.push({
      id,
      name,
      lat,
      lon,
      shopType: tags.shop ?? null,
      address: formatAddress(tags),
      website: tags.website ?? tags['contact:website'] ?? null,
      osmUrl: `https://www.openstreetmap.org/${el.type}/${el.id}`,
      distanceMiles: null,
    });
  }

  return stores.sort((a, b) => a.name.localeCompare(b.name));
}

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableStatus(status: number): boolean {
  return status === 429 || status === 502 || status === 503 || status === 504;
}

async function postOverpassQuery(endpoint: string, query: string): Promise<Response> {
  return fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
    },
    body: `data=${encodeURIComponent(query)}`,
  });
}

/**
 * Query Overpass with endpoint failover. On 429/5xx or network errors,
 * rotate to the next public interpreter after a short backoff.
 */
export async function fetchMangaStores(
  bbox: GeoBounds,
  endpoints: readonly string[] = OVERPASS_ENDPOINTS,
): Promise<MangaStore[]> {
  const query = buildOverpassQuery(bbox);
  const errors: string[] = [];

  for (let i = 0; i < endpoints.length; i += 1) {
    const endpoint = endpoints[i];
    try {
      const response = await postOverpassQuery(endpoint, query);

      if (isRetryableStatus(response.status)) {
        errors.push(`${endpoint} → HTTP ${response.status}`);
        const retryAfter = Number(response.headers.get('Retry-After'));
        const delay =
          Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 400 * 2 ** i;
        await sleep(delay);
        continue;
      }

      if (!response.ok) {
        errors.push(`${endpoint} → HTTP ${response.status}`);
        continue;
      }

      const data = (await response.json()) as OverpassResponse;
      return mapOverpassElements(data.elements ?? []);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'network error';
      errors.push(`${endpoint} → ${message}`);
      await sleep(300 * 2 ** i);
    }
  }

  throw new Error(
    `Map data service is busy on all endpoints. Please try again shortly. (${errors.join('; ')})`,
  );
}

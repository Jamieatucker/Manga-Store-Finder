import type { GeoBounds, MangaStore } from '../types/store';
import { sanitizeHttpUrl } from '../utils/safeUrl';

/** Cap Overpass Retry-After waits so a hostile/broken server cannot hang the UI. */
export const MAX_RETRY_DELAY_MS = 5_000;

/**
 * Public Overpass interpreters tried in order on failure / rate-limit / soft errors.
 * Prefer CORS-friendly mirrors used by browser PWAs first.
 */
export const OVERPASS_ENDPOINTS = [
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://lz4.overpass-api.de/api/interpreter',
  'https://overpass-api.de/api/interpreter',
] as const;

export const OVERPASS_FETCH_TIMEOUT_MS = 30_000;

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
  remark?: string;
  error?: string;
}

export function buildOverpassQuery(bbox: GeoBounds): string {
  const { south, west, north, east } = bbox;
  const box = `${south},${west},${north},${east}`;
  // Compact nwr + tight timeouts keep public Overpass mirrors responsive.
  return `
[out:json][timeout:25];
(
  nwr["shop"~"^(books|comics|anime)$"](${box});
  nwr["name"~"[Mm]anga"](${box});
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
      website: sanitizeHttpUrl(tags.website ?? tags['contact:website'] ?? null),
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

export function computeRetryDelayMs(retryAfterHeader: string | null, attemptIndex: number): number {
  const retryAfter = Number(retryAfterHeader);
  const fromHeader =
    Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 400 * 2 ** attemptIndex;
  return Math.min(fromHeader, MAX_RETRY_DELAY_MS);
}

/** Detect soft failures that still return HTTP 200 (ban pages, HTML errors, remark). */
export function parseOverpassPayload(rawText: string): OverpassResponse {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error('empty Overpass response');
  }
  if (
    trimmed.startsWith('<') ||
    trimmed.startsWith('#') ||
    /<html[\s>]/i.test(trimmed) ||
    /502 Gateway Timeout|at capacity|request queue is full/i.test(trimmed)
  ) {
    throw new Error('Overpass server busy or returned an error page');
  }
  let data: unknown;
  try {
    data = JSON.parse(trimmed);
  } catch {
    throw new Error('Overpass returned non-JSON');
  }
  if (!data || typeof data !== 'object') {
    throw new Error('Overpass returned invalid JSON');
  }
  const record = data as OverpassResponse & {
    error?: string;
    osm3s?: { timestamp_osm_base?: string };
  };
  if (typeof record.error === 'string' && record.error.length > 0) {
    throw new Error(record.error);
  }
  if (typeof record.remark === 'string' && /error|runtime error|banned/i.test(record.remark)) {
    throw new Error(record.remark);
  }
  if (!Array.isArray(record.elements)) {
    throw new Error('Overpass response missing elements array');
  }
  // Some public mirrors occasionally serve empty/broken DBs with nonsense timestamps.
  const ts = record.osm3s?.timestamp_osm_base;
  if (ts && !/^\d{4}-\d{2}-\d{2}/.test(ts) && (record.elements?.length ?? 0) === 0) {
    throw new Error(`Overpass mirror appears empty (timestamp=${ts})`);
  }
  return record;
}

async function postOverpassQuery(endpoint: string, query: string): Promise<Response> {
  return fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
    },
    body: `data=${encodeURIComponent(query)}`,
    signal: AbortSignal.timeout(OVERPASS_FETCH_TIMEOUT_MS),
  });
}

/**
 * Query Overpass with endpoint failover. On 429/5xx, soft errors, or network errors,
 * rotate to the next public interpreter after a short capped backoff.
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
        await sleep(computeRetryDelayMs(response.headers.get('Retry-After'), i));
        continue;
      }

      if (!response.ok) {
        errors.push(`${endpoint} → HTTP ${response.status}`);
        continue;
      }

      const rawText = await response.text();
      const data = parseOverpassPayload(rawText);
      return mapOverpassElements(data.elements ?? []);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'network error';
      errors.push(`${endpoint} → ${message}`);
      await sleep(Math.min(300 * 2 ** i, MAX_RETRY_DELAY_MS));
    }
  }

  throw new Error(
    `Map data service is busy on all endpoints. Please try again shortly. (${errors.join('; ')})`,
  );
}

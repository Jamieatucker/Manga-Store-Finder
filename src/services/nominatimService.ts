import type { GeocodeResult, GeoBounds } from '../types/store';
import type { QueryKind } from './queryNormalize';

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';
const APP_REFERER = 'https://github.com/manga-store-finder/app';
const NOMINATIM_FETCH_TIMEOUT_MS = 15_000;

interface NominatimItem {
  display_name: string;
  lat: string;
  lon: string;
  boundingbox?: [string, string, string, string];
}

export interface GeocodeRequest {
  kind: QueryKind;
  /** ZIP digits, city free-text, or unused when city/state are set */
  value: string;
  city?: string;
  stateName?: string;
}

function parseBBox(box: [string, string, string, string] | undefined, lat: number, lon: number): GeoBounds {
  if (box && box.length === 4) {
    const south = Number(box[0]);
    const north = Number(box[1]);
    const west = Number(box[2]);
    const east = Number(box[3]);
    if ([south, north, west, east].every((n) => Number.isFinite(n))) {
      return { south, west, north, east };
    }
  }
  const pad = 0.08;
  return {
    south: lat - pad,
    west: lon - pad,
    north: lat + pad,
    east: lon + pad,
  };
}

/** Build Nominatim params restricted to the United States. */
export function buildNominatimSearchParams(request: GeocodeRequest): URLSearchParams {
  const params = new URLSearchParams({
    format: 'json',
    limit: '1',
    addressdetails: '0',
    countrycodes: 'us',
  });

  if (request.kind === 'zip') {
    params.set('postalcode', request.value);
    params.set('country', 'United States');
  } else if (request.kind === 'city_state' && request.city && request.stateName) {
    // Structured city + state avoids ambiguous same-name cities across states.
    params.set('city', request.city);
    params.set('state', request.stateName);
    params.set('country', 'United States');
  } else {
    params.set('q', request.value);
  }

  return params;
}

export async function geocodePlace(request: GeocodeRequest): Promise<GeocodeResult> {
  const params = buildNominatimSearchParams(request);

  const response = await fetch(`${NOMINATIM_URL}?${params.toString()}`, {
    headers: {
      Accept: 'application/json',
      'Accept-Language': 'en',
      Referer: APP_REFERER,
    },
    signal: AbortSignal.timeout(NOMINATIM_FETCH_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`Geocoding failed (${response.status}). Try again in a moment.`);
  }

  const data = (await response.json()) as NominatimItem[];
  if (!Array.isArray(data) || data.length === 0) {
    if (request.kind === 'zip') {
      throw new Error('Could not find that U.S. ZIP code. Try a different ZIP or a city name.');
    }
    if (request.kind === 'city_state') {
      throw new Error(
        'Could not find that U.S. city and state. Check the spelling (e.g. Columbus, Ohio).',
      );
    }
    throw new Error(
      'Could not find that U.S. city. Try "City, State" (e.g. Columbus, GA) or a ZIP code.',
    );
  }

  const hit = data[0];
  const lat = Number(hit.lat);
  const lon = Number(hit.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    throw new Error('Geocoder returned an invalid location.');
  }

  return {
    displayName: hit.display_name,
    lat,
    lon,
    bbox: parseBBox(hit.boundingbox, lat, lon),
  };
}

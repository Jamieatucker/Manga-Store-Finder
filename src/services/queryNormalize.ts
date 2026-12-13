import { resolveUsState } from './usStates';

export type QueryKind = 'zip' | 'city' | 'city_state';

export interface NormalizedQuery {
  kind: QueryKind;
  /** Canonical string used for display/debug (city, city+state, or ZIP). */
  value: string;
  queryKey: string;
  city?: string;
  /** Full state name for Nominatim structured search. */
  stateName?: string;
  /** Two-letter state code for stable cache keys. */
  stateCode?: string;
}

/**
 * Detect US ZIP, "City, State", or free-text city.
 * "City, State" uses a comma so Columbus, OH and Columbus, GA stay distinct.
 */
export function normalizeSearchInput(raw: string): NormalizedQuery {
  const trimmed = raw.trim().replace(/\s+/g, ' ');
  if (!trimmed) {
    throw new Error('Enter a city, City, State, or ZIP code.');
  }

  const zipMatch = trimmed.match(/^(\d{5})(?:-\d{4})?$/);
  if (zipMatch) {
    const value = zipMatch[1];
    return { kind: 'zip', value, queryKey: `us:zip:${value}` };
  }

  const cityStateMatch = trimmed.match(/^(.+),\s*([^,]+)$/);
  if (cityStateMatch) {
    const city = cityStateMatch[1].trim();
    const stateRaw = cityStateMatch[2].trim();
    if (!city) {
      throw new Error('Enter a city name before the comma (e.g. Columbus, Ohio).');
    }

    const state = resolveUsState(stateRaw);
    if (!state) {
      throw new Error(
        `Unrecognized U.S. state "${stateRaw}". Use a full name or 2-letter code (e.g. Ohio or OH).`,
      );
    }

    const cityKey = city.toLowerCase();
    return {
      kind: 'city_state',
      value: `${city}, ${state.code}`,
      queryKey: `us:city_state:${cityKey},${state.code.toLowerCase()}`,
      city,
      stateName: state.name,
      stateCode: state.code,
    };
  }

  const value = trimmed.toLowerCase();
  return { kind: 'city', value, queryKey: `us:city:${value}` };
}

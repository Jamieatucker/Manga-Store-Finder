export interface GeoBounds {
  south: number;
  west: number;
  north: number;
  east: number;
}

export interface MangaStore {
  id: string;
  name: string;
  lat: number;
  lon: number;
  shopType: string | null;
  address: string | null;
  website: string | null;
  osmUrl: string;
  /** Distance from the searched place center, in miles. */
  distanceMiles: number | null;
}

export interface CacheEntry {
  id: string;
  queryKey: string;
  displayName: string;
  bbox: GeoBounds;
  stores: MangaStore[];
  fetchedAt: number;
  expiresAt: number;
  isEmpty: boolean;
}

export type SearchStatus = 'idle' | 'loading' | 'success' | 'empty' | 'error';

export interface SearchResult {
  queryKey: string;
  displayName: string;
  bbox: GeoBounds;
  stores: MangaStore[];
  fromCache: boolean;
}

export interface GeocodeResult {
  displayName: string;
  bbox: GeoBounds;
  lat: number;
  lon: number;
}

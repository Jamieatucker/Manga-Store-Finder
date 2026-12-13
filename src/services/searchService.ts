import { clampSearchBounds } from '../utils/geoBounds';
import { getCachedSearch, putCachedSearch } from './cacheService';
import { geocodePlace } from './nominatimService';
import { fetchMangaStores } from './overpassService';
import { normalizeSearchInput } from './queryNormalize';
import { finalizeStoreResults } from './storeResults';
import type { SearchResult } from '../types/store';

export async function searchMangaStores(rawQuery: string): Promise<SearchResult> {
  const normalized = normalizeSearchInput(rawQuery);
  const cached = await getCachedSearch(normalized.queryKey);
  if (cached) {
    const origin = {
      lat: (cached.bbox.south + cached.bbox.north) / 2,
      lon: (cached.bbox.west + cached.bbox.east) / 2,
    };
    return {
      queryKey: cached.queryKey,
      displayName: cached.displayName,
      bbox: cached.bbox,
      stores: finalizeStoreResults(cached.stores, origin),
      fromCache: true,
    };
  }

  const place = await geocodePlace({
    kind: normalized.kind,
    value:
      normalized.kind === 'zip'
        ? normalized.value
        : normalized.kind === 'city_state'
          ? normalized.value
          : rawQuery.trim(),
    city: normalized.city,
    stateName: normalized.stateName,
  });
  const searchBbox = clampSearchBounds(place.bbox);
  const rawStores = await fetchMangaStores(searchBbox);
  const stores = finalizeStoreResults(rawStores, { lat: place.lat, lon: place.lon });

  await putCachedSearch({
    queryKey: normalized.queryKey,
    displayName: place.displayName,
    bbox: searchBbox,
    stores,
  });

  return {
    queryKey: normalized.queryKey,
    displayName: place.displayName,
    bbox: searchBbox,
    stores,
    fromCache: false,
  };
}

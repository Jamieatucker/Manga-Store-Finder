# Architecture — Manga Store Finder

## Overview

Client-only PWA. The browser geocodes the user’s city/ZIP (Nominatim), queries Overpass for manga-related shops inside the place bounding box, caches results in IndexedDB, and renders a Leaflet map plus an accessible list.

## Architecture Diagram (Conceptual)

```mermaid
flowchart TD
  User[User] --> UI[SearchForm + StoreList + MapView]
  UI --> SearchSvc[searchService]
  SearchSvc --> Cache[IndexedDB CacheStore]
  Cache -->|hit and fresh| UI
  Cache -->|miss or stale| Geo[nominatimService]
  Geo --> Overpass[overpassService]
  Overpass --> Cache
  Overpass --> UI
  MapView --> Leaflet[Leaflet + OSM tiles]
  SW[sw.js] -->|cache shell and assets| Offline[Offline shell]
```

## System Workflow (Solution Overview)

```mermaid
sequenceDiagram
  participant U as User
  participant App as React App
  participant IDB as IndexedDB
  participant Nom as Nominatim
  participant Ov as Overpass
  participant Map as Leaflet

  U->>App: Enter city or ZIP
  App->>IDB: Lookup queryKey
  alt cache hit and fresh
    IDB-->>App: stores
    App->>Map: render markers
  else miss or stale
    App->>Nom: geocode place
    Nom-->>App: bbox + display name
    App->>Ov: shops in bbox
    Ov-->>App: OSM elements
    App->>IDB: persist with TTL
    App->>Map: render markers
  end
```

## Component boundaries

| Layer | Modules | Responsibility |
|-------|---------|----------------|
| UI atoms | `Button`, `TextInput`, `Spinner`, `Badge` | Presentational primitives |
| UI molecules | `SearchForm`, `StoreCard`, `EmptyState`, `ErrorAlert` | Composed interactions |
| UI organisms | `Header`, `StoreList`, `MapView`, `ResultsPanel` | Feature sections |
| Services | `searchService`, `cacheService`, `nominatimService`, `overpassService` | Network + persistence |
| Types | `types/store.ts` | Shared domain models |
| PWA | `public/manifest.json`, `public/sw.js`, icons | Installability + offline shell |

## IndexedDB schema

Database name: `mangaStoreFinder`

**Table `searches`**

| Field | Type | Notes |
|-------|------|-------|
| `id` | string | Same as `queryKey` (primary key) |
| `queryKey` | string | `city:{normalized}` or `zip:{normalized}` |
| `displayName` | string | Resolved place label from Nominatim |
| `bbox` | GeoBounds | south, west, north, east |
| `stores` | MangaStore[] | Normalized POIs |
| `fetchedAt` | number | epoch ms |
| `expiresAt` | number | epoch ms |
| `isEmpty` | boolean | drives shorter TTL |

**TTL policy:** 14 days for non-empty; 1 hour for empty.

## Current workflow

1. User submits search from `SearchForm`.
2. `searchMangaStores(query)` normalizes input → IndexedDB lookup.
3. On miss: Nominatim → Overpass → normalize → cache write → return.
4. `App` updates state; `StoreList` and `MapView` render; selection syncs list ↔ marker.
5. Production builds register `/Manga-Store-Finder/sw.js` for app-shell offline caching. Manifest `start_url` points at the full HTTPS `index.html` URL for reliable iOS Home Screen launches.

**Implemented (v1):** Full client path above is live under `src/`.

## External dependencies

- Nominatim (`nominatim.openstreetmap.org`) — geocoding; fair-use: identifying referrer, ≤1 req/s, cache results.
- Overpass API — POI query; backoff on 429.
- OSM raster tiles via Leaflet — attribution required.

# System Overview — Manga Store Finder

High-level picture for visual learners. Source: `system-overview.mmd`.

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

## How to read this

1. The user searches from the UI.
2. `searchService` checks IndexedDB first.
3. On a miss, Nominatim geocodes the place, Overpass finds shops, results are cached, then the map and list update.
4. The service worker keeps the app shell available offline; live API calls still need network.

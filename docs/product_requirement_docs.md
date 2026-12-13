# Product Requirements Document — Manga Store Finder

## Why this project exists

Manga fans often know a title they want but not which nearby shops stock physical volumes. Search engines bury local comic/bookstores under big-box results. **Manga Store Finder** is a progressive web app (PWA) that turns a city or ZIP code into a map and list of nearby stores that are likely to sell manga, using free OpenStreetMap data.

## Problems it solves

- Discovering local bookstores, comic shops, and anime specialty stores without paid map APIs.
- Reducing repeated hits to free geocoding/Overpass endpoints via client-side caching.
- Providing a mobile-installable, offline-capable shell for quick re-checks while traveling.

## Target users

- Manga collectors looking for physical volumes near them.
- Tourists or relocators exploring a new city’s comic/book scene.
- Casual users who want a simple search → map experience (no accounts).

## Goals

1. Search by city name or postal ZIP and show nearby manga-related stores.
2. Display results on an interactive map (pins) and an accessible list.
3. Cache search results locally for 7–30 days (default 14 days) to protect API quotas and speed reloads.
4. Ship as a PWA deployable under a GitHub Pages subfolder (absolute `/Manga-Store-Finder/` paths for iOS Home Screen).
5. Meet WCAG 2.0 accessibility basics (semantic HTML, labels, contrast, keyboard use).

## Functional requirements

| ID | Requirement |
|----|-------------|
| FR-1 | React + Vite + TypeScript frontend |
| FR-2 | Tailwind CSS for UI styling |
| FR-3 | OpenStreetMap / Overpass for store discovery (no paid API key) |
| FR-4 | Leaflet + free OSM tiles for map rendering |
| FR-5 | U.S. city or ZIP input to find nearby stores (Nominatim `countrycodes=us`) |
| FR-6 | IndexedDB cache keyed by city/ZIP (and bbox), TTL 14 days (1 hour if empty) |
| FR-7 | Responsive web and mobile viewports |
| FR-8 | PWA: full HTTPS `start_url` to `.../Manga-Store-Finder/index.html`, matching scope, Apple meta tags |
| FR-9 | At least one unit test under `tests/` |
| FR-10 | Reference URLs and feature overview docs |

## Non-functional requirements

- **Accessibility:** WCAG 2.0 (landmarks, contrast ≥ 4.5:1, focus rings, labeled inputs, live regions).
- **Performance:** Prefer cache hits; debounce unnecessary network calls; graceful Overpass/Nominatim failures.
- **Privacy:** No user accounts; cache stays on-device (IndexedDB).
- **Deploy:** Static hosting (GitHub Pages); no server runtime required for v1.
- **Documentation:** Memory Files in `docs/` and `tasks/`; Agile rule adherence.

## Out of scope (v1)

- Verified in-store inventory / stock APIs
- User accounts, favorites sync, or shared server cache
- Supabase / PostgreSQL backend
- Next.js or MapLibre (parked)
- Dark-mode toggle
- Paid tile providers

## Success criteria

- User can search a city or ZIP and see stores on map + list.
- Refresh within TTL does not re-hit Overpass for the same key.
- App installs/runs as PWA shell with absolute project paths (avoids iOS root 404).
- Unit tests pass; Memory Files and changelog reflect the feature.

# Manga Store Finder — Feature Overview

## What it does

Manga Store Finder is a progressive web app that helps you locate nearby shops that may sell manga. Enter a **U.S. city name** or **ZIP code**. The app geocodes that place (United States only), searches OpenStreetMap for bookstores, comic shops, anime shops, and places whose names mention manga or comics, then shows them on a **map** and in an accessible **list**. Results are cached on your device so refreshing does not hammer free public APIs. The brand mark is an open book with a Japanese flag on the pages (`public/logo.png`).

## How it was implemented

- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS (design tokens for ink/paper/accent).
- **Map:** Leaflet + react-leaflet with OpenStreetMap raster tiles and required attribution.
- **Data:** Nominatim for geocoding; Overpass API for POIs (`shop=books|comics|anime` and name regexes).
- **Cache:** Dexie/IndexedDB keyed by `city:…` or `zip:…`. Successful searches expire after **14 days**; empty results after **1 hour**.
- **PWA:** `public/manifest.json`, `public/sw.js`, and icons use **absolute `/Manga-Store-Finder/` paths** so iOS Home Screen installs open the project site (not the Pages root 404). Vite `base` matches.
- **Accessibility:** Semantic landmarks, labeled search field, keyboard-selectable store cards synced to map markers, focus styles, and contrast-minded palette.
- **Tests:** Vitest coverage under `tests/` for query normalization, Overpass mapping, and cache TTL behavior.

UI follows Atomic Design under `src/components/` (atoms → molecules → organisms). Networking lives in `src/services/` so the UI stays thin.

## How to edit it

1. Install and run: `npm install`, then `npm run dev`.
2. Change Overpass filters in `src/services/overpassService.ts` (`buildOverpassQuery`).
3. Adjust cache TTLs in `src/services/cacheService.ts` (`CACHE_TTL_MS`, `EMPTY_CACHE_TTL_MS`).
4. Restyle via CSS variables in `src/index.css` (`@theme` tokens); prefer tokens over one-off colors.
5. Add UI pieces under the matching Atomic Design folder; keep fetch logic in services.
6. Run `npm run test` after logic changes and `npm run build` before deploying `dist/` to GitHub Pages.

Shop presence is inferred from OSM tags and does **not** guarantee in-store manga inventory.

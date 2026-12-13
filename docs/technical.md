# Technical Specification — Manga Store Finder

## Stack

| Layer | Choice | Rationale |
|-------|--------|-----------|
| Build | Vite | Fast DX; static `dist/` for GitHub Pages |
| UI | React 18 + TypeScript (strict) | Typed SPA; zero `any` |
| Styles | Tailwind CSS (Vite) | Utility-first; design tokens in CSS variables |
| Map | Leaflet + react-leaflet | Simple markers; free OSM tiles |
| Geocode | Nominatim | Free, no API key |
| POIs | Overpass API | Free OSM query engine |
| Cache | IndexedDB via Dexie | Client “database”; works offline; no backend |
| PWA | Hand-rolled `manifest.json` + `sw.js` | Relative `./` paths for Pages subfolders |
| Tests | Vitest | Unit tests in `tests/` |

## Development setup

```bash
npm install
npm run dev      # local Vite server (restores scripts/vite-index.html)
npm run build    # production build to dist/ + sync Pages shell to repo root
npm run test     # Vitest
npm run preview  # preview production build
npm run verify:pages  # assert index.html is a production bundle
```

### GitHub Pages

Project site: `https://jamieatucker.github.io/Manga-Store-Finder/`

- Vite `base: '/Manga-Store-Finder/'` (absolute project path).
- Manifest `start_url` is the full HTTPS document `https://jamieatucker.github.io/Manga-Store-Finder/index.html` (iOS Home Screen is unreliable with directory-only or relative start URLs on project Pages).
- Apple meta tags (`apple-mobile-web-app-capable`, title, status bar) ship in the production HTML shell.
- `npm run build` syncs `dist/` → repo root (`index.html`, `assets/`, PWA files) so branch-based Pages serves the built app (not `./src/main.tsx`).
- `.github/workflows/deploy-pages.yml` builds and deploys `dist/` via GitHub Actions (preferred Pages source).

## Key technical decisions

1. **Vite over Next.js** — Explicit FR + static GitHub Pages deploy; Master Prompt Next.js parked.
2. **IndexedDB over Supabase** — User choice (1A); no secrets; per-device cache.
3. **Leaflet over MapLibre** — User choice (2A); lighter for pin/list UX.
4. **Relative asset paths (`./`)** — Required for GitHub Pages project sites.
5. **TTL 14d / empty 1h** — Balances freshness vs Nominatim/Overpass etiquette.
6. **Atomic Design folders** — Atoms → molecules → organisms under `src/components/`.
7. **Overpass failover** — Try multiple public interpreters on 429/5xx/network/soft errors; reject ban JSON and capacity pages; 30s fetch timeout.
8. **Search debounce** — 400ms quiet period before running `searchMangaStores` to reduce API spam.
9. **CSP** — Production CSP meta (build inject), `public/_headers` for compatible hosts, preview-server headers; relaxed in `vite dev` for HMR.
10. **URL safety** — OSM `website` tags allowlisted to `http:`/`https:` only.
11. **BBox clamp** — Large Nominatim city bounds are clamped before Overpass to avoid gateway timeouts.

## Design patterns

- **Service layer** isolates fetch/cache from React components.
- **Orchestrator** (`searchService`) owns cache-aside flow.
- **Normalized domain model** (`MangaStore`) decouples OSM tags from UI.
- **Semantic CSS tokens** (`--color-ink`, `--color-paper`, `--color-accent`) for theming.

## Constraints & etiquette

- Nominatim: valid Referer/User-Agent; cache; no autocomplete hammering; ≤1 req/s.
- Overpass: set `[timeout]`; exponential backoff on 429; cache by query key.
- Always show © OpenStreetMap attribution on the map.
- Service worker registered in production builds; caches app shell only (APIs stay network).

## Project structure (source)

```
src/
  components/atoms|molecules|organisms/
  services/
  types/
  hooks/
  App.tsx, main.tsx, index.css
public/
  manifest.json, sw.js, icon-192.png, icon-512.png
tests/
diagrams/
docs/
```

## Git ignore policy

`.gitignore` excludes `.clinerules/`, `.cursor/`, `resources/`, `specific_rule_files/`, `tasks/` plus standard Node artifacts.

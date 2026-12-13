<p align="center">
  <img src="public/logo.png" alt="Manga Store Finder logo" width="96" height="96" />
</p>

# Manga Store Finder

Progressive web app to find local book and comic stores that sell manga by city or ZIP codes.

**Live site:** [jamieatucker.github.io/Manga-Store-Finder](https://jamieatucker.github.io/Manga-Store-Finder/)

## Quick start

```bash
npm install
npm run dev
```

| Script | Purpose |
|--------|---------|
| `npm run dev` | Local development server |
| `npm run build` | Production build → `dist/` and sync Pages shell to repo root |
| `npm run preview` | Preview production build |
| `npm run test` | Run Vitest unit tests |
| `npm run verify:pages` | Confirm root/`dist` index files are production bundles |

## Deploy (GitHub Pages)

The project site must serve the **Vite production build**, not `./src/main.tsx`.

1. `npm run build` writes hashed assets under `assets/` and a production `index.html` at the repo root (for branch-based Pages).
2. Push `main`. GitHub Actions (`.github/workflows/deploy-pages.yml`) also builds `dist/` and deploys it to Pages.
3. In **Settings → Pages**, set Source to **GitHub Actions** (preferred) or **Deploy from a branch** (`main` / `/`).

Vite `base` is `/Manga-Store-Finder/`. Manifest `start_url` is the full HTTPS `.../Manga-Store-Finder/index.html` so iOS Home Screen launches do not open `jamieatucker.github.io/` (404).

## Stack

React · Vite · TypeScript · Tailwind CSS · Leaflet · Nominatim · Overpass · IndexedDB (Dexie) · PWA

## Docs

- [Feature overview](docs/manga-store-finder-overview.md)
- [Product requirements](docs/product_requirement_docs.md)
- [Architecture](docs/architecture.md)
- [Technical notes](docs/technical.md)
- [Reference URLs](docs/reference-urls.md)
- [PWA mobile install guide](docs/pwa-install-guide.md)
- [System diagram](diagrams/system-overview.md)

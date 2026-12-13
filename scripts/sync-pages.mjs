/**
 * Copy Vite production output to the repo root so GitHub Pages
 * (project site from main/) serves the built PWA instead of source index.html.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

if (!existsSync(join(dist, 'index.html'))) {
  console.error('Missing dist/index.html — run npm run build first');
  process.exit(1);
}

const html = readFileSync(join(dist, 'index.html'), 'utf8');
if (html.includes('src/main.tsx')) {
  console.error('dist/index.html still points at src/main.tsx — build looks wrong');
  process.exit(1);
}
if (!html.includes('/Manga-Store-Finder/assets/')) {
  console.error('dist/index.html is missing /Manga-Store-Finder/assets/ bundles');
  process.exit(1);
}

const assetsDir = join(root, 'assets');
if (existsSync(assetsDir)) {
  rmSync(assetsDir, { recursive: true, force: true });
}
mkdirSync(assetsDir, { recursive: true });
cpSync(join(dist, 'assets'), assetsDir, { recursive: true });

for (const file of ['index.html', 'manifest.json', 'sw.js', 'logo.png', 'icon-192.png', 'icon-512.png', '_headers']) {
  const from = join(dist, file);
  if (existsSync(from)) {
    cpSync(from, join(root, file));
  }
}

writeFileSync(join(root, '.nojekyll'), '');
console.log('Synced dist/ → repo root for GitHub Pages');

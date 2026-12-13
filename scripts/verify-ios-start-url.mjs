/**
 * Pre-publish check: resolve the built manifest start_url and confirm GitHub Pages
 * returns HTTP 200 HTML (not the origin-root 404 page).
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(readFileSync(join(root, 'dist/manifest.json'), 'utf8'));
const startUrl = manifest.start_url;

if (!/^https:\/\/jamieatucker\.github\.io\/Manga-Store-Finder\/index\.html$/.test(startUrl)) {
  console.error(`Unexpected start_url: ${startUrl}`);
  process.exit(1);
}

const response = await fetch(startUrl, { redirect: 'manual' });
const text = await response.text();

if (response.status !== 200) {
  console.error(`start_url returned HTTP ${response.status}`);
  process.exit(1);
}
if (text.includes('File not found') || text.includes('does not contain the requested file')) {
  console.error('start_url body looks like the GitHub Pages 404 page');
  process.exit(1);
}
if (!text.includes('Manga Store Finder') || !text.includes('/Manga-Store-Finder/assets/')) {
  console.error('start_url HTML does not look like the Manga Store Finder shell');
  process.exit(1);
}

const rootResponse = await fetch('https://jamieatucker.github.io/', { redirect: 'manual' });
if (rootResponse.status !== 404) {
  console.warn(`Note: origin root returned ${rootResponse.status} (expected 404 for project-only Pages)`);
}

console.log(`iOS start_url OK: ${startUrl} → HTTP 200 app shell`);

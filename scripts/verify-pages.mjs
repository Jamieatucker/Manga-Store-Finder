import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const indexPath = join(root, 'index.html');
const distIndex = join(root, 'dist/index.html');
const manifestPath = join(root, 'manifest.json');

for (const path of [indexPath, distIndex]) {
  if (!existsSync(path)) {
    console.error(`Missing ${path}`);
    process.exit(1);
  }
  const html = readFileSync(path, 'utf8');
  if (html.includes('src/main.tsx')) {
    console.error(`${path} still references ./src/main.tsx (not Pages-ready)`);
    process.exit(1);
  }
  if (!html.includes('/Manga-Store-Finder/assets/')) {
    console.error(`${path} missing /Manga-Store-Finder/assets/ bundles`);
    process.exit(1);
  }
}

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
if (manifest.start_url !== '/Manga-Store-Finder/' || manifest.scope !== '/Manga-Store-Finder/') {
  console.error('manifest.json start_url/scope must be absolute /Manga-Store-Finder/ for iOS PWA');
  process.exit(1);
}

console.log('Pages verify OK: absolute project base + production bundles');

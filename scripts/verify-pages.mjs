import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const indexPath = join(root, 'index.html');
const distIndex = join(root, 'dist/index.html');
const manifestPath = join(root, 'manifest.json');
const distManifest = join(root, 'dist/manifest.json');

const EXPECTED_START = 'https://jamieatucker.github.io/Manga-Store-Finder/index.html';
const EXPECTED_SCOPE = 'https://jamieatucker.github.io/Manga-Store-Finder/';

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
  if (!html.includes('apple-mobile-web-app-capable')) {
    console.error(`${path} missing apple-mobile-web-app-capable (required for iOS Home Screen)`);
    process.exit(1);
  }
}

for (const path of [manifestPath, distManifest]) {
  if (!existsSync(path)) {
    console.error(`Missing ${path}`);
    process.exit(1);
  }
  const manifest = JSON.parse(readFileSync(path, 'utf8'));
  if (manifest.start_url !== EXPECTED_START) {
    console.error(`${path} start_url must be ${EXPECTED_START} (got ${manifest.start_url})`);
    process.exit(1);
  }
  if (manifest.scope !== EXPECTED_SCOPE) {
    console.error(`${path} scope must be ${EXPECTED_SCOPE} (got ${manifest.scope})`);
    process.exit(1);
  }
}

console.log('Pages verify OK: HTTPS index.html start_url + Apple meta + production bundles');

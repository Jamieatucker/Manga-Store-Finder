import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const indexPath = join(root, 'index.html');
const distIndex = join(root, 'dist/index.html');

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
  if (!/\.\/assets\/index-.*\.js/.test(html)) {
    console.error(`${path} missing hashed JS bundle under ./assets/`);
    process.exit(1);
  }
}

console.log('Pages verify OK: built index.html references hashed assets');

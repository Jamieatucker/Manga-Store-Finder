import { copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
copyFileSync(join(root, 'scripts/vite-index.html'), join(root, 'index.html'));
console.log('Restored Vite entry index.html for local build/dev');

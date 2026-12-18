import { copyFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', '.vitepress/dist');

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      walk(full);
      continue;
    }
    if (!name.endsWith('.html') || name === '404.html' || name === 'index.html') continue;
    const destDir = full.slice(0, -'.html'.length);
    mkdirSync(destDir, { recursive: true });
    copyFileSync(full, join(destDir, 'index.html'));
  }
}

walk(dist);
console.log('wrote directory index.html fallbacks for GitHub Pages trailing slashes');

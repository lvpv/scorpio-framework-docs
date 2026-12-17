import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const docsRoot = join(root, 'src/content/docs');
const pages = new Set(['/']);

function walk(dir, prefix = '') {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      walk(full, `${prefix}/${name}`);
      continue;
    }
    if (!/\.mdx?$/.test(name)) continue;
    const id = `${prefix}/${name.replace(/\.mdx?$/, '')}`.replace(/\\/g, '/');
    pages.add(id);
  }
}

walk(docsRoot);

const linkRe = /\]\((\/[a-z0-9\-./]+)\)/gi;
let broken = 0;
function checkFile(dir, prefix = '') {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      checkFile(full, `${prefix}/${name}`);
      continue;
    }
    if (!/\.mdx?$/.test(name)) continue;
    const text = readFileSync(full, 'utf8');
    for (const match of text.matchAll(linkRe)) {
      const href = match[1].replace(/\/$/, '') || '/';
      const bare = href.split('#')[0].split('?')[0];
      if (!pages.has(bare) && !pages.has(bare + '/index')) {
        console.error(`BROKEN ${prefix}/${name} -> ${href}`);
        broken++;
      }
    }
  }
}

checkFile(docsRoot);
if (broken) {
  console.error(`\n${broken} broken link(s)`);
  process.exit(1);
}
console.log(`OK ${pages.size} pages, no broken internal markdown links`);

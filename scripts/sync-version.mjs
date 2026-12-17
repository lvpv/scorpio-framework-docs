import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tag = process.env.FRAMEWORK_TAG || 'v1.0.0';
const version = tag.replace(/^v/, '');

const payload = {
  framework: version,
  docs: version,
  tag,
  boot: '4.2.1',
  java: '21',
};

writeFileSync(join(root, 'public/version.json'), JSON.stringify(payload, null, 2) + '\n');
console.log('wrote public/version.json', payload);

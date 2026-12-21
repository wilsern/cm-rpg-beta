// Fails if precache-list.js is out of date (a file would be missing offline). Fix: node tools/make-precache.mjs
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const before = readFileSync(join(root, 'precache-list.js'), 'utf8');
execFileSync(process.execPath, [join(root, 'tools/make-precache.mjs')]);
const after = readFileSync(join(root, 'precache-list.js'), 'utf8');
if (before !== after) { console.error('precache-list.js was out of date; it has been regenerated. Commit the new file.'); process.exit(1); }
console.log('precache-list.js is up to date');

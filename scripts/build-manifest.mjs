#!/usr/bin/env node
/**
 * Writes src/assets/asset-manifest.json: a list of every file under src/assets with its size.
 * The admin page uses it to offer "download all assets". Run automatically by `npm run build`;
 * `--check` only verifies the committed file is up to date (used by `npm run check:assets`).
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';

const ROOT = 'src/assets';
const OUT = join(ROOT, 'asset-manifest.json');
const KINDS = {
  image: ['.webp', '.png', '.jpg', '.jpeg', '.svg', '.gif', '.avif', '.ico'],
  video: ['.mp4', '.webm', '.mov'],
  document: ['.pdf', '.docx', '.txt'],
};

const kindOf = (file) =>
  Object.entries(KINDS).find(([, exts]) => exts.includes(extname(file).toLowerCase()))?.[0] ??
  'other';

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) => {
      const full = join(dir, entry.name);
      return entry.isDirectory() ? walk(full) : [full];
    })
    .filter((file) => file !== OUT && !file.endsWith('.DS_Store'));
}

const files = walk(ROOT)
  .map((file) => ({
    path: relative('src', file).split(sep).join('/'),
    size: statSync(file).size,
    kind: kindOf(file),
  }))
  .sort((a, b) => a.path.localeCompare(b.path));

const next = JSON.stringify({ files }, null, 2) + '\n';

if (process.argv.includes('--check')) {
  let current = '';
  try {
    current = readFileSync(OUT, 'utf8');
  } catch {
    // missing
  }
  if (current !== next) {
    console.error('src/assets/asset-manifest.json is out of date. Run: npm run build:manifest');
    process.exit(1);
  }
  console.log(`Asset manifest is up to date (${files.length} files).`);
} else {
  writeFileSync(OUT, next);
  console.log(`Wrote ${OUT} (${files.length} files).`);
}

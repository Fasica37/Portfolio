// Checks that every local file referenced from the data files exists, and warns about heavy media.
// Run with: npm run check:assets
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const ts = require('typescript');

function load(name) {
  const source = readFileSync(`src/app/core/data/${name}.data.ts`, 'utf8');
  const js = ts.transpileModule(source, { compilerOptions: { module: 'commonjs' } }).outputText;
  const module = { exports: {} };
  new Function('module', 'exports', 'require', js)(module, module.exports, require);
  return module.exports;
}

const { PROJECTS } = load('projects');
const { EXPERIENCE } = load('experience');
const { PROFILE, EDUCATION, ACHIEVEMENTS } = load('profile');

const refs = [
  { from: 'profile', path: PROFILE.cvUrl },
  { from: 'profile', path: 'assets/images/profile.webp' },
];
for (const p of PROJECTS) {
  const videos = (p.videos ?? []).flatMap((v) => [v.url, v.poster]);
  for (const path of [p.thumbnailUrl, p.icon, p.videoUrl, ...videos, ...(p.screenshots ?? [])]) {
    if (path) refs.push({ from: p.id, path });
  }
}
refs.push({ from: 'education', path: EDUCATION.logo });
for (const item of ACHIEVEMENTS) {
  for (const path of item.logos ?? []) refs.push({ from: 'recognition', path });
}
for (const job of EXPERIENCE) {
  if (job.logo) refs.push({ from: job.company, path: job.logo });
  if (job.proof) refs.push({ from: job.company, path: job.proof.url });
}

const MB = 1024 * 1024;
let missing = 0;
for (const { from, path } of refs) {
  if (/^https?:/.test(path)) continue; // web links are not local files
  const file = join('src', path);
  if (!existsSync(file)) {
    console.error(`MISSING  ${path}  (used by ${from})`);
    missing++;
    continue;
  }
  const size = statSync(file).size;
  const limit = path.endsWith('.mp4') ? 5 * MB : 0.3 * MB;
  if (size > limit) {
    console.warn(`HEAVY    ${path}  ${(size / MB).toFixed(1)} MB  (used by ${from})`);
  }
}

console.log(`${refs.length} referenced files checked, ${missing} missing.`);
process.exit(missing ? 1 : 0);

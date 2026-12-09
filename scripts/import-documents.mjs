#!/usr/bin/env node
/**
 * Uploads everything in private-documents/ to your private library in one go.
 *
 *   npm run documents:import                 shows what it would add, asks, then uploads
 *   npm run documents:import -- --dry-run    only shows the plan
 *   npm run documents:import -- --yes        no question
 *   npm run documents:import -- --replace   upload a new version of a file that is already there
 *   npm run documents:import -- --include-identity   also passport, ID, birth certificate
 *   npm run documents:import -- --dir some-folder
 *
 * It needs your storage key in .env.local (one line: BLOB_READ_WRITE_TOKEN=...). Without it, the
 * files go to a local test store (.data/) and nothing goes online. See the README.
 */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const outdir = mkdtempSync(join(tmpdir(), 'import-documents-'));
try {
  const outfile = join(outdir, 'cli.mjs');
  await build({
    entryPoints: [resolve('src/api/import-cli.ts')],
    outfile,
    bundle: true,
    platform: 'node',
    format: 'esm',
    packages: 'external',
    logLevel: 'error',
  });
  const { main } = await import(pathToFileURL(outfile).href);
  process.exitCode = await main(process.argv.slice(2));
} finally {
  rmSync(outdir, { recursive: true, force: true });
}

import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { loadLocalEnvFile } from './env';
import { LocalFile, planImport, runImport } from './importer';
import { Repo } from './repo';
import { createStore } from './store';

/** `npm run documents:import`: uploads private-documents/ to the private library. */

async function listFiles(root: string): Promise<LocalFile[]> {
  const out: LocalFile[] = [];
  const walk = async (dir: string): Promise<void> => {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) await walk(full);
      else
        out.push({
          relativePath: relative(root, full).split(sep).join('/'),
          size: (await stat(full)).size,
        });
    }
  };
  await walk(root);
  return out;
}

export async function main(argv: string[]): Promise<number> {
  loadLocalEnvFile();
  const flag = (name: string) => argv.includes(name);
  const dirIndex = argv.indexOf('--dir');
  const dir = dirIndex >= 0 ? argv[dirIndex + 1] : 'private-documents';

  let files: LocalFile[];
  try {
    files = await listFiles(dir);
  } catch {
    console.error(`Could not read the folder "${dir}".`);
    return 1;
  }

  const store = createStore();
  const cloud = !!(process.env['BLOB_READ_WRITE_TOKEN'] || process.env['BLOB_STORE_ID']);
  console.log(
    cloud
      ? 'Target: your private Vercel Blob storage (the live library).'
      : 'Target: LOCAL test storage in .data/ (no BLOB_READ_WRITE_TOKEN found, so nothing goes online).',
  );

  const repo = new Repo(store);
  const { add, skip, replaced } = planImport(files, await repo.listDocuments(), {
    includeIdentity: flag('--include-identity'),
    replace: flag('--replace'),
  });

  console.log(
    `\nWill add ${add.length} document${add.length === 1 ? '' : 's'} (stored privately, not listed on the site):`,
  );
  for (const file of add)
    console.log(
      `  + ${file.relativePath}  ->  "${file.title}"  (${(file.size / 1000).toFixed(0)} KB)`,
    );
  if (skip.length) {
    console.log(`\nSkipping ${skip.length}:`);
    for (const item of skip) console.log(`  - ${item.relativePath}: ${item.reason}`);
  }
  if (!add.length || flag('--dry-run')) {
    console.log(add.length ? '\nDry run: nothing was uploaded.' : '\nNothing new to add.');
    return 0;
  }

  if (!flag('--yes')) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    const answer = (await rl.question('\nUpload these now? (y/N): ')).trim().toLowerCase();
    rl.close();
    if (answer !== 'y' && answer !== 'yes') {
      console.log('Cancelled. Nothing was uploaded.');
      return 0;
    }
  }

  for (const id of replaced) await repo.deleteDocument(id); // the old copy, so there is only one
  await runImport(
    repo,
    add,
    (path) => readFile(join(dir, path)),
    Date.now(),
    (done, total, file) => console.log(`  [${done}/${total}] ${file.relativePath}`),
  );
  console.log(
    `\nDone. ${add.length} document${add.length === 1 ? '' : 's'} added. Open /admin, then the "Make a file" tab to use them.`,
  );
  return 0;
}

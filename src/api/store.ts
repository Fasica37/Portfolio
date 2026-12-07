import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, normalize, relative, sep } from 'node:path';

/**
 * Where the admin data and the private documents live.
 *  - On Vercel: a private Vercel Blob store (nothing in it has a public URL).
 *  - Locally (no BLOB_READ_WRITE_TOKEN): plain files in `.data/`, which is git-ignored.
 */

export interface StoredObject {
  stream: ReadableStream<Uint8Array>;
  size: number;
  contentType: string;
}

export interface Store {
  put(path: string, body: string | Uint8Array, contentType: string): Promise<void>;
  get(path: string): Promise<StoredObject | null>;
  list(prefix: string): Promise<string[]>;
  del(path: string): Promise<void>;
}

/** Paths are built from random ids and sanitised names, but never trust that. */
function assertSafePath(path: string): void {
  if (
    !path ||
    path.startsWith('/') ||
    path.includes('..') ||
    path.includes('\\') ||
    path.includes('\0')
  ) {
    throw new Error(`Unsafe storage path: ${path}`);
  }
}

export class FileStore implements Store {
  constructor(private readonly root: string) {}

  private fileFor(path: string): string {
    assertSafePath(path);
    return join(this.root, 'objects', normalize(path));
  }

  private metaFor(path: string): string {
    assertSafePath(path);
    return join(this.root, 'meta', `${normalize(path)}.json`);
  }

  async put(path: string, body: string | Uint8Array, contentType: string): Promise<void> {
    const file = this.fileFor(path);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, body);
    const meta = this.metaFor(path);
    await mkdir(dirname(meta), { recursive: true });
    await writeFile(meta, JSON.stringify({ contentType }));
  }

  async get(path: string): Promise<StoredObject | null> {
    try {
      const file = this.fileFor(path);
      const [bytes, info] = await Promise.all([readFile(file), stat(file)]);
      let contentType = 'application/octet-stream';
      try {
        contentType =
          JSON.parse(await readFile(this.metaFor(path), 'utf8')).contentType ?? contentType;
      } catch {
        // no sidecar: keep the default
      }
      const stream = new Blob([bytes as BlobPart]).stream() as ReadableStream<Uint8Array>;
      return { stream, size: info.size, contentType };
    } catch {
      return null;
    }
  }

  async list(prefix: string): Promise<string[]> {
    assertSafePath(prefix.replace(/\/$/, '') || 'x');
    const base = join(this.root, 'objects');
    const out: string[] = [];
    const walk = async (dir: string): Promise<void> => {
      let entries;
      try {
        entries = await readdir(dir, { withFileTypes: true });
      } catch {
        return;
      }
      for (const entry of entries) {
        const full = join(dir, entry.name);
        if (entry.isDirectory()) await walk(full);
        else out.push(relative(base, full).split(sep).join('/'));
      }
    };
    await walk(base);
    return out.filter((p) => p.startsWith(prefix)).sort();
  }

  async del(path: string): Promise<void> {
    await rm(this.fileFor(path), { force: true });
    await rm(this.metaFor(path), { force: true });
  }
}

export class BlobStore implements Store {
  private blob?: Promise<typeof import('@vercel/blob')>;

  private sdk(): Promise<typeof import('@vercel/blob')> {
    return (this.blob ??= import('@vercel/blob'));
  }

  async put(path: string, body: string | Uint8Array, contentType: string): Promise<void> {
    assertSafePath(path);
    const { put } = await this.sdk();
    // The SDK accepts strings and Buffers; a plain Uint8Array is converted first.
    await put(path, typeof body === 'string' ? body : Buffer.from(body), {
      access: 'private',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType,
    });
  }

  async get(path: string): Promise<StoredObject | null> {
    assertSafePath(path);
    const { get } = await this.sdk();
    const result = await get(path, { access: 'private', useCache: false });
    if (!result || result.statusCode !== 200) return null;
    return { stream: result.stream, size: result.blob.size, contentType: result.blob.contentType };
  }

  async list(prefix: string): Promise<string[]> {
    const { list } = await this.sdk();
    const out: string[] = [];
    let cursor: string | undefined;
    do {
      const page = await list({ prefix, cursor, limit: 1000 });
      out.push(...page.blobs.map((b) => b.pathname));
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    return out.sort();
  }

  async del(path: string): Promise<void> {
    assertSafePath(path);
    const { del } = await this.sdk();
    await del(path);
  }
}

export function createStore(env: Record<string, string | undefined> = process.env): Store {
  return env['BLOB_READ_WRITE_TOKEN'] || env['BLOB_STORE_ID']
    ? new BlobStore()
    : new FileStore(join(process.cwd(), '.data'));
}

/* JSON helpers */

export async function readJson<T>(store: Store, path: string): Promise<T | null> {
  const object = await store.get(path);
  if (!object) return null;
  return JSON.parse(await new Response(object.stream).text()) as T;
}

export async function writeJson(store: Store, path: string, value: unknown): Promise<void> {
  await store.put(path, JSON.stringify(value), 'application/json');
}

export async function listJson<T>(store: Store, prefix: string): Promise<T[]> {
  const paths = (await store.list(prefix)).filter((p) => p.endsWith('.json'));
  const items = await Promise.all(paths.map((p) => readJson<T>(store, p)));
  return items.filter((item) => item !== null) as T[];
}

// @vitest-environment node
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createStore, FileStore, listJson, readJson, writeJson } from './store';

describe('FileStore (local development storage)', () => {
  let dir: string;
  let store: FileStore;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'portfolio-store-'));
    store = new FileStore(dir);
  });
  afterEach(() => rm(dir, { recursive: true, force: true }));

  it('stores, reads, lists and deletes objects', async () => {
    await store.put('files/a/doc.pdf', new Uint8Array([1, 2, 3]), 'application/pdf');
    await store.put('files/b/other.pdf', 'text', 'application/pdf');

    const object = await store.get('files/a/doc.pdf');
    expect(object?.contentType).toBe('application/pdf');
    expect(object?.size).toBe(3);
    expect(new Uint8Array(await new Response(object!.stream).arrayBuffer())).toEqual(
      new Uint8Array([1, 2, 3]),
    );

    expect(await store.list('files/')).toEqual(['files/a/doc.pdf', 'files/b/other.pdf']);
    expect(await store.list('files/a/')).toEqual(['files/a/doc.pdf']);

    await store.del('files/a/doc.pdf');
    expect(await store.get('files/a/doc.pdf')).toBeNull();
    expect(await store.list('files/')).toEqual(['files/b/other.pdf']);
  });

  it('returns null for something that is not there', async () => {
    expect(await store.get('nothing/here.json')).toBeNull();
    expect(await store.list('nothing/')).toEqual([]);
  });

  it('refuses paths that try to leave the storage folder', async () => {
    await expect(store.put('../outside.txt', 'x', 'text/plain')).rejects.toThrow();
    await expect(store.put('/etc/passwd', 'x', 'text/plain')).rejects.toThrow();
    await expect(store.get('a/../../b')).resolves.toBeNull();
  });

  it('round-trips JSON records', async () => {
    await writeJson(store, 'requests/1.json', { id: '1', name: 'Sam' });
    await writeJson(store, 'requests/2.json', { id: '2', name: 'Pat' });
    expect(await readJson(store, 'requests/1.json')).toEqual({ id: '1', name: 'Sam' });
    expect((await listJson<{ id: string }>(store, 'requests/')).map((r) => r.id)).toEqual([
      '1',
      '2',
    ]);
  });
});

describe('createStore', () => {
  it('uses the private cloud store when a Blob token is present, local files otherwise', () => {
    expect(createStore({ BLOB_READ_WRITE_TOKEN: 'x' }).constructor.name).toBe('BlobStore');
    expect(createStore({}).constructor.name).toBe('FileStore');
  });
});

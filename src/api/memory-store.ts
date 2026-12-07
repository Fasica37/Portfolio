import { Store, StoredObject } from './store';

/** An in-memory store for tests, so they never touch the disk or the network. */
export class MemoryStore implements Store {
  readonly data = new Map<string, { bytes: Uint8Array; contentType: string }>();
  async put(path: string, body: string | Uint8Array, contentType: string) {
    const bytes = typeof body === 'string' ? new TextEncoder().encode(body) : body;
    this.data.set(path, { bytes, contentType });
  }
  async get(path: string): Promise<StoredObject | null> {
    const item = this.data.get(path);
    if (!item) return null;
    return {
      stream: new Blob([item.bytes as BlobPart]).stream() as ReadableStream<Uint8Array>,
      size: item.bytes.length,
      contentType: item.contentType,
    };
  }
  async list(prefix: string) {
    return [...this.data.keys()].filter((k) => k.startsWith(prefix)).sort();
  }
  async del(path: string) {
    this.data.delete(path);
  }
}

import { randomToken, sha256Hex } from './crypto';
import { listJson, readJson, Store, writeJson } from './store';

/**
 * The data model. One small JSON object per record, so two people writing at the same time
 * never overwrite each other's records.
 *
 *   documents/<id>.json        metadata of a private document
 *   files/<id>/<name>          the document itself
 *   requests/<id>.json         access requests from visitors
 *   grants/<id>.json           an approved link (only a hash of the token is kept)
 *   tokens/<hash>.json         token hash -> grant id, for lookups
 *   log/<time>-<rand>.json     who looked at or downloaded what
 */

export interface DocumentMeta {
  id: string;
  title: string;
  description: string;
  filename: string;
  contentType: string;
  size: number;
  filePath: string;
  /** Visitors can see this document in the public list and ask for it. */
  requestable: boolean;
  createdAt: string;
}

export type RequestStatus = 'pending' | 'approved' | 'denied';

export interface AccessRequest {
  id: string;
  name: string;
  email: string;
  organisation: string;
  message: string;
  documentIds: string[];
  status: RequestStatus;
  grantId?: string;
  createdAt: string;
}

export interface Grant {
  id: string;
  tokenHash: string;
  name: string;
  email: string;
  documentIds: string[];
  requestId?: string;
  createdAt: string;
  expiresAt: string;
  revokedAt?: string;
  accessCount: number;
  lastAccessAt?: string;
}

export interface LogEntry {
  at: string;
  grantId: string;
  name: string;
  event: 'view' | 'download';
  documentId?: string;
  documentTitle?: string;
}

export const newId = (): string => randomToken(9);

/** Builds the record for a new document (the file itself is saved separately under `filePath`). */
export function makeDocumentMeta(input: {
  title: string;
  description: string;
  filename: string;
  contentType: string;
  size: number;
  requestable: boolean;
  nowMs: number;
}): DocumentMeta {
  const id = newId();
  return {
    id,
    title: input.title,
    description: input.description,
    filename: input.filename,
    contentType: input.contentType,
    size: input.size,
    filePath: `files/${id}/${input.filename.replace(/ /g, '_')}`,
    requestable: input.requestable,
    createdAt: new Date(input.nowMs).toISOString(),
  };
}

export class Repo {
  constructor(
    private readonly store: Store,
    private readonly now: () => number = Date.now,
  ) {}

  /* documents */

  async listDocuments(): Promise<DocumentMeta[]> {
    const docs = await listJson<DocumentMeta>(this.store, 'documents/');
    return docs.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  getDocument(id: string): Promise<DocumentMeta | null> {
    return readJson<DocumentMeta>(this.store, `documents/${id}.json`);
  }

  async saveDocument(meta: DocumentMeta, bytes?: Uint8Array): Promise<void> {
    if (bytes) await this.store.put(meta.filePath, bytes, meta.contentType);
    await writeJson(this.store, `documents/${meta.id}.json`, meta);
  }

  async deleteDocument(id: string): Promise<void> {
    const meta = await this.getDocument(id);
    if (!meta) return;
    await this.store.del(meta.filePath);
    await this.store.del(`documents/${id}.json`);
  }

  /* requests */

  async createRequest(
    input: Pick<AccessRequest, 'name' | 'email' | 'organisation' | 'message' | 'documentIds'>,
  ): Promise<AccessRequest> {
    const request: AccessRequest = {
      id: newId(),
      ...input,
      status: 'pending',
      createdAt: new Date(this.now()).toISOString(),
    };
    await writeJson(this.store, `requests/${request.id}.json`, request);
    return request;
  }

  async listRequests(): Promise<AccessRequest[]> {
    const items = await listJson<AccessRequest>(this.store, 'requests/');
    return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  getRequest(id: string): Promise<AccessRequest | null> {
    return readJson<AccessRequest>(this.store, `requests/${id}.json`);
  }

  saveRequest(request: AccessRequest): Promise<void> {
    return writeJson(this.store, `requests/${request.id}.json`, request);
  }

  deleteRequest(id: string): Promise<void> {
    return this.store.del(`requests/${id}.json`);
  }

  /* grants */

  /** Creates a link. The token is returned once and never stored: only its hash is. */
  async createGrant(input: {
    name: string;
    email: string;
    documentIds: string[];
    days: number;
    requestId?: string;
  }): Promise<{ grant: Grant; token: string }> {
    const token = randomToken(32);
    const created = this.now();
    const grant: Grant = {
      id: newId(),
      tokenHash: sha256Hex(token),
      name: input.name,
      email: input.email,
      documentIds: input.documentIds,
      requestId: input.requestId,
      createdAt: new Date(created).toISOString(),
      expiresAt: new Date(created + input.days * 24 * 60 * 60 * 1000).toISOString(),
      accessCount: 0,
    };
    await writeJson(this.store, `grants/${grant.id}.json`, grant);
    await writeJson(this.store, `tokens/${grant.tokenHash}.json`, { grantId: grant.id });
    return { grant, token };
  }

  async listGrants(): Promise<Grant[]> {
    const items = await listJson<Grant>(this.store, 'grants/');
    return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  getGrant(id: string): Promise<Grant | null> {
    return readJson<Grant>(this.store, `grants/${id}.json`);
  }

  /** The grant behind a token, if the token is real, not revoked and not expired. */
  async findActiveGrant(token: string): Promise<Grant | null> {
    if (!/^[A-Za-z0-9_-]{20,80}$/.test(token)) return null;
    const pointer = await readJson<{ grantId: string }>(
      this.store,
      `tokens/${sha256Hex(token)}.json`,
    );
    if (!pointer) return null;
    const grant = await this.getGrant(pointer.grantId);
    if (!grant || grant.revokedAt) return null;
    if (Date.parse(grant.expiresAt) <= this.now()) return null;
    return grant;
  }

  async revokeGrant(id: string): Promise<Grant | null> {
    const grant = await this.getGrant(id);
    if (!grant) return null;
    grant.revokedAt ??= new Date(this.now()).toISOString();
    await writeJson(this.store, `grants/${id}.json`, grant);
    return grant;
  }

  async recordAccess(
    grant: Grant,
    entry: Omit<LogEntry, 'at' | 'grantId' | 'name'>,
  ): Promise<void> {
    const at = new Date(this.now()).toISOString();
    const fresh = (await this.getGrant(grant.id)) ?? grant;
    fresh.accessCount += 1;
    fresh.lastAccessAt = at;
    await writeJson(this.store, `grants/${fresh.id}.json`, fresh);
    const log: LogEntry = { at, grantId: grant.id, name: grant.name, ...entry };
    await writeJson(this.store, `log/${at}-${randomToken(4)}.json`, log);
  }

  async listLog(limit = 100): Promise<LogEntry[]> {
    const paths = (await this.store.list('log/')).sort().reverse().slice(0, limit);
    const items = await Promise.all(paths.map((p) => readJson<LogEntry>(this.store, p)));
    return items.filter((item): item is LogEntry => item !== null);
  }
}

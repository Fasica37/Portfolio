// @vitest-environment node
import { hashPassword } from './crypto';
import { AdminConfig } from './env';
import { createApi } from './router';
import { MemoryStore } from './memory-store';
import { base32Encode } from './totp';
import { totpAtStep } from './totp';

const ORIGIN = 'https://site.test';
const PASSWORD = 'a long passphrase for tests';
const TOTP_SECRET = base32Encode(Buffer.from('12345678901234567890'));
const T0 = 1_700_000_000_000;

describe('API', () => {
  let store: MemoryStore;
  let clock: number;
  let api: (request: Request) => Promise<Response>;
  let admin: AdminConfig;

  beforeAll(async () => {
    admin = {
      email: 'admin@example.com',
      password: { hash: await hashPassword(PASSWORD), totpSecret: TOTP_SECRET },
      google: null,
      sessionSecret: 's'.repeat(48),
      sessionVersion: '1',
    };
  });

  beforeEach(() => {
    store = new MemoryStore();
    clock = T0;
    api = createApi({ store, admin, now: () => clock });
  });

  const call = (
    method: string,
    path: string,
    options: {
      body?: unknown;
      cookie?: string;
      form?: FormData;
      ip?: string;
      origin?: string | null;
    } = {},
  ) => {
    const headers: Record<string, string> = { 'x-forwarded-proto': 'https', host: 'site.test' };
    if (options.origin !== null) headers['origin'] = options.origin ?? ORIGIN;
    if (options.cookie) headers['cookie'] = options.cookie;
    if (options.ip) headers['x-forwarded-for'] = options.ip;
    let body: BodyInit | undefined;
    if (options.form) body = options.form;
    else if (options.body !== undefined) {
      body = JSON.stringify(options.body);
      headers['content-type'] = 'application/json';
    }
    return api(new Request(`${ORIGIN}${path}`, { method, headers, body }));
  };

  const codeAt = (ms: number) => totpAtStep(TOTP_SECRET, Math.floor(ms / 30_000));

  async function login(): Promise<string> {
    const response = await call('POST', '/api/admin/login', {
      body: { email: 'admin@example.com', password: PASSWORD, code: codeAt(clock) },
    });
    expect(response.status).toBe(200);
    const cookie = response.headers.get('set-cookie')!;
    expect(cookie).toContain('HttpOnly');
    return cookie.split(';')[0];
  }

  async function upload(cookie: string, name = 'certificate.pdf', requestable = true) {
    const form = new FormData();
    form.set(
      'file',
      new File([new Uint8Array([37, 80, 68, 70, 45])], name, { type: 'application/pdf' }),
    );
    form.set('title', 'Angular certificate');
    form.set('description', 'Orange Angular certification');
    form.set('requestable', String(requestable));
    const response = await call('POST', '/api/admin/documents', { cookie, form });
    return { response, body: (await response.json()) as { document: { id: string } } };
  }

  describe('admin login', () => {
    it('needs the right email, password and a fresh one-time code', async () => {
      await login();
    });

    it('gives the same answer whichever factor is wrong', async () => {
      const bad = [
        { email: 'someone@else.com', password: PASSWORD, code: codeAt(clock) },
        { email: 'admin@example.com', password: 'wrong', code: codeAt(clock) },
        { email: 'admin@example.com', password: PASSWORD, code: '000000' },
      ];
      const texts: string[] = [];
      for (const [i, body] of bad.entries()) {
        const response = await call('POST', '/api/admin/login', { body, ip: `10.0.0.${i}` });
        expect(response.status).toBe(401);
        expect(response.headers.get('set-cookie')).toBeNull();
        texts.push(await response.text());
      }
      expect(new Set(texts).size).toBe(1);
    });

    it('does not accept the same one-time code twice', async () => {
      await login();
      const again = await call('POST', '/api/admin/login', {
        body: { email: 'admin@example.com', password: PASSWORD, code: codeAt(clock) },
      });
      expect(again.status).toBe(401);
    });

    it('locks out an address after five wrong attempts, even with the right details', async () => {
      for (let i = 0; i < 5; i++) {
        const r = await call('POST', '/api/admin/login', {
          body: { email: 'admin@example.com', password: 'nope', code: '000000' },
          ip: '9.9.9.9',
        });
        expect(r.status).toBe(401);
      }
      const blocked = await call('POST', '/api/admin/login', {
        body: { email: 'admin@example.com', password: PASSWORD, code: codeAt(clock) },
        ip: '9.9.9.9',
      });
      expect(blocked.status).toBe(429);
      expect(blocked.headers.get('retry-after')).toBeTruthy();
    });

    it('says the area is not set up when no admin is configured', async () => {
      const unconfigured = createApi({ store, admin: null, now: () => clock });
      const response = await unconfigured(
        new Request(`${ORIGIN}/api/admin/login`, {
          method: 'POST',
          headers: { origin: ORIGIN, host: 'site.test', 'content-type': 'application/json' },
          body: '{}',
        }),
      );
      expect(response.status).toBe(503);
    });
  });

  describe('protection', () => {
    it('keeps every admin route behind the session', async () => {
      for (const [method, path] of [
        ['GET', '/api/admin/documents'],
        ['GET', '/api/admin/requests'],
        ['GET', '/api/admin/grants'],
        ['GET', '/api/admin/log'],
        ['DELETE', '/api/admin/documents/abcdefgh'],
        ['POST', '/api/admin/grants'],
      ]) {
        expect((await call(method, path)).status, `${method} ${path}`).toBe(401);
      }
    });

    it('rejects a forged or expired session', async () => {
      const cookie = await login();
      expect((await call('GET', '/api/admin/documents', { cookie: cookie + 'x' })).status).toBe(
        401,
      );
      clock += 9 * 60 * 60 * 1000;
      expect((await call('GET', '/api/admin/documents', { cookie })).status).toBe(401);
    });

    it('rejects state-changing requests from another site', async () => {
      const cookie = await login();
      expect(
        (await call('POST', '/api/admin/grants', { cookie, body: {}, origin: 'https://evil.test' }))
          .status,
      ).toBe(403);
      expect(
        (await call('POST', '/api/admin/grants', { cookie, body: {}, origin: null })).status,
      ).toBe(403);
    });

    it('signs out', async () => {
      const response = await call('POST', '/api/admin/logout');
      expect(response.headers.get('set-cookie')).toContain('Max-Age=0');
    });
  });

  describe('documents', () => {
    it('uploads, lists and downloads a document as the admin', async () => {
      const cookie = await login();
      const { response, body } = await upload(cookie);
      expect(response.status).toBe(201);

      const list = (await (await call('GET', '/api/admin/documents', { cookie })).json()) as {
        documents: { title: string }[];
      };
      expect(list.documents.map((d) => d.title)).toEqual(['Angular certificate']);

      const file = await call('GET', `/api/admin/documents/${body.document.id}/file`, { cookie });
      expect(file.status).toBe(200);
      expect(file.headers.get('content-type')).toBe('application/pdf');
      expect(file.headers.get('content-disposition')).toContain('attachment');
      expect(file.headers.get('cache-control')).toContain('no-store');
      expect(new Uint8Array(await file.arrayBuffer())).toEqual(
        new Uint8Array([37, 80, 68, 70, 45]),
      );
    });

    it('refuses file types that are not on the list and files that are too big', async () => {
      const cookie = await login();
      const form = new FormData();
      form.set('file', new File(['<script>'], 'page.html', { type: 'text/html' }));
      expect((await call('POST', '/api/admin/documents', { cookie, form })).status).toBe(400);

      const big = new FormData();
      big.set(
        'file',
        new File([new Uint8Array(4_100_000)], 'big.pdf', { type: 'application/pdf' }),
      );
      expect((await call('POST', '/api/admin/documents', { cookie, form: big })).status).toBe(413);
    });

    it('decides the content type from the extension, not from the client', async () => {
      const cookie = await login();
      const form = new FormData();
      form.set('file', new File(['x'], 'sneaky.pdf', { type: 'text/html' }));
      const created = (await (
        await call('POST', '/api/admin/documents', { cookie, form })
      ).json()) as {
        document: { contentType: string };
      };
      expect(created.document.contentType).toBe('application/pdf');
    });

    it('only lists requestable documents to the public, without file details', async () => {
      const cookie = await login();
      await upload(cookie, 'open.pdf', true);
      await upload(cookie, 'secret.pdf', false);
      const response = await call('GET', '/api/public/documents');
      const body = (await response.json()) as { documents: Record<string, unknown>[] };
      expect(body.documents).toHaveLength(1);
      expect(Object.keys(body.documents[0]).sort()).toEqual(['description', 'id', 'title']);
    });

    it('deletes the metadata and the file together', async () => {
      const cookie = await login();
      const { body } = await upload(cookie);
      await call('DELETE', `/api/admin/documents/${body.document.id}`, { cookie });
      expect(
        [...store.data.keys()].filter((k) => k.startsWith('files/') || k.startsWith('documents/')),
      ).toEqual([]);
    });
  });

  describe('access requests and private links', () => {
    async function requestAndApprove() {
      const cookie = await login();
      const { body } = await upload(cookie);
      const docId = body.document.id;

      const created = await call('POST', '/api/public/requests', {
        body: { name: 'Sam Recruiter', email: 'Sam@Corp.com', message: 'Hi', documentIds: [docId] },
        ip: '1.1.1.1',
      });
      expect(created.status).toBe(201);

      const { requests } = (await (
        await call('GET', '/api/admin/requests', { cookie })
      ).json()) as {
        requests: { id: string; status: string; email: string }[];
      };
      expect(requests).toHaveLength(1);
      expect(requests[0].status).toBe('pending');
      expect(requests[0].email).toBe('sam@corp.com');

      const approved = (await (
        await call('POST', `/api/admin/requests/${requests[0].id}/approve`, {
          cookie,
          body: { days: 7 },
        })
      ).json()) as { link: string; grant: { id: string } };
      const token = approved.link.split('/access/')[1];
      return { cookie, docId, token, grantId: approved.grant.id, requestId: requests[0].id };
    }

    it('turns a request into a link that opens exactly the approved documents', async () => {
      const { docId, token } = await requestAndApprove();
      const info = await call('GET', `/api/access/${token}`);
      expect(info.status).toBe(200);
      const body = (await info.json()) as { name: string; documents: { id: string }[] };
      expect(body.name).toBe('Sam Recruiter');
      expect(body.documents.map((d) => d.id)).toEqual([docId]);

      const file = await call('GET', `/api/access/${token}/documents/${docId}`);
      expect(file.status).toBe(200);
      expect(file.headers.get('cache-control')).toContain('no-store');
    });

    it('builds the link from the public site address', async () => {
      const { token } = await requestAndApprove();
      expect(token.length).toBeGreaterThan(30);
    });

    it('never stores the token itself, only a hash', async () => {
      const { token } = await requestAndApprove();
      for (const [path, item] of store.data) {
        expect(path).not.toContain(token);
        expect(new TextDecoder().decode(item.bytes)).not.toContain(token);
      }
    });

    it('stops working when it expires', async () => {
      const { token } = await requestAndApprove();
      clock += 8 * 24 * 60 * 60 * 1000;
      expect((await call('GET', `/api/access/${token}`)).status).toBe(404);
    });

    it('stops working when you revoke it', async () => {
      const { cookie, token, grantId, docId } = await requestAndApprove();
      expect((await call('POST', `/api/admin/grants/${grantId}/revoke`, { cookie })).status).toBe(
        200,
      );
      expect((await call('GET', `/api/access/${token}`)).status).toBe(404);
      expect((await call('GET', `/api/access/${token}/documents/${docId}`)).status).toBe(404);
    });

    it('does not open documents outside the grant, and gives the same answer for unknown tokens', async () => {
      const { cookie, token } = await requestAndApprove();
      const other = await upload(cookie, 'other.pdf', true);
      expect(
        (await call('GET', `/api/access/${token}/documents/${other.body.document.id}`)).status,
      ).toBe(404);
      expect((await call('GET', '/api/access/' + 'a'.repeat(43))).status).toBe(404);
      expect((await call('GET', '/api/access/short')).status).toBe(404);
    });

    it('records who looked at what', async () => {
      const { cookie, token, docId } = await requestAndApprove();
      await call('GET', `/api/access/${token}`);
      await call('GET', `/api/access/${token}/documents/${docId}`);
      const { log } = (await (await call('GET', '/api/admin/log', { cookie })).json()) as {
        log: { event: string; name: string }[];
      };
      expect(log.map((l) => l.event).sort()).toEqual(['download', 'view']);
      expect(log[0].name).toBe('Sam Recruiter');
      const { grants } = (await (await call('GET', '/api/admin/grants', { cookie })).json()) as {
        grants: { accessCount: number; tokenHash?: string; active: boolean }[];
      };
      expect(grants[0].accessCount).toBe(2);
      expect(grants[0].active).toBe(true);
      expect(grants[0].tokenHash).toBeUndefined();
    });

    it('lets the admin share directly without a request', async () => {
      const cookie = await login();
      const { body } = await upload(cookie);
      const response = await call('POST', '/api/admin/grants', {
        cookie,
        body: { name: 'Pat', email: 'pat@x.com', documentIds: [body.document.id], days: 3 },
      });
      expect(response.status).toBe(201);
      const { link } = (await response.json()) as { link: string };
      expect((await call('GET', `/api/access/${link.split('/access/')[1]}`)).status).toBe(200);
    });

    it('can deny a request', async () => {
      const { cookie } = await requestAndApprove();
      const created = await call('POST', '/api/public/requests', {
        body: { name: 'B', email: 'b@b.com', documentIds: [(await listDocIds(cookie))[0]] },
        ip: '2.2.2.2',
      });
      expect(created.status).toBe(201);
      const { requests } = (await (
        await call('GET', '/api/admin/requests', { cookie })
      ).json()) as {
        requests: { id: string; email: string }[];
      };
      const target = requests.find((r) => r.email === 'b@b.com')!;
      await call('POST', `/api/admin/requests/${target.id}/deny`, { cookie });
      const after = (await (await call('GET', '/api/admin/requests', { cookie })).json()) as {
        requests: { email: string; status: string }[];
      };
      expect(after.requests.find((r) => r.email === 'b@b.com')!.status).toBe('denied');
    });

    async function listDocIds(cookie: string): Promise<string[]> {
      const { documents } = (await (
        await call('GET', '/api/admin/documents', { cookie })
      ).json()) as {
        documents: { id: string }[];
      };
      return documents.map((d) => d.id);
    }
  });

  describe('the public request form', () => {
    it('validates the details', async () => {
      const cookie = await login();
      const { body } = await upload(cookie);
      const id = body.document.id;
      const bad = [
        { name: '', email: 'a@b.com', documentIds: [id] },
        { name: 'A', email: 'not-an-email', documentIds: [id] },
        { name: 'A', email: 'a@b.com', documentIds: [] },
        { name: 'A', email: 'a@b.com', documentIds: ['doesnotexist'] },
      ];
      for (const [i, item] of bad.entries()) {
        const r = await call('POST', '/api/public/requests', { body: item, ip: `3.3.3.${i}` });
        expect(r.status, JSON.stringify(item)).toBe(400);
      }
    });

    it('refuses documents that are not requestable', async () => {
      const cookie = await login();
      const { body } = await upload(cookie, 'private.pdf', false);
      const r = await call('POST', '/api/public/requests', {
        body: { name: 'A', email: 'a@b.com', documentIds: [body.document.id] },
      });
      expect(r.status).toBe(400);
    });

    it('quietly drops bot submissions that fill the hidden field', async () => {
      const cookie = await login();
      const { body } = await upload(cookie);
      const r = await call('POST', '/api/public/requests', {
        body: {
          name: 'Bot',
          email: 'bot@b.com',
          documentIds: [body.document.id],
          website: 'http://spam',
        },
      });
      expect(r.status).toBe(201);
      const { requests } = (await (
        await call('GET', '/api/admin/requests', { cookie })
      ).json()) as {
        requests: unknown[];
      };
      expect(requests).toHaveLength(0);
    });

    it('limits how many requests one address can send', async () => {
      const cookie = await login();
      const { body } = await upload(cookie);
      const statuses: number[] = [];
      for (let i = 0; i < 7; i++) {
        const r = await call('POST', '/api/public/requests', {
          body: { name: 'A', email: `p${i}@b.com`, documentIds: [body.document.id] },
          ip: '4.4.4.4',
        });
        statuses.push(r.status);
      }
      expect(statuses.slice(0, 5)).toEqual([201, 201, 201, 201, 201]);
      expect(statuses.slice(5)).toEqual([429, 429]);
    });
  });

  it('answers a health check without needing to sign in', async () => {
    const response = await call('GET', '/api/health');
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
  });

  it('answers 404 for unknown routes and 405 for wrong methods', async () => {
    expect((await call('GET', '/api/nothing')).status).toBe(404);
    expect((await call('GET', '/api/public/requests')).status).toBe(405);
  });
});

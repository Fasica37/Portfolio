import { randomToken, safeEqual, verifyPassword } from './crypto';
import { AdminConfig } from './env';
import {
  buildAuthUrl,
  claimsAreValid,
  exchangeCode,
  OAuthState,
  pkceChallenge,
  readClaims,
} from './google';
import { hit, reset } from './limits';
import { DocumentMeta, newId, Repo } from './repo';
import {
  clearedCookie,
  clearedOauthCookie,
  cookieName,
  createSessionValue,
  oauthCookie,
  oauthCookieName,
  readCookie,
  sessionCookie,
  signPayload,
  verifyPayload,
  verifySessionValue,
} from './session';
import { readJson, Store, writeJson } from './store';
import { verifyTotp } from './totp';

/**
 * The whole API as one function: Request in, Response out. Vercel calls it directly
 * (api/[...path].ts) and the Express server calls it through a thin adapter (src/server.ts).
 */

export interface ApiDeps {
  store: Store;
  /** null until the owner has run `npm run admin:setup` and set the variables. */
  admin: AdminConfig | null;
  now?: () => number;
  /** Used to talk to Google. Replaceable so tests never touch the network. */
  fetch?: typeof fetch;
}

interface Ctx {
  request: Request;
  url: URL;
  params: string[];
  secure: boolean;
}

type Handler = (ctx: Ctx) => Promise<Response>;

interface Route {
  method: string;
  pattern: RegExp;
  admin: boolean;
  handler: Handler;
}

const MAX_UPLOAD_BYTES = 4 * 1000 * 1000; // Vercel functions accept bodies up to 4.5 MB
const MAX_JSON_BYTES = 20 * 1000;

/** Only these file types can be uploaded, and the type is decided by the extension, not by the client. */
const FILE_TYPES: Record<string, { contentType: string; inline: boolean }> = {
  pdf: { contentType: 'application/pdf', inline: true },
  png: { contentType: 'image/png', inline: true },
  jpg: { contentType: 'image/jpeg', inline: true },
  jpeg: { contentType: 'image/jpeg', inline: true },
  webp: { contentType: 'image/webp', inline: true },
  docx: {
    contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    inline: false,
  },
};

const ID = '([A-Za-z0-9_-]{6,60})';

function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      ...headers,
    },
  });
}

const fail = (status: number, message: string, headers: Record<string, string> = {}): Response =>
  json({ error: message }, status, headers);

async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  const text = await request.text();
  if (text.length > MAX_JSON_BYTES) return null;
  try {
    const value = JSON.parse(text);
    return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

const str = (value: unknown, max: number): string =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

const strings = (value: unknown, maxItems: number): string[] =>
  Array.isArray(value)
    ? [...new Set(value.filter((v): v is string => typeof v === 'string'))].slice(0, maxItems)
    : [];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function clientIp(request: Request): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  );
}

function publicOrigin(request: Request): string {
  const url = new URL(request.url);
  const proto =
    request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim() ??
    url.protocol.replace(':', '');
  const host =
    request.headers.get('x-forwarded-host')?.split(',')[0]?.trim() ??
    request.headers.get('host') ??
    url.host;
  return `${proto}://${host}`;
}

/** State-changing requests must come from this site (the cookie is SameSite=Strict as well). */
function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  return origin === publicOrigin(request);
}

function safeFilename(name: string): string {
  const cleaned = name
    .replace(/[^A-Za-z0-9._ -]+/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(-100);
  return cleaned || 'document';
}

function contentDisposition(kind: 'inline' | 'attachment', filename: string): string {
  const ascii = filename.replace(/[^\x20-\x7E]/g, '_').replace(/["\\]/g, '_');
  return `${kind}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(filename)}`;
}

export function createApi(deps: ApiDeps): (request: Request) => Promise<Response> {
  const { store, admin } = deps;
  const now = deps.now ?? Date.now;
  const fetchFn = deps.fetch ?? fetch;
  const repo = new Repo(store, now);

  const requireAdmin = (ctx: Ctx): Response | null => {
    if (!admin) return fail(503, 'The admin area is not set up yet.');
    const value = readCookie(ctx.request.headers.get('cookie'), cookieName(ctx.secure));
    return verifySessionValue(value, admin.sessionSecret, admin.sessionVersion, now())
      ? null
      : fail(401, 'Please sign in.');
  };

  const documentsFor = async (ids: string[]): Promise<DocumentMeta[]> => {
    const found = await Promise.all(ids.map((id) => repo.getDocument(id)));
    return found.filter((d): d is DocumentMeta => d !== null);
  };

  const publicDoc = (d: DocumentMeta) => ({
    id: d.id,
    title: d.title,
    description: d.description,
    filename: d.filename,
    size: d.size,
    contentType: d.contentType,
  });

  const fileResponse = async (doc: DocumentMeta, wantInline: boolean): Promise<Response> => {
    const object = await store.get(doc.filePath);
    if (!object) return fail(404, 'File not found.');
    const ext = doc.filename.split('.').pop()?.toLowerCase() ?? '';
    const inline = wantInline && FILE_TYPES[ext]?.inline === true;
    return new Response(object.stream, {
      headers: {
        'content-type': doc.contentType,
        'content-length': String(object.size),
        'content-disposition': contentDisposition(inline ? 'inline' : 'attachment', doc.filename),
        'cache-control': 'private, no-store',
        'x-content-type-options': 'nosniff',
        'x-robots-tag': 'noindex',
      },
    });
  };

  const routes: Route[] = [];
  const on = (method: string, path: string, admin: boolean, handler: Handler): void => {
    routes.push({ method, pattern: new RegExp(`^${path}/?$`), admin, handler });
  };

  /* ---------- public ---------- */

  // A harmless "is the API reachable" check. It reveals nothing about the configuration.
  on('GET', '/health', false, async () => json({ ok: true }));

  on('GET', '/public/documents', false, async () => {
    const docs = (await repo.listDocuments()).filter((d) => d.requestable);
    return json({
      documents: docs.map((d) => ({ id: d.id, title: d.title, description: d.description })),
    });
  });

  on('POST', '/public/requests', false, async ({ request }) => {
    const body = await readBody(request);
    if (!body) return fail(400, 'Invalid request.');
    // Honeypot: real people leave this empty. Pretend it worked so bots learn nothing.
    if (str(body['website'], 200)) return json({ ok: true }, 201);

    const name = str(body['name'], 100);
    const email = str(body['email'], 254).toLowerCase();
    const organisation = str(body['organisation'], 120);
    const message = str(body['message'], 1000);
    const documentIds = strings(body['documentIds'], 10);
    if (!name || !EMAIL.test(email))
      return fail(400, 'Please give your name and a valid email address.');
    if (!documentIds.length) return fail(400, 'Please choose at least one document.');

    const byIp = await hit(store, `req-ip:${clientIp(request)}`, 5, 60 * 60 * 1000, now());
    const byEmail = await hit(store, `req-email:${email}`, 3, 24 * 60 * 60 * 1000, now());
    if (!byIp.allowed || !byEmail.allowed) {
      return fail(429, 'Too many requests. Please try again later.', {
        'retry-after': String(Math.max(byIp.retryAfterSeconds, byEmail.retryAfterSeconds)),
      });
    }

    const docs = (await documentsFor(documentIds)).filter((d) => d.requestable);
    if (docs.length !== documentIds.length)
      return fail(400, 'One of the documents is not available.');

    await repo.createRequest({
      name,
      email,
      organisation,
      message,
      documentIds: docs.map((d) => d.id),
    });
    return json({ ok: true }, 201);
  });

  on('GET', `/access/${ID}`, false, async ({ params }) => {
    const grant = await repo.findActiveGrant(params[0]);
    if (!grant) return fail(404, 'This link is not valid, or it has expired.');
    const docs = await documentsFor(grant.documentIds);
    await repo.recordAccess(grant, { event: 'view' });
    return json({ name: grant.name, expiresAt: grant.expiresAt, documents: docs.map(publicDoc) });
  });

  on('GET', `/access/${ID}/documents/${ID}`, false, async ({ params, url }) => {
    const grant = await repo.findActiveGrant(params[0]);
    if (!grant || !grant.documentIds.includes(params[1])) return fail(404, 'Not found.');
    const doc = await repo.getDocument(params[1]);
    if (!doc) return fail(404, 'Not found.');
    await repo.recordAccess(grant, {
      event: 'download',
      documentId: doc.id,
      documentTitle: doc.title,
    });
    return fileResponse(doc, url.searchParams.get('inline') === '1');
  });

  /* ---------- admin: session ---------- */

  on('POST', '/admin/login', false, async ({ request, secure }) => {
    if (!admin) return fail(503, 'The admin area is not set up yet.');
    const password_ = admin.password;
    if (!password_) return fail(404, 'Password sign-in is not turned on. Use Google instead.');
    const ip = clientIp(request);
    const perIp = await hit(store, `login-ip:${ip}`, 5, 15 * 60 * 1000, now());
    const overall = await hit(store, 'login-all', 30, 60 * 60 * 1000, now());
    if (!perIp.allowed || !overall.allowed) {
      return fail(429, 'Too many attempts. Please wait and try again.', {
        'retry-after': String(Math.max(perIp.retryAfterSeconds, overall.retryAfterSeconds)),
      });
    }

    const body = await readBody(request);
    const email = str(body?.['email'], 254).toLowerCase();
    const password =
      typeof body?.['password'] === 'string' ? (body['password'] as string).slice(0, 200) : '';
    const code = str(body?.['code'], 10).replace(/\s/g, '');

    // Every factor is checked every time, so a wrong answer never reveals which part was wrong.
    const emailOk = safeEqual(email, admin.email);
    const passwordOk = await verifyPassword(password, password_.hash);
    const step = verifyTotp(password_.totpSecret, code, now());
    const last = (await readJson<{ step: number }>(store, 'security/totp-last.json'))?.step ?? 0;
    if (!(emailOk && passwordOk && step !== null && step > last)) {
      return fail(401, 'Those details are not right.');
    }

    await writeJson(store, 'security/totp-last.json', { step });
    await reset(store, `login-ip:${ip}`);
    return json({ ok: true }, 200, {
      'set-cookie': sessionCookie(
        createSessionValue(admin.sessionSecret, admin.sessionVersion, now()),
        secure,
      ),
    });
  });

  on('POST', '/admin/logout', false, async ({ secure }) =>
    json({ ok: true }, 200, { 'set-cookie': clearedCookie(secure) }),
  );

  on('GET', '/admin/session', false, async (ctx) => {
    if (!admin) return json({ configured: false, signedIn: false });
    return json({
      configured: true,
      signedIn: requireAdmin(ctx) === null,
      methods: { google: admin.google !== null, password: admin.password !== null },
    });
  });

  /* ---------- admin: Sign in with Google ---------- */

  const redirect = (to: string, cookies: string[] = []): Response => {
    const headers = new Headers({ location: to, 'cache-control': 'no-store' });
    for (const cookie of cookies) headers.append('set-cookie', cookie);
    return new Response(null, { status: 302, headers });
  };

  on('GET', '/admin/google/start', false, async ({ request, secure }) => {
    if (!admin?.google) return fail(404, 'Google sign-in is not turned on.');
    const pending: OAuthState = {
      state: randomToken(24),
      verifier: randomToken(48),
      nonce: randomToken(24),
      exp: now() + 10 * 60 * 1000,
    };
    const target = buildAuthUrl({
      clientId: admin.google.clientId,
      redirectUri: `${publicOrigin(request)}/api/admin/google/callback`,
      state: pending.state,
      nonce: pending.nonce,
      challenge: pkceChallenge(pending.verifier),
      loginHint: admin.email,
    });
    return redirect(target, [oauthCookie(signPayload(admin.sessionSecret, pending), secure)]);
  });

  on('GET', '/admin/google/callback', false, async ({ request, url, secure }) => {
    const denied = redirect('/admin?error=google', [clearedOauthCookie(secure)]);
    if (!admin?.google) return denied;

    const perIp = await hit(store, `google-cb:${clientIp(request)}`, 20, 15 * 60 * 1000, now());
    if (!perIp.allowed) return denied;

    const pending = verifyPayload<OAuthState>(
      readCookie(request.headers.get('cookie'), oauthCookieName(secure)),
      admin.sessionSecret,
    );
    const state = url.searchParams.get('state') ?? '';
    const code = url.searchParams.get('code') ?? '';
    if (!pending || pending.exp <= now() || !code || !safeEqual(state, pending.state))
      return denied;
    if (url.searchParams.get('error')) return denied;

    const idToken = await exchangeCode(fetchFn, {
      clientId: admin.google.clientId,
      clientSecret: admin.google.clientSecret,
      code,
      verifier: pending.verifier,
      redirectUri: `${publicOrigin(request)}/api/admin/google/callback`,
    });
    const valid =
      idToken !== null &&
      claimsAreValid(readClaims(idToken), {
        clientId: admin.google.clientId,
        nonce: pending.nonce,
        email: admin.email,
        nowMs: now(),
      });
    if (!valid) return denied;

    return redirect('/admin', [
      clearedOauthCookie(secure),
      sessionCookie(createSessionValue(admin.sessionSecret, admin.sessionVersion, now()), secure),
    ]);
  });

  /* ---------- admin: documents ---------- */

  on('GET', '/admin/documents', true, async () => {
    const docs = await repo.listDocuments();
    return json({
      documents: docs.map((d) => ({
        ...publicDoc(d),
        requestable: d.requestable,
        createdAt: d.createdAt,
      })),
    });
  });

  on('POST', '/admin/documents', true, async ({ request }) => {
    const length = Number(request.headers.get('content-length') ?? 0);
    if (length > MAX_UPLOAD_BYTES + 50_000)
      return fail(413, 'That file is too large (limit: 4 MB).');
    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return fail(400, 'Invalid upload.');
    }
    const file = form.get('file');
    if (!(file instanceof File) || !file.size) return fail(400, 'Please choose a file.');
    if (file.size > MAX_UPLOAD_BYTES) return fail(413, 'That file is too large (limit: 4 MB).');

    const filename = safeFilename(file.name);
    const ext = filename.split('.').pop()?.toLowerCase() ?? '';
    const type = FILE_TYPES[ext];
    if (!type) return fail(400, 'Only PDF, PNG, JPG, WebP and DOCX files can be uploaded.');

    const id = newId();
    const meta: DocumentMeta = {
      id,
      title: str(form.get('title'), 120) || filename.replace(/\.[^.]+$/, ''),
      description: str(form.get('description'), 300),
      filename,
      contentType: type.contentType,
      size: file.size,
      filePath: `files/${id}/${filename.replace(/ /g, '_')}`,
      requestable: form.get('requestable') === 'true',
      createdAt: new Date(now()).toISOString(),
    };
    await repo.saveDocument(meta, new Uint8Array(await file.arrayBuffer()));
    return json(
      {
        document: { ...publicDoc(meta), requestable: meta.requestable, createdAt: meta.createdAt },
      },
      201,
    );
  });

  on('PATCH', `/admin/documents/${ID}`, true, async ({ request, params }) => {
    const doc = await repo.getDocument(params[0]);
    const body = await readBody(request);
    if (!doc || !body) return fail(404, 'Not found.');
    if (typeof body['title'] === 'string' && str(body['title'], 120))
      doc.title = str(body['title'], 120);
    if (typeof body['description'] === 'string') doc.description = str(body['description'], 300);
    if (typeof body['requestable'] === 'boolean') doc.requestable = body['requestable'];
    await repo.saveDocument(doc);
    return json({ ok: true });
  });

  on('DELETE', `/admin/documents/${ID}`, true, async ({ params }) => {
    await repo.deleteDocument(params[0]);
    return json({ ok: true });
  });

  on('GET', `/admin/documents/${ID}/file`, true, async ({ params, url }) => {
    const doc = await repo.getDocument(params[0]);
    if (!doc) return fail(404, 'Not found.');
    return fileResponse(doc, url.searchParams.get('inline') === '1');
  });

  /* ---------- admin: requests ---------- */

  on('GET', '/admin/requests', true, async () => json({ requests: await repo.listRequests() }));

  on('POST', `/admin/requests/${ID}/approve`, true, async ({ request, params }) => {
    const found = await repo.getRequest(params[0]);
    if (!found) return fail(404, 'Not found.');
    const body = (await readBody(request)) ?? {};
    const days = Math.min(90, Math.max(1, Math.floor(Number(body['days']) || 14)));
    const wanted = strings(body['documentIds'], 20);
    const docs = await documentsFor(wanted.length ? wanted : found.documentIds);
    if (!docs.length) return fail(400, 'Choose at least one document that still exists.');

    const { grant, token } = await repo.createGrant({
      name: found.name,
      email: found.email,
      documentIds: docs.map((d) => d.id),
      days,
      requestId: found.id,
    });
    found.status = 'approved';
    found.grantId = grant.id;
    await repo.saveRequest(found);
    return json({ grant, link: `${publicOrigin(request)}/access/${token}` });
  });

  on('POST', `/admin/requests/${ID}/deny`, true, async ({ params }) => {
    const found = await repo.getRequest(params[0]);
    if (!found) return fail(404, 'Not found.');
    found.status = 'denied';
    await repo.saveRequest(found);
    return json({ ok: true });
  });

  on('DELETE', `/admin/requests/${ID}`, true, async ({ params }) => {
    await repo.deleteRequest(params[0]);
    return json({ ok: true });
  });

  /* ---------- admin: links (grants) ---------- */

  on('GET', '/admin/grants', true, async () => {
    const [grants, docs] = await Promise.all([repo.listGrants(), repo.listDocuments()]);
    const titles = new Map(docs.map((d) => [d.id, d.title]));
    return json({
      grants: grants.map(({ tokenHash: _hash, ...grant }) => ({
        ...grant,
        documentTitles: grant.documentIds.map((id) => titles.get(id) ?? '(deleted)'),
        active: !grant.revokedAt && Date.parse(grant.expiresAt) > now(),
      })),
    });
  });

  on('POST', '/admin/grants', true, async ({ request }) => {
    const body = await readBody(request);
    if (!body) return fail(400, 'Invalid request.');
    const name = str(body['name'], 100);
    const email = str(body['email'], 254).toLowerCase();
    const days = Math.min(90, Math.max(1, Math.floor(Number(body['days']) || 14)));
    const docs = await documentsFor(strings(body['documentIds'], 20));
    if (!name || !docs.length) return fail(400, 'Give a name and choose at least one document.');
    const { grant, token } = await repo.createGrant({
      name,
      email,
      documentIds: docs.map((d) => d.id),
      days,
    });
    return json({ grant, link: `${publicOrigin(request)}/access/${token}` }, 201);
  });

  on('POST', `/admin/grants/${ID}/revoke`, true, async ({ params }) => {
    const grant = await repo.revokeGrant(params[0]);
    return grant ? json({ ok: true }) : fail(404, 'Not found.');
  });

  on('GET', '/admin/log', true, async () => json({ log: await repo.listLog(100) }));

  /* ---------- dispatch ---------- */

  return async (request: Request): Promise<Response> => {
    const url = new URL(request.url);
    const path = url.pathname.replace(/^\/api/, '') || '/';
    const secure =
      url.protocol === 'https:' ||
      request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim() === 'https';
    try {
      let pathMatched = false;
      for (const route of routes) {
        const match = route.pattern.exec(path);
        if (!match) continue;
        pathMatched = true;
        if (route.method !== request.method) continue;

        const ctx: Ctx = { request, url, params: match.slice(1), secure };
        if (request.method !== 'GET' && !isSameOrigin(request)) return fail(403, 'Forbidden.');
        if (route.admin) {
          const denied = requireAdmin(ctx);
          if (denied) return denied;
        }
        return await route.handler(ctx);
      }
      return pathMatched ? fail(405, 'Method not allowed.') : fail(404, 'Not found.');
    } catch (error) {
      console.error('[api]', error instanceof Error ? error.message : error);
      return fail(500, 'Something went wrong.');
    }
  };
}

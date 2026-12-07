// @vitest-environment node
import { b64url } from './crypto';
import { AdminConfig } from './env';
import { claimsAreValid, pkceChallenge } from './google';
import { MemoryStore } from './memory-store';
import { createApi } from './router';
import { readAdminConfig } from './env';

const ORIGIN = 'https://site.test';
const CLIENT_ID = 'client-123.apps.googleusercontent.com';
const OWNER = 'owner@gmail.com';
const T0 = 1_700_000_000_000;

const admin: AdminConfig = {
  email: OWNER,
  sessionSecret: 's'.repeat(48),
  sessionVersion: '1',
  google: { clientId: CLIENT_ID, clientSecret: 'secret' },
  password: null,
};

const idToken = (claims: Record<string, unknown>) =>
  `${b64url('{"alg":"RS256"}')}.${b64url(JSON.stringify(claims))}.signature`;

describe('Sign in with Google', () => {
  let tokenRequests: URLSearchParams[];
  let tokenResponse: () => Response;
  let claimsFor: (nonce: string) => Record<string, unknown>;
  let api: (request: Request) => Promise<Response>;

  beforeEach(() => {
    tokenRequests = [];
    claimsFor = (nonce) => ({
      iss: 'https://accounts.google.com',
      aud: CLIENT_ID,
      exp: Math.floor(T0 / 1000) + 3600,
      nonce,
      email: OWNER,
      email_verified: true,
    });
    const fakeFetch = async (_url: string | URL | Request, init?: RequestInit) => {
      tokenRequests.push(new URLSearchParams(String(init?.body)));
      return tokenResponse();
    };
    api = createApi({
      store: new MemoryStore(),
      admin,
      now: () => T0,
      fetch: fakeFetch as typeof fetch,
    });
  });

  const get = (path: string, cookie?: string, ip = '1.2.3.4') =>
    api(
      new Request(`${ORIGIN}${path}`, {
        headers: {
          host: 'site.test',
          'x-forwarded-proto': 'https',
          'x-forwarded-for': ip,
          ...(cookie ? { cookie } : {}),
        },
      }),
    );

  /** Starts a sign-in and returns what the browser would hold: Google's address and our cookie. */
  async function start() {
    const response = await get('/api/admin/google/start');
    expect(response.status).toBe(302);
    const location = new URL(response.headers.get('location')!);
    const cookie = response.headers.get('set-cookie')!.split(';')[0];
    return { response, location, cookie };
  }

  /** What a Google token answer for this sign-in looks like. */
  const googleAnswers = (nonce: string) => {
    tokenResponse = () => Response.json({ id_token: idToken(claimsFor(nonce)) });
  };

  const nonceOf = (cookie: string): string => {
    const body = cookie.split('=')[1].split('.')[0];
    return JSON.parse(Buffer.from(body, 'base64url').toString()).nonce;
  };

  it('sends the browser to Google with PKCE, a state, a nonce and the owner as a hint', async () => {
    const { location, response } = await start();
    expect(location.origin + location.pathname).toBe(
      'https://accounts.google.com/o/oauth2/v2/auth',
    );
    const q = location.searchParams;
    expect(q.get('client_id')).toBe(CLIENT_ID);
    expect(q.get('redirect_uri')).toBe(`${ORIGIN}/api/admin/google/callback`);
    expect(q.get('response_type')).toBe('code');
    expect(q.get('scope')).toBe('openid email');
    expect(q.get('code_challenge_method')).toBe('S256');
    expect(q.get('code_challenge')).toBeTruthy();
    expect(q.get('state')!.length).toBeGreaterThan(20);
    expect(q.get('nonce')!.length).toBeGreaterThan(20);
    expect(q.get('login_hint')).toBe(OWNER);
    const cookie = response.headers.get('set-cookie')!;
    expect(cookie).toContain('__Host-fz_oauth=');
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Lax');
  });

  it('signs the owner in and sends them to the admin page', async () => {
    const { location, cookie } = await start();
    googleAnswers(nonceOf(cookie));
    const response = await get(
      `/api/admin/google/callback?code=abc&state=${location.searchParams.get('state')}`,
      cookie,
    );

    expect(response.status).toBe(302);
    expect(response.headers.get('location')).toBe('/admin');
    const cookies = response.headers.getSetCookie();
    const session = cookies.find((c) => c.startsWith('__Host-fz_admin='))!;
    expect(session).toContain('HttpOnly');
    expect(session).toContain('SameSite=Strict');
    expect(cookies.some((c) => c.startsWith('__Host-fz_oauth=;'))).toBe(true);

    // the session really works
    const sessionCookie = session.split(';')[0];
    const check = await get('/api/admin/documents', sessionCookie);
    expect(check.status).toBe(200);

    // and the code was exchanged with the right proof
    expect(tokenRequests).toHaveLength(1);
    expect(tokenRequests[0].get('grant_type')).toBe('authorization_code');
    expect(tokenRequests[0].get('code')).toBe('abc');
    expect(tokenRequests[0].get('client_secret')).toBe('secret');
    expect(pkceChallenge(tokenRequests[0].get('code_verifier')!)).toBe(
      location.searchParams.get('code_challenge'),
    );
  });

  const rejected = (response: Response) => {
    expect(response.status).toBe(302);
    expect(response.headers.get('location')).toBe('/admin?error=google');
    expect(
      response.headers
        .getSetCookie()
        .some((c) => c.startsWith('__Host-fz_admin=') && !c.includes('Max-Age=0')),
    ).toBe(false);
  };

  it('turns away a different Google account', async () => {
    const { location, cookie } = await start();
    claimsFor = (nonce) => ({ ...baseClaims(nonce), email: 'stranger@gmail.com' });
    tokenResponse = () => Response.json({ id_token: idToken(claimsFor(nonceOf(cookie))) });
    rejected(
      await get(
        `/api/admin/google/callback?code=abc&state=${location.searchParams.get('state')}`,
        cookie,
      ),
    );
  });

  const baseClaims = (nonce: string) => ({
    iss: 'https://accounts.google.com',
    aud: CLIENT_ID,
    exp: Math.floor(T0 / 1000) + 3600,
    nonce,
    email: OWNER,
    email_verified: true,
  });

  it.each([
    ['an unverified email', (c: Record<string, unknown>) => ({ ...c, email_verified: false })],
    [
      'a token for another app',
      (c: Record<string, unknown>) => ({ ...c, aud: 'someone-elses-client' }),
    ],
    [
      'an expired token',
      (c: Record<string, unknown>) => ({ ...c, exp: Math.floor(T0 / 1000) - 10 }),
    ],
    ['the wrong issuer', (c: Record<string, unknown>) => ({ ...c, iss: 'https://evil.example' })],
    [
      'a token from another sign-in (wrong nonce)',
      (c: Record<string, unknown>) => ({ ...c, nonce: 'other' }),
    ],
  ])('turns away %s', async (_label, tamper) => {
    const { location, cookie } = await start();
    tokenResponse = () => Response.json({ id_token: idToken(tamper(baseClaims(nonceOf(cookie)))) });
    rejected(
      await get(
        `/api/admin/google/callback?code=abc&state=${location.searchParams.get('state')}`,
        cookie,
      ),
    );
  });

  it('turns away a wrong state, a missing cookie, a forged cookie and a missing code', async () => {
    const { location, cookie } = await start();
    googleAnswers(nonceOf(cookie));
    const state = location.searchParams.get('state');
    rejected(await get(`/api/admin/google/callback?code=abc&state=wrong`, cookie));
    rejected(await get(`/api/admin/google/callback?code=abc&state=${state}`));
    rejected(await get(`/api/admin/google/callback?code=abc&state=${state}`, cookie + 'x'));
    rejected(await get(`/api/admin/google/callback?state=${state}`, cookie));
    expect(tokenRequests).toHaveLength(0);
  });

  it('turns away a sign-in that took more than ten minutes', async () => {
    const { location, cookie } = await start();
    googleAnswers(nonceOf(cookie));
    const late = createApi({
      store: new MemoryStore(),
      admin,
      now: () => T0 + 11 * 60 * 1000,
      fetch: (async () => tokenResponse()) as typeof fetch,
    });
    const response = await late(
      new Request(
        `${ORIGIN}/api/admin/google/callback?code=abc&state=${location.searchParams.get('state')}`,
        {
          headers: { host: 'site.test', 'x-forwarded-proto': 'https', cookie },
        },
      ),
    );
    rejected(response);
  });

  it('turns away a token request that Google refuses or that fails', async () => {
    const { location, cookie } = await start();
    tokenResponse = () => new Response('{"error":"invalid_grant"}', { status: 400 });
    rejected(
      await get(
        `/api/admin/google/callback?code=abc&state=${location.searchParams.get('state')}`,
        cookie,
      ),
    );
  });

  it('turns away Google reporting an error (the user pressed Cancel)', async () => {
    const { location, cookie } = await start();
    rejected(
      await get(
        `/api/admin/google/callback?error=access_denied&state=${location.searchParams.get('state')}`,
        cookie,
      ),
    );
  });

  it('is not available when Google is not configured, and reports which sign-in methods exist', async () => {
    const off = createApi({
      store: new MemoryStore(),
      admin: { ...admin, google: null, password: { hash: 'x', totpSecret: 'y' } },
      now: () => T0,
    });
    const response = await off(
      new Request(`${ORIGIN}/api/admin/google/start`, { headers: { host: 'site.test' } }),
    );
    expect(response.status).toBe(404);
    const session = await (
      await off(new Request(`${ORIGIN}/api/admin/session`, { headers: { host: 'site.test' } }))
    ).json();
    expect(session.methods).toEqual({ google: false, password: true });

    const on = await (await get('/api/admin/session')).json();
    expect(on.methods).toEqual({ google: true, password: false });
  });

  it('refuses password sign-in when only Google is set up', async () => {
    const response = await api(
      new Request(`${ORIGIN}/api/admin/login`, {
        method: 'POST',
        headers: {
          origin: ORIGIN,
          host: 'site.test',
          'x-forwarded-proto': 'https',
          'content-type': 'application/json',
        },
        body: JSON.stringify({ email: OWNER, password: 'x'.repeat(12), code: '123456' }),
      }),
    );
    expect(response.status).toBe(404);
  });
});

describe('claimsAreValid', () => {
  const expected = { clientId: CLIENT_ID, nonce: 'n', email: OWNER, nowMs: T0 };
  const good = {
    iss: 'accounts.google.com',
    aud: CLIENT_ID,
    exp: T0 / 1000 + 60,
    nonce: 'n',
    email: 'Owner@Gmail.com',
    email_verified: 'true',
  };

  it('accepts either Google issuer form, ignores email case, and accepts "true" as a string', () => {
    expect(claimsAreValid(good, expected)).toBe(true);
    expect(claimsAreValid({ ...good, iss: 'https://accounts.google.com' }, expected)).toBe(true);
  });

  it('rejects missing fields and null', () => {
    expect(claimsAreValid(null, expected)).toBe(false);
    expect(claimsAreValid({}, expected)).toBe(false);
    expect(claimsAreValid({ ...good, nonce: undefined }, expected)).toBe(false);
  });
});

describe('reading the admin settings', () => {
  const base = { ADMIN_EMAIL: 'Me@Example.com', SESSION_SECRET: 'x'.repeat(40) };

  it('needs an email, a session secret and at least one way in', () => {
    expect(readAdminConfig({})).toBeNull();
    expect(readAdminConfig(base)).toBeNull();
    expect(
      readAdminConfig({
        ...base,
        SESSION_SECRET: 'short',
        GOOGLE_CLIENT_ID: 'a',
        GOOGLE_CLIENT_SECRET: 'b',
      }),
    ).toBeNull();
  });

  it('works with Google only, with a password only, or with both', () => {
    const google = readAdminConfig({ ...base, GOOGLE_CLIENT_ID: 'a', GOOGLE_CLIENT_SECRET: 'b' });
    expect(google?.email).toBe('me@example.com');
    expect(google?.google).toEqual({ clientId: 'a', clientSecret: 'b' });
    expect(google?.password).toBeNull();

    const password = readAdminConfig({ ...base, ADMIN_PASSWORD_HASH: 'h', ADMIN_TOTP_SECRET: 't' });
    expect(password?.google).toBeNull();
    expect(password?.password).toEqual({ hash: 'h', totpSecret: 't' });

    const both = readAdminConfig({
      ...base,
      GOOGLE_CLIENT_ID: 'a',
      GOOGLE_CLIENT_SECRET: 'b',
      ADMIN_PASSWORD_HASH: 'h',
      ADMIN_TOTP_SECRET: 't',
    });
    expect(both?.google).not.toBeNull();
    expect(both?.password).not.toBeNull();
  });

  it('needs both halves of each method', () => {
    expect(readAdminConfig({ ...base, GOOGLE_CLIENT_ID: 'a' })).toBeNull();
    expect(readAdminConfig({ ...base, ADMIN_PASSWORD_HASH: 'h' })).toBeNull();
  });
});

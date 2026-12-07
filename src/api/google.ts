import { b64url, fromB64url, safeEqual } from './crypto';
import { createHash } from 'node:crypto';

/**
 * "Sign in with Google" using the standard authorization-code flow with PKCE, run on the server.
 * The browser only ever sees a redirect to Google and a redirect back. The ID token is fetched
 * by this server straight from Google over HTTPS (never taken from the browser), and the
 * address in it must match the owner's address exactly.
 */

export const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
export const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';

export interface OAuthState {
  state: string;
  verifier: string;
  nonce: string;
  exp: number;
}

export function pkceChallenge(verifier: string): string {
  return b64url(createHash('sha256').update(verifier).digest());
}

export function buildAuthUrl(options: {
  clientId: string;
  redirectUri: string;
  state: string;
  nonce: string;
  challenge: string;
  loginHint: string;
}): string {
  const url = new URL(GOOGLE_AUTH_URL);
  url.search = new URLSearchParams({
    client_id: options.clientId,
    redirect_uri: options.redirectUri,
    response_type: 'code',
    scope: 'openid email',
    state: options.state,
    nonce: options.nonce,
    code_challenge: options.challenge,
    code_challenge_method: 'S256',
    login_hint: options.loginHint,
    prompt: 'select_account',
  }).toString();
  return url.toString();
}

/** Trades the one-time code for an ID token. Returns null on any failure. */
export async function exchangeCode(
  fetchFn: typeof fetch,
  options: {
    clientId: string;
    clientSecret: string;
    code: string;
    verifier: string;
    redirectUri: string;
  },
): Promise<string | null> {
  try {
    const response = await fetchFn(GOOGLE_TOKEN_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: options.clientId,
        client_secret: options.clientSecret,
        code: options.code,
        code_verifier: options.verifier,
        redirect_uri: options.redirectUri,
        grant_type: 'authorization_code',
      }).toString(),
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { id_token?: unknown };
    return typeof data.id_token === 'string' ? data.id_token : null;
  } catch {
    return null;
  }
}

export interface IdTokenClaims {
  iss?: string;
  aud?: string;
  exp?: number;
  nonce?: string;
  email?: string;
  email_verified?: boolean | string;
}

/** Reads the claims out of the token. It came directly from Google over TLS, so no signature check is needed. */
export function readClaims(idToken: string): IdTokenClaims | null {
  const part = idToken.split('.')[1];
  if (!part) return null;
  try {
    return JSON.parse(fromB64url(part).toString('utf8')) as IdTokenClaims;
  } catch {
    return null;
  }
}

/** Accepts the token only if it is for this app, is fresh, answers this sign-in, and names the owner. */
export function claimsAreValid(
  claims: IdTokenClaims | null,
  expected: { clientId: string; nonce: string; email: string; nowMs: number },
): boolean {
  if (!claims) return false;
  const issuerOk =
    claims.iss === 'https://accounts.google.com' || claims.iss === 'accounts.google.com';
  const verified = claims.email_verified === true || claims.email_verified === 'true';
  return (
    issuerOk &&
    claims.aud === expected.clientId &&
    typeof claims.exp === 'number' &&
    claims.exp * 1000 > expected.nowMs &&
    typeof claims.nonce === 'string' &&
    safeEqual(claims.nonce, expected.nonce) &&
    verified &&
    typeof claims.email === 'string' &&
    safeEqual(claims.email.trim().toLowerCase(), expected.email)
  );
}

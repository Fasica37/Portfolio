import { b64url, fromB64url, hmacB64url, safeEqual } from './crypto';

/**
 * Stateless admin session: a signed, expiring value in an HttpOnly cookie.
 * `version` lets the owner sign every session out at once by changing SESSION_VERSION.
 */

interface SessionPayload {
  exp: number;
  v: string;
}

export const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

/** Browsers only honour the `__Host-` prefix over HTTPS, so plain localhost uses a plain name. */
export function cookieName(secure: boolean): string {
  return secure ? '__Host-fz_admin' : 'fz_admin';
}

export function createSessionValue(secret: string, version: string, nowMs: number): string {
  const payload: SessionPayload = { exp: nowMs + SESSION_TTL_MS, v: version };
  const body = b64url(JSON.stringify(payload));
  return `${body}.${hmacB64url(secret, body)}`;
}

export function verifySessionValue(
  value: string | undefined,
  secret: string,
  version: string,
  nowMs: number,
): boolean {
  if (!value) return false;
  const [body, signature] = value.split('.');
  if (!body || !signature) return false;
  if (!safeEqual(signature, hmacB64url(secret, body))) return false;
  try {
    const payload = JSON.parse(fromB64url(body).toString('utf8')) as SessionPayload;
    return payload.exp > nowMs && payload.v === version;
  } catch {
    return false;
  }
}

export function readCookie(header: string | null, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return rest.join('=');
  }
  return undefined;
}

export function sessionCookie(value: string, secure: boolean): string {
  return [
    `${cookieName(secure)}=${value}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
    ...(secure ? ['Secure'] : []),
  ].join('; ');
}

export function clearedCookie(secure: boolean): string {
  return [
    `${cookieName(secure)}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    'Max-Age=0',
    ...(secure ? ['Secure'] : []),
  ].join('; ');
}

/* A short-lived signed value, used to remember the Google sign-in in progress. */

export function signPayload(secret: string, payload: object): string {
  const body = b64url(JSON.stringify(payload));
  return `${body}.${hmacB64url(secret, body)}`;
}

export function verifyPayload<T>(value: string | undefined, secret: string): T | null {
  if (!value) return null;
  const [body, signature] = value.split('.');
  if (!body || !signature || !safeEqual(signature, hmacB64url(secret, body))) return null;
  try {
    return JSON.parse(fromB64url(body).toString('utf8')) as T;
  } catch {
    return null;
  }
}

/** SameSite=Lax (not Strict): the browser comes back from google.com, a cross-site navigation. */
export const oauthCookieName = (secure: boolean): string =>
  secure ? '__Host-fz_oauth' : 'fz_oauth';

export function oauthCookie(value: string, secure: boolean): string {
  return [
    `${oauthCookieName(secure)}=${value}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=600',
    ...(secure ? ['Secure'] : []),
  ].join('; ');
}

export function clearedOauthCookie(secure: boolean): string {
  return [
    `${oauthCookieName(secure)}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
    ...(secure ? ['Secure'] : []),
  ].join('; ');
}

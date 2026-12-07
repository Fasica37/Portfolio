// @vitest-environment node
import { hashPassword, safeEqual, verifyPassword } from './crypto';
import { base32Decode, base32Encode, generateTotpSecret, totpAtStep, verifyTotp } from './totp';
import {
  clearedCookie,
  createSessionValue,
  readCookie,
  SESSION_TTL_MS,
  sessionCookie,
  verifySessionValue,
} from './session';

describe('password hashing', () => {
  it('accepts the right password and rejects others', async () => {
    const stored = await hashPassword('correct horse battery');
    expect(stored.startsWith('scrypt:')).toBe(true);
    expect(await verifyPassword('correct horse battery', stored)).toBe(true);
    expect(await verifyPassword('wrong', stored)).toBe(false);
  });

  it('salts every hash differently', async () => {
    expect(await hashPassword('same')).not.toBe(await hashPassword('same'));
  });

  it('rejects malformed stored values instead of throwing', async () => {
    expect(await verifyPassword('x', '')).toBe(false);
    expect(await verifyPassword('x', 'bcrypt:1:2:3:4:5')).toBe(false);
  });

  it('compares strings in constant time without caring about length', () => {
    expect(safeEqual('abc', 'abc')).toBe(true);
    expect(safeEqual('abc', 'abd')).toBe(false);
    expect(safeEqual('abc', 'abcd')).toBe(false);
  });
});

describe('one-time codes (TOTP)', () => {
  // RFC 6238 test secret "12345678901234567890"; at T=59s the 8-digit code is 94287082
  const rfcSecret = base32Encode(Buffer.from('12345678901234567890'));

  it('produces the RFC 6238 reference code', () => {
    expect(rfcSecret).toBe('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ');
    expect(totpAtStep(rfcSecret, 1)).toBe('287082');
  });

  it('round-trips base32', () => {
    const secret = generateTotpSecret();
    expect(base32Encode(base32Decode(secret))).toBe(secret);
  });

  it('accepts the current code and one step of clock drift, nothing else', () => {
    const now = 1_700_000_000_000;
    const step = Math.floor(now / 30_000);
    expect(verifyTotp(rfcSecret, totpAtStep(rfcSecret, step), now)).toBe(step);
    expect(verifyTotp(rfcSecret, totpAtStep(rfcSecret, step - 1), now)).toBe(step - 1);
    expect(verifyTotp(rfcSecret, totpAtStep(rfcSecret, step + 5), now)).toBeNull();
    expect(verifyTotp(rfcSecret, 'abcdef', now)).toBeNull();
    expect(verifyTotp(rfcSecret, '12345', now)).toBeNull();
  });
});

describe('admin session cookie', () => {
  const secret = 'x'.repeat(40);
  const now = 1_700_000_000_000;

  it('verifies a fresh session', () => {
    const value = createSessionValue(secret, '1', now);
    expect(verifySessionValue(value, secret, '1', now + 1000)).toBe(true);
  });

  it('rejects expired, tampered, re-versioned and foreign-secret sessions', () => {
    const value = createSessionValue(secret, '1', now);
    expect(verifySessionValue(value, secret, '1', now + SESSION_TTL_MS + 1)).toBe(false);
    expect(verifySessionValue(value + 'x', secret, '1', now)).toBe(false);
    expect(verifySessionValue(value, secret, '2', now)).toBe(false);
    expect(verifySessionValue(value, 'y'.repeat(40), '1', now)).toBe(false);
    expect(verifySessionValue(undefined, secret, '1', now)).toBe(false);
    expect(verifySessionValue('nonsense', secret, '1', now)).toBe(false);
  });

  it('sets a hardened cookie, with the __Host- prefix over HTTPS', () => {
    const secure = sessionCookie('v', true);
    expect(secure).toContain('__Host-fz_admin=v');
    expect(secure).toContain('HttpOnly');
    expect(secure).toContain('SameSite=Strict');
    expect(secure).toContain('Secure');
    expect(sessionCookie('v', false)).not.toContain('Secure');
    expect(clearedCookie(true)).toContain('Max-Age=0');
  });

  it('reads one cookie out of a header', () => {
    expect(readCookie('a=1; fz_admin=abc.def; b=2', 'fz_admin')).toBe('abc.def');
    expect(readCookie(null, 'fz_admin')).toBeUndefined();
  });
});

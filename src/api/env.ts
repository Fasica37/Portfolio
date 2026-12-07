/** Configuration, read from environment variables. Nothing secret is ever written in code. */

export interface AdminConfig {
  /** The one person allowed in. Google sign-in must return exactly this address. */
  email: string;
  sessionSecret: string;
  sessionVersion: string;
  /** "Sign in with Google". Present when GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are set. */
  google: { clientId: string; clientSecret: string } | null;
  /** Email + password + authenticator code. Present when the password variables are set. */
  password: { hash: string; totpSecret: string } | null;
}

let envFileLoaded = false;

/** Local development: read `.env.local` if there is one. On Vercel the variables are already set. */
export function loadLocalEnvFile(): void {
  if (envFileLoaded) return;
  envFileLoaded = true;
  try {
    (process as unknown as { loadEnvFile?: (path: string) => void }).loadEnvFile?.('.env.local');
  } catch {
    // no .env.local: fine
  }
}

/**
 * Returns the admin settings, or null when the admin area has not been set up yet.
 * It needs the owner's email, a session secret, and at least one way to sign in.
 */
export function readAdminConfig(
  env: Record<string, string | undefined> = process.env,
): AdminConfig | null {
  const email = env['ADMIN_EMAIL']?.trim().toLowerCase();
  const sessionSecret = env['SESSION_SECRET']?.trim();
  if (!email || !sessionSecret || sessionSecret.length < 32) return null;

  const clientId = env['GOOGLE_CLIENT_ID']?.trim();
  const clientSecret = env['GOOGLE_CLIENT_SECRET']?.trim();
  const hash = env['ADMIN_PASSWORD_HASH']?.trim();
  const totpSecret = env['ADMIN_TOTP_SECRET']?.trim();

  const google = clientId && clientSecret ? { clientId, clientSecret } : null;
  const password = hash && totpSecret ? { hash, totpSecret } : null;
  if (!google && !password) return null;

  return {
    email,
    sessionSecret,
    sessionVersion: env['SESSION_VERSION']?.trim() || '1',
    google,
    password,
  };
}

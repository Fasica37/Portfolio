#!/usr/bin/env node
/**
 * One-time setup for the admin login: npm run admin:setup
 *
 * Asks for the one email address that may sign in and prints the values the site needs:
 *   ADMIN_EMAIL, SESSION_SECRET           (always)
 *   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET (you copy these from Google Cloud, see the README)
 *   ADMIN_PASSWORD_HASH, ADMIN_TOTP_SECRET (only if you also want a password + authenticator code)
 * A password is never stored or printed: only a salted scrypt hash of it.
 * Add the values in Vercel -> Project -> Settings -> Environment Variables.
 * With --write they are also saved to .env.local for local development (git-ignored).
 */
import { randomBytes, scrypt } from 'node:crypto';
import { existsSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';

const ISSUER = 'Fasica Portfolio Admin';
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function base32(buffer) {
  let bits = 0;
  let value = 0;
  let out = '';
  for (const byte of buffer) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += ALPHABET[(value << (5 - bits)) & 31];
  return out;
}

const hashPassword = (password) =>
  new Promise((resolve, reject) => {
    const N = 16384,
      r = 8,
      p = 1;
    const salt = randomBytes(16);
    scrypt(password, salt, 32, { N, r, p, maxmem: 128 * N * r * 2 }, (error, key) =>
      error
        ? reject(error)
        : resolve(
            ['scrypt', N, r, p, salt.toString('base64url'), key.toString('base64url')].join(':'),
          ),
    );
  });

// When the answers are piped in (not typed), read them all up front.
const piped = process.stdin.isTTY ? null : (await new Response(process.stdin).text()).split('\n');

function ask(question, { hidden = false } = {}) {
  if (piped) return Promise.resolve((piped.shift() ?? '').replace(/\r$/, ''));
  return new Promise((resolve) => {
    let muted = false;
    const output = new Writable({
      write(chunk, _enc, done) {
        if (!muted) process.stdout.write(chunk);
        done();
      },
    });
    const rl = createInterface({ input: process.stdin, output, terminal: true });
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write('\n');
      resolve(answer);
    });
    muted = hidden;
  });
}

const email = (await ask('The Google (or other) email address that is allowed to sign in: '))
  .trim()
  .toLowerCase();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
  console.error('That does not look like an email address.');
  process.exit(1);
}

const lines = [`ADMIN_EMAIL=${email}`, `SESSION_SECRET=${randomBytes(32).toString('base64url')}`];
let totpSecret = null;

const wantsPassword = /^y/i.test(
  (await ask('Also add a password + authenticator-code sign-in as a backup? (y/N): ')).trim(),
);
if (wantsPassword) {
  const password = await ask('Choose a password (12+ characters): ', { hidden: true });
  if (password.length < 12) {
    console.error('Use at least 12 characters. A passphrase of a few words works well.');
    process.exit(1);
  }
  if (password !== (await ask('Type it again: ', { hidden: true }))) {
    console.error('The two passwords did not match.');
    process.exit(1);
  }
  totpSecret = base32(randomBytes(20));
  lines.push(
    `ADMIN_PASSWORD_HASH=${await hashPassword(password)}`,
    `ADMIN_TOTP_SECRET=${totpSecret}`,
  );
}

console.log(
  '\n1) Add these variables in Vercel (Settings -> Environment Variables, Production):\n',
);
console.log(lines.join('\n'));
console.log('\n2) From Google Cloud (see the README, "Sign in with Google"), also add:\n');
console.log('GOOGLE_CLIENT_ID=<your client id>');
console.log('GOOGLE_CLIENT_SECRET=<your client secret>');

if (totpSecret) {
  console.log(
    '\n3) Add the one-time-code account in your authenticator app (Google Authenticator, 1Password, Authy):',
  );
  console.log(`   - Choose "enter a setup key" and paste:  ${totpSecret}`);
  console.log('   - Or open this link on the phone that has the app:');
  console.log(
    `     otpauth://totp/${encodeURIComponent(`${ISSUER}:${email}`)}?secret=${totpSecret}&issuer=${encodeURIComponent(ISSUER)}&digits=6&period=30`,
  );
}
console.log(
  '\nThen redeploy. Keep these values private: anyone with them could get into the admin area.',
);

if (process.argv.includes('--write')) {
  if (existsSync('.env.local')) {
    console.log(
      '\n.env.local already exists, so I left it alone. Copy the lines above into it yourself.',
    );
  } else {
    writeFileSync('.env.local', lines.join('\n') + '\n', { mode: 0o600 });
    console.log('\nSaved to .env.local for local development (this file is git-ignored).');
  }
}

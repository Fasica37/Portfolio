import { sha256Hex } from './crypto';
import { readJson, Store, writeJson } from './store';

/**
 * A small fixed-window counter kept in the store, used to slow down login guessing and
 * form spam. It is best-effort (two requests at the same instant can both slip through),
 * which is fine for these purposes: the login also needs a one-time code.
 */

interface Counter {
  count: number;
  resetAt: number;
}

const pathFor = (key: string): string => `security/rl-${sha256Hex(key)}.json`;

export async function hit(
  store: Store,
  key: string,
  limit: number,
  windowMs: number,
  nowMs: number,
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const path = pathFor(key);
  let counter = await readJson<Counter>(store, path);
  if (!counter || counter.resetAt <= nowMs) counter = { count: 0, resetAt: nowMs + windowMs };
  counter.count += 1;
  await writeJson(store, path, counter);
  return {
    allowed: counter.count <= limit,
    retryAfterSeconds: Math.max(1, Math.ceil((counter.resetAt - nowMs) / 1000)),
  };
}

export async function reset(store: Store, key: string): Promise<void> {
  await store.del(pathFor(key));
}

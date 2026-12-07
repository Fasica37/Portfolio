import { createApi } from '../src/api/router';
import { readAdminConfig } from '../src/api/env';
import { createStore } from '../src/api/store';

/**
 * Vercel entry point for every /api/* request: one function, routed inside (src/api/router.ts).
 * vercel.json rewrites /api/... to this file. The same router also runs inside the Express server
 * (src/server.ts) for local development and for any plain Node host.
 */
const api = createApi({ store: createStore(), admin: readAdminConfig() });

export default {
  fetch(request: Request): Promise<Response> {
    return api(request);
  },
};

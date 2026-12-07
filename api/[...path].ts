import { createApi } from '../src/api/router';
import { readAdminConfig } from '../src/api/env';
import { createStore } from '../src/api/store';

/**
 * Vercel entry point for every /api/* request. The same router also runs inside the Express
 * server (src/server.ts) for local development and for any plain Node host.
 */
const api = createApi({ store: createStore(), admin: readAdminConfig() });

const handler = (request: Request): Promise<Response> => api(request);

export const GET = handler;
export const POST = handler;
export const PATCH = handler;
export const DELETE = handler;

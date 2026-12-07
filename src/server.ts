import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  createWebRequestFromNodeRequest,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';
import { readAdminConfig, loadLocalEnvFile } from './api/env';
import { createApi } from './api/router';
import { createStore } from './api/store';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

app.disable('x-powered-by');

/**
 * The private-documents API (see src/api). On Vercel the same router runs as a function
 * (api/[...path].ts); this mount is for local development and for a plain Node host.
 */
loadLocalEnvFile();
const api = createApi({ store: createStore(), admin: readAdminConfig() });

app.use('/api', (req, res, next) => {
  req.url = req.originalUrl; // the router expects the full /api/... path
  api(createWebRequestFromNodeRequest(req))
    .then((response) => writeResponseToNodeResponse(response, res))
    .catch(next);
});

/** The admin and private-link pages are never indexed or cached. */
app.use(['/admin', '/access'], (_req, res, next) => {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'no-store');
  next();
});

/**
 * Baseline security headers. A Content-Security-Policy is deliberately not set here:
 * it needs to be tuned to the final hosting setup (EmailJS, Google Fonts, inline styles).
 */
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

/** Build output files are fingerprinted, e.g. main-6EQZX5O4.js */
const FINGERPRINTED = /-[A-Z0-9]{8}\.(js|css|woff2?)$/;

/**
 * Serve static files from /browser.
 * Fingerprinted files never change, so they are cached for a year. Everything else
 * (images, videos, robots.txt, ...) keeps its name when edited, so it must be revalidated daily.
 */
app.use(
  express.static(browserDistFolder, {
    index: false,
    redirect: false,
    setHeaders: (res, filePath) => {
      res.setHeader(
        'Cache-Control',
        FINGERPRINTED.test(filePath)
          ? 'public, max-age=31536000, immutable'
          : 'public, max-age=86400',
      );
    },
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);

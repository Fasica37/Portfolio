import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // The home page is rendered once at build time.
  { path: '', renderMode: RenderMode.Prerender },
  // Anything else is a real HTTP 404 (not a "soft 404" that returns the home page with 200).
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];

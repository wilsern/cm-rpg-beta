/* Single source of truth for the build version.
   Loaded as a classic script by index.html (before the modules) and by sw.js (importScripts).
   Bump BUILD.version for every published build; the service-worker cache is named after it. */
self.CM_BUILD = {
  version: '2.8.0-chapter1-dev.2',
  date: '2026-12-22',
  milestone: 'World 2 beta — Chapter 1 co-op session safety and checkpoint protection',
  betaDirectWorld2: true
};

/* Single source of truth for the build version.
   Loaded as a classic script by index.html (before the modules) and by sw.js (importScripts).
   Bump BUILD.version for every published build; the service-worker cache is named after it. */
self.CM_BUILD = {
  version: '2.22.0-music-beta.1',
  date: '2026-12-23',
  milestone: 'Original music for every place; World Map; Guardian Saga Chapters 1–8',
  betaDirectWorld2: true
};

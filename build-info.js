/* Single source of truth for the build version.
   Loaded as a classic script by index.html (before the modules) and by sw.js (importScripts).
   Bump BUILD.version for every published build; the service-worker cache is named after it. */
self.CM_BUILD = {
  version: '2.24.1-host-lost-fix-beta.1',
  date: '2026-12-23',
  milestone: 'Guardian Saga complete, Chapters 1–10: Heart of Dawn; music; World Map',
  betaDirectWorld2: true
};

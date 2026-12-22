/* Single source of truth for the build version.
   Loaded as a classic script by index.html (before the modules) and by sw.js (importScripts).
   Bump BUILD.version for every published build; the service-worker cache is named after it. */
self.CM_BUILD = {
  version: '2.9.2-waves-beta.1',
  date: '2026-12-22',
  milestone: 'World 2 beta — Continuous moving monster waves',
  betaDirectWorld2: true
};

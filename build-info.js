/* Single source of truth for the build version.
   Loaded as a classic script by index.html (before the modules) and by sw.js (importScripts).
   Bump BUILD.version for every published build; the service-worker cache is named after it. */
self.CM_BUILD = {
  version: '2.5.0-world2-expedition.1',
  date: '2026-12-22',
  milestone: 'World 2 beta — all 24 mission rooms and shared twin rune trial',
  betaDirectWorld2: true
};

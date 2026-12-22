/* Single source of truth for the build version.
   Loaded as a classic script by index.html (before the modules) and by sw.js (importScripts).
   Bump BUILD.version for every published build; the service-worker cache is named after it. */
self.CM_BUILD = {
  version: '2.12.3-heroes-world2-beta.1',
  date: '2026-12-22',
  milestone: 'Beta — the new Luna, Mimi and Coco move in World 2',
  betaDirectWorld2: true
};

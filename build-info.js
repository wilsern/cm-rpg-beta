/* Single source of truth for the build version.
   Loaded as a classic script by index.html (before the modules) and by sw.js (importScripts).
   Bump BUILD.version for every published build; the service-worker cache is named after it. */
self.CM_BUILD = {
  version: '2.12.2-fixes-beta.1',
  date: '2026-12-22',
  milestone: 'Beta — no more freeze when a tablet disappears; clean World 2 pictures',
  betaDirectWorld2: true
};

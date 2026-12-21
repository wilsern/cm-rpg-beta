/* Single source of truth for the build version.
   Loaded as a classic script by index.html (before the modules) and by sw.js (importScripts).
   Bump BUILD.version for every published build; the service-worker cache is named after it. */
self.CM_BUILD = {
  version: '2.4.0-world2-rooms.1',
  date: '2026-12-21',
  milestone: 'World 2 beta — eight illustrated story mission rooms',
  betaDirectWorld2: true
};

/* Single source of truth for the build version.
   Loaded as a classic script by index.html (before the modules) and by sw.js (importScripts).
   Bump BUILD.version for every published build; the service-worker cache is named after it. */
self.CM_BUILD = {
  version: '2.34.0-world3-ch10-beta.1',
  date: '2026-12-26',
  milestone: 'World 3 Ancient Desert, Chapters 1 to 10 (beta test: 9 Sunspire Pyramid, 10 Temple of the Golden Sun); Guardian Saga 1–10; World Map',
  betaDirectWorld2: true,
  clothesFree: true   // the beta is for trying them; in the live game Chapter 1 of World 3 gives them
};

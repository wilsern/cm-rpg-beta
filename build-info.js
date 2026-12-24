/* Single source of truth for the build version.
   Loaded as a classic script by index.html (before the modules) and by sw.js (importScripts).
   Bump BUILD.version for every published build; the service-worker cache is named after it. */
self.CM_BUILD = {
  version: '2.26.0-world3-ch1-beta.1',
  date: '2026-12-24',
  milestone: 'World 3 Ancient Desert, Chapter 1 Sunrise Gate (beta test); Guardian Saga 1–10; World Map',
  betaDirectWorld2: true,
  betaDirectWorld3: true
};

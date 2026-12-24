/* Single source of truth for the build version.
   Loaded as a classic script by index.html (before the modules) and by sw.js (importScripts).
   Bump BUILD.version for every published build; the service-worker cache is named after it. */
self.CM_BUILD = {
  version: '2.27.0-world3-ch2-beta.2',
  date: '2026-12-24',
  milestone: 'World 3 Ancient Desert, Chapters 1 Sunrise Gate and 2 Whispering Dunes (beta test); Guardian Saga 1–10; World Map',
  betaDirectWorld2: true,
  betaDirectWorld3: true
};

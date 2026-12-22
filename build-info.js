/* Single source of truth for the build version.
   Loaded as a classic script by index.html (before the modules) and by sw.js (importScripts).
   Bump BUILD.version for every published build; the service-worker cache is named after it. */
self.CM_BUILD = {
  version: '2.12.1-battle3d-beta.1',
  date: '2026-12-22',
  milestone: 'Beta — the 3D heroes attack in the battle picture',
  betaDirectWorld2: true
};

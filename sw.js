/* Service worker: caches every file of the game so single-player works offline.
   The cache is named after BUILD.version (build-info.js). A new version waits until the next launch,
   or until the Parent Panel sends SKIP_WAITING. Multiplayer (M2) still needs the network. */
// Change this import revision for a published beta to force a fresh metadata fetch
// even for previously installed browsers that cache imported worker scripts.
importScripts('build-info.js?release=world2-expedition.1', 'precache-list.js');
// Keep this prefix outside the live worker’s cm-rpg-* deletion filter.
const CACHE = 'cm-beta-rpg-' + self.CM_BUILD.version;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(self.CM_PRECACHE.map(u => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('cm-beta-rpg-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;   // PeerJS etc. go to the network
  if (req.mode === 'navigate') {
    e.respondWith(caches.match('./index.html', { cacheName: CACHE }).then(r => r || fetch(req)));
    return;
  }
  e.respondWith(caches.match(req, { cacheName: CACHE, ignoreSearch: true }).then(r => r || fetch(req)));
});

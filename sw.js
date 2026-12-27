/* Service worker: caches every file of the game so single-player works offline.
   The cache is named after BUILD.version (build-info.js). A new version waits until the next launch,
   or until the Parent Panel sends SKIP_WAITING. Multiplayer (M2) still needs the network. */
// Change this import revision for a published beta to force a fresh metadata fetch
// even for previously installed browsers that cache imported worker scripts.
importScripts('build-info.js?world3ch1.1', 'precache-list.js');
// Keep this prefix outside the live worker’s cm-rpg-* deletion filter.
const CACHE = 'cm-beta-rpg-' + self.CM_BUILD.version;

// An update loads only the files that changed. Every file in precache-list.js has a checksum: a file that an older version already
// keeps on this tablet is taken over when its checksum is still right, everything else is loaded. Nothing with a wrong checksum is
// ever stored, so a version never gets a mixture of old and new files. If one file cannot be loaded, the old version simply goes on;
// the next try keeps what has already arrived.
const PREFIX = CACHE.slice(0, -self.CM_BUILD.version.length), TOGETHER = 16;
const sumOf = async r => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await r.clone().arrayBuffer()), 0, 6)].map(x => x.toString(16).padStart(2, '0')).join('');
const load = async (u, sum) => {
  const right = async r => { if (!r.ok) throw new Error(u + ' ' + r.status); return (await sumOf(r)) === sum ? r : null; };
  const r = await right(await fetch(new Request(u, { cache: 'reload' }))) ?? await right(await fetch(new Request(u + '?c=' + sum, { cache: 'reload' })));   // once more, around a copy that a server on the way still has
  if (!r) throw new Error(u + ' is not the file of this version'); return r;
};
async function fill() {
  const cache = await caches.open(CACHE), names = (await caches.keys()).filter(n => n.startsWith(PREFIX)), have = await Promise.all([CACHE, ...names.filter(n => n !== CACHE)].map(n => caches.open(n)));
  const files = self.CM_PRECACHE.map((u, i) => [u, self.CM_SUMS.substr(i * 12, 12)]); let next = 0, stop = false;
  const work = async () => {
    while (!stop && next < files.length) {
      const [u, sum] = files[next++]; let found = false;
      for (const c of have) { const r = await c.match(u, { ignoreVary: true }); if (!r || (await sumOf(r)) !== sum) continue; if (c !== have[0]) await cache.put(u, r); found = true; break; }
      if (!found) await cache.put(u, await load(u, sum));
    }
  };
  await Promise.all(Array.from({ length: TOGETHER }, () => work().catch(e => { stop = true; throw e; })));
}
self.addEventListener('install', e => e.waitUntil(fill()));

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

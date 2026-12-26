// Service-worker registration, install prompt and update handling.
// A new version downloads in the background and waits; it applies on the next launch, or now from the Parent Panel.
import { CACHE_NAME } from '../app/build.js';

export const pwa = { reg: null, waiting: null, installPrompt: null, installed: false, onChange: () => {} };

export async function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  try {
    const reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
    pwa.reg = reg;
    const check = () => { if (reg.waiting && navigator.serviceWorker.controller) { pwa.waiting = reg.waiting; pwa.onChange('update'); } };
    check();
    reg.addEventListener('updatefound', () => { const w = reg.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed') check(); }); });
  } catch (e) { /* not available, e.g. file:// */ }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); pwa.installPrompt = e; pwa.onChange('install'); });
  addEventListener('appinstalled', () => { pwa.installed = true; pwa.installPrompt = null; pwa.onChange('installed'); });
}

export async function install() {
  const e = pwa.installPrompt; if (!e) return false;
  pwa.installPrompt = null; e.prompt();
  try { const r = await e.userChoice; return r.outcome === 'accepted'; } catch (err) { return false; }
}

let applying = false;
export function applyUpdate() {
  if (!pwa.waiting || applying) return false; applying = true;
  navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
  pwa.waiting.postMessage('SKIP_WAITING'); return true;
}

// The update button of the start screen: one tap looks for a new version, loads it completely and starts it. Saves are not touched.
// say(step): 'checking', 'loading', 'ready' (the game starts again now), 'latest', 'offline' or 'failed'. Never throws.
export async function updateNow(say = () => {}) {
  if (applying) return 'ready';
  const done = step => { say(step); return step; }, start = () => { done('ready'); setTimeout(applyUpdate, 350); return 'ready'; };
  if (pwa.waiting) return start();
  const reg = pwa.reg; if (navigator.onLine === false) return done('offline'); if (!reg) return done('failed');
  say('checking'); try { await reg.update(); } catch (e) { return done('offline'); }
  const w = reg.installing; if (!w && !reg.waiting) return done('latest');
  if (w) { say('loading'); const end = await new Promise(ok => { const look = () => { if (['installed', 'activating', 'activated', 'redundant'].includes(w.state)) ok(w.state); }; w.addEventListener('statechange', look); look(); }); if (end === 'redundant') return done('failed'); }
  if (reg.waiting && navigator.serviceWorker.controller) { pwa.waiting = reg.waiting; return start(); }
  return done('latest');   // the very first installation: this page already is the new version
}

// True when this build's cache holds the game, so it can start without a connection.
export async function offlineReady() {
  try { return !!navigator.serviceWorker?.controller && (await caches.has(CACHE_NAME)); } catch (e) { return false; }
}
export const isStandalone = () => matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;

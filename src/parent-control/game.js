// Connects the game with the parent's phone: bedtime, pause and playing time, the settings for learning, and the family's cloud
// for World 3 (proof of learning, Knowledge Stars, gifts, saved games). Off until a parent connects the tablet in the Parent Panel.
// The rules of the cloud part are in World 3 (src/world3/cloud) and in the database; here is only the way to this game.
import { G, P } from '../app/game-state.js';
import { BUILD } from '../app/build.js';
import { t } from '../i18n/index.js';
import * as saves from '../systems/save-manager.js';
import { fix } from '../systems/migrate-v1.js';
import { setPhone, isSleeping, bedNow } from '../systems/bedtime.js';
import { notice } from '../systems/notices.js';
import { hud, toast } from '../ui/hud.js';
import { inWorld3, world3State } from '../world3-door.js';
import { request } from './api.js';
import { parentConfig } from './config.js';
import { startParentControl, tabletSecret, isConnected, phoneBed } from './tablet.js';
import { createCall } from '../world3/cloud/call.js';
import { createSync } from '../world3/cloud/sync.js';
import { createLink } from '../world3/cloud/link.js';
import { cleanW3 } from '../world3/cloud/w3save.js';
import { commitOn } from '../world3/port.js';

const copy = v => JSON.parse(JSON.stringify(v)), newId = () => crypto.randomUUID();
const sha256 = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
// The notes of the cloud part lie beside the save, under a name of this game.
const storage = { get: k => { try { return localStorage.getItem(parentConfig.store + ':' + k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(parentConfig.store + ':' + k, v); } catch (e) { /* no room */ } } };
const game = {
  heroes: () => G.store.players,
  // Only what really changed is put into the record (the World 3 part, gold, potions): a fight or a mission that is going on keeps
  // the objects it works with.
  write: (slot, next) => { const p = G.store.players[slot], n = copy(next), other = [...new Set([...Object.keys(p), ...Object.keys(n)])].filter(k => JSON.stringify(p[k]) !== JSON.stringify(n[k])); return !other.length || commitOn(p, saves.save, q => { for (const k of other) if (k in n) q[k] = n[k]; else delete q[k]; }); },
  all: () => G.store,
  // A saved game chosen on the phone. It goes through the same repair as every save; settings, PIN and notices stay those of the tablet.
  writeAll: s => { const old = G.store, st = fix(copy({ ...s, settings: old.settings })); if (!st) return false; G.store = Object.assign(st, { settings: old.settings, notices: old.notices, seen: old.seen, netSeen: old.netSeen }); if (saves.save()) return true; G.store = old; return false; }
};
let problem = null, told = null, link = null, last = 0, busy = false;
function tell(slot, what) {
  if (what === 'gift') { if (slot === G.store.cur && !world3State()) toast(t('ph.gift'), 7000); }
  else if (what === 'restore') { if (told !== sync.order?.order) { told = sync.order?.order; notice('notice.restore'); } }
  else if (what === 'content') problem = 'content';
  else if (what === 'reading') problem ??= 'reading';   // the database has not been given 4-reading-stars.sql yet; the stars wait on the tablet
}
const sync = createSync({ game, call: createCall({ request, secret: tabletSecret }), storage, newId, sha256, tell });

// One visit: what was learned goes up, stars and gifts come down. World 3 is told, so an open screen shows it.
async function visit() {
  if (busy || !isConnected() || document.hidden || navigator.onLine === false) return; busy = true;
  try { problem = null; last = performance.now(); const before = JSON.stringify(G.store.players); await sync.visit(); if (JSON.stringify(G.store.players) !== before) { hud(); world3State()?.changed?.(); } if (isConnected()) await sync.backup(BUILD.version); }
  finally { busy = false; }
}
// The Star Shop: config.js opens it, the family's database sells. Without a connected phone nothing can be bought.
export const shopOpen = parentConfig.shop === true;
// World 3 asks for this when it opens. Not connected: null, and everything stays on the tablet as before.
export const cloudLink = () => (isConnected() ? link ??= createLink({ sync, slot: () => G.store.cur, shop: shopOpen, onNews: () => world3State()?.changed?.() }) : null);

// For the Parent Panel: the children this tablet is linked with, a saved game that waits, and what the database does not know yet.
export const phoneState = () => ({ children: G.store.players.map(p => { const w = cleanW3(p.w3); return { name: p.name, label: w.child ? w.label || '✓' : '' }; }), order: sync.order, problem });
export async function putBack() { try { return await sync.acceptRestore(); } catch (e) { return false; } }
// After pairing, and after a save code was put in: a save that was not written here goes on in a log of its own.
export function saveChanged() { if (isConnected()) { sync.check(); void visit(); } }

let connected = false;
export function initParentPhone() {
  startParentControl({
    restrict: (reason, endAt) => { setPhone({ reason, endAt }, phoneBed(G.store.settings.bedExtra || 0)); return saves.save(); },
    release: () => setPhone(null, phoneBed(G.store.settings.bedExtra || 0)),
    extra: () => G.store.settings.bedExtra || 0,
    active: () => ((G.playing && !G.menu) || inWorld3()) && !isSleeping(),
    warn: what => { if (what === 'playtime') toast(t('ph.playWarn'), 10000); },   // bedtime warns by itself (systems/bedtime.js)
    settings: (learning, runAway) => {
      const s = G.store.settings;
      if (learning) { for (const k of ['math', 'zh', 'ms', 'en']) if (typeof learning.subj?.[k] === 'boolean') s.subj[k] = learning.subj[k]; for (const k of ['read', 'rotate']) if (typeof learning[k] === 'boolean') s[k] = learning[k]; if ([10, 20, 50, 100].includes(learning.max)) s.max = learning.max; if ([0, 10, 15, 20, 30].includes(learning.time)) s.time = learning.time; }
      if (typeof runAway === 'boolean') s.world2RunAway = runAway; return saves.save();
    },
    summary: () => {
      const p = P(), night = bedNow(), stats = p.stats ?? {};
      return { world: inWorld3() ? 'desert' : G.area || 'forest', hero: p.char, level: p.lvl, xp: p.xp, playing: (G.playing && !G.menu) || inWorld3(), restriction: night.active ? 'bedtime' : undefined, nextBed: night.ms < 863e5 && !night.active ? Date.now() + night.ms : undefined,
        missions: (p.w2?.claimed?.length ?? 0) + (p.isl?.claimed?.length ?? 0) + (p.w3?.story?.done?.length ?? 0), pets: Object.keys(p.sanctuary?.pets ?? {}).length, learning: stats };
    }
  });
  if (isConnected()) { connected = true; sync.check(); }
  const look = () => { const now = isConnected(); if (now && !connected) sync.check(); if (now !== connected) { connected = now; if (now) void visit(); else { link = null; problem = null; } } if (now && performance.now() - last > 25000) void visit(); };
  setInterval(look, 2000); setTimeout(look, 1500); addEventListener('online', () => void visit()); document.addEventListener('visibilitychange', () => { if (!document.hidden) void visit(); });
}

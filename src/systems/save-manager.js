// Saves stay in this tablet's localStorage, as in V1.
// This release branch only uses beta keys. Never read or write the live app’s progress.
// A parent can explicitly import an exported save for testing.
import { G } from '../app/game-state.js';
import { fix, DEFSET } from './migrate-v1.js';
import { newPlayer, CHARACTERS } from '../characters/character-data.js';

export const KEY_V1 = 'xiaoyongshi-rpg-beta-v1';
export const KEY_V2 = 'cm-beta-rpg-save-v2';
const PREFIX = 'CMRPG2:';

export function freshStore(defaultName = n => '小勇士 ' + n) {
  return { ver: 2, players: [newPlayer(defaultName(1), CHARACTERS.luna.color, 'luna'), newPlayer(defaultName(2), CHARACTERS.mimi.color, 'mimi')], settings: structuredClone(DEFSET), cur: 0, from: 'new', notices: [], seen: [], netSeen: null };
}

export function load() {
  let st = null;
  try { st = fix(JSON.parse(localStorage.getItem(KEY_V2))); } catch (e) { st = null; }
  if (!st) { try { st = fix(JSON.parse(localStorage.getItem(KEY_V1))); if (st) st.from = 'v1-local'; } catch (e) { st = null; } }
  G.store = st || freshStore();
  save();
  return G.store;
}

export function save() { try { localStorage.setItem(KEY_V2, JSON.stringify(G.store)); return true; } catch (e) { return false; } }

const toB64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const fromB64 = b => new TextDecoder().decode(Uint8Array.from(atob(b), c => c.charCodeAt(0)));

export function exportCode() { return PREFIX + toB64(JSON.stringify(G.store)); }

// Accepts a V2 code, or raw JSON from either version (for example V1's export). Returns the repaired store or null.
export function parseCode(text) {
  const s = String(text || '').trim().replace(/\s+/g, '');
  try {
    if (s.startsWith(PREFIX)) return fix(JSON.parse(fromB64(s.slice(PREFIX.length))));
    if (s.startsWith('{')) return fix(JSON.parse(String(text).trim()));
  } catch (e) { /* fall through */ }
  return null;
}

export function importCode(text) {
  const st = parseCode(text);
  if (!st) return false;
  const s0 = G.store?.settings;   // an imported save never changes this tablet's language, PIN or two-tablet setup
  if (s0) Object.assign(st.settings, { lang: s0.lang, pin: s0.pin, family: s0.family, peer: s0.peer, netRole: s0.netRole });
  if (G.store) { st.seen = G.store.seen; st.netSeen = G.store.netSeen; st.notices = G.store.notices; }
  G.store = st; save(); return true;
}

// Ask the browser not to clear our storage. Installed PWAs are usually granted this.
export async function persist() {
  try { if (navigator.storage?.persisted && await navigator.storage.persisted()) return true; return !!(await navigator.storage?.persist?.()); } catch (e) { return false; }
}

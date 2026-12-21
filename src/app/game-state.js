// Everything that changes while playing lives in G, so every module reads and writes the same state.
// G.store is the saved part (players and settings); the rest is session-only.
import { TOWN } from '../world/map.js';

export const G = {
  store: null,            // set by save-manager.load()
  hero: { x: TOWN.x + 40, y: TOWN.y + 120, tx: null, ty: null, face: 1, dir: 'front', walk: 0, inv: 0, atShop: false, atObel: false, ignore: null },
  mons: [], drops: [], fx: [], parts: [], keys: {},
  mode: 'modal',          // 'play' while walking, 'modal' while a dialog is open
  foe: null, playing: false,
  T: 0, camX: 0, camY: 0, warnT: -9, healT: 0, spT: 0, bossT: 3, idN: 0,
  pendingClear: false,
  imons: [],              // Paradise Island's enemies (world/island-mons.js); the forest's stay in mons
  wave: { n: 0 },         // the Crystal Cave's waves (0 = not started)
  lagoonUp: false,
  islandRockCleared: false,       // host-world flag: once the Rock Guardians are defeated, they never respawn
  area: 'forest',         // 'forest' or 'island' (Paradise Island); set by world/areas.js
  rewarded: new Set(),    // monster ids already paid out (no double rewards)
  isHost: true,           // false only while this tablet is the guest in two-tablet play
  menu: false,
  partner: null,          // the other tablet's hero in two-tablet play            // true while the Parent Panel is open (the screen may sleep)
  tag: Math.random().toString(36).slice(2, 5)   // makes monster ids unique per session, so two tablets never mix them up
};

export const P = () => G.store.players[G.store.cur];

export function float(x, y, txt, c) { G.fx.push({ x, y, txt, c, t: 0 }); }
export function burst(x, y, n, c, sp = 60, life = .8, s = 3, up = 0) {
  for (let i = 0; i < n && G.parts.length < 500; i++) {
    const a = Math.random() * 6.28, v = Math.random() * sp;
    G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, l: life * (.6 + Math.random() * .6), t: 0, c, s });
  }
}

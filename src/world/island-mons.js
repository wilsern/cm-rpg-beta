// Paradise Island's enemies (plan step I3). They live in their own list, G.imons, so the forest's monsters,
// stage progress and boss timer are untouched. The host tablet moves them (single-player is always the host).
// All are friendly-looking; a beaten enemy bursts into sparkles. Battles use the same quiz battles as the forest.
import { G, P, burst, float } from '../app/game-state.js';
import { ri } from '../app/util.js';
import { t } from '../i18n/index.js';
import { walkable, CRAB_POSTS, ROCK_POSTS, ARENA, GUARDIAN, NPCS, IARRIVE, IDOCK } from './island.js';
import { isl, objective } from './mission.js';
import { partnerSrc } from './spawner.js';

// On the guest tablet, requests for enemies go to the host (net/guest-sync.js sets send).
export const islNet = { send: null };
// The heroes on the island that enemies react to: this tablet's and, on two tablets, the partner's.
function islandHeroes() {
  const hs = [];
  if (G.playing && G.area === 'island') hs.push({ x: G.hero.x, y: G.hero.y, b: G.foe ? G.foe.id : null, inv: G.hero.inv });
  const pt = partnerSrc.get(); if (pt && pt.a === 'island') hs.push({ x: pt.x, y: pt.y, b: pt.b, inv: 0 });
  return hs;
}

// Life, defence (each hit does that much less), unblockable hits, speed, how far they notice heroes.
export const IKINDS = {
  bslime: { hp: l => 2 + l, def: 0, spd: 24, see: 150 },
  ccrab: { hp: l => 4 + l, def: 1, spd: 40, see: 140 },
  goblin: { hp: l => 2 + l, def: 0, spd: 72, see: 230 },
  rockg: { hp: l => 8 + l, def: 1, ub: true, spd: 32, see: 160, leash: 130 },
  cbat: { hp: l => 2 + l, def: 0, spd: 68, see: 260 },
  cguard: { hp: l => 10 + l, def: 0, ub: true, spd: 0, see: 0, boss: true }
};
export const ISLAND_KINDS = Object.keys(IKINDS);
// Where the roaming ones live (centre, radius, how many at most).
const ZONES = [
  { k: 'bslime', x: 560, y: 1170, r: 170, max: 2 },
  { k: 'bslime', x: 1000, y: 830, r: 110, max: 2 },
  { k: 'ccrab', x: 1900, y: 1190, r: 190, max: 3 },
  { k: 'goblin', x: 1480, y: 920, r: 220, max: 2, pair: true }
];
export const WAVES = [['cbat', 'cbat', 'cbat'], ['goblin', 'goblin', 'cbat', 'cbat'], ['cbat', 'cbat', 'cbat', 'goblin', 'goblin']];

const lvlNow = () => Math.max(1, P().lvl + (P().round > 1 ? 2 : 0));
let spT = 0, rockT = 0, waveAway = 0;
export function makeMon(k, x, y, extra = {}) {
  const K = IKINDS[k], lvl = Math.max(1, lvlNow() + (extra.lv || 0)), hp = K.hp(lvl);
  const m = { id: 'i' + G.tag + (++G.idN), k, a: 'island', x, y, rx: x, ry: y, hx: x, hy: y, lvl, hp, max: hp, def: K.def, ub: !!K.ub, vx: 0, vy: 0, ct: 0, ph: Math.random() * 6, ...extra };
  if (K.boss) Object.assign(m, { boss: true, cr: 3 });
  G.imons.push(m); return m;
}
const grp = g => G.imons.filter(m => m.grp === g);
const nearPeople = (x, y) => NPCS.some(n => Math.hypot(x - n.x, y - n.y) < 150) || Math.hypot(x - IARRIVE.x, y - IARRIVE.y) < 160 || Math.hypot(x - IDOCK.x, y - IDOCK.y) < 120;

function spawnZone(z) {
  if (G.imons.filter(m => m.zone === z).length >= z.max) return;
  for (let tries = 0; tries < 20; tries++) {
    const a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * z.r, x = z.x + Math.cos(a) * d, y = z.y + Math.sin(a) * d;
    if (!walkable(x, y) || nearPeople(x, y) || islandHeroes().some(h => Math.hypot(x - h.x, y - h.y) < 280)) continue;
    makeMon(z.k, x, y, { zone: z });
    if (z.pair && walkable(x + 40, y)) makeMon(z.k, x + 40, y, { zone: z });
    burst(x, y - 10, 14, '#ffffff', 70, .6, 2);
    return;
  }
}

// Fixed groups the mission needs: the three crabs guarding fragment 1, the two Rock Guardians at the ruins.
const lagoonCrabs = () => { if (!grp('lagoon').length) CRAB_POSTS.forEach(o => makeMon('ccrab', o.x, o.y, { grp: 'lagoon', leash: 90 })); };
function groups(p, dt) {
  const s = isl(p);
  if (G.area === 'island' && objective(p) === 'frag1' && !s.gates.includes('lagoon') && !grp('lagoon').length && !G.lagoonUp) { G.lagoonUp = true; lagoonCrabs(); }
  if (!s.gates.includes('rockg') && !G.islandRockCleared && !grp('rock').length) { rockT -= dt; if (rockT <= 0) { ROCK_POSTS.forEach(o => makeMon('rockg', o.x, o.y, { grp: 'rock', lv: 1 })); rockT = 90; } }
}

// The cave: three waves of Crystal Bats and Forest Goblins, then the Crystal Guardian.
export function startWaves() {
  if (!G.isHost && islNet.send) { islNet.send('waves'); return !G.imons.some(m => m.grp === 'wave' || m.grp === 'boss'); }
  if (G.wave.n) return false;
  G.wave = { n: 1 }; spawnWave(0); return true;
}
// Host: the guest's mission asked for enemies.
export function islRequest(a, x, y) {
  if (a === 'waves') startWaves();
  else if (a === 'lagoon') lagoonCrabs();
  else if (a === 'rock-clear') { G.islandRockCleared = true; G.imons = G.imons.filter(m => m.grp !== 'rock'); }
  else if (a === 'tutor' && !G.imons.some(m => m.grp === 'tutor')) makeMon('bslime', walkable(x + 140, y - 30) ? x + 140 : x + 60, walkable(x + 140, y - 30) ? y - 30 : y + 60, { grp: 'tutor', lv: -9, leash: 120 });
}
function spawnWave(i) {
  WAVES[i].forEach((k, j) => { const a = j / WAVES[i].length * 6.28; makeMon(k, ARENA.x + Math.cos(a) * 110, ARENA.y + Math.sin(a) * 80, { grp: 'wave', leash: 260, hx: ARENA.x, hy: ARENA.y }); });
  float(ARENA.x, ARENA.y - 140, t('isl.wave', { n: i + 1, m: WAVES.length }), '#e8c8ff');
  burst(ARENA.x, ARENA.y - 30, 60, '#c8a0ff', 180, 1, 3);
}
function waves(dt) {
  const w = G.wave; if (!w.n) return;
  // leaving the cave for 15 s resets the waves (no penalty)
  if (!islandHeroes().some(h => Math.hypot(h.x - ARENA.x, h.y - ARENA.y) <= 520)) { waveAway += dt; if (waveAway > 15) return resetWaves(); } else waveAway = 0;
  if (w.n <= WAVES.length && !grp('wave').length) {
    if (w.n < WAVES.length) { w.n++; spawnWave(w.n - 1); }
    else { w.n = WAVES.length + 1; makeMon('cguard', GUARDIAN.x, GUARDIAN.y, { grp: 'boss', lv: 3 }); float(GUARDIAN.x, GUARDIAN.y - 160, t('isl.guardWake'), '#ffb0d8'); burst(GUARDIAN.x, GUARDIAN.y - 60, 80, '#d8b8ff', 200, 1.2, 4); }
  }
}
export function resetWaves() { G.imons = G.imons.filter(m => m.grp !== 'wave' && m.grp !== 'boss'); G.wave = { n: 0 }; waveAway = 0; }

// Runs every frame on the island (host). Movement keeps to walkable ground and near each enemy's home.
export function simIsland(dt) {
  const p = P(), hs = islandHeroes();
  if (!hs.length) return;   // nobody on the island: its enemies wait
  groups(p, dt); waves(dt);
  spT += dt; if (spT > 3) { spT = 0; for (const z of ZONES) spawnZone(z); }
  const busy = new Set(hs.map(h => h.b).filter(Boolean));
  for (const m of G.imons) {
    m.ph += dt; if (m.flash > 0) m.flash -= dt; m.ct -= dt;
    const K = IKINDS[m.k]; if (busy.has(m.id) || !K.spd) { m.rx = m.x; m.ry = m.y; continue; }
    let h = null, d = 1e9; for (const c of hs) { const dd = Math.hypot(c.x - m.x, c.y - m.y); if (dd < d) { d = dd; h = c; } }
    const home = Math.hypot(h.x - m.hx, h.y - m.hy);
    const leash = m.leash || (m.zone ? m.zone.r + 60 : 200);
    let vx = 0, vy = 0;
    if (h.inv <= 0 && d < K.see && home < leash + K.see * .5 && d > 1) { vx = (h.x - m.x) / d; vy = (h.y - m.y) / d; }
    else {
      const hd = Math.hypot(m.hx - m.x, m.hy - m.y);
      if (hd > leash) { vx = (m.hx - m.x) / hd; vy = (m.hy - m.y) / hd; }
      else { if (m.ct <= 0) { m.ct = ri(15, 35) / 10; const a = Math.random() * 6.28, still = Math.random() < .35 || m.k === 'rockg'; m.wx = still ? 0 : Math.cos(a) * .5; m.wy = still ? 0 : Math.sin(a) * .5; } vx = m.wx || 0; vy = m.wy || 0; }
    }
    let s = K.spd;
    if (m.k === 'bslime') s *= .4 + Math.abs(Math.sin(m.ph * 3)) * 1.2;                  // slow hops
    if (m.k === 'ccrab') { vy *= .45; vx = Math.sign(vx || 1) * Math.max(Math.abs(vx), .4) * (vx ? 1 : 0); }   // scuttles sideways
    if (m.k === 'cbat') { const z = Math.sin(m.ph * 6) * .8; const px = -vy, py = vx; vx += px * z; vy += py * z; }   // zigzag
    const nx = m.x + vx * s * dt, ny = m.y + vy * s * dt;
    if (walkable(nx, ny)) { m.x = nx; m.y = ny; } else m.ct = 0;
    m.rx = m.x; m.ry = m.y;
  }
}
// Touching an enemy starts a battle (as in the forest). Returns the enemy, or null.
export function touching() {
  const h = G.hero; if (h.inv > 0) return null;
  return G.imons.find(m => Math.hypot(h.x - m.rx, h.y - m.ry) < (m.boss ? 75 : 38)) || null;
}
// After the crab's welcome: one easy Beach Slime close by, for the first battle.
export function tutorialSlime() {
  if (!G.isHost && islNet.send) { islNet.send('tutor', G.hero.x, G.hero.y); return; }
  if (G.imons.some(m => m.grp === 'tutor')) return;
  const x = G.hero.x + 140, y = G.hero.y - 30;
  makeMon('bslime', walkable(x, y) ? x : G.hero.x + 60, walkable(x, y) ? y : G.hero.y + 60, { grp: 'tutor', lv: -9, leash: 120 });
}
export const groupLeft = g => grp(g).length;

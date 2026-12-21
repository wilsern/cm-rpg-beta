// Monster and boss spawning from V1 (runs on the host tablet).
import { G, P, burst } from '../app/game-state.js';
import { ri, pick } from '../app/util.js';
import { FW as W, FH as H, LAIR, inTown, nearLair, inForest, inCove } from './map.js';   // monsters live in the forest
import { bossKind, monBonus, DEMON_CRITS, STAGE_COUNT } from './stages.js';

export const MON_TYPES = ['slime', 'mush', 'bat', 'ghost'];

// Heroes the monsters react to: this tablet's hero and, in two-tablet play, the partner's.
export const partnerSrc = { get: () => null };
export function heroesList() {
  const hs = [];
  if (G.playing) hs.push({ x: G.hero.x, y: G.hero.y, b: G.foe ? G.foe.id : null, l: P().lvl, s: P().stage, r: P().round || 1, a: G.area || 'forest' });
  const pt = partnerSrc.get();
  if (pt) hs.push({ x: pt.x, y: pt.y, b: pt.b, l: pt.l, s: pt.s, r: pt.r || 1, a: pt.a || 'forest' });
  return hs;
}

// The strongest stage and round among the heroes playing set how tough monsters are.
const top = hs => { const p = P(); let s = p.stage, r = p.round || 1; for (const h of hs) { if ((h.r || 1) > r || ((h.r || 1) === r && (h.s || 1) > s)) { r = h.r || 1; s = h.s || 1; } } return { s: Math.min(STAGE_COUNT, s), r }; };

export function spawn(hs) {
  const tp = top(hs), lv = (hs.length ? Math.round(hs.reduce((s, h) => s + h.l, 0) / hs.length) : P().lvl) + monBonus(tp.s, tp.r);
  let x, y, tries = 0;
  do { x = ri(80, W - 80); y = ri(90, H - 60); tries++; }
  while ((inTown(x, y, 190) || nearLair(x, y, 170) || inCove(x, y) || hs.some(h => h.a === 'forest' && Math.hypot(x - h.x, y - h.y) < 320)) && tries < 60);
  const dark = inForest(x, y), lvl = Math.max(1, lv + (dark ? 1 : 0) - (Math.random() < .4 ? 1 : 0));
  const k = dark ? pick(['bat', 'ghost', 'mush', 'ghost']) : pick(['slime', 'slime', 'mush', 'bat']);
  G.mons.push({ id: 'm' + G.tag + (++G.idN), k, x, y, rx: x, ry: y, lvl, hp: 2 + lvl, max: 2 + lvl, vx: 0, vy: 0, ct: 0, ph: Math.random() * 6 });
}

export function spawnBoss(hs) {
  const tp = top(hs), st = tp.s, lv = Math.max(P().lvl, ...hs.map(h => h.l)) + 1 + monBonus(st, tp.r), hp = 3 + st * 3 + lv, k = bossKind(st);
  G.mons.push({ id: 'boss' + G.tag + (++G.idN), k, x: LAIR.x, y: LAIR.y, rx: LAIR.x, ry: LAIR.y, lvl: lv, hp, max: hp, boss: true, vx: 0, vy: 0, ct: 0, ph: 0, ...(k === 'demon' ? { cr: DEMON_CRITS } : {}) });
  burst(LAIR.x, LAIR.y - 30, 50, '#ff5a2a', 160, 1, 3);
}

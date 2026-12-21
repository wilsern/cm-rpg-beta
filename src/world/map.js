// The fixed 2000 × 1400 world from V1. A seeded random generator makes the same map on every tablet.
// IMPORTANT: the renderer keeps drawing from the same rnd() sequence after this module (ground, then tree sprites),
// so do not add rnd() calls here without expecting the 2D picture to change.
import { clamp } from '../app/util.js';

export const FW = 2000, FH = 1400, SPD = 170;   // the forest's size
// W and H are the size of the area the hero is in now (forest or Paradise Island); setWorldSize() changes them.
export let W = FW, H = FH;
export function setWorldSize(w, h) { W = w; H = h; }
export const TOWN = { x: 320, y: 330, r: 220 }, FIRE = { x: 340, y: 370 }, SHOP = { x: 245, y: 205 };
export const SMITH = { x: 432, y: 248 };
// M3 Fairy Village: three mushroom cottages just outside the camp fence (placed without rnd(), so the map is unchanged).
export const HOUSES = [{ x: 63, y: 234, s: 1 }, { x: 162, y: 105, s: .9 }, { x: 70, y: 430, s: .85 }];   // M4 blacksmith, inside the camp (placed without rnd(), so the map is unchanged)
export const LAIR = { x: 1620, y: 1080 }, OBEL = { x: 1360, y: 960 }, FOR = { x: 1550, y: 1040, rx: 480, ry: 360 };

let seed = 11;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
export const pk = a => a[Math.floor(rnd() * a.length)];

export const PATHS = [[[320, 330], [760, 470], [1180, 420], [1560, 620], [1620, 1000]], [[760, 470], [680, 860], [980, 1220]]];
export function segD(x, y, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1);
  return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy);
}
export const onPath = (x, y, w = 50) => PATHS.some(pl => pl.some((pt, i) => i && segD(x, y, pl[i - 1], pt) < w));
export const inForest = (x, y) => ((x - FOR.x) / FOR.rx) ** 2 + ((y - FOR.y) / FOR.ry) ** 2 < 1;
export const inTown = (x, y, pad = 0) => Math.hypot(x - TOWN.x, y - TOWN.y) < TOWN.r + pad;
export const nearLair = (x, y, r = 200) => Math.hypot(x - LAIR.x, y - LAIR.y) < r;

export const trees = [], stakes = [], menhirs = [];
export const torches = [{ x: SHOP.x - 78, y: SHOP.y + 60 }, { x: SHOP.x + 82, y: SHOP.y + 60 }];
for (let i = 0; i < 170; i++) {
  const x = 40 + rnd() * (FW - 80), y = 90 + rnd() * (FH - 110), f = inForest(x, y);
  if (inTown(x, y, 70) || onPath(x, y, 62) || nearLair(x, y, 190) || Math.hypot(x - OBEL.x, y - OBEL.y) < 90) continue;
  if (!f && rnd() < .4) continue;
  trees.push({ x, y, s: .8 + rnd() * .45, v: (f ? 2 : 0) + (rnd() < .5 ? 1 : 0) });
}
for (let a = 0; a < Math.PI * 2; a += .15) { if (a > .02 && a < .62) continue; stakes.push({ x: TOWN.x + Math.cos(a) * TOWN.r, y: TOWN.y + Math.sin(a) * TOWN.r, h: 30 + rnd() * 10 }); }
for (const a of [.02, .62]) torches.push({ x: TOWN.x + Math.cos(a) * (TOWN.r + 8), y: TOWN.y + Math.sin(a) * (TOWN.r + 8) });
for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; menhirs.push({ x: LAIR.x + Math.cos(a) * 135, y: LAIR.y + Math.sin(a) * 100, h: 40 + rnd() * 18 }); }

// Island step I1: a little sea cove on the forest's west edge, with a pier and the boat to Paradise Island
// (placed without rnd(), clear of every tree, so the forest is otherwise unchanged).
export const COVE = { x: -20, y: 745, rx: 140, ry: 150 };
export const FPIER = { x0: 175, y0: 735, x1: 70, y1: 760, hw: 24 };
export const FDOCK = { x: 92, y: 756 }, FBOAT = { x: 40, y: 810 }, FARRIVE = { x: 200, y: 740 };
export const inCove = (x, y) => ((x - COVE.x) / COVE.rx) ** 2 + ((y - COVE.y) / COVE.ry) ** 2 < 1 && segD(x, y, [FPIER.x0, FPIER.y0], [FPIER.x1, FPIER.y1]) > FPIER.hw;

export const solids = [
  ...trees.map(t => ({ x: t.x, y: t.y, r: 18 * t.s })), ...stakes.map(s => ({ x: s.x, y: s.y, r: 11 })),
  ...menhirs.map(m => ({ x: m.x, y: m.y, r: 14 })), { x: FIRE.x, y: FIRE.y, r: 30 }, { x: SHOP.x, y: SHOP.y + 20, r: 52 }, { x: SMITH.x, y: SMITH.y, r: 34 }, ...HOUSES.map(h => ({ x: h.x, y: h.y, r: 34 * h.s })), { x: OBEL.x, y: OBEL.y, r: 18 }
];

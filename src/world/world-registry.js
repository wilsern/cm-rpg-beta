// The master world map: every world and every piece of map artwork is described here. The screen (ui/world-map.js) and
// the tests read these lists; nothing else knows how many worlds there are.
//
// To add worlds 6-10 later:
//   1. Put the artwork in assets/worldmap/ and add one entry to REGIONS (it is placed to the right of the last one).
//   2. Add the worlds to WORLDS with their coordinates inside that artwork, and the routes to ROUTES.
//   3. When a world can be played, set status to 'open' and give it `unlocked`, `state` and `places`.
// The "More Worlds Ahead" sign always moves to the end of the last region.
import { boatOpen } from './areas.js';
import { STAGE_COUNT } from './stages.js';
import { complete as paradiseComplete } from './mission.js';
import { world2Unlocked, world2Complete, world2State, W2_STAGES } from './world2-mission.js';
import { sagaProgress, CHAPTERS } from '../saga/chapters.js';
import { BUILD } from '../app/build.js';

// Artwork, left to right. `ahead` is where the road leaves the picture.
export const REGIONS = [
  { id: 'twin-seas', art: 'assets/worldmap/region-1.webp', w: 1672, h: 941, ahead: { x: 1478, y: 262 } },
];

// World 3 is released chapter by chapter. In the beta it is open for testing, like World 2; in the live game it follows World 2.
export const W3_READY = 1, W3_CHAPTERS = 10;
export const world3Done = p => { const done = p?.w3?.story?.done; return Array.isArray(done) ? Array.from({ length: W3_CHAPTERS }, (_, i) => `w03.c${String(i + 1).padStart(2, '0')}`).filter(c => done.includes(c)).length : 0; };
export const world3Unlocked = p => BUILD.betaDirectWorld3 === true || (world2Complete(p) && sagaProgress(p) >= CHAPTERS.length);
const kingdomDone = p => (p.round || 1) > 1 && paradiseComplete(p);
// places: what the Enter buttons do. `area` is an area of world/areas.js; `open(p)` uses the game's own rules.
export const WORLDS = [
  { id: 'kingdom', name: 'world.kingdom', region: 'twin-seas', x: 214, y: 664, status: 'open',
    unlocked: () => true, done: kingdomDone,
    state: p => ({ key: 'wm.kingdom', args: { s: Math.min(STAGE_COUNT, p.stage || 1), m: STAGE_COUNT } }),
    places: [{ area: 'forest', label: 'world.kingdom', open: () => true }, { area: 'island', label: 'wm.island', open: p => boatOpen(p), locked: 'wm.islandLocked' }] },
  { id: 'forest', name: 'world.forest', region: 'twin-seas', x: 470, y: 462, status: 'open',
    unlocked: p => world2Unlocked(p), locked: 'wm.forestLocked', done: p => world2Complete(p) && sagaProgress(p) >= CHAPTERS.length,
    state: p => ({ key: 'wm.forest', args: { m: world2State(p).stage, n: W2_STAGES.length, c: sagaProgress(p), t: CHAPTERS.length } }),
    places: [{ area: 'world2', label: 'world.forest', open: p => world2Unlocked(p) }] },
  { id: 'desert', name: 'world.desert', region: 'twin-seas', x: 832, y: 676, status: 'open',
    unlocked: p => world3Unlocked(p), locked: 'wm.desertLocked', done: p => world3Done(p) >= W3_CHAPTERS,
    state: p => ({ key: 'wm.desert', args: { c: world3Done(p), r: W3_READY, t: W3_CHAPTERS } }),
    places: [{ area: 'desert', label: 'world.desert', open: p => world3Unlocked(p) }] },
  { id: 'frozen', name: 'world.frozen', region: 'twin-seas', x: 1062, y: 366, status: 'soon' },
  { id: 'celestial', name: 'world.celestial', region: 'twin-seas', x: 1366, y: 650, status: 'soon' },
];
// The golden roads of the artwork: [from, to, points inside the region]. `to: null` is the road to the next region.
export const ROUTES = [
  { from: 'kingdom', to: 'forest', region: 'twin-seas', points: [[258, 520], [285, 470], [328, 428], [400, 404], [474, 397]] },
  { from: 'forest', to: 'desert', region: 'twin-seas', points: [[534, 420], [575, 446], [602, 484], [622, 522], [644, 548]] },
  { from: 'desert', to: 'frozen', region: 'twin-seas', points: [[868, 490], [886, 454], [916, 428], [952, 410], [990, 407]] },
  { from: 'frozen', to: 'celestial', region: 'twin-seas', points: [[1135, 415], [1176, 429], [1206, 456], [1226, 494], [1258, 540]] },
  { from: 'celestial', to: null, region: 'twin-seas', points: [[1414, 498], [1440, 480], [1410, 442], [1452, 404], [1522, 391], [1557, 368], [1500, 336]] },
];

// Where everything goes when the regions stand side by side (all scaled to the height of the first one).
export function layout(regions = REGIONS, worlds = WORLDS, routes = ROUTES) {
  const h = regions[0].h, at = new Map(); let x = 0;
  const placed = regions.map(r => { const k = h / r.h, p = { ...r, x, k, width: r.w * k }; at.set(r.id, p); x += p.width; return p; });
  const point = (region, px, py) => { const r = at.get(region); return { x: r.x + px * r.k, y: py * r.k }; };
  const last = placed.at(-1);
  return { w: x, h, regions: placed, ahead: point(last.id, last.ahead.x, last.ahead.y),
    worlds: worlds.map((w, i) => ({ ...w, n: i + 1, ...point(w.region, w.x, w.y) })),
    routes: routes.map(r => ({ ...r, points: r.points.map(([px, py]) => point(r.region, px, py)) })) };
}
// 'done' | 'open' | 'locked' (rules not met yet) | 'soon' (not built yet). Only 'done' and 'open' can be entered.
export function worldStatus(w, p) {
  if (!w || w.status !== 'open') return 'soon';
  if (!w.unlocked(p)) return 'locked';
  return w.done(p) ? 'done' : 'open';
}
// The one check before travelling, used by the buttons and again by the action behind them.
export function canEnter(w, p, area) {
  const s = worldStatus(w, p); if (s !== 'open' && s !== 'done') return false;
  const place = w.places.find(a => a.area === area); return !!place && place.open(p) === true;
}
export const worldOf = p => WORLDS.find(w => w.places?.some(a => a.area === (p.area || 'forest'))) || WORLDS[0];

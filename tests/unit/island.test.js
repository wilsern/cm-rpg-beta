// Paradise Island, step I1: the forest is unchanged, every island place can be reached on foot,
// water and cliff edges block the way (bridges, the pier and the ladder do not), the boat opens after stage 1,
// saves keep the area, and two-tablet poses carry it.
import { test, ok, eq } from '../harness.js';
import * as M from '../../src/world/map.js';
import * as I from '../../src/world/island.js';
import { boatOpen } from '../../src/world/areas.js';
import { fix } from '../../src/systems/migrate-v1.js';
import { cleanPose } from '../../src/net/protocol.js';
import { newPlayer } from '../../src/characters/character-data.js';

const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; };
test('island: the forest layout is exactly as before (trees, fence, stones, torches)', () => {
  eq(fnv(JSON.stringify([M.trees.map(t => [t.x, t.y, t.s, t.v]), M.stakes, M.menhirs, M.torches])), 2907056308);
  eq([M.FW, M.FH], [2000, 1400]);
});
test('island: the forest cove has no tree, fence post or stone in it', () => {
  const inside = o => ((o.x - M.COVE.x) / M.COVE.rx) ** 2 + ((o.y - M.COVE.y) / M.COVE.ry) ** 2 < 1.2;
  eq(M.solids.filter(inside).length, 0);
  ok(!M.inCove(M.FDOCK.x, M.FDOCK.y) && !M.inCove(M.FARRIVE.x, M.FARRIVE.y), 'the pier is walkable');
  ok(M.inCove(30, 850), 'the water is not');
});

// Grid walk (10-unit cells) from where the boat lands, through free ground only.
function reach() {
  const st = 10, gw = I.IW / st, gh = I.IH / st, seen = new Uint8Array(gw * gh), q = [];
  const cell = (x, y) => Math.floor(y / st) * gw + Math.floor(x / st);
  const s = cell(I.IARRIVE.x, I.IARRIVE.y); seen[s] = 1; q.push(s);
  while (q.length) {
    const c = q.pop(), i = c % gw, j = (c - i) / gw;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ni = i + di, nj = j + dj, n = nj * gw + ni;
      if (ni < 0 || nj < 0 || ni >= gw || nj >= gh || seen[n] || !I.iclear(ni * st + 5, nj * st + 5, 6)) continue;
      seen[n] = 1; q.push(n);
    }
  }
  return (x, y) => !!seen[cell(x, y)];
}
test('island: all seven places and the boat can be reached on foot from the beach (once the ladder has grown)', () => {
  I.gate.ladder = false;
  eq(I.PLACES.filter(p => !reach()(p.x, p.y)).map(p => p.id), ['cliff'], 'without the ladder Sky Cliff cannot be reached');
  I.gate.ladder = true; I.gate.ruins = true;
  const r = reach();
  eq(I.PLACES.map(p => p.id), ['beach', 'village', 'lagoon', 'cliff', 'ruins', 'cave', 'bay']);
  eq(I.PLACES.filter(p => !r(p.x, p.y)).map(p => p.id), []);
  ok(r(I.IDOCK.x, I.IDOCK.y), 'the dock');
  ok(!r(590, 285), 'fragment 2 is across the sky gap: walking alone cannot reach it');
  I.gate.ruins = false; ok(!reach()(1900, 205), 'the courtyard is shut until the puzzle opens the door');
  for (const o of [...I.SHRINES.filter(s => s.id !== 'frag2'), I.CAVEDOOR, I.WELL && { x: I.WELL.x, y: I.WELL.y + 40 }, I.ISHOP, I.DIG, ...I.SHELLS, ...I.NPCS.map(n => ({ x: n.x, y: n.y + 22 }))]) ok(r(o.x, o.y), `mission spot ${JSON.stringify(o)} can be reached`);
  I.gate.ladder = false;
});
test('island: sea, river, lagoon and cliff edge block the way; bridges, pier and ladder do not', () => {
  ok(!I.walkable(60, 60), 'sea'); ok(!I.walkable(I.LAGOON.x, I.LAGOON.y), 'lagoon');
  ok(!I.walkable(1240, 980), 'river'); ok(!I.walkable(I.BAYWATER.x, I.BAYWATER.y), 'bay water');
  eq(I.BRIDGES.length, 2);
  for (const b of I.BRIDGES) ok(I.walkable(b.x, b.y), 'bridge');
  ok(I.walkable(I.IDOCK.x, I.IDOCK.y) && I.onPier(I.IDOCK.x, I.IDOCK.y), 'pier');
  ok(!I.walkable(I.CLIFF.x - 60, I.CLIFF.y + I.CLIFF.ry), 'cliff edge');
  I.gate.ladder = false; ok(!I.walkable(I.LADDER.x, I.CLIFF.y + I.CLIFF.ry), 'no ladder yet');
  I.gate.ladder = true; ok(I.walkable(I.LADDER.x, I.CLIFF.y + I.CLIFF.ry), 'ladder'); I.gate.ladder = false;
  const m = I.islandMove(I.IARRIVE.x, I.IARRIVE.y, -400, 400); ok(!m || I.walkable(m.x, m.y), 'moving never ends in the water');
});
test('island: the sky gap is crossed by hops of under 98 units from stone to stone', () => {
  const hop = 2 * 520 / 1800 * 170;   // jump speed, gravity and walking speed from world/update.js
  const pts = [{ x: 450, y: 515 }, ...I.STONES, { x: 590, y: 290 }];
  for (let i = 1; i < pts.length; i++) ok(Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y) < hop * .8, 'hop ' + i);
  ok(I.walkable(450, 515) && I.walkable(590, 290), 'both edges are solid ground');
  for (const s of I.STONES) ok(I.inSky(s.x, s.y) && I.walkable(s.x, s.y), 'stones float in the gap and can be stood on');
  ok(!I.walkable(430, 430) && I.walkableAir(430, 430), 'open sky: only while jumping');
  const across = Math.min(...[450, 500, 550].map(x => { let a = 0, b = 0; for (let y = 200; y < 650; y++) { if (I.inSky(x, y)) { if (!a) a = y; b = y; } } return a ? (b - a) / Math.hypot(1, .5) : 1e9; }));
  ok(across > hop, `the gap (${Math.round(across)}) is wider than one hop (${Math.round(hop)})`);
});
test('island: the stone door shuts the ruins courtyard until the puzzle is solved', () => {
  I.gate.ruins = false; ok(!I.iclear(I.SLAB.x, I.SLAB.y), 'door shut');
  I.gate.ruins = true; ok(I.iclear(I.SLAB.x, I.SLAB.y), 'door open'); I.gate.ruins = false;
});
test('island: the boat opens after the stage 1 boss, or in any later round', () => {
  const p = newPlayer('a', '#e0453a');
  ok(!boatOpen(p)); p.stage = 2; ok(boatOpen(p)); p.stage = 1; p.round = 2; ok(boatOpen(p));
});
test('island: saves keep the area; the island only when its boat is open', () => {
  const mk = (area, stage) => fix({ ver: 2, players: [{ ...newPlayer('a', '#e0453a'), area, stage }, newPlayer('b', '#3a8ae0')], settings: {} });
  eq(mk('island', 2).players[0].area, 'island');
  eq(mk('island', 1).players[0].area, 'forest');
  eq(mk(undefined, 3).players[0].area, 'forest');
  eq(mk('moon', 3).players[0].area, 'forest');
});
test('island: two-tablet poses carry the area (anything else means the forest)', () => {
  eq(cleanPose({ x: 2300, y: 1500, a: 'island' }).a, 'island');
  eq(cleanPose({ x: 2300, y: 1500 }).x, 2300);
  eq(cleanPose({ x: 10, y: 10, a: '<b>' }).a, 'forest');
});

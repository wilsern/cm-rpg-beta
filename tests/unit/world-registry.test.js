import { test, ok, eq } from '../harness.js';
import { newPlayer } from '../../src/characters/character-data.js';
import { BUILD } from '../../src/app/build.js';
import zh from '../../src/i18n/zh.js';
import { REGIONS, WORLDS, ROUTES, layout, worldStatus, canEnter, worldOf } from '../../src/world/world-registry.js';

test('world map: five worlds in order, texts exist, signs and roads lie inside their artwork', () => {
  eq(WORLDS.map(w => w.id), ['kingdom', 'forest', 'desert', 'frozen', 'celestial']); eq(new Set(WORLDS.map(w => w.id)).size, WORLDS.length);
  for (const w of WORLDS) { ok(zh[w.name], w.id); const r = REGIONS.find(a => a.id === w.region); ok(w.x > 0 && w.x < r.w && w.y > 0 && w.y < r.h); }
  for (const r of ROUTES) { ok(WORLDS.some(w => w.id === r.from)); ok(r.to === null || WORLDS.some(w => w.id === r.to)); const g = REGIONS.find(a => a.id === r.region); ok(r.points.length > 1 && r.points.every(([x, y]) => x > 0 && x < g.w && y > 0 && y < g.h)); }
});
test('world map: worlds 4 and 5 can never be entered, whatever the save says', () => {
  const p = newPlayer('A', '#fff', 'luna'); p.stage = 5; p.round = 9; p.area = 'frozen'; p.saga = { cleared: 10 };
  for (const id of ['frozen', 'celestial']) { const w = WORLDS.find(a => a.id === id); eq(worldStatus(w, p), 'soon'); for (const a of ['forest', 'island', 'world2', id, undefined]) ok(!canEnter(w, p, a)); }
  ok(!canEnter(null, p, 'forest')); eq(worldOf(p).id, 'kingdom');
});
test('world map: world 3 is open for every child from the start, and is never "finished" before ten chapters', () => {
  const w = WORLDS.find(a => a.id === 'desert'), p = newPlayer('A', '#fff', 'luna');
  eq(worldStatus(w, p), 'open'); eq(canEnter(w, p, 'desert'), true); ok(!canEnter(w, p, 'forest')); ok(!canEnter(w, p, 'world2'));
  p.w3 = { story: { done: ['w03.c01', 'w03.c01.m01'] } }; eq(w.state(p).args, { c: 1, r: 10, t: 10 }); p.w3 = 'broken'; eq(w.state(p).args.c, 0); ok(worldStatus(w, p) !== 'done');
  const q = newPlayer('B', '#fff', 'mimi'); for (const saga of [undefined, { cleared: 0 }, { cleared: 2 }, { cleared: 10 }]) { q.saga = saga; eq(worldStatus(w, q), 'open'); ok(canEnter(w, q, 'desert')); } eq(worldStatus(WORLDS.find(a => a.id === 'forest'), p), BUILD.betaDirectWorld2 ? 'open' : 'locked', 'World 2 keeps its own rule');
});
test('world map: worlds 1 and 2 follow the existing rules', () => {
  const [one, two] = WORLDS, p = newPlayer('A', '#fff', 'luna');
  ok(canEnter(one, p, 'forest')); ok(!canEnter(one, p, 'island'), 'the boat needs the first boss'); ok(!canEnter(one, p, 'world2'), 'no way around through world 1');
  p.stage = 2; ok(canEnter(one, p, 'island'));
  const open = BUILD.betaDirectWorld2 === true; eq(worldStatus(two, p), open ? 'open' : 'locked'); eq(canEnter(two, p, 'world2'), open);
  p.isl = { step: 8, claimed: ['arrive', 'elder', 'frag1', 'frag2', 'frag3', 'cave', 'guardian', 'home', 'charm'], seen: [], shells: [], talked: [], gates: [] };
  eq(worldStatus(two, p), 'open'); ok(canEnter(two, p, 'world2')); p.area = 'world2'; eq(worldOf(p).id, 'forest'); p.area = 'island'; eq(worldOf(p).id, 'kingdom');
  eq(worldStatus(one, p), 'open'); p.round = 2; eq(worldStatus(one, p), 'done');
});
test('world map: worlds 6 to 10 can be added with new artwork, without moving the old ones', () => {
  const now = layout(), regions = [...REGIONS, { id: 'next', art: 'x.webp', w: 2000, h: 1882, ahead: { x: 1900, y: 400 } }];
  const worlds = [...WORLDS, { id: 'w6', name: 'x', region: 'next', x: 200, y: 600, status: 'soon' }], after = layout(regions, worlds, ROUTES);
  eq(after.worlds.slice(0, 5).map(w => [w.x, w.y]), now.worlds.map(w => [w.x, w.y])); eq(after.w, now.w + 1000); eq(after.h, now.h);
  eq([after.worlds[5].n, after.worlds[5].x, after.worlds[5].y], [6, now.w + 100, 300]); eq([after.ahead.x, after.ahead.y], [now.w + 950, 200]);
});

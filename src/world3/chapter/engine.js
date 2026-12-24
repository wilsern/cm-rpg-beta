// A chapter as pure rules: heroes walk, talk, find, help and calm the guardian. No drawing, no sound, no clock of its own.
// One tablet runs step() (alone, or as the host for both); the state is plain data and can be sent or saved at any moment.
// Inputs per hero: { x, y } where to walk (-1..1), act: the big button was pressed. Everything a hero does is also possible
// alone; bells and targets stay done, nothing runs against the clock, and resting costs nothing.
export const TUNE = Object.freeze({ speed: 235, radius: 20, near: 92, hit: { range: 104, every: .42, power: 2.5 }, slam: { every: 3.4, warn: 1.35, r: 112, hurt: 18 }, guard: { speed: 58, r: 62 }, follow: 74, heal: 9 });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), at = ([x, y]) => ({ x, y });

export const inside = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [p, q] = poly[j]; if ((b > y) !== (q > y) && x < ((p - a) * (y - b)) / (q - b) + a) c = !c; } return c; };
const inBlock = (b, x, y, m) => (b.r ? x > b.r[0] - m && x < b.r[2] + m && y > b.r[1] - m * .6 && y < b.r[3] + m * .6 : ((x - b.e[0]) / (b.e[2] + m)) ** 2 + ((y - b.e[1]) / (b.e[3] + m * .6)) ** 2 < 1);
export const free = (ch, open, x, y, m = TUNE.radius) => inside(ch.area, x, y) && !ch.blocks.some(b => inBlock(b, x, y, m)) && (open || !inBlock(ch.gate, x, y, m));

export function createRun(ch, heroes, saved = null) {
  const s = saved?.id === ch.id ? JSON.parse(JSON.stringify(saved)) : { id: ch.id, t: 0, stage: 'meet', heroes: {}, targets: ch.targets.map(() => 0), boxes: ch.boxes.map(() => 0), key: false, chest: false, camel: { x: ch.camel[0], y: ch.camel[1], mode: 'lost', by: null }, guard: null, warn: [], done: [], open: false };
  heroes.forEach((h, i) => { s.heroes[h.id] ??= { id: h.id, char: h.char, x: ch.start[0] + i * 60 - (heroes.length - 1) * 30, y: ch.start[1], dir: 'back', hp: 100, cool: 0, inv: 0, move: false, hit: 0 }; s.heroes[h.id].char = h.char; }); return s;
}
// Somebody joins or leaves at any time; the chapter goes on for the one who stays.
export function leave(s, id) { if (Object.keys(s.heroes).length > 1) { delete s.heroes[id]; if (s.camel.by === id) s.camel.by = Object.keys(s.heroes)[0]; } }
const facing = (x, y, old) => (Math.abs(x) < .05 && Math.abs(y) < .05 ? old : Math.abs(x) > Math.abs(y) * 2.2 ? (x > 0 ? 'sideR' : 'sideL') : Math.abs(y) > Math.abs(x) * 2.2 ? (y > 0 ? 'front' : 'back') : y > 0 ? (x > 0 ? 'frontR' : 'frontL') : x > 0 ? 'backR' : 'backL');

// Walls stop a hero, corners do not: whoever only just touches one slides around it.
const SLIDE = [5, -5, 13, -13];
function walk(ch, open, h, dx, dy) {
  if (free(ch, open, h.x + dx, h.y)) h.x += dx; else if (Math.abs(dx) > Math.abs(dy)) for (const o of SLIDE) { const m = Math.sign(o) * Math.min(Math.abs(o), Math.abs(dx)); if (free(ch, open, h.x + dx, h.y + o) && free(ch, open, h.x, h.y + m)) { h.y += m; break; } }
  if (free(ch, open, h.x, h.y + dy)) h.y += dy; else if (Math.abs(dy) >= Math.abs(dx)) for (const o of SLIDE) { const m = Math.sign(o) * Math.min(Math.abs(o), Math.abs(dy)); if (free(ch, open, h.x + o, h.y + dy) && free(ch, open, h.x + m, h.y)) { h.x += m; break; } }
}

// What the big button does for this hero right now: { what, id, at } or null (then it is the attack).
export function chance(ch, s, h) {
  const list = []; const add = (what, id, p, r = TUNE.near) => { const d = dist(h, p); if (d < r) list.push({ what, id, d, x: p.x, y: p.y }); };
  const talk = { meet: 'teacher', supplies: 'merchant', bring: 'merchant', camel: 'keeper' }[s.stage]; for (const f of ch.folk) add('talk', f.id, at(f.at), f.id === talk ? 110 : 80);
  if (s.stage === 'find') ch.boxes.forEach((b, i) => { if (!s.boxes[i]) add('take', i, at(b), 80); }); if (!s.key) add('key', 0, at(ch.key), 80); if (!s.chest) add('chest', 0, at(ch.chest), 95); if (s.stage === 'lead' && s.camel.mode === 'lost') add('camel', 0, s.camel, 100);
  if (s.guard?.shield) ch.arena.bells.forEach((b, i) => { if (!s.guard.bells[i]) add('bell', i, at(b), 90); });
  return list.sort((a, b) => a.d - b.d)[0] ?? null;
}
const finish = (s, ev, ref) => { if (!s.done.includes(ref)) { s.done.push(ref); ev.push({ t: 'mission', ref }); } };

export function walkHero(ch, s, h, i, dt) { const len = Math.hypot(i.x ?? 0, i.y ?? 0), k = len > 1 ? 1 / len : 1, vx = (i.x ?? 0) * k, vy = (i.y ?? 0) * k; h.dir = facing(vx, vy, h.dir); h.move = len > .12; if (h.move) walk(ch, s.open, h, vx * TUNE.speed * dt, vy * TUNE.speed * .82 * dt); }
// at: the other tablet walks its own hero and says where it stands. It counts only on free ground and after the last rest.
const stand = (ch, s, h, a) => { if ((a.w | 0) !== (h.warp | 0)) return; if (free(ch, s.open, a.x, a.y, TUNE.radius - 3)) { h.x = a.x; h.y = a.y; } h.dir = a.d; h.move = a.m; };

export function step(ch, s, inputs, dt) {
  const ev = [], heroes = Object.values(s.heroes); dt = Math.min(.05, Math.max(0, dt)); s.t += dt;
  for (const h of heroes) {
    const i = inputs[h.id] ?? {}; h.cool = Math.max(0, h.cool - dt); h.inv = Math.max(0, h.inv - dt); h.hit = Math.max(0, h.hit - dt); if (i.busy) h.inv = Math.max(h.inv, .3);   // whoever reads or counts is safe
    if (i.at) stand(ch, s, h, i.at); else walkHero(ch, s, h, i, dt);
    if (!s.guard || s.guard.calm >= 100) h.hp = Math.min(100, h.hp + TUNE.heal * dt);
    if (i.act) { const c = chance(ch, s, h); if (c) use(ch, s, h, c, ev); else if (h.cool <= 0) strike(ch, s, h, ev); }
  }
  camel(ch, s, dt, ev); guardian(ch, s, heroes, dt, ev); return ev;
}
function use(ch, s, h, c, ev) {
  if (c.what === 'talk') { const key = s.stage === 'meet' && c.id === 'teacher' ? 'teacher1' : s.stage === 'supplies' && c.id === 'merchant' ? 'merchant1' : s.stage === 'bring' && c.id === 'merchant' ? 'puzzle' : s.stage === 'camel' && c.id === 'keeper' ? 'keeper1' : c.id + 'Idle'; ev.push({ t: key === 'puzzle' ? 'puzzle' : 'talk', who: c.id, key, hero: h.id }); if (key === 'teacher1') s.stage = 'train'; if (key === 'merchant1') s.stage = 'find'; if (key === 'keeper1') s.stage = 'lead'; }
  if (c.what === 'take') { s.boxes[c.id] = 1; ev.push({ t: 'take', n: s.boxes.filter(Boolean).length, x: c.x, y: c.y }); if (s.boxes.every(Boolean)) { s.stage = 'bring'; ev.push({ t: 'hint', key: 'bring' }); } }
  if (c.what === 'key') { s.key = true; ev.push({ t: 'key', x: c.x, y: c.y }); }
  if (c.what === 'chest') { if (s.key) { s.chest = true; ev.push({ t: 'chest', x: c.x, y: c.y }); finish(s, ev, ch.id + '.m04'); } else ev.push({ t: 'hint', key: 'needKey' }); }
  if (c.what === 'camel') { s.camel.mode = 'follow'; s.camel.by = h.id; ev.push({ t: 'camel', x: c.x, y: c.y }); }
  if (c.what === 'bell') { s.guard.bells[c.id] = 1; ev.push({ t: 'bell', x: c.x, y: c.y }); if (s.guard.bells.every(Boolean)) { s.guard.shield = false; s.guard.broken = true; ev.push({ t: 'shield', on: false }); } }
}
// The puzzle is asked by the screen; a wrong answer costs nothing and can be tried again.
export function answerPuzzle(ch, s, choice) { if (s.stage !== 'bring') return { right: false, ev: [] }; if (choice !== ch.puzzle.answer) return { right: false, ev: [] }; const ev = []; s.stage = 'camel'; finish(s, ev, ch.id + '.m02'); return { right: true, ev }; }
function strike(ch, s, h, ev) {
  h.cool = TUNE.hit.every; h.hit = .3; const e = { t: 'strike', hero: h.id }; ev.push(e);
  if (s.stage === 'train') { ch.targets.forEach((p, i) => { if (s.targets[i] < 2 && dist(h, at(p)) < TUNE.hit.range) { s.targets[i]++; ev.push({ t: 'target', i, n: s.targets[i], x: p[0], y: p[1] }); } }); if (s.targets.every(n => n >= 2)) { s.stage = 'supplies'; finish(s, ev, ch.id + '.m01'); } }
  const g = s.guard; if (g && g.calm < 100 && dist(h, g) < TUNE.hit.range + TUNE.guard.r * .5) { if (g.shield) ev.push({ t: 'blocked', x: g.x, y: g.y }); else { g.calm = Math.min(100, g.calm + TUNE.hit.power / (Object.keys(s.heroes).length > 1 ? 1.6 : 1)); g.hit = .25; ev.push({ t: 'calm', x: g.x, y: g.y, calm: g.calm }); if (g.calm >= 50 && !g.shield && !g.broken) { g.shield = true; g.calm = 50; g.bells = ch.arena.bells.map(() => 0); ev.push({ t: 'shield', on: true }); } if (g.calm >= 100) calmed(ch, s, ev); } }
}
function camel(ch, s, dt, ev) {
  const c = s.camel; if (c.mode !== 'follow') return; const h = s.heroes[c.by] ?? Object.values(s.heroes)[0], d = dist(c, h); c.walk = d > TUNE.follow; if (c.walk) { const v = Math.min(TUNE.speed * 1.05, d * 3), nx = c.x + ((h.x - c.x) / d) * v * dt, ny = c.y + ((h.y - c.y) / d) * v * dt; c.left = h.x < c.x; c.x = nx; c.y = ny; }
  if (dist(c, at(ch.yard)) < 150) { c.mode = 'home'; c.walk = false; ev.push({ t: 'home', x: c.x, y: c.y }); s.stage = 'guardian'; s.guard = { x: ch.arena.at[0], y: ch.arena.at[1], calm: 0, shield: false, broken: false, bells: [], next: 2.5, hit: 0, awake: false }; ev.push({ t: 'hint', key: 'guardian' }); }
}
function guardian(ch, s, heroes, dt, ev) {
  const g = s.guard; for (const w of s.warn) w.t -= dt; const now = s.warn.filter(w => w.t <= 0); s.warn = s.warn.filter(w => w.t > 0);
  for (const w of now) { ev.push({ t: 'slam', x: w.x, y: w.y, r: w.r }); for (const h of heroes) if (h.inv <= 0 && dist(h, w) < w.r) { h.hp -= TUNE.slam.hurt; h.inv = 1; ev.push({ t: 'hurt', hero: h.id, x: h.x, y: h.y }); if (h.hp <= 0) rest(ch, s, h, ev); } }
  if (!g || g.calm >= 100) return; g.hit = Math.max(0, g.hit - dt); const near = heroes.filter(h => dist(h, at(ch.arena.at)) < ch.arena.r + 60).sort((a, b) => dist(a, g) - dist(b, g))[0];
  if (!near) { const d = dist(g, at(ch.arena.at)); if (d > 6) { g.x += ((ch.arena.at[0] - g.x) / d) * 70 * dt; g.y += ((ch.arena.at[1] - g.y) / d) * 70 * dt; } g.act = null; g.next = Math.max(g.next, 1.6); return; }
  if (!g.awake) { g.awake = true; ev.push({ t: 'talk', who: 'guardian', key: 'guardian1', hero: near.id }); g.next = 3; return; }
  const d = dist(g, near); if (d > 120 && !g.act) { g.x += ((near.x - g.x) / d) * TUNE.guard.speed * dt; g.y += ((near.y - g.y) / d) * TUNE.guard.speed * dt; g.left = near.x < g.x; }
  g.next -= dt; if (g.act) { g.act -= dt; if (g.act <= 0) g.act = null; } if (g.next <= 0) { g.next = TUNE.slam.every; g.act = TUNE.slam.warn; for (const h of heroes) if (dist(h, at(ch.arena.at)) < ch.arena.r + 60) s.warn.push({ x: h.x, y: h.y, r: TUNE.slam.r, t: TUNE.slam.warn }); ev.push({ t: 'windup', x: g.x, y: g.y }); }
}
// Resting costs nothing: full health at the checkpoint, and what has been calmed stays calm.
function rest(ch, s, h, ev) { h.hp = 100; h.inv = 2; h.warp = (h.warp | 0) + 1; h.x = ch.checkpoint[0]; h.y = ch.checkpoint[1]; h.dir = 'front'; ev.push({ t: 'rest', hero: h.id }); }
function calmed(ch, s, ev) { s.warn = []; s.stage = 'clear'; s.open = true; s.guard.shield = false; ev.push({ t: 'calmed', x: s.guard.x, y: s.guard.y }); finish(s, ev, ch.id + '.m03'); finish(s, ev, ch.id); }

// Where to go next, for the arrow at the edge of the screen and for the tests.
export function goal(ch, s) {
  switch (s.stage) { case 'meet': return at(ch.places.teacher); case 'train': { const i = s.targets.findIndex(n => n < 2); return i < 0 ? null : at(ch.targets[i]); } case 'supplies': case 'bring': return at(ch.places.merchant); case 'find': { const i = s.boxes.findIndex(b => !b); return i < 0 ? null : at(ch.boxes[i]); } case 'camel': return at(ch.places.keeper); case 'lead': return s.camel.mode === 'lost' ? { x: s.camel.x, y: s.camel.y } : at(ch.yard); case 'guardian': { const g = s.guard; if (g.shield) { const i = g.bells.findIndex(b => !b); return at(ch.arena.bells[i]); } return { x: g.x, y: g.y }; } default: return at(ch.places.north); }
}

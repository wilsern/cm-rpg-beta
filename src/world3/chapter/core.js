// What every chapter shares: free ground, walking, the danger circles, the big calm-down at the end, resting. No story here.
// The story of a chapter is a set of rules of its own (c01-rules.js, c02-rules.js); engine.js puts both together.
export const TUNE = Object.freeze({ speed: 235, radius: 20, near: 92, hit: { range: 104, every: .42, power: 2.5 }, slam: { every: 3.4, warn: 1.35, r: 112, hurt: 18 }, guard: { speed: 58, r: 62 }, follow: 74, heal: 9, fly: 1.15, boots: 1.1, amulet: 2.4, veil: .6 });
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), at = ([x, y]) => ({ x, y });

export const inside = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [p, q] = poly[j]; if ((b > y) !== (q > y) && x < ((p - a) * (y - b)) / (q - b) + a) c = !c; } return c; };
// l: a thick line, for a canyon; seen from above at a slant it is less wide to the back, like every margin here
const inLine = (b, x, y, m) => { for (let i = 1; i < b.l.length; i++) { const [ax, ay] = b.l[i - 1], ex = b.l[i][0] - ax, ey = (b.l[i][1] - ay) / .6, px = x - ax, py = (y - ay) / .6, t = Math.max(0, Math.min(1, (px * ex + py * ey) / (ex * ex + ey * ey || 1))); if (Math.hypot(px - ex * t, py - ey * t) < b.w / 2 + m) return true; } return false; };
const inBlock = (b, x, y, m) => (b.l ? inLine(b, x, y, m) : b.r ? x > b.r[0] - m && x < b.r[2] + m && y > b.r[1] - m * .6 && y < b.r[3] + m * .6 : ((x - b.e[0]) / (b.e[2] + m)) ** 2 + ((y - b.e[1]) / (b.e[3] + m * .6)) ** 2 < 1);
// until: something stands in the way until the story has reached this stage. `now` is the state of the chapter, or only whether its gate is open.
// Since Chapter 9 `until` may also be a question to the state: halls that can be played in any order open their own doors.
export const gone = (ch, now, b) => !!b.until && typeof now === 'object' && (typeof b.until === 'function' ? !!b.until(now) : ch.rules.stages.indexOf(now.stage) >= ch.rules.stages.indexOf(b.until));
export const free = (ch, now, x, y, m = TUNE.radius) => inside(ch.area, x, y) && !ch.blocks.some(b => inBlock(b, x, y, m) && !gone(ch, now, b)) && ((typeof now === 'object' ? now.open : now) || !inBlock(ch.gate, x, y, m));

const facing = (x, y, old) => (Math.abs(x) < .05 && Math.abs(y) < .05 ? old : Math.abs(x) > Math.abs(y) * 2.2 ? (x > 0 ? 'sideR' : 'sideL') : Math.abs(y) > Math.abs(x) * 2.2 ? (y > 0 ? 'front' : 'back') : y > 0 ? (x > 0 ? 'frontR' : 'frontL') : x > 0 ? 'backR' : 'backL');
// Walls stop a hero, corners do not: whoever only just touches one slides around it, to the side where the child is steering.
const DOWN = [5, 13, -5, -13], UP = [-5, -13, 5, 13], slide = d => (d < 0 ? UP : DOWN);
function walk(ch, now, h, dx, dy) {
  if (free(ch, now, h.x + dx, h.y)) h.x += dx; else if (Math.abs(dx) > Math.abs(dy)) for (const o of slide(dy)) { const m = Math.sign(o) * Math.min(Math.abs(o), Math.abs(dx)); if (free(ch, now, h.x + dx, h.y + o) && free(ch, now, h.x, h.y + m)) { h.y += m; break; } }
  if (free(ch, now, h.x, h.y + dy)) h.y += dy; else if (Math.abs(dy) >= Math.abs(dx)) for (const o of slide(dx)) { const m = Math.sign(o) * Math.min(Math.abs(o), Math.abs(dy)); if (free(ch, now, h.x + o, h.y + dy) && free(ch, now, h.x + m, h.y)) { h.x += m; break; } }
}
// fast: the Wind Boots of Chapter 2, ten per cent, in World 3 only
export function walkHero(ch, s, h, i, dt) { if (h.fly > 0) { h.move = false; return; } const len = Math.hypot(i.x ?? 0, i.y ?? 0), k = len > 1 ? 1 / len : 1, vx = (i.x ?? 0) * k, vy = (i.y ?? 0) * k, v = TUNE.speed * (h.fast ? TUNE.boots : 1); h.dir = facing(vx, vy, h.dir); h.move = len > .12; if (h.move) walk(ch, s, h, vx * v * dt, vy * v * .82 * dt); }
// at: the other tablet walks its own hero and says where it stands. It counts only on free ground and after the last rest or flight.
export const stand = (ch, s, h, a) => { if ((a.w | 0) !== (h.warp | 0) || h.fly > 0) return; if (free(ch, s, a.x, a.y, TUNE.radius - 3)) { h.x = a.x; h.y = a.y; } h.dir = a.d; h.move = a.m; };

export const finish = (s, ev, ref) => { if (!s.done.includes(ref)) { s.done.push(ref); ev.push({ t: 'mission', ref }); } };

// ---- a stream of wind carries a hero over a dune: at once on the other side, the way there is only shown
export function ride(h, to, ev, i) { h.fx = h.x; h.fy = h.y; h.x = to[0]; h.y = to[1]; h.fly = TUNE.fly; h.inv = Math.max(h.inv, TUNE.fly + .3); h.warp = (h.warp | 0) + 1; h.dir = to[0] - h.fx > Math.abs(to[1] - h.fy) ? 'sideR' : h.fx - to[0] > Math.abs(to[1] - h.fy) ? 'sideL' : to[1] > h.fy ? 'front' : 'back'; ev.push({ t: 'ride', hero: h.id, i, x: h.fx, y: h.fy }); }
export const place = h => { if (!(h.fly > 0)) return { x: h.x, y: h.y, up: 0 }; const p = 1 - h.fly / TUNE.fly, k = p * p * (3 - 2 * p); return { x: h.fx + (h.x - h.fx) * k, y: h.fy + (h.y - h.fy) * k, up: Math.sin(Math.PI * p) * 128 }; };

// ---- somebody small who walks along with a hero
export function follow(s, c, dt) { const h = s.heroes[c.by] ?? Object.values(s.heroes)[0], d = dist(c, h); c.walk = d > TUNE.follow; if (c.walk) { const v = Math.min(TUNE.speed * 1.05, d * 3), nx = c.x + ((h.x - c.x) / d) * v * dt, ny = c.y + ((h.y - c.y) / d) * v * dt; c.left = h.x < c.x; c.x = nx; c.y = ny; } }

// ---- the big one at the end of a chapter: he is calmed, never hurt
export const asleep = ch => ({ x: ch.arena.at[0], y: ch.arena.at[1], calm: 0, shield: false, broken: false, bells: [], next: 2.5, hit: 0, awake: false });
export function touch(ch, s, h, ev, full) {
  const g = s.guard; if (g && g.calm < 100 && dist(h, g) < TUNE.hit.range + TUNE.guard.r * .5) { if (g.shield) ev.push({ t: 'blocked', x: g.x, y: g.y }); else { g.calm = Math.min(100, g.calm + TUNE.hit.power / (Object.keys(s.heroes).length > 1 ? 1.6 : 1)); g.hit = .25; ev.push({ t: 'calm', x: g.x, y: g.y, calm: g.calm }); if (g.calm >= 50 && !g.shield && !g.broken) { g.shield = true; g.calm = 50; g.bells = ch.arena.bells.map(() => 0); ev.push({ t: 'shield', on: true }); } if (g.calm >= 100) full(ch, s, ev); } }
}
export function ring(s, c, ev) { s.guard.bells[c.id] = 1; ev.push({ t: 'bell', x: c.x, y: c.y }); if (s.guard.bells.every(Boolean)) { s.guard.shield = false; s.guard.broken = true; ev.push({ t: 'shield', on: false }); } }
export function fight(ch, s, heroes, dt, ev, hello) {
  const g = s.guard; for (const w of s.warn) w.t -= dt; const now = s.warn.filter(w => w.t <= 0); s.warn = s.warn.filter(w => w.t > 0);
  for (const w of now) { ev.push({ t: 'slam', x: w.x, y: w.y, r: w.r }); for (const h of heroes) if (h.inv <= 0 && dist(h, w) < w.r) { h.hp -= TUNE.slam.hurt * (h.veil ? TUNE.veil : 1); h.inv = 1; ev.push({ t: 'hurt', hero: h.id, x: h.x, y: h.y }); if (h.hp <= 0) rest(ch, s, h, ev); } }
  if (!g) return; g.hit = Math.max(0, g.hit - dt); if (g.calm >= 100) return; const near = heroes.filter(h => dist(h, at(ch.arena.at)) < ch.arena.r + 60).sort((a, b) => dist(a, g) - dist(b, g))[0], warn = ch.arena.warn ?? TUNE.slam.warn;
  if (!near) { const d = dist(g, at(ch.arena.at)); if (d > 6) { g.x += ((ch.arena.at[0] - g.x) / d) * 70 * dt; g.y += ((ch.arena.at[1] - g.y) / d) * 70 * dt; } g.act = null; g.next = Math.max(g.next, 1.6); return; }
  if (!g.awake) { g.awake = true; ev.push({ t: 'talk', who: ch.boss, key: hello, hero: near.id }); g.next = 3; return; }
  const d = dist(g, near); if (d > 120 && !g.act) { g.x += ((near.x - g.x) / d) * TUNE.guard.speed * dt; g.y += ((near.y - g.y) / d) * TUNE.guard.speed * dt; g.left = near.x < g.x; }
  g.next -= dt; if (g.act) { g.act -= dt; if (g.act <= 0) g.act = null; } if (g.next <= 0) { g.next = ch.arena.every ?? TUNE.slam.every; g.act = warn; for (const h of heroes) if (dist(h, at(ch.arena.at)) < ch.arena.r + 60) s.warn.push({ x: h.x, y: h.y, r: ch.arena.wide ?? TUNE.slam.r, t: warn }); ev.push({ t: 'windup', x: g.x, y: g.y }); }
}
// Resting costs nothing: full health at the checkpoint, and what has been calmed stays calm.
export function rest(ch, s, h, ev) { h.hp = 100; h.inv = 2; h.warp = (h.warp | 0) + 1; h.x = ch.checkpoint[0]; h.y = ch.checkpoint[1]; h.dir = 'front'; ev.push({ t: 'rest', hero: h.id }); }

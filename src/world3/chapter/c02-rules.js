// The story of Chapter 2, Whispering Dunes: footprints and first letters, three wind stones and their syllables, Batu's name.
// A wrong sign, plate or syllable costs nothing: the right sound is heard and the child tries again. There is no clock.
import { TUNE, at, dist, finish, follow, fight, touch, ring, asleep, ride } from './core.js';
const onPlate = (h, [x, y]) => ((h.x - x) / 48) ** 2 + ((h.y - y) / 30) ** 2 < 1, DIG = 3, flat = a => a.flat().reduce((n, v) => n + v, 0);
export const RULES = Object.freeze({
  stages: ['hello', 'trail', 'dig', 'stones', 'batu', 'name', 'clear'], fields: ['fork', 'dug', 'lit', 'awake', 'cave', 'fox'], pal: 'fox',
  begin: ch => ({ stage: 'hello', fork: 0, dug: 0, lit: ch.stones.map(o => o.plates.map(() => 0)), awake: ch.stones.map(() => 0), cave: false, fox: { x: ch.pit[0], y: ch.pit[1], mode: 'stuck', by: null } }),
  rank: s => s.fork * 20 + s.dug * 5 + flat(s.awake) * 60 + flat(s.lit) * 10 + Math.round(s.guard?.calm ?? 0),
  extraDone: s => s.cave, extraAt: ch => at(ch.chest),
  chance(ch, s, h, add) {
    for (const f of ch.folk) add('talk', f.id, at(f.at), s.stage === 'hello' ? 112 : 80);
    if (s.stage === 'trail') ch.forks[s.fork].signs.forEach((p, i) => add('choose', i, at(p), 74)); if (s.stage === 'dig') add('dig', 0, at(ch.pit), 124);
    ch.stones.forEach((o, i) => { if (s.awake[i]) o.wind.forEach((p, k) => add('ride', i * 2 + k, at(p), 60)); });
    if (s.guard?.shield) ch.arena.bells.forEach((b, i) => { if (!s.guard.bells[i]) add('bell', i, at(b), 90); }); if (s.stage === 'name') add('talk', 'batu', s.guard, 190); if (!s.cave) add('chest', 0, at(ch.chest), 95);
  },
  useful: (s, c, ch) => (c.what !== 'choose' || ch.forks[s.fork].right === c.id) && c.what !== 'chest' && c.what !== 'ride' && !(c.what === 'talk' && (s.stage === 'hello' ? c.id !== 'keeper' : c.id !== 'batu')),
  hitting: s => s.stage === 'batu' && !s.guard.shield,
  use(ch, s, h, c, ev) {
    if (c.what === 'talk') { if (c.id === 'batu') ev.push({ t: 'ask', who: 'batu', key: 'name', hero: h.id }); else { const first = s.stage === 'hello'; ev.push({ t: 'talk', who: c.id, key: first ? 'dunes1' : 'dunesIdle', hero: h.id }); if (first) s.stage = 'trail'; } }
    if (c.what === 'choose') { const right = ch.forks[s.fork].right === c.id; ev.push({ t: 'sign', i: s.fork, n: c.id, on: right, hero: h.id, x: c.x, y: c.y }); if (right && ++s.fork >= ch.forks.length) { s.fork = ch.forks.length; s.stage = 'dig'; ev.push({ t: 'hint', key: 'dig' }); } }
    if (c.what === 'dig') { ev.push({ t: 'dig', n: ++s.dug, x: c.x, y: c.y }); if (s.dug >= DIG) { s.fox = { x: ch.pit[0], y: ch.pit[1] - 6, mode: 'follow', by: h.id, walk: false, left: false }; s.stage = 'stones'; ev.push({ t: 'found', x: c.x, y: c.y }); finish(s, ev, ch.id + '.m01'); ev.push({ t: 'talk', who: 'bayu', key: 'bayu1', hero: h.id }); } }
    if (c.what === 'ride') { const w = ch.stones[c.id >> 1].wind; ride(h, w[1 - (c.id & 1)], ev, c.id); }
    if (c.what === 'bell') ring(s, c, ev);
    if (c.what === 'chest') ev.push({ t: 'ask', who: 'keeper', key: 'sentence', hero: h.id });
  },
  // 0, 1, 2: the missing syllable of the name. 100 and more: the order of the three words at the cave.
  answer(ch, s, c) {
    const ev = [], no = { right: false, ev };
    if (c < 100) { if (s.stage !== 'name' || c !== ch.name.answer) return no; s.stage = 'clear'; s.open = true; s.warn = []; ev.push({ t: 'calmed', x: s.guard.x, y: s.guard.y }); finish(s, ev, ch.id + '.m03'); finish(s, ev, ch.id); return { right: true, ev }; }
    if (s.cave || c !== order(ch.sentence.answer)) return no; s.cave = true; ev.push({ t: 'chest', x: ch.chest[0], y: ch.chest[1] }); finish(s, ev, ch.id + '.m04'); return { right: true, ev };
  },
  strike: (ch, s, h, ev) => touch(ch, s, h, ev, lostName),
  tick(ch, s, heroes, dt, ev) {
    if (s.fox.mode === 'follow') { const by = s.heroes[s.fox.by] ?? heroes[0]; if (by && dist(s.fox, by) > 460) { s.fox.x = by.x - 40; s.fox.y = by.y + 6; } follow(s, s.fox, dt); }
    if (s.stage === 'stones') for (const h of heroes) { let on = -1; if (!(h.fly > 0)) ch.stones.forEach((o, i) => { if (!s.awake[i]) o.plates.forEach((p, k) => { if (onPlate(h, p)) on = i * 10 + k; }); }); if (on >= 0 && on !== h.on) stepOn(ch, s, h, Math.floor(on / 10), on % 10, ev); h.on = on; }
    fight(ch, s, heroes, dt, ev, 'batu1');
  },
  counts: s => (s.stage === 'trail' ? { a: s.fork, b: 4 } : { a: flat(s.awake), b: s.awake.length }),
  goal(ch, s) {
    switch (s.stage) {
      case 'hello': return at(ch.places.keeper); case 'trail': { const f = ch.forks[s.fork]; return at(f.signs[f.right]); } case 'dig': return { x: ch.pit[0] - 70, y: ch.pit[1] + 40 };
      case 'stones': { const i = s.awake.findIndex(v => !v); if (i < 0) return null; const n = flat([s.lit[i]]), p = ch.stones[i].plates.find(q => q[3] === n); return p ? at(p) : null; }
      case 'batu': { const g = s.guard; if (g.shield) { const i = g.bells.findIndex(b => !b); return at(ch.arena.bells[i]); } return { x: g.x, y: g.y }; } case 'name': return { x: s.guard.x, y: s.guard.y }; default: return at(ch.places.north);
    }
  },
  // the arrow of the trail shows the fork, not the answer. signed: a bubble already marks the place, so the arrow is only needed
  // while the place is off the screen
  arrow: (ch, s) => (s.stage === 'trail' ? { ...at(ch.forks[s.fork].at), signed: true } : s.stage === 'dig' ? at(ch.pit) : s.stage === 'stones' && s.awake.includes(0) ? { ...at(ch.stones[s.awake.indexOf(0)].at), signed: true } : s.stage === 'name' ? { x: s.guard.x, y: s.guard.y, signed: true } : s.stage === 'batu' && !s.guard.shield ? { x: s.guard.x, y: s.guard.y, signed: true } : null),
  clean(ch, v, s, { n, spot, who }) {
    s.fork = Math.round(n(v.fork, 0, ch.forks.length)); if (s.stage === 'trail' && s.fork >= ch.forks.length) return false; s.dug = Math.round(n(v.dug, 0, DIG)); s.lit = s.lit.map((l, i) => l.map((_, k) => (v.lit?.[i]?.[k] && ch.stones[i].plates[k][3] >= 0 ? 1 : 0))); s.awake = s.awake.map((_, i) => (v.awake?.[i] ? 1 : 0)); s.cave = v.cave === true;
    s.fox = { ...spot(v.fox), mode: ['stuck', 'follow'].includes(v.fox?.mode) ? v.fox.mode : 'stuck', by: who(v.fox?.by), walk: v.fox?.walk === true, left: v.fox?.left === true }; if (s.stage === 'stones' && s.awake.every(Boolean)) return false; return !(['batu', 'name', 'clear'].includes(s.stage) && !v.guard);
  }
});
export const order = list => 100 + list.reduce((n, v) => n * 3 + v, 0);
function stepOn(ch, s, h, i, k, ev) {
  const o = ch.stones[i], next = flat([s.lit[i]]), [x, y, , no] = o.plates[k]; if (s.lit[i][k]) return; if (no !== next) { ev.push({ t: 'hum', i, n: o.plates.findIndex(p => p[3] === next), hero: h.id, x, y }); return; }
  s.lit[i][k] = 1; ev.push({ t: 'plate', i, n: k, hero: h.id, x, y }); if (flat([s.lit[i]]) < o.plates.filter(p => p[3] >= 0).length) return; s.awake[i] = 1; ev.push({ t: 'awake', i, x: o.at[0], y: o.at[1] });
  if (s.awake.every(Boolean)) { s.stage = 'batu'; s.guard = asleep(ch); finish(s, ev, ch.id + '.m02'); ev.push({ t: 'hint', key: 'batu' }); }
}
function lostName(ch, s, ev) { s.warn = []; s.guard.hit = 0; s.stage = 'name'; s.guard.shield = false; s.guard.act = null; ev.push({ t: 'talk', who: 'batu', key: 'batuName', hero: Object.keys(s.heroes)[0] }); }

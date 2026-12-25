// The story of Chapter 5, Buried Ruins: four places to dig, three characters to write, four pairs of jars, and Ah Shou, who learns
// to read again. A wrong hole, stroke or jar costs nothing. There is no clock: jars that do not belong together close by themselves.
import { at, dist, finish, follow, fight, touch, ring, asleep, inside } from './core.js';
export const FIG = 31, PEEK = 2.2, FIRST = 10;   // h.carry: 31 fish, 32 star, 33 horse
const sum = a => a.reduce((n, v) => n + v, 0), flags = (own, given) => own.map((_, i) => (given?.[i] ? 1 : 0)), held = (s, code, h) => Object.values(s.heroes).some(o => o !== h && o.carry === code), rankOf = (s, h) => Math.max(0, Object.values(s.heroes).indexOf(h));
const undone = (ch, s) => ch.slabs.map((o, i) => (s.ink[i] < o.strokes.length ? i : -1)).filter(i => i >= 0), hidden = (ch, s) => ch.jars.map((_, k) => k).filter(k => !s.pair[ch.jars[k][2]] && !(s.jars.length < 2 && s.jars.includes(k)));
export const RULES = Object.freeze({
  stages: ['hello', 'dig', 'write', 'pairs', 'guardian', 'read', 'clear'], fields: ['dug', 'hole', 'ink', 'jars', 'peek', 'pair', 'shelf', 'bean'], pal: 'bean',
  begin: ch => ({ stage: 'hello', dug: 0, hole: ch.heaps.map(() => 0), ink: ch.slabs.map(() => 0), jars: [], peek: 0, pair: ch.pairs.map(() => 0), shelf: ch.shelves.map(() => 0), bean: { x: ch.places.gate[0], y: ch.places.gate[1], mode: 'hidden', by: null } }),
  rank: s => s.dug * 20 + sum(s.ink) * 9 + sum(s.pair) * 20 + Math.round(s.guard?.calm ?? 0),
  extraDone: s => s.shelf.every(Boolean),
  chance(ch, s, h, add) {
    for (const f of ch.folk) add('talk', f.id, at(f.at), s.stage === 'hello' ? 112 : 76);
    if (s.stage === 'dig') ch.heaps.forEach((o, k) => { if (!s.hole[k]) add('dig', k, { x: o[3], y: o[4] }, 92); });
    if (s.stage === 'write') for (const i of undone(ch, s)) ch.slabs[i].dots.forEach(([x, y], k) => { if (k >= s.ink[i]) add('write', i * FIRST + k, { x, y }, 54); });
    if (s.stage === 'pairs') for (const k of hidden(ch, s)) add('jar', k, { x: ch.jars[k][0], y: ch.jars[k][1] + 12 }, 72);
    if (s.guard?.shield) ch.arena.bells.forEach((b, i) => { if (!s.guard.bells[i]) add('bell', i, at(b), 90); }); if (s.stage === 'read') add('talk', 'ashou', s.guard, 190);
    if (s.stage !== 'hello') ch.figs.forEach((o, i) => { if (!s.shelf[i] && h.carry !== FIG + i && !held(s, FIG + i, h)) add('lift', i, at(o.at), 74); }); if (h.carry >= FIG) ch.shelves.forEach((o, k) => add('place', k, at(o.at), 74));
  },
  useful(s, c, ch) { switch (c.what) { case 'talk': return s.stage === 'hello' ? c.id === 'shasha' : c.id === 'ashou'; case 'dig': return c.id === ch.digs[s.dug]?.heap; case 'write': return c.id % FIRST === s.ink[Math.floor(c.id / FIRST)]; case 'jar': { const [a] = s.jars.length === 1 ? s.jars : []; return a === undefined || ch.jars[a][2] === ch.jars[c.id][2]; } case 'lift': case 'place': return false; default: return true; } },
  hitting: s => s.stage === 'guardian' && !s.guard.shield,
  use(ch, s, h, c, ev) {
    const p = { x: c.x, y: c.y, hero: h.id };
    if (c.what === 'talk') { if (c.id === 'ashou') ev.push({ t: 'ask', who: 'ashou', key: 'read', hero: h.id }); else { const first = s.stage === 'hello'; ev.push({ t: 'talk', who: c.id, key: first ? 'ruins1' : 'shashaIdle', hero: h.id }); if (first) s.stage = 'dig'; } }
    if (c.what === 'dig') { const right = ch.digs[s.dug].heap === c.id; ev.push({ t: 'dig', i: s.dug, n: c.id, on: right, ...p }); if (right) { s.hole[c.id] = 1; if (++s.dug >= ch.digs.length) { s.stage = 'write'; s.bean = { x: c.x, y: c.y + 10, mode: 'follow', by: h.id, walk: false, left: false }; ev.push({ t: 'found', x: ch.places.gate[0], y: ch.places.gate[1] - 40 }); finish(s, ev, ch.id + '.m01'); ev.push({ t: 'talk', who: 'bean', key: 'bean1', hero: h.id }); } } }
    if (c.what === 'write') { const i = Math.floor(c.id / FIRST), k = c.id % FIRST, o = ch.slabs[i], right = k === s.ink[i]; ev.push({ t: 'stroke', i, n: k, on: right, ...p }); if (right && ++s.ink[i] >= o.strokes.length) { ev.push({ t: 'beam', i, x: o.at[0], y: o.at[1] }); if (!undone(ch, s).length) { s.stage = 'pairs'; finish(s, ev, ch.id + '.m02'); ev.push({ t: 'talk', who: 'bean', key: 'jars1', hero: h.id }); } } }
    if (c.what === 'jar') {
      if (s.jars.length > 1) { s.jars = []; s.peek = 0; } s.jars.push(c.id); const [a, b] = s.jars.map(k => ch.jars[k]); ev.push({ t: 'jar', n: c.id, ...p });
      if (b && a[2] === b[2]) { s.pair[a[2]] = 1; s.jars = []; ev.push({ t: 'pair', i: a[2], x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, on: true, hero: h.id }); if (s.pair.every(Boolean)) { s.stage = 'guardian'; s.guard = asleep(ch); ev.push({ t: 'hint', key: 'ashou' }); } } else if (b) { s.peek = PEEK; ev.push({ t: 'pair', i: a[2], n: b[2], x: b[0], y: b[1], on: false, hero: h.id }); }
    }
    if (c.what === 'bell') ring(s, c, ev);
    if (c.what === 'lift') { h.carry = FIG + c.id; ev.push({ t: 'lift', n: c.id, ...p }); }
    if (c.what === 'place') { const a = h.carry - FIG, right = ch.shelves[c.id].fig === a; ev.push({ t: 'shelf', i: a, n: c.id, on: right, ...p }); if (right) { s.shelf[a] = 1; h.carry = 0; if (s.shelf.every(Boolean)) finish(s, ev, ch.id + '.m04'); } }
  },
  answer(ch, s, c) { const ev = []; if (s.stage !== 'read' || c !== ch.asks.read.code) return { right: false, ev }; s.stage = 'clear'; s.open = true; s.warn = []; ev.push({ t: 'calmed', x: s.guard.x, y: s.guard.y }); finish(s, ev, ch.id + '.m03'); finish(s, ev, ch.id); return { right: true, ev }; },
  strike: (ch, s, h, ev) => touch(ch, s, h, ev, askToRead),
  tick(ch, s, heroes, dt, ev) {
    // a twin who has already been behind the wall helps from the beginning: until the gate is free both stand in front of it
    if (s.stage === 'hello' || s.stage === 'dig') for (const h of heroes) if (!inside(ch.near, h.x, h.y)) { h.x = ch.start[0] + (h.id === 'twin' ? 50 : 0); h.y = ch.start[1]; h.dir = 'front'; h.inv = 1; h.warp = (h.warp | 0) + 1; }
    if (s.jars.length > 1) { s.peek -= dt; if (s.peek <= 0) { const [a] = s.jars.map(k => ch.jars[k]); s.jars = []; s.peek = 0; ev.push({ t: 'back', x: a[0], y: a[1] }); } }
    if (s.bean.mode === 'follow') { const by = s.heroes[s.bean.by] ?? heroes[0]; if (by && dist(s.bean, by) > 460) { s.bean.x = by.x - 40; s.bean.y = by.y + 6; } follow(s, s.bean, dt); }
    fight(ch, s, heroes, dt, ev, 'ashou1');
  },
  counts: (s, ch) => (s.stage === 'dig' ? { a: s.dug, b: 4, p: ch.digs[s.dug]?.py ?? '' } : s.stage === 'write' ? { a: sum(s.ink), b: 10 } : { a: sum(s.pair), b: 4 }),
  goal(ch, s, h) {
    switch (s.stage) {
      case 'hello': return at(ch.places.shasha); case 'dig': { const o = ch.heaps[ch.digs[s.dug].heap]; return { x: o[3], y: o[4] }; }
      case 'write': { const list = undone(ch, s), i = list[rankOf(s, h) % list.length]; return i === undefined ? null : at(ch.slabs[i].dots[s.ink[i]]); }
      case 'pairs': { const [a] = s.jars.length === 1 ? s.jars : [], list = hidden(ch, s), k = a === undefined ? list[rankOf(s, h) % list.length] : list.find(k => ch.jars[k][2] === ch.jars[a][2]); return k === undefined ? null : { x: ch.jars[k][0], y: ch.jars[k][1] + 46 }; }
      case 'guardian': { const g = s.guard; if (g.shield) return at(ch.arena.bells[g.bells.findIndex(b => !b)]); return { x: g.x, y: g.y }; } case 'read': return { x: s.guard.x, y: s.guard.y }; default: return at(ch.places.north);
    }
  },
  // the arrow shows the place, never the answer
  arrow(ch, s, h) {
    const mark = p => ({ ...at(p), signed: true });
    switch (s.stage) { case 'dig': return false; case 'write': { const list = undone(ch, s); return list.length ? mark(ch.slabs[list[rankOf(s, h) % list.length]].at) : null; } case 'pairs': return mark([1470, 880]); case 'read': return { x: s.guard.x, y: s.guard.y, signed: true }; case 'guardian': return s.guard.shield ? null : { x: s.guard.x, y: s.guard.y, signed: true }; default: return null; }
  },
  extraAt(ch, s, h) { if (h.carry >= FIG) return null; const i = ch.figs.findIndex((o, k) => !s.shelf[k] && !held(s, FIG + k, h)); return i < 0 ? null : at(ch.figs[i].at); },
  clean(ch, v, s, { n, spot, who }) {
    s.dug = Math.round(n(v.dug, 0, ch.digs.length)); s.hole = ch.heaps.map((_, k) => (ch.digs.slice(0, s.dug).some(d => d.heap === k) ? 1 : 0)); s.ink = s.ink.map((_, i) => Math.round(n(v.ink?.[i], 0, ch.slabs[i].strokes.length))); s.pair = flags(s.pair, v.pair); s.shelf = flags(s.shelf, v.shelf);
    s.jars = (Array.isArray(v.jars) ? v.jars : []).filter((k, i, a) => Number.isInteger(k) && ch.jars[k] && !s.pair[ch.jars[k][2]] && a.indexOf(k) === i).slice(0, 2); if (s.stage !== 'pairs' || (s.jars.length === 2 && ch.jars[s.jars[0]][2] === ch.jars[s.jars[1]][2])) s.jars = []; s.peek = s.jars.length === 2 ? n(v.peek, 0, PEEK) : 0;
    s.bean = { ...spot(v.bean), mode: v.bean?.mode === 'follow' ? 'follow' : 'hidden', by: who(v.bean?.by), walk: v.bean?.walk === true, left: v.bean?.left === true };
    const no = RULES.stages.indexOf(s.stage); if ((s.stage === 'dig' && s.dug >= ch.digs.length) || (s.stage === 'write' && !undone(ch, s).length) || (s.stage === 'pairs' && s.pair.every(Boolean))) return false; if (no >= 2) { s.bean.mode = 'follow'; s.dug = ch.digs.length; s.hole = ch.heaps.map((_, k) => (ch.digs.some(d => d.heap === k) ? 1 : 0)); } return !(no >= 4 && !v.guard);
  }
});
function askToRead(ch, s, ev) { s.warn = []; s.guard.hit = 0; s.stage = 'read'; s.guard.shield = false; s.guard.act = null; ev.push({ t: 'talk', who: 'ashou', key: 'ashouAsk', hero: Object.keys(s.heroes)[0] }); }

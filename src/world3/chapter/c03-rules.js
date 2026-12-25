// The story of Chapter 3, Palm Oasis: four jugs of water, three plants, three water gates, and Xiao Lu, who is afraid for the last water.
// A hero carries one thing at a time (h.carry): 1 a jug, 2-4 sun, water, air for the plants, 11-13 bird, rabbit, squirrel.
// A wrong choice costs nothing: the thing stays in the hand, somebody says why, and the child tries again. There is no clock.
import { at, dist, finish, follow, fight, touch, ring, asleep } from './core.js';
export const JUG = 1, TOOL = 2, PET = 11;
const sum = a => a.reduce((n, v) => n + v, 0), held = (s, code, h) => Object.values(s.heroes).some(o => o !== h && o.carry === code), flags = (own, given) => own.map((_, i) => (given?.[i] ? 1 : 0)), rankOf = (s, h) => Math.max(0, Object.values(s.heroes).indexOf(h));
const jugsLeft = (ch, s, h) => ch.jugs - sum(s.given) - Object.values(s.heroes).filter(o => o !== h && o.carry === JUG).length;
const open = (list, s, h) => { const o = list.map((v, i) => (v ? -1 : i)).filter(i => i >= 0); return o.length ? o[rankOf(s, h) % o.length] : -1; };
export const RULES = Object.freeze({
  stages: ['hello', 'fountain', 'jugs', 'garden', 'gates', 'spirit', 'friends', 'clear'], fields: ['given', 'well', 'turn', 'flow', 'home', 'drop'], pal: 'drop',
  begin: ch => ({ stage: 'hello', given: ch.spots.map(() => 0), well: ch.plants.map(() => 0), turn: ch.gates.map((g, i) => (g.right + 1 + (i & 1)) % 3), flow: ch.gates.map(() => 0), home: ch.animals.map(() => 0), drop: { x: ch.places.fountain[0], y: ch.places.fountain[1] - 40, mode: 'hidden', by: null } }),
  rank: s => sum(s.given) * 20 + sum(s.well) * 25 + sum(s.flow) * 25 + Math.round(s.guard?.calm ?? 0),
  extraDone: s => s.home.every(Boolean), extraAt: (ch, s, h) => { if (h.carry >= PET) return null; const i = ch.animals.findIndex((_, k) => !s.home[k] && !held(s, PET + k, h)); return i < 0 ? null : at(ch.animals[i].at); },
  chance(ch, s, h, add) {
    for (const f of ch.folk) add('talk', f.id, at(f.at), s.stage === 'hello' ? 112 : 72);
    if (s.stage === 'fountain') add('look', 0, at(ch.places.fountain), 130);
    if (s.stage === 'jugs') { if (h.carry !== JUG && jugsLeft(ch, s, h) > 0) add('jug', 0, at(ch.places.jugs), 84); if (h.carry === JUG) ch.spots.forEach((o, i) => { if (!s.given[i]) o.things.forEach(([, x, y], k) => add('pour', i * 3 + k, { x, y }, 62)); }); }
    if (s.stage === 'garden') { ch.tools.forEach((o, k) => { if (h.carry !== TOOL + k && !held(s, TOOL + k, h)) add('tool', k, at(o.at), 54); }); ch.plants.forEach((o, i) => { if (!s.well[i]) add(h.carry >= TOOL && h.carry < TOOL + 3 ? 'tend' : 'read', i, at(o.at), 74); }); }
    if (s.stage === 'gates') ch.gates.forEach((g, i) => { if (!s.flow[i]) { add('turn', i, at(g.dial), 70); add('set', i, at(g.at), 74); } });
    if (s.guard?.shield) ch.arena.bells.forEach((b, i) => { if (!s.guard.bells[i]) add('bell', i, at(b), 90); }); if (s.stage === 'friends') add('talk', 'xiaolu', s.guard, 190);
    if (s.stage !== 'hello') ch.animals.forEach((a, i) => { if (!s.home[i] && h.carry !== PET + i && !held(s, PET + i, h)) add('lead', i, at(a.at), 80); }); if (h.carry >= PET) ch.homes.forEach((o, k) => add('nest', k, at(o.at), 78));
  },
  // helps now, or only possible? (for the automatic player)
  useful(s, c, ch, h) {
    switch (c.what) { case 'talk': return s.stage === 'hello' ? c.id === 'heron' : c.id === 'xiaolu'; case 'pour': return ch.spots[Math.floor(c.id / 3)].live === c.id % 3; case 'tool': { const i = ch.plants.findIndex((p, k) => !s.well[k] && p.need === c.id); return i >= 0 && !(h.carry >= TOOL && h.carry < TOOL + 3 && ch.plants.some((p, k) => !s.well[k] && p.need === h.carry - TOOL)); } case 'tend': return ch.plants[c.id].need === h.carry - TOOL; case 'turn': return s.turn[c.id] !== ch.gates[c.id].right; case 'set': return s.turn[c.id] === ch.gates[c.id].right; case 'read': case 'lead': case 'nest': return false; default: return true; }
  },
  hitting: s => s.stage === 'spirit' && !s.guard.shield,
  use(ch, s, h, c, ev) {
    const p = { x: c.x, y: c.y, hero: h.id };
    if (c.what === 'talk') { if (c.id === 'xiaolu') ev.push({ t: 'ask', who: 'xiaolu', key: 'friends', hero: h.id }); else { const first = s.stage === 'hello'; ev.push({ t: 'talk', who: c.id, key: first ? 'oasis1' : 'heronIdle', hero: h.id }); if (first) s.stage = 'fountain'; } }
    if (c.what === 'look') { s.stage = 'jugs'; s.drop = { ...s.drop, mode: 'follow', by: h.id, walk: false, left: false }; ev.push({ t: 'found', ...p }); ev.push({ t: 'talk', who: 'drop', key: 'drop1', hero: h.id }); }
    if (c.what === 'jug') { h.carry = JUG; ev.push({ t: 'jug', ...p }); }
    if (c.what === 'pour') { const i = Math.floor(c.id / 3), k = c.id % 3, right = ch.spots[i].live === k; ev.push({ t: 'pour', i, n: k, on: right, ...p }); if (right) { s.given[i] = 1; h.carry = 0; if (s.given.every(Boolean)) { s.stage = 'garden'; for (const o of Object.values(s.heroes)) if (o.carry === JUG) o.carry = 0; finish(s, ev, ch.id + '.m01'); ev.push({ t: 'talk', who: 'drop', key: 'garden1', hero: h.id }); } } }
    if (c.what === 'tool') { h.carry = TOOL + c.id; ev.push({ t: 'tool', n: c.id, ...p }); }
    if (c.what === 'read') ev.push({ t: 'read', i: c.id, ...p });
    if (c.what === 'tend') { const right = ch.plants[c.id].need === h.carry - TOOL; ev.push({ t: 'tend', i: c.id, n: h.carry - TOOL, on: right, ...p }); if (right) { s.well[c.id] = 1; h.carry = 0; if (s.well.every(Boolean)) { s.stage = 'gates'; for (const o of Object.values(s.heroes)) if (o.carry < PET) o.carry = 0; finish(s, ev, ch.id + '.m02'); ev.push({ t: 'talk', who: 'drop', key: 'gates1', hero: h.id }); } } }
    if (c.what === 'turn') { s.turn[c.id] = (s.turn[c.id] + 1) % 3; ev.push({ t: 'turn', i: c.id, n: s.turn[c.id], ...p }); }
    if (c.what === 'set') { const right = s.turn[c.id] === ch.gates[c.id].right; ev.push({ t: 'set', i: c.id, n: s.turn[c.id], on: right, ...p }); if (right) { s.flow[c.id] = 1; if (s.flow.every(Boolean)) { s.stage = 'spirit'; s.guard = asleep(ch); ev.push({ t: 'hint', key: 'xiaolu' }); } } }
    if (c.what === 'bell') ring(s, c, ev);
    if (c.what === 'lead') { h.carry = PET + c.id; ev.push({ t: 'lead', n: c.id, ...p }); }
    if (c.what === 'nest') { const a = h.carry - PET, right = ch.animals[a]?.home === c.id; ev.push({ t: 'nest', i: a, n: c.id, on: right, ...p }); if (right) { s.home[a] = 1; h.carry = 0; if (s.home.every(Boolean)) finish(s, ev, ch.id + '.m04'); } }
  },
  answer(ch, s, c) { const ev = []; if (s.stage !== 'friends' || c !== ch.asks.friends.code) return { right: false, ev }; s.stage = 'clear'; s.open = true; s.warn = []; ev.push({ t: 'calmed', x: s.guard.x, y: s.guard.y }); finish(s, ev, ch.id + '.m03'); finish(s, ev, ch.id); return { right: true, ev }; },
  strike: (ch, s, h, ev) => touch(ch, s, h, ev, askFriends),
  tick(ch, s, heroes, dt, ev) {
    if (s.drop.mode === 'follow') { const by = s.heroes[s.drop.by] ?? heroes[0]; if (by && dist(s.drop, by) > 460) { s.drop.x = by.x - 40; s.drop.y = by.y + 6; } follow(s, s.drop, dt); }
    fight(ch, s, heroes, dt, ev, 'xiaolu1');
  },
  counts: s => { const l = s.stage === 'jugs' ? s.given : s.stage === 'garden' ? s.well : s.flow; return { a: sum(l), b: l.length }; },
  goal(ch, s, h) {
    switch (s.stage) {
      case 'hello': return at(ch.places.heron); case 'fountain': return at(ch.places.fountain);
      case 'jugs': { if (h?.carry !== JUG) return jugsLeft(ch, s, h) > 0 ? at(ch.places.jugs) : null; const i = open(s.given, s, h), t = ch.spots[i]?.things[ch.spots[i].live]; return t ? { x: t[1], y: t[2] } : null; }
      case 'garden': { const mine = h?.carry >= TOOL && h.carry < TOOL + 3 ? ch.plants.findIndex((p, i) => !s.well[i] && p.need === h.carry - TOOL) : -1; if (mine >= 0) return at(ch.plants[mine].at); const free = ch.plants.filter((p, i) => !s.well[i] && !held(s, TOOL + p.need, h)); return free.length ? at(ch.tools[free[0].need].at) : null; }
      case 'gates': { const i = open(s.flow, s, h); return i < 0 ? null : at(s.turn[i] === ch.gates[i].right ? ch.gates[i].at : ch.gates[i].dial); }
      case 'spirit': { const g = s.guard; if (g.shield) return at(ch.arena.bells[g.bells.findIndex(b => !b)]); return { x: g.x, y: g.y }; } case 'friends': return { x: s.guard.x, y: s.guard.y }; default: return at(ch.places.north);
    }
  },
  // the arrow shows the place, not the answer; signed: something there already marks it
  arrow(ch, s, h) {
    const mark = p => ({ ...at(p), signed: true });
    switch (s.stage) { case 'jugs': { if (h.carry !== JUG) return jugsLeft(ch, s, h) > 0 ? at(ch.places.jugs) : null; return mark(ch.spots[open(s.given, s, h)].at); } case 'garden': return mark(ch.places.bench); case 'gates': return mark(ch.gates[open(s.flow, s, h)].at); case 'friends': return { x: s.guard.x, y: s.guard.y, signed: true }; case 'spirit': return s.guard.shield ? null : { x: s.guard.x, y: s.guard.y, signed: true }; default: return null; }
  },
  clean(ch, v, s, { n, spot, who }) {
    s.given = flags(s.given, v.given); s.well = flags(s.well, v.well); s.flow = flags(s.flow, v.flow); s.home = flags(s.home, v.home); s.turn = s.turn.map((d, i) => (Number.isInteger(v.turn?.[i]) ? Math.round(n(v.turn[i], 0, 2)) : d)); s.flow.forEach((on, i) => { if (on) s.turn[i] = ch.gates[i].right; });
    s.drop = { ...spot(v.drop), mode: v.drop?.mode === 'follow' ? 'follow' : 'hidden', by: who(v.drop?.by), walk: v.drop?.walk === true, left: v.drop?.left === true };
    const no = RULES.stages.indexOf(s.stage); if ((s.stage === 'jugs' && s.given.every(Boolean)) || (s.stage === 'garden' && s.well.every(Boolean)) || (s.stage === 'gates' && s.flow.every(Boolean))) return false; if (no >= 2 && s.drop.mode === 'hidden') s.drop.mode = 'follow'; return !(no >= 5 && !v.guard);
  }
});
function askFriends(ch, s, ev) { s.warn = []; s.guard.hit = 0; s.stage = 'friends'; s.guard.shield = false; s.guard.act = null; ev.push({ t: 'talk', who: 'xiaolu', key: 'xiaoluAsk', hero: Object.keys(s.heroes)[0] }); }

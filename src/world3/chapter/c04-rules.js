// The story of Chapter 4, Crystal Canyon: four planks for a bridge, three crystal carts, two platforms with shapes, and Ah Jing's heart.
// A hero carries one plank at a time (h.carry = 21 + which). A wrong plank, track or shape costs nothing. There is no clock:
// a rolling cart is only something to look at.
import { at, dist, finish, follow, fight, touch, ring, asleep, inside } from './core.js';
export const PLANK = 21, ROLL = { right: 1.5, wrong: 2.6 };
const flags = (own, given) => own.map((_, i) => (given?.[i] ? 1 : 0)), held = (s, code, h) => Object.values(s.heroes).some(o => o !== h && o.carry === code), sum = a => a.reduce((n, v) => n + v, 0), onPlate = (h, [x, y]) => ((h.x - x) / 46) ** 2 + ((h.y - y) / 29) ** 2 < 1;
export const need = (ch, s) => { const g = ch.gaps[s.gap]; return g ? g.whole - g.a : null; }, rightTrack = (ch, s) => { const c = ch.carts[s.cart]; return c ? c.lamps.indexOf(c.n - c.take) : -1; };
export const RULES = Object.freeze({
  stages: ['hello', 'bridge', 'mine', 'shapes', 'guardian', 'heart', 'clear'], fields: ['gap', 'used', 'cart', 'lamps', 'roll', 'part', 'cave', 'dragon'], pal: 'dragon',
  begin: ch => ({ stage: 'hello', gap: 0, used: ch.planks.map(() => 0), cart: 0, lamps: ch.lamps.map(() => 0), roll: null, part: ch.platforms.map(() => 0), cave: false, dragon: { x: ch.places.cart[0], y: ch.places.cart[1], mode: 'asleep', by: null } }),
  rank: s => s.gap * 20 + s.cart * 30 + sum(s.part) * 20 + Math.round(s.guard?.calm ?? 0),
  extraDone: s => s.cave, extraAt: ch => at(ch.chest),
  chance(ch, s, h, add) {
    for (const f of ch.folk) add('talk', f.id, at(f.at), s.stage === 'hello' ? 112 : 76);
    if (s.stage === 'bridge') { if (h.carry >= PLANK) add('lay', 0, at(ch.places.bridge), 92); ch.planks.forEach(([x, y], k) => { if (!s.used[k] && h.carry !== PLANK + k && !held(s, PLANK + k, h)) add('plank', k, { x, y }, 72); }); }
    if (s.stage === 'mine' && !s.roll) ch.lamps.forEach(([x, y], k) => add('track', k, { x, y: y + 26 }, 80));
    if (s.guard?.shield) ch.arena.bells.forEach((b, i) => { if (!s.guard.bells[i]) add('bell', i, at(b), 90); }); if (s.stage === 'heart') add('talk', 'ajing', s.guard, 190); if (!s.cave) add('chest', 0, at(ch.chest), 95);
  },
  useful(s, c, ch, h) { switch (c.what) { case 'talk': return s.stage === 'hello' ? c.id === 'mole' : c.id === 'ajing'; case 'plank': return ch.planks[c.id][2] === need(ch, s) && !(h.carry >= PLANK && ch.planks[h.carry - PLANK][2] === need(ch, s)); case 'lay': return ch.planks[h.carry - PLANK][2] === need(ch, s); case 'track': return c.id === rightTrack(ch, s); case 'chest': return false; default: return true; } },
  hitting: s => s.stage === 'guardian' && !s.guard.shield,
  use(ch, s, h, c, ev) {
    const p = { x: c.x, y: c.y, hero: h.id };
    if (c.what === 'talk') { if (c.id === 'ajing') ev.push({ t: 'ask', who: 'ajing', key: 'heart', hero: h.id }); else { const first = s.stage === 'hello'; ev.push({ t: 'talk', who: c.id, key: first ? 'canyon1' : 'moleIdle', hero: h.id }); if (first) s.stage = 'bridge'; } }
    if (c.what === 'plank') { h.carry = PLANK + c.id; ev.push({ t: 'plank', n: ch.planks[c.id][2], ...p }); }
    if (c.what === 'lay') { const k = h.carry - PLANK, right = ch.planks[k][2] === need(ch, s); ev.push({ t: 'laid', i: s.gap, n: ch.planks[k][2], on: right, ...p }); if (right) { s.used[k] = 1; h.carry = 0; if (++s.gap >= ch.gaps.length) { s.stage = 'mine'; for (const o of Object.values(s.heroes)) o.carry = 0; finish(s, ev, ch.id + '.m01'); ev.push({ t: 'talk', who: 'mole', key: 'mine1', hero: h.id }); } } }
    if (c.what === 'track') { const right = c.id === rightTrack(ch, s); s.roll = { to: c.id, on: right, left: right ? ROLL.right : ROLL.wrong }; ev.push({ t: 'track', i: s.cart, n: c.id, on: right, ...p }); }
    if (c.what === 'bell') ring(s, c, ev);
    if (c.what === 'chest') ev.push({ t: 'ask', who: 'mole', key: 'cave', hero: h.id });
  },
  answer(ch, s, c) {
    const ev = [], no = { right: false, ev };
    if (c === ch.asks.heart.code) { if (s.stage !== 'heart') return no; s.stage = 'clear'; s.open = true; s.warn = []; ev.push({ t: 'calmed', x: s.guard.x, y: s.guard.y }); finish(s, ev, ch.id + '.m03'); finish(s, ev, ch.id); return { right: true, ev }; }
    if (c !== ch.asks.cave.code || s.cave) return no; s.cave = true; ev.push({ t: 'chest', x: ch.chest[0], y: ch.chest[1] }); finish(s, ev, ch.id + '.m04'); return { right: true, ev };
  },
  strike: (ch, s, h, ev) => touch(ch, s, h, ev, brokenHeart),
  tick(ch, s, heroes, dt, ev) {
    // a twin who has already been behind the canyon helps from the beginning: until the bridge is whole both stand on this side
    if (s.stage === 'hello' || s.stage === 'bridge') for (const h of heroes) if (!inside(ch.near, h.x, h.y)) { h.x = ch.start[0] + (h.id === 'twin' ? 50 : 0); h.y = ch.start[1]; h.dir = 'front'; h.inv = 1; h.warp = (h.warp | 0) + 1; }
    if (s.roll) { s.roll.left -= dt; if (s.roll.left <= 0) { const { to, on } = s.roll; s.roll = null; if (!on) ev.push({ t: 'back', i: to, x: ch.places.cart[0], y: ch.places.cart[1] }); else { const [x, y] = ch.lamps[to]; s.lamps[to] = 1; s.cart++; ev.push({ t: 'lamp', i: to, x, y }); if (s.cart >= ch.carts.length) { s.stage = 'shapes'; s.dragon = { x: x - 70, y: y + 30, mode: 'follow', by: heroes[0].id, walk: false, left: false }; ev.push({ t: 'found', x: x - 70, y: y + 20 }); finish(s, ev, ch.id + '.m02'); ev.push({ t: 'talk', who: 'dragon', key: 'dragon1', hero: heroes[0].id }); } } } }
    if (s.dragon.mode === 'follow') { const by = s.heroes[s.dragon.by] ?? heroes[0]; if (by && dist(s.dragon, by) > 460) { s.dragon.x = by.x - 40; s.dragon.y = by.y + 6; } follow(s, s.dragon, dt); }
    if (s.stage === 'shapes') for (const h of heroes) { let on = -1; ch.platforms.forEach((o, i) => { if (s.part[i] < o.asks.length) o.plates.forEach((p, k) => { if (onPlate(h, p)) on = i * 10 + k; }); }); if (on >= 0 && on !== h.on) stepOn(ch, s, h, Math.floor(on / 10), on % 10, ev); h.on = on; }
    fight(ch, s, heroes, dt, ev, 'ajing1');
  },
  // the cart also rolls on the second tablet between two pictures of the first
  glide: (s, dt) => { if (s.roll) s.roll.left = Math.max(0, s.roll.left - dt); },
  counts: s => (s.stage === 'bridge' ? { a: s.gap, b: 4 } : s.stage === 'mine' ? { a: s.cart, b: 3 } : { a: sum(s.part), b: 4 }),
  goal(ch, s, h) {
    switch (s.stage) {
      case 'hello': return at(ch.places.mole);
      case 'bridge': { const n = need(ch, s); if (h?.carry >= PLANK && ch.planks[h.carry - PLANK][2] === n) return at(ch.places.bridge); const k = ch.planks.findIndex((p, i) => p[2] === n && !s.used[i] && !held(s, PLANK + i, h)); return k < 0 ? null : at(ch.planks[k]); }
      case 'mine': { const k = rightTrack(ch, s); return k < 0 || s.roll ? null : { x: ch.lamps[k][0] - 30, y: ch.lamps[k][1] + 44 }; }
      case 'shapes': { const list = ch.platforms.map((o, i) => (s.part[i] < o.asks.length ? i : -1)).filter(i => i >= 0), i = list[Math.max(0, Object.values(s.heroes).indexOf(h)) % list.length], o = ch.platforms[i]; if (!o) return null; return at(o.plates.find(p => p[2] === o.asks[s.part[i]])); }
      case 'guardian': { const g = s.guard; if (g.shield) return at(ch.arena.bells[g.bells.findIndex(b => !b)]); return { x: g.x, y: g.y }; } case 'heart': return { x: s.guard.x, y: s.guard.y }; default: return at(ch.places.north);
    }
  },
  arrow(ch, s, h) {
    const mark = p => ({ ...at(p), signed: true });
    switch (s.stage) { case 'bridge': return h.carry >= PLANK ? at(ch.places.bridge) : mark(ch.places.bridge); case 'mine': return mark(ch.places.cart); case 'shapes': { const list = ch.platforms.filter((o, i) => s.part[i] < o.asks.length); return list.length ? mark(list[Math.max(0, Object.values(s.heroes).indexOf(h)) % list.length].at) : null; } case 'heart': return { x: s.guard.x, y: s.guard.y, signed: true }; case 'guardian': return s.guard.shield ? null : { x: s.guard.x, y: s.guard.y, signed: true }; default: return null; }
  },
  clean(ch, v, s, { n, spot, who }) {
    s.gap = Math.round(n(v.gap, 0, ch.gaps.length)); s.used = flags(s.used, v.used); s.cart = Math.round(n(v.cart, 0, ch.carts.length)); s.lamps = flags(s.lamps, v.lamps); s.part = s.part.map((_, i) => Math.round(n(v.part?.[i], 0, ch.platforms[i].asks.length))); s.cave = v.cave === true;
    s.used.forEach((u, k) => { s.used[k] = ch.gaps.slice(0, s.gap).some(g => g.whole - g.a === ch.planks[k][2]) ? 1 : 0; });      // what lies in the bridge follows from how far it is
    s.roll = v.roll && s.stage === 'mine' && s.cart < ch.carts.length ? { to: Math.round(n(v.roll.to, 0, 2)), on: false, left: n(v.roll.left, 0, ROLL.wrong) } : null; if (s.roll) s.roll.on = s.roll.to === rightTrack(ch, s);
    s.dragon = { ...spot(v.dragon), mode: v.dragon?.mode === 'follow' ? 'follow' : 'asleep', by: who(v.dragon?.by), walk: v.dragon?.walk === true, left: v.dragon?.left === true };
    const no = RULES.stages.indexOf(s.stage); if ((s.stage === 'bridge' && s.gap >= ch.gaps.length) || (s.stage === 'mine' && s.cart >= ch.carts.length) || (s.stage === 'shapes' && ch.platforms.every((o, i) => s.part[i] >= o.asks.length))) return false; if (no >= 3) s.dragon.mode = 'follow'; if (no >= 2) s.gap = ch.gaps.length; return !(no >= 4 && !v.guard);
  }
});
function stepOn(ch, s, h, i, k, ev) {
  const o = ch.platforms[i], [x, y, shape] = o.plates[k], right = o.asks[s.part[i]] === shape; ev.push({ t: 'shape', i, n: k, on: right, hero: h.id, x, y }); if (!right) return; if (++s.part[i] >= o.asks.length) ev.push({ t: 'beam', i, x: o.at[0], y: o.at[1] });
  if (ch.platforms.every((q, j) => s.part[j] >= q.asks.length)) { s.stage = 'guardian'; s.guard = asleep(ch); ev.push({ t: 'hint', key: 'ajing' }); }
}
function brokenHeart(ch, s, ev) { s.warn = []; s.guard.hit = 0; s.stage = 'heart'; s.guard.shield = false; s.guard.act = null; ev.push({ t: 'talk', who: 'ajing', key: 'ajingAsk', hero: Object.keys(s.heroes)[0] }); }

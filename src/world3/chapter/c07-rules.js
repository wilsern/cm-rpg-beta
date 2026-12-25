// The story of Chapter 7, Moonlight Bazaar: four parcels go to the stall with the right money, three things are paid exactly, five
// lanterns are lit from the smallest value to the biggest, and Dengdeng shines again. Nothing wrong costs anything; there is no clock.
import { at, dist, finish, follow, fight, touch, ring, asleep, inside } from './core.js';
export const GOOD = 51;   // h.carry: 51 to 54, one of the four parcels
const VALUE = { RM1: 100, RM5: 500, RM6: 600, RM8: 800, RM10: 1000 }, sumOf = a => a.reduce((n, v) => n + v, 0), flags = (own, given) => own.map((_, i) => (given?.[i] ? 1 : 0)), held = (s, code, h) => Object.values(s.heroes).some(o => o !== h && o.carry === code), rankOf = (s, h) => Math.max(0, Object.values(s.heroes).indexOf(h));
export const worth = v => VALUE[v] ?? Number(v), inBasket = (ch, s) => sumOf(ch.coins.map((c, k) => (s.basket[k] ? c[2] : 0)));   // both in sen
export const lampOrder = ch => ch.lamps.map((_, i) => i).sort((a, b) => worth(ch.lamps[a][2]) - worth(ch.lamps[b][2])), isLit = (ch, s, i) => lampOrder(ch).indexOf(i) < s.lit;
const mat = o => ({ x: o.at[0], y: o.at[1] + 82 }), foot = o => ({ x: o[0], y: o[1] + 28 }), late = (s, stage) => RULES.stages.indexOf(s.stage) >= RULES.stages.indexOf(stage);
// one coin after the other on the shortest right way: only for the automatic players of the tests
const nextCoin = (ch, s) => { const way = ch.shop[s.bought]?.way ?? []; const out = s.basket.findIndex((on, k) => on && !way.includes(k)); return out >= 0 ? out : way.find(k => !s.basket[k]) ?? null; };
export const RULES = Object.freeze({
  stages: ['hello', 'goods', 'shop', 'lamps', 'guardian', 'light', 'clear'], fields: ['brought', 'basket', 'bought', 'lit', 'strings', 'fest', 'moth'], pal: 'moth',
  begin: ch => ({ stage: 'hello', brought: ch.parcels.map(() => 0), basket: ch.coins.map(() => 0), bought: 0, lit: 0, strings: ch.rack.strings.map(() => 0), fest: false, moth: { x: ch.start[0] - 60, y: ch.start[1] + 6, mode: 'follow', by: null, walk: false, left: false } }),
  rank: s => sumOf(s.brought) * 15 + s.bought * 22 + s.lit * 14 + Math.round(s.guard?.calm ?? 0),
  extraDone: s => s.fest,
  chance(ch, s, h, add) {
    const [tiao] = ch.folk; add('talk', 'tiao', at(tiao.at), s.stage === 'hello' ? 116 : 72); if (s.stage !== 'shop' && !(s.stage === 'goods' && h.carry)) add('talk', 'fu', at(ch.places.pay), 62);
    if (s.stage === 'goods') { if (h.carry >= GOOD) ch.stalls.forEach((o, i) => add('give', i, mat(o), 86)); ch.parcels.forEach((o, k) => { if (!s.brought[k] && h.carry !== GOOD + k && !held(s, GOOD + k, h)) add('good', k, at(o.at), 68); }); }
    if (s.stage === 'shop') { add('pay', 0, at(ch.places.pay), 76); ch.coins.forEach((c, k) => add(s.basket[k] ? 'back' : 'coin', k, at(c), 58)); }
    if (s.stage === 'lamps') ch.lamps.forEach((o, i) => { if (!isLit(ch, s, i)) add('lantern', i, foot(o), 80); });
    if (s.guard?.shield) ch.arena.bells.forEach((b, i) => { if (!s.guard.bells[i]) add('bell', i, at(b), 90); }); if (s.stage === 'light') add('talk', 'dengdeng', s.guard, 190);
    if (s.stage !== 'hello' && !s.fest && !(s.stage === 'goods' && h.carry)) ch.rack.strings.forEach((o, i) => add('hang', i, { x: o.x, y: ch.rack.y }, 56));
  },
  useful(s, c, ch, h) {
    switch (c.what) {
      case 'talk': return s.stage === 'hello' ? c.id === 'tiao' : c.id === 'dengdeng'; case 'good': return !(h.carry >= GOOD); case 'give': return ch.parcels[h.carry - GOOD].stall === c.id;
      case 'coin': case 'back': return nextCoin(ch, s) === c.id; case 'pay': return inBasket(ch, s) === ch.shop[s.bought].price; case 'lantern': return c.id === lampOrder(ch)[s.lit]; case 'hang': return false; default: return true;
    }
  },
  hitting: s => s.stage === 'guardian' && !s.guard.shield,
  use(ch, s, h, c, ev) {
    const p = { x: c.x, y: c.y, hero: h.id };
    if (c.what === 'talk') { if (c.id === 'dengdeng') ev.push({ t: 'ask', who: 'dengdeng', key: 'light', hero: h.id }); else { const first = s.stage === 'hello' && c.id === 'tiao'; ev.push({ t: 'talk', who: c.id, key: first ? 'bazaar1' : c.id + 'Idle', hero: h.id }); if (first) s.stage = 'goods'; } }
    if (c.what === 'good') { h.carry = GOOD + c.id; ev.push({ t: 'good', n: c.id, ...p }); }
    if (c.what === 'give') { const k = h.carry - GOOD, right = ch.parcels[k].stall === c.id; ev.push({ t: 'gave', i: c.id, n: k, on: right, ...p }); if (right) { s.brought[k] = 1; h.carry = 0; if (s.brought.every(Boolean)) { s.stage = 'shop'; for (const o of Object.values(s.heroes)) o.carry = 0; finish(s, ev, ch.id + '.m01'); ev.push({ t: 'talk', who: 'fu', key: 'shop1', hero: h.id }); } } }
    if (c.what === 'coin' || c.what === 'back') { s.basket[c.id] = c.what === 'coin' ? 1 : 0; ev.push({ t: 'coin', n: c.id, on: c.what === 'coin', ...p }); }
    if (c.what === 'pay') { const n = inBasket(ch, s), right = n === ch.shop[s.bought].price; ev.push({ t: 'pay', i: s.bought, n, on: right, ...p }); if (right) { s.basket.fill(0); if (++s.bought >= ch.shop.length) { s.stage = 'lamps'; finish(s, ev, ch.id + '.m02'); ev.push({ t: 'talk', who: 'fu', key: 'lamps1', hero: h.id }); } } }
    if (c.what === 'lantern') { const right = c.id === lampOrder(ch)[s.lit]; ev.push({ t: 'lantern', i: s.lit, n: c.id, on: right, ...p }); if (right && ++s.lit >= ch.lamps.length) { s.stage = 'guardian'; s.guard = asleep(ch); ev.push({ t: 'hint', key: 'dengdeng' }); } }
    if (c.what === 'bell') ring(s, c, ev);
    if (c.what === 'hang') { const o = ch.rack.strings; s.strings[c.id] = (s.strings[c.id] + 1) % 7; ev.push({ t: 'hang', i: c.id, n: s.strings[c.id], on: s.strings[c.id] === o[c.id].n, ...p }); if (o.every((q, i) => s.strings[i] === q.n)) { s.fest = true; ev.push({ t: 'found', x: ch.rack.at[0], y: ch.rack.at[1] - 60 }); finish(s, ev, ch.id + '.m04'); } }
  },
  answer(ch, s, c) {
    const ev = []; if (c !== ch.asks.light.code || s.stage !== 'light') return { right: false, ev };
    s.stage = 'clear'; s.open = true; s.warn = []; ev.push({ t: 'calmed', x: s.guard.x, y: s.guard.y }); finish(s, ev, ch.id + '.m03'); finish(s, ev, ch.id); return { right: true, ev };
  },
  strike: (ch, s, h, ev) => touch(ch, s, h, ev, askForLight),
  tick(ch, s, heroes, dt, ev) {
    // a twin who has already been in the garden helps from the beginning: until the bridge is open both stand in the market
    if (!late(s, 'lamps')) for (const h of heroes) if (!inside(ch.near, h.x, h.y)) { h.x = ch.start[0] + (h.id === 'twin' ? 50 : 0); h.y = ch.start[1]; h.dir = 'front'; h.inv = 1; h.warp = (h.warp | 0) + 1; }
    { const by = s.heroes[s.moth.by] ?? heroes[0]; if (by) { s.moth.by ??= by.id; if (dist(s.moth, by) > 460) { s.moth.x = by.x - 40; s.moth.y = by.y + 6; } follow(s, s.moth, dt); } }
    fight(ch, s, heroes, dt, ev, 'dengdeng1');
  },
  counts: s => (s.stage === 'goods' ? { a: sumOf(s.brought), b: 4 } : s.stage === 'shop' ? { a: s.bought, b: 3 } : { a: s.lit, b: 5 }),
  goal(ch, s, h) {
    switch (s.stage) {
      case 'hello': return { x: ch.places.tiao[0], y: ch.places.tiao[1] + 50 };
      case 'goods': { if (h?.carry >= GOOD) return mat(ch.stalls[ch.parcels[h.carry - GOOD].stall]); const list = ch.parcels.map((o, k) => (!s.brought[k] && !held(s, GOOD + k, h) ? k : -1)).filter(k => k >= 0); return list.length ? foot(ch.parcels[list[rankOf(s, h) % list.length]].at) : null; }
      case 'shop': { const k = nextCoin(ch, s); return k === null ? at(ch.places.pay) : at(ch.coins[k]); }
      case 'lamps': return foot(ch.lamps[lampOrder(ch)[s.lit]]);
      case 'guardian': { const g = s.guard; if (g.shield) return at(ch.arena.bells[g.bells.findIndex(b => !b)]); return { x: g.x, y: g.y }; } case 'light': return { x: s.guard.x, y: s.guard.y }; default: return at(ch.places.north);
    }
  },
  // the arrow shows the place, never the answer
  arrow(ch, s, h) {
    const mark = p => ({ ...at(p), signed: true });
    switch (s.stage) {
      case 'hello': return at(ch.places.tiao); case 'goods': if (h.carry >= GOOD) return h.y > 1120 ? { x: Math.max(330, Math.min(1410, h.x)), y: 940, signed: true } : false; { const p = RULES.goal(ch, s, h); return p && { ...p, signed: true }; }
      case 'shop': return mark(ch.places.pay); case 'lamps': return h.x < 1640 ? at(ch.places.bridge) : mark([2080, 1420]); case 'guardian': return s.guard.shield ? null : { x: s.guard.x, y: s.guard.y, signed: true }; case 'light': return { x: s.guard.x, y: s.guard.y, signed: true }; default: return null;
    }
  },
  extraAt(ch, s) { const i = ch.rack.strings.findIndex((o, k) => s.strings[k] !== o.n); return i < 0 ? null : { x: ch.rack.strings[i].x, y: ch.rack.y }; },
  clean(ch, v, s, { n, spot, who }) {
    s.brought = flags(s.brought, v.brought); s.basket = flags(s.basket, v.basket); s.bought = Math.round(n(v.bought, 0, ch.shop.length)); s.lit = Math.round(n(v.lit, 0, ch.lamps.length)); s.strings = s.strings.map((_, i) => Math.round(n(v.strings?.[i], 0, 6))); s.fest = v.fest === true;
    s.moth = { ...spot(v.moth), mode: 'follow', by: who(v.moth?.by), walk: v.moth?.walk === true, left: v.moth?.left === true };
    const no = RULES.stages.indexOf(s.stage); if ((s.stage === 'goods' && s.brought.every(Boolean)) || (s.stage === 'shop' && s.bought >= ch.shop.length) || (s.stage === 'lamps' && s.lit >= ch.lamps.length)) return false;
    if (no >= 2) s.brought = s.brought.map(() => 1); if (no >= 3) { s.bought = ch.shop.length; s.basket.fill(0); } if (no >= 4) s.lit = ch.lamps.length; return !(no >= 4 && !v.guard);
  }
});
function askForLight(ch, s, ev) { s.warn = []; s.guard.hit = 0; s.stage = 'light'; s.guard.shield = false; s.guard.act = null; ev.push({ t: 'talk', who: 'dengdeng', key: 'dengdengAsk', hero: Object.keys(s.heroes)[0] }); }

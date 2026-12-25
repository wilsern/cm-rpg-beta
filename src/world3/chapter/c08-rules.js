// The story of Chapter 8, Starlight Observatory: three clocks are set, three days are found on a calendar, three mirrors send the
// moonlight to the Great Bear. Nothing is right by chance: first set it, then ring or pull. Nothing wrong costs anything; there is no clock that runs.
import { at, dist, finish, follow, fight, touch, ring, asleep, inside } from './core.js';
export const GEM = 61, RAY = 1.7;   // h.carry: 61 to 63, a moon crystal; RAY: how long the moonlight travels
const sumOf = a => a.reduce((n, v) => n + v, 0), flags = (own, given) => own.map((_, i) => (given?.[i] ? 1 : 0)), held = (s, code, h) => Object.values(s.heroes).some(o => o !== h && o.carry === code), rankOf = (s, h) => Math.max(0, Object.values(s.heroes).indexOf(h)), late = (s, stage) => RULES.stages.indexOf(s.stage) >= RULES.stages.indexOf(stage);
const wheel = o => ({ x: o.at[0] - 132, y: o.at[1] + 48 }), cord = o => ({ x: o.at[0] + 122, y: o.at[1] + 46 }), foot = ([x, y], d = 34) => ({ x, y: y + d });
const dayPos = (ch, d) => { const c = ch.calendar, i = c.first + d - 1; return { x: c.x + (i % 7) * c.w, y: c.y + Math.floor(i / 7) * c.h }; };
// the first mirror that looks to the wrong side; 3: the light reaches the dome
export const firstWrong = (ch, s) => { const k = ch.mirrors.findIndex((m, i) => s.turned[i] !== m.want); return k < 0 ? ch.mirrors.length : k; };
const beside = (ch, i) => { const [x, y] = ch.mirrors[i].at; return { x: x + 66, y: y + 44 }; };
export const RULES = Object.freeze({
  stages: ['hello', 'clocks', 'month', 'beam', 'guardian', 'night', 'clear'], fields: ['hours', 'set', 'found', 'turned', 'ray', 'laid', 'owl'], pal: 'owl',
  begin: ch => ({ stage: 'hello', hours: ch.clocks.map(o => o.from), set: ch.clocks.map(() => 0), found: 0, turned: ch.mirrors.map(o => o.from), ray: null, laid: ch.beds.map(() => 0), owl: { x: ch.start[0] - 60, y: ch.start[1] + 6, mode: 'follow', by: null, walk: false, left: false } }),
  rank: s => sumOf(s.set) * 25 + s.found * 22 + Math.round(s.guard?.calm ?? 0),
  extraDone: s => s.laid.every(Boolean),
  chance(ch, s, h, add) {
    for (const f of ch.folk) add('talk', f.id, at(f.at), s.stage === 'hello' ? 116 : 68);
    if (s.stage === 'clocks') ch.clocks.forEach((o, i) => { if (s.set[i]) return; add('wheel', i, wheel(o), 62); add('toll', i, cord(o), 62); });
    if (s.stage === 'month') for (let d = 1; d <= ch.calendar.days; d++) add('day', d, dayPos(ch, d), 58);
    if (s.stage === 'beam' && !s.ray) { ch.mirrors.forEach((o, i) => add('mirror', i, at(o.at), 106)); add('lever', 0, foot(ch.places.lever), 84); }
    if (s.guard?.shield) ch.arena.bells.forEach((b, i) => { if (!s.guard.bells[i]) add('bell', i, at(b), 90); }); if (s.stage === 'night') add('talk', 'beibei', s.guard, 190);
    if (s.stage !== 'hello') { if (h.carry >= GEM) ch.beds.forEach((o, i) => { if (!s.laid[i]) add('bed', i, foot(o.at), 74); }); ch.rods.forEach((o, k) => { const i = ch.beds.findIndex(b => b.cm === o.cm); if (!s.laid[i] && h.carry !== GEM + k && !held(s, GEM + k, h)) add('gem', k, at(o.at), 72); }); }
  },
  useful(s, c, ch) {
    switch (c.what) {
      case 'talk': return s.stage === 'hello' ? c.id === 'yuan' : c.id === 'beibei'; case 'wheel': return s.hours[c.id] !== ch.clocks[c.id].hour; case 'toll': return s.hours[c.id] === ch.clocks[c.id].hour; case 'day': return c.id === ch.find[s.found];
      case 'mirror': return s.turned[c.id] !== ch.mirrors[c.id].want; case 'lever': return firstWrong(ch, s) === ch.mirrors.length; case 'gem': case 'bed': return false; default: return true;
    }
  },
  hitting: s => s.stage === 'guardian' && !s.guard.shield,
  use(ch, s, h, c, ev) {
    const p = { x: c.x, y: c.y, hero: h.id };
    if (c.what === 'talk') { if (c.id === 'beibei') ev.push({ t: 'ask', who: 'beibei', key: 'night', hero: h.id }); else { const first = s.stage === 'hello'; ev.push({ t: 'talk', who: c.id, key: first ? 'stars1' : 'yuanIdle', hero: h.id }); if (first) s.stage = 'clocks'; } }
    if (c.what === 'wheel') { s.hours[c.id] = (s.hours[c.id] % 12) + 1; ev.push({ t: 'wheel', i: c.id, n: s.hours[c.id], ...p }); }
    if (c.what === 'toll') { const right = s.hours[c.id] === ch.clocks[c.id].hour; if (right) s.set[c.id] = 1; ev.push({ t: 'toll', i: c.id, n: s.hours[c.id], on: right, ...p }); if (s.set.every(Boolean)) { s.stage = 'month'; finish(s, ev, ch.id + '.m01'); ev.push({ t: 'talk', who: 'yuan', key: 'month1', hero: h.id }); } }
    if (c.what === 'day') { const right = c.id === ch.find[s.found]; ev.push({ t: 'day', i: s.found, n: c.id, on: right, ...p }); if (right && ++s.found >= ch.find.length) { s.stage = 'beam'; finish(s, ev, ch.id + '.m02'); ev.push({ t: 'talk', who: 'yuan', key: 'beam1', hero: h.id }); } }
    if (c.what === 'mirror') { s.turned[c.id] = (s.turned[c.id] + 1) % 4; ev.push({ t: 'mirror', i: c.id, n: s.turned[c.id], ...p }); }
    if (c.what === 'lever') { s.ray = { to: firstWrong(ch, s), left: RAY }; ev.push({ t: 'light', n: s.ray.to, on: s.ray.to === ch.mirrors.length, ...p }); }
    if (c.what === 'bell') ring(s, c, ev);
    if (c.what === 'gem') { h.carry = GEM + c.id; ev.push({ t: 'gem', n: c.id, ...p }); }
    if (c.what === 'bed') { const k = h.carry - GEM, right = ch.rods[k].cm === ch.beds[c.id].cm; ev.push({ t: 'bed', i: c.id, n: k, on: right, ...p }); if (right) { h.carry = 0; s.laid[c.id] = 1; if (s.laid.every(Boolean)) { ev.push({ t: 'found', x: c.x, y: c.y }); finish(s, ev, ch.id + '.m04'); } } }
  },
  answer(ch, s, c) {
    const ev = []; if (c !== ch.asks.night.code || s.stage !== 'night') return { right: false, ev };
    s.stage = 'clear'; s.open = true; s.warn = []; ev.push({ t: 'calmed', x: s.guard.x, y: s.guard.y }); finish(s, ev, ch.id + '.m03'); finish(s, ev, ch.id); return { right: true, ev };
  },
  strike: (ch, s, h, ev) => touch(ch, s, h, ev, askForTime),
  tick(ch, s, heroes, dt, ev) {
    // a twin who has already been up there helps from the beginning: until the stars open the way both stand on the lower terrace
    if (!late(s, 'month')) for (const h of heroes) if (!inside(ch.near, h.x, h.y)) { h.x = ch.start[0] + (h.id === 'twin' ? 50 : 0); h.y = ch.start[1]; h.dir = 'front'; h.inv = 1; h.warp = (h.warp | 0) + 1; }
    if (s.ray) { s.ray.left -= dt; if (s.ray.left <= 0) { const { to } = s.ray; s.ray = null; if (to < ch.mirrors.length) { const [x, y] = ch.mirrors[to].at; ev.push({ t: 'back', i: to, x, y }); } else { s.stage = 'guardian'; s.guard = asleep(ch); ev.push({ t: 'beam', i: 0, x: ch.arena.at[0], y: ch.arena.at[1] }); ev.push({ t: 'hint', key: 'beibei' }); } } }
    { const by = s.heroes[s.owl.by] ?? heroes[0]; if (by) { s.owl.by ??= by.id; if (dist(s.owl, by) > 460) { s.owl.x = by.x - 40; s.owl.y = by.y + 6; } follow(s, s.owl, dt); } }
    fight(ch, s, heroes, dt, ev, 'beibei1');
  },
  // the moonlight also travels on the second tablet between two pictures of the first
  glide: (s, dt) => { if (s.ray) s.ray.left = Math.max(0, s.ray.left - dt); },
  counts: s => (s.stage === 'clocks' ? { a: sumOf(s.set), b: 3 } : { a: s.found, b: 3 }),
  goal(ch, s, h) {
    switch (s.stage) {
      case 'hello': return foot(ch.places.yuan, 50); case 'clocks': { const list = ch.clocks.map((_, i) => (s.set[i] ? -1 : i)).filter(i => i >= 0); if (!list.length) return null; const i = list[rankOf(s, h) % list.length], o = ch.clocks[i]; return s.hours[i] === o.hour ? cord(o) : wheel(o); }
      case 'month': return dayPos(ch, ch.find[s.found]);
      case 'beam': { if (s.ray) return null; const list = ch.mirrors.map((m, i) => (s.turned[i] === m.want ? -1 : i)).filter(i => i >= 0); return list.length ? beside(ch, list[rankOf(s, h) % list.length]) : foot(ch.places.lever, 40); }
      case 'guardian': { const g = s.guard; if (g.shield) return at(ch.arena.bells[g.bells.findIndex(b => !b)]); return { x: g.x, y: g.y }; } case 'night': return { x: s.guard.x, y: s.guard.y }; default: return at(ch.places.north);
    }
  },
  // the arrow shows the place, never the answer
  arrow(ch, s, h) {
    const mark = p => ({ ...at(p), signed: true });
    switch (s.stage) {
      case 'hello': return at(ch.places.yuan); case 'clocks': { const list = ch.clocks.filter((_, i) => !s.set[i]).sort((a, b) => dist(h, at(a.at)) - dist(h, at(b.at))); return list.length ? mark(list[Math.min(rankOf(s, h), list.length - 1)].at) : null; }
      case 'month': return h.y > 1470 ? at(ch.places.gate) : mark([512, 1170]); case 'beam': return h.y > 1470 ? at(ch.places.gate) : mark(ch.mirrors[rankOf(s, h) ? 1 : 0].at);
      case 'guardian': return s.guard.shield ? null : { x: s.guard.x, y: s.guard.y, signed: true }; case 'night': return { x: s.guard.x, y: s.guard.y, signed: true }; default: return null;
    }
  },
  extraAt(ch, s, h) { const k = h?.carry >= GEM ? -1 : ch.rods.findIndex(o => !s.laid[ch.beds.findIndex(b => b.cm === o.cm)]); return k < 0 ? null : at(ch.rods[k].at); },
  clean(ch, v, s, { n, spot, who }) {
    s.hours = s.hours.map((q, i) => Math.round(n(v.hours?.[i], 1, 12, q))); s.set = flags(s.set, v.set); s.found = Math.round(n(v.found, 0, ch.find.length)); s.turned = s.turned.map((q, i) => Math.round(n(v.turned?.[i], 0, 3, q))); s.laid = flags(s.laid, v.laid);
    s.owl = { ...spot(v.owl), mode: 'follow', by: who(v.owl?.by), walk: v.owl?.walk === true, left: v.owl?.left === true };
    const no = RULES.stages.indexOf(s.stage); if ((s.stage === 'clocks' && s.set.every(Boolean)) || (s.stage === 'month' && s.found >= ch.find.length)) return false; ch.clocks.forEach((o, i) => { if (no >= 2) s.set[i] = 1; if (s.set[i]) s.hours[i] = o.hour; });
    if (no >= 3) s.found = ch.find.length; if (no >= 4) s.turned = ch.mirrors.map(m => m.want); const ray = s.stage === 'beam' && v.ray && typeof v.ray === 'object' ? v.ray : null; s.ray = ray ? { to: firstWrong(ch, s), left: n(ray.left, 0, RAY) } : null; return !(no >= 4 && !v.guard);
  }
});
function askForTime(ch, s, ev) { s.warn = []; s.guard.hit = 0; s.stage = 'night'; s.guard.shield = false; s.guard.act = null; ev.push({ t: 'talk', who: 'beibei', key: 'beibeiAsk', hero: Object.keys(s.heroes)[0] }); }

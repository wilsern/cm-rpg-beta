// The story of Chapter 10, Temple of the Golden Sun: the number lock opens, three halls ask what the children have learned in the
// whole desert, Yaoyao is calmed, and the three pieces of the Heart of the Sun come together. Wrong answers cost nothing.
import { at, dist, finish, follow, fight, touch, ring, asleep } from './core.js';
export const NUM = 71, PIECE = 91;   // h.carry: 71 to 76 a number stone, 91 to 93 a piece of the Heart of the Sun
const sumOf = a => a.reduce((n, v) => n + v, 0), flags = (own, given) => own.map((_, i) => (given?.[i] ? 1 : 0)), held = (s, code, h) => Object.values(s.heroes).some(o => o !== h && o.carry === code), rankOf = (s, h) => Math.max(0, Object.values(s.heroes).indexOf(h)), late = (s, stage) => RULES.stages.indexOf(s.stage) >= RULES.stages.indexOf(stage), foot = ([x, y], d = 40) => ({ x, y: y + d });
export const doneHalls = s => [s.laid.every(Boolean), s.char >= 4, s.syl >= 4], count = s => doneHalls(s).filter(Boolean).length;
// which hall somebody stands in: 0 numbers, 1 characters, 2 words, -1 none
export const hallOf = h => (h.y > 1885 || h.y < 1040 ? -1 : h.y < 1430 ? 1 : h.x < 770 ? 0 : h.x > 1630 ? 2 : -1);
const fit = (ch, i) => ch.fits[i], isRight = (ch, s) => s.key && s.dial[0] === ch.number[0] && s.dial[1] === ch.number[1];
function hall(ch, s, i, c, ev) { ev.push({ t: 'hall', i, x: c.x, y: c.y }); if (count(s) < 3) return; s.stage = 'guardian'; s.guard = asleep(ch); for (const h of Object.values(s.heroes)) h.carry = 0; finish(s, ev, ch.id + '.m02'); ev.push({ t: 'hint', key: 'yaoyao' }); }
export const RULES = Object.freeze({
  stages: ['gate', 'hello', 'halls', 'guardian', 'riddle', 'heart', 'clear'], calm: 'guardian', fields: ['key', 'dial', 'laid', 'char', 'syl', 'part', 'old', 'bean'], pal: 'bean',
  begin: ch => ({ stage: 'gate', key: 0, dial: [...ch.from], laid: ch.stands.map(() => 0), char: 0, syl: 0, part: ch.shards.map(() => 0), old: 0, bean: { x: ch.start[0] - 60, y: ch.start[1] + 6, mode: 'follow', by: null, walk: false, left: false } }),
  rank: s => s.key * 10 + sumOf(s.laid) * 12 + s.char * 12 + s.syl * 12 + sumOf(s.part) * 30 + Math.round(s.guard?.calm ?? 0),
  extraDone: s => !!s.old, askDone: (s, kind) => kind === 'legend' && !!s.old,
  chance(ch, s, h, add) {
    if (s.stage === 'gate') { if (s.key) ch.wheels.forEach((p, i) => add('wheel', i, foot(p, 34), 84)); add('lock', 0, foot(ch.places.gate, 46), 84); }
    for (const f of ch.folk) add('talk', f.id, at(f.at), s.stage === 'hello' ? 116 : 64);
    if (s.stage === 'halls') {
      if (!s.laid.every(Boolean)) { if (h.carry >= NUM && h.carry < PIECE) ch.stands.forEach((o, i) => { if (!s.laid[i]) add('put', i, foot(o.at), 76); }); ch.nums.forEach((o, k) => { const i = ch.fits.indexOf(k); if (!(i >= 0 && s.laid[i]) && h.carry !== NUM + k && !held(s, NUM + k, h)) add('num', k, at(o.at), 54); }); }
      if (s.char < 4) ch.plates.forEach((o, i) => add('char', i, at(o.at), 76)); if (s.syl < 4) ch.tiles.forEach((p, i) => add('syl', i, at(p), 84));
    }
    if (s.guard?.shield) ch.arena.bells.forEach((b, i) => { if (!s.guard.bells[i]) add('bell', i, at(b), 90); }); if (s.stage === 'riddle' && s.guard) add('talk', 'yaoyao', s.guard, 200);
    if (s.stage === 'heart') { if (h.carry >= PIECE) add('heart', 0, at(ch.altar), 96); else ch.shards.forEach((p, k) => { if (!s.part[k] && !held(s, PIECE + k, h)) add('piece', k, foot(p, 30), 78); }); }
    if (!s.old) add('legend', 0, foot(ch.legend, 34), 84);
  },
  useful(s, c, ch, h) {
    switch (c.what) {
      case 'wheel': return s.dial[c.id] !== ch.number[c.id]; case 'lock': return !s.key || isRight(ch, s); case 'talk': return s.stage === 'hello' ? c.id === 'teacher' : c.id === 'yaoyao'; case 'num': return !h.carry && ch.fits.includes(c.id); case 'put': return h.carry === NUM + fit(ch, c.id);
      case 'char': return ch.plates[c.id].char === ch.seek[s.char][1]; case 'syl': return ch.words[s.syl].answer === c.id; case 'legend': return false; default: return true;
    }
  },
  hitting: s => s.stage === 'guardian' && !s.guard.shield,
  use(ch, s, h, c, ev) {
    const p = { x: c.x, y: c.y, hero: h.id };
    if (c.what === 'wheel') { s.dial[c.id] = (s.dial[c.id] + 1) % 10; ev.push({ t: 'wheel', i: c.id, n: s.dial[c.id], ...p }); }
    if (c.what === 'lock') { if (!s.key) { s.key = 1; ev.push({ t: 'lock', i: 0, ...p }); } else { const right = isRight(ch, s); ev.push({ t: 'lock', i: 1, n: s.dial[0] * 10 + s.dial[1], on: right, ...p }); if (right) { s.stage = 'hello'; ev.push({ t: 'hall', i: 3, x: ch.places.gate[0], y: ch.places.gate[1] }); finish(s, ev, ch.id + '.m01'); } } }
    if (c.what === 'talk') { if (c.id === 'yaoyao') ev.push({ t: 'ask', who: 'yaoyao', key: 'riddle', hero: h.id }); else { const first = s.stage === 'hello'; ev.push({ t: 'talk', who: c.id, key: first ? 'temple1' : 'templeIdle', hero: h.id }); if (first) s.stage = 'halls'; } }
    if (c.what === 'num') { h.carry = NUM + c.id; ev.push({ t: 'num', n: c.id, ...p }); }
    if (c.what === 'put') { const k = h.carry - NUM, right = fit(ch, c.id) === k; ev.push({ t: 'put', i: c.id, n: k, on: right, ...p }); if (right) { s.laid[c.id] = 1; h.carry = 0; if (s.laid.every(Boolean)) hall(ch, s, 0, c, ev); } }
    if (c.what === 'char') { const right = ch.plates[c.id].char === ch.seek[s.char][1]; ev.push({ t: 'char', i: s.char, n: c.id, on: right, ...p }); if (right && ++s.char >= 4) hall(ch, s, 1, c, ev); }
    if (c.what === 'syl') { const right = ch.words[s.syl].answer === c.id; ev.push({ t: 'syl', i: s.syl, n: c.id, on: right, ...p }); if (right && ++s.syl >= 4) hall(ch, s, 2, c, ev); }
    if (c.what === 'bell') ring(s, c, ev); if (c.what === 'legend') ev.push({ t: 'ask', key: 'legend', hero: h.id });
    if (c.what === 'piece') { h.carry = PIECE + c.id; ev.push({ t: 'piece', n: c.id, ...p }); }
    if (c.what === 'heart') { const k = h.carry - PIECE; h.carry = 0; s.part[k] = 1; ev.push({ t: 'heart', n: k, i: sumOf(s.part), ...p }); if (s.part.every(Boolean)) { s.stage = 'clear'; s.open = true; [s.guard.x, s.guard.y] = ch.arena.at; ev.push({ t: 'calmed', x: s.guard.x, y: s.guard.y }); finish(s, ev, ch.id + '.m03'); finish(s, ev, ch.id); } }
  },
  answer(ch, s, c) {
    const ev = []; if (c === ch.asks.legend.code && !s.old) { s.old = 1; ev.push({ t: 'found', x: ch.legend[0], y: ch.legend[1] - 20 }); finish(s, ev, ch.id + '.m04'); return { right: true, ev }; }
    if (c !== ch.asks.riddle.code || s.stage !== 'riddle') return { right: false, ev }; s.stage = 'heart'; s.warn = []; ev.push({ t: 'talk', who: 'yaoyao', key: 'heart1', hero: Object.keys(s.heroes)[0] }); return { right: true, ev };
  },
  strike: (ch, s, h, ev) => touch(ch, s, h, ev, askToRemember),
  tick(ch, s, heroes, dt, ev) {
    // a twin who has already been farther helps from the beginning: nobody stands behind a door that is still closed
    for (const h of heroes) { const to = s.stage === 'gate' && h.y < 1890 ? ch.start : !late(s, 'guardian') && h.y < 1050 ? ch.checkpoint : null; if (to) { h.x = to[0] + (h.id === 'twin' ? 50 : 0); h.y = to[1]; h.dir = 'front'; h.inv = 1; h.warp = (h.warp | 0) + 1; } if (h.carry >= PIECE && s.stage !== 'heart') h.carry = 0; }
    { const by = s.heroes[s.bean.by] ?? heroes[0]; if (by) { s.bean.by ??= by.id; if (dist(s.bean, by) > 460) { s.bean.x = by.x - 40; s.bean.y = by.y + 6; } follow(s, s.bean, dt); } }
    fight(ch, s, heroes, dt, ev, 'yaoyao1');
  },
  counts: s => (s.stage === 'heart' ? { a: sumOf(s.part), b: 3 } : { a: count(s), b: 3 }),
  told(s, t, h) {
    if (s.stage === 'gate') return t(s.key ? 'goal.lock' : 'goal.keyhole'); if (s.stage !== 'halls') return null; const i = h ? hallOf(h) : -1; if (i < 0 || doneHalls(s)[i]) return t('goal.trials', { a: count(s), b: 3 });
    return i === 0 ? t('goal.nums', { a: sumOf(s.laid), b: 4 }) : i === 1 ? t('goal.chars', { a: s.char, b: 4 }) : t('goal.syls', { a: s.syl, b: 4 });
  },
  goal(ch, s, h) {
    const n = rankOf(s, h);
    switch (s.stage) {
      case 'gate': { if (!s.key) return foot(ch.places.gate, 50); const open = [n % 2, 1 - (n % 2)].find(i => s.dial[i] !== ch.number[i]); return open === undefined ? foot(ch.places.gate, 50) : foot(ch.wheels[open], 40); } case 'hello': return { x: ch.places.teacher[0] + 50, y: ch.places.teacher[1] + 40 };
      case 'halls': { const d = doneHalls(s); for (const i of n % 2 ? [2, 1, 0] : [0, 1, 2]) { if (d[i]) continue; if (i === 1) return at(ch.plates.find(o => o.char === ch.seek[s.char][1]).at); if (i === 2) return at(ch.tiles[ch.words[s.syl].answer]); if (h.carry >= NUM && h.carry < PIECE) return ch.fits.includes(h.carry - NUM) ? foot(ch.stands[ch.fits.indexOf(h.carry - NUM)].at) : at(ch.nums[ch.fits.find((k, q) => !s.laid[q] && !held(s, NUM + k, h)) ?? 0].at); const k = ch.fits.find((q, a) => !s.laid[a] && !held(s, NUM + q, h)); if (k !== undefined) return at(ch.nums[k].at); } return null; }
      case 'guardian': { const g = s.guard; if (g.shield) { const list = g.bells.map((b, i) => (b ? -1 : i)).filter(i => i >= 0); return at(ch.arena.bells[list[n % list.length]]); } return { x: g.x, y: g.y }; } case 'riddle': return { x: s.guard.x, y: s.guard.y };
      case 'heart': { if (h.carry >= PIECE) return { x: ch.altar[0], y: ch.altar[1] + 40 }; const list = ch.shards.map((_, k) => k).filter(k => !s.part[k] && !held(s, PIECE + k, h)); return list.length ? foot(ch.shards[list[n % list.length]], 36) : null; } default: return at(ch.places.north);
    }
  },
  arrow(ch, s, h) {
    const mark = p => ({ ...at(p), signed: true });
    switch (s.stage) {
      case 'gate': return s.key ? false : mark([1200, 1930]); case 'hello': return at(ch.places.teacher);
      case 'halls': { const i = hallOf(h), d = doneHalls(s), pal = Object.values(s.heroes).find(o => o !== h), other = pal ? hallOf(pal) : -1, open = [0, 1, 2].filter(k => !d[k]), to = i >= 0 && !d[i] ? i : open.find(k => k !== other) ?? open[0]; if (to === undefined) return null; return i === to ? false : at([[720, 1664], [1200, 1400], [1680, 1664]][to]); }
      case 'guardian': return s.guard.shield ? null : { x: s.guard.x, y: s.guard.y, signed: true }; case 'riddle': return { x: s.guard.x, y: s.guard.y, signed: true }; case 'heart': return h.carry >= PIECE ? mark(ch.altar) : RULES.goal(ch, s, h); default: return null;
    }
  },
  extraAt: ch => at(ch.legend),
  clean(ch, v, s, { n, spot, who }) {
    const no = RULES.stages.indexOf(s.stage), num = (x, hi, d = 0) => Math.round(n(x, 0, hi, d)); s.key = v.key ? 1 : 0; s.dial = s.dial.map((q, i) => num(v.dial?.[i], 9, q)); s.laid = flags(s.laid, v.laid); s.char = num(v.char, 4); s.syl = num(v.syl, 4); s.part = flags(s.part, v.part); s.old = v.old ? 1 : 0;
    s.bean = { ...spot(v.bean), mode: 'follow', by: who(v.bean?.by), walk: v.bean?.walk === true, left: v.bean?.left === true }; if (no >= 1) { s.key = 1; s.dial = [...ch.number]; } if (no < 2) { s.laid.fill(0); s.char = s.syl = 0; } if (no === 2 && count(s) === 3) return false; if (no >= 3) { s.laid.fill(1); s.char = s.syl = 4; } if (no < 5) s.part.fill(0); if (no === 5 && s.part.every(Boolean)) return false; if (no === 6) s.part.fill(1);
    return !(no >= 3 && !v.guard);
  }
});
function askToRemember(ch, s, ev) { s.warn = []; s.guard.hit = 0; s.stage = 'riddle'; s.guard.shield = false; s.guard.act = null; ev.push({ t: 'talk', who: 'yaoyao', key: 'yaoyaoAsk', hero: Object.keys(s.heroes)[0] }); }

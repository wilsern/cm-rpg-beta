// The story of Chapter 9, Sunspire Pyramid: the three sigils open the gate, three halls are tidied, crossed and lifted in any order,
// and Shishi learns to share his duty. Nothing wrong costs anything, nothing runs against a clock, and nobody can be locked in.
import { at, dist, finish, follow, fight, touch, ring, asleep } from './core.js';
export const THING = 71, GIFT = 78, WORD = 81, MOVES = 3;   // h.carry: 71 to 76 a thing of the Hall of Light, 78 blanket, 79 cup of water, 81 to 86 a word stone
export const BEAT = Object.freeze({ one: .8, two: 1.6, three: 2.4, late: 4.2, again: 5.2 });   // 一, 二, 三: from "three" on there is plenty of time to press, also over a slow Wi-Fi
const sumOf = a => a.reduce((n, v) => n + v, 0), flags = (own, given) => own.map((_, i) => (given?.[i] ? 1 : 0)), held = (s, code, h) => Object.values(s.heroes).some(o => o !== h && o.carry === code), rankOf = (s, h) => Math.max(0, Object.values(s.heroes).indexOf(h)), late = (s, stage) => RULES.stages.indexOf(s.stage) >= RULES.stages.indexOf(stage), foot = ([x, y], d = 50) => ({ x, y: y + d });
export const tidy = s => s.put.every(Boolean), brave = s => s.cool >= MOVES, count = s => Number(tidy(s)) + Number(brave(s)) + Number(!!s.table);
// Both must be warm before the first way opens; a child alone only needs itself.
export const ready = s => s.way > 0 || Object.keys(s.heroes).every(id => s.by.some((b, i) => b === id && s.warm[i] >= MOVES));
const mine = (s, h) => s.by.indexOf(h.id), front = (ch, k, j) => ({ x: ch.wayX[j], y: ch.barY[k] + 46 });
export const nowThree = s => s.beat >= BEAT.three - .12 && s.beat <= BEAT.late;
// which hall somebody stands in: 0 light, 1 courage, 2 wisdom, -1 none
export const hallOf = h => (h.y > 1890 || h.y < 1030 ? -1 : h.x < 760 ? 0 : h.x > 1640 ? 1 : h.y < 1420 ? 2 : -1);
const doneHall = (s, i) => [tidy(s), brave(s), !!s.table][i];
function step3(ch, s, ev) {   // missions are told in their order; a hall that was done earlier counts as soon as the one before it is done
  if (tidy(s)) finish(s, ev, ch.id + '.m01'); if (tidy(s) && brave(s)) finish(s, ev, ch.id + '.m02');
  if (s.stage === 'halls' && count(s) === 3) { s.stage = 'guardian'; s.guard = asleep(ch); for (const h of Object.values(s.heroes)) h.carry = 0; ev.push({ t: 'hint', key: 'shishi' }); }
}
const X = { wayX: [1800, 1980, 2160], barY: [1630, 1430, 1230] };
export const RULES = Object.freeze({
  stages: ['gate', 'hello', 'halls', 'guardian', 'duty', 'clear'], fields: ['sig', 'put', 'warm', 'by', 'way', 'cool', 'hold', 'push', 'beat', 'table', 'chest', 'mili'], pal: 'mili',
  begin: ch => ({ stage: 'gate', sig: ch.sockets.map(() => 0), put: ch.things.map(() => 0), warm: [0, 0], by: [null, null], way: 0, cool: 0, hold: [null, null], push: [0, 0], beat: 0, table: 0, chest: ch.chests.map(() => 0), mili: { x: ch.places.mili[0], y: ch.places.mili[1], mode: 'wait', by: null, walk: false, left: false } }),
  rank: s => sumOf(s.sig) * 10 + sumOf(s.put) * 12 + s.way * 14 + s.cool * 5 + s.table * 40 + Math.round(s.guard?.calm ?? 0),
  extraDone: s => s.chest.every(Boolean),
  ids(o, f) { o.by = o.by.map(f); o.hold = o.hold.map(f); o.warm = o.warm.map((n, i) => (o.by[i] ? n : 0)); if (!o.hold.some(Boolean)) o.beat = 0; o.push = o.push.map((n, i) => (o.hold[i] ? n : 0)); },
  chance(ch, s, h, add) {
    if (s.stage === 'gate') ch.sockets.forEach((p, i) => { if (!s.sig[i]) add('sigil', i, foot(p, i === 1 ? 8 : 30), 84); });
    if (s.stage === 'hello') add('talk', 'mili', s.mili, 116);
    if (s.stage === 'halls') {
      if (h.carry >= THING && h.carry < GIFT) ch.homes.forEach((p, i) => add('put', i, foot(p), 78)); if (!tidy(s)) ch.things.forEach(([, x, y], k) => { if (!s.put[k] && h.carry !== THING + k && !held(s, THING + k, h)) add('thing', k, { x, y }, 66); });
      if (!ready(s)) ch.circles.forEach((p, i) => { const own = mine(s, h); if (own === i ? s.warm[i] < MOVES : own < 0 && !s.heroes[s.by[i]]) add('warm', i, at(p), 82); });
      if (ready(s) && s.way < ch.right.length) ch.right.forEach((_, j) => add('way', j, front(X, s.way, j), 72)); if (s.way >= ch.right.length && !brave(s)) add('cool', 0, at(ch.rest), 96);
      if (!s.table) ch.sides.forEach((p, i) => { if (s.hold[i] === h.id) add('heave', i, at(p), 100); else if (!s.hold[i] && !s.hold.includes(h.id)) add('grip', i, at(p), 76); });
    }
    if (s.guard?.shield) { if (h.carry >= GIFT && h.carry < WORD) add('give', h.carry - GIFT, s.guard, 160); else ch.arena.bells.forEach((b, i) => { if (!s.guard.bells[i] && !held(s, GIFT + i, h)) add('bring', i, at(b), 90); }); }
    if (s.stage === 'duty') add('talk', 'shishi', s.guard, 190);
    if (late(s, 'hello') && !RULES.extraDone(s)) { if (h.carry >= WORD) ch.chests.forEach((o, i) => { if (!s.chest[i]) add('chest', i, foot(o.at, 34), 76); }); ch.stones.forEach((o, k) => { if (h.carry !== WORD + k && !held(s, WORD + k, h) && !ch.chests.some((c, i) => s.chest[i] && c.word === o.word)) add('word', k, at(o.at), 54); }); }
  },
  useful(s, c, ch, h) {
    switch (c.what) {
      case 'thing': case 'bring': return !h.carry; case 'put': return ch.things[h.carry - THING][3] === c.id; case 'way': return c.id === ch.right[s.way]; case 'heave': return nowThree(s) && !s.push[c.id]; case 'word': case 'chest': return false; default: return true;
    }
  },
  hitting: s => s.stage === 'guardian' && !s.guard.shield,
  use(ch, s, h, c, ev) {
    const p = { x: c.x, y: c.y, hero: h.id };
    if (c.what === 'sigil') { s.sig[c.id] = 1; ev.push({ t: 'sigil', i: c.id, ...p }); if (s.sig.every(Boolean)) { s.stage = 'hello'; ev.push({ t: 'hall', i: 3, x: ch.places.gate[0], y: ch.places.gate[1] }); } }
    if (c.what === 'talk') { if (c.id === 'shishi') ev.push({ t: 'ask', who: 'shishi', key: 'duty', hero: h.id }); else { s.stage = 'halls'; s.mili.mode = 'follow'; s.mili.by = h.id; ev.push({ t: 'talk', who: 'mili', key: 'mili1', hero: h.id }); } }
    if (c.what === 'thing') { h.carry = THING + c.id; ev.push({ t: 'thing', n: c.id, ...p }); }
    if (c.what === 'put') { const k = h.carry - THING, right = ch.things[k][3] === c.id; ev.push({ t: 'put', i: c.id, n: k, on: right, ...p }); if (right) { s.put[k] = 1; h.carry = 0; if (tidy(s)) ev.push({ t: 'hall', i: 0, x: c.x, y: c.y }); step3(ch, s, ev); } }
    if (c.what === 'warm') { s.by[c.id] = h.id; s.warm[c.id]++; ev.push({ t: 'warm', i: c.id, n: s.warm[c.id], on: ready(s), ...p }); }
    if (c.what === 'way') { const k = s.way, right = c.id === ch.right[k]; ev.push({ t: 'way', i: k, n: c.id, on: right, ...p }); if (right) s.way++; }
    if (c.what === 'cool') { s.cool++; ev.push({ t: 'cool', n: s.cool, ...p }); if (brave(s)) { ev.push({ t: 'hall', i: 1, x: c.x, y: c.y }); step3(ch, s, ev); } }
    if (c.what === 'grip') { s.hold[c.id] = h.id; s.beat = 0; s.push = [0, 0]; ev.push({ t: 'grip', i: c.id, ...p }); }
    if (c.what === 'heave') { if (nowThree(s)) { s.push[c.id] = 1; ev.push({ t: 'heave', i: c.id, on: true, ...p }); } else if (s.beat > .1) ev.push({ t: 'heave', i: c.id, on: false, ...p }); }
    if (c.what === 'bring') { h.carry = GIFT + c.id; ev.push({ t: 'bring', n: c.id, ...p }); }
    if (c.what === 'give') { h.carry = 0; ev.push({ t: 'give', n: c.id, ...p }); ring(s, { id: c.id, x: s.guard.x, y: s.guard.y }, ev); }
    if (c.what === 'word') { h.carry = WORD + c.id; ev.push({ t: 'word', n: c.id, ...p }); }
    if (c.what === 'chest') { const k = h.carry - WORD, right = ch.stones[k].word === ch.chests[c.id].word; ev.push({ t: 'lid', i: c.id, n: k, on: right, ...p }); if (right) { h.carry = 0; s.chest[c.id] = 1; if (s.chest.every(Boolean)) { ev.push({ t: 'found', x: c.x, y: c.y }); finish(s, ev, ch.id + '.m04'); } } }
  },
  answer(ch, s, c) {
    const ev = []; if (c !== ch.asks.duty.code || s.stage !== 'duty') return { right: false, ev };
    s.stage = 'clear'; s.open = true; s.warn = []; ev.push({ t: 'calmed', x: s.guard.x, y: s.guard.y }); finish(s, ev, ch.id + '.m03'); finish(s, ev, ch.id); return { right: true, ev };
  },
  strike: (ch, s, h, ev) => touch(ch, s, h, ev, askForHelp),
  tick(ch, s, heroes, dt, ev) {
    // a twin who has already been farther helps from the beginning: nobody stands behind a door that is still closed
    for (const h of heroes) { const to = s.stage === 'gate' && h.y < 1890 ? ch.start : !late(s, 'guardian') && h.y < 1040 ? ch.checkpoint : h.x > 1650 && h.y < 1862 && h.y > 1040 && (h.y > X.barY[0] ? 0 : h.y > X.barY[1] ? 1 : h.y > X.barY[2] ? 2 : 3) > s.way ? [1980, 1790] : null; if (to) { h.x = to[0] + (h.id === 'twin' ? 50 : 0); h.y = to[1]; h.dir = 'front'; h.inv = 1; h.warp = (h.warp | 0) + 1; } }
    s.by.forEach((b, i) => { if (b && !s.heroes[b]) { s.by[i] = null; if (!s.way) s.warm[i] = 0; } });
    // the stone table: both sides are held, somebody counts, and at three both lift. Alone, Mili takes the other side.
    if (s.stage === 'halls' && !s.table) {
      s.hold.forEach((id, i) => { const h = s.heroes[id]; if (id && (!h || dist(h, at(ch.sides[i])) > 118)) { s.hold[i] = null; s.push[i] = 0; s.beat = 0; } });
      const alone = heroes.length < 2, own = s.hold.findIndex(Boolean), full = own >= 0 && (alone || s.hold.every(Boolean));
      if (full) {
        const b = s.beat; s.beat += dt; [BEAT.one, BEAT.two, BEAT.three].forEach((t, i) => { if (b < t && s.beat >= t) ev.push({ t: 'count', n: i + 1, x: ch.table[0], y: ch.table[1] }); }); if (alone && s.beat >= BEAT.three) s.push[1 - own] = 1;
        if (s.push.every(Boolean)) { s.table = 1; s.hold = [null, null]; s.push = [0, 0]; s.beat = 0; ev.push({ t: 'hall', i: 2, x: ch.table[0], y: ch.table[1] }); step3(ch, s, ev); } else if (s.beat > BEAT.again) { s.beat = 0; s.push = [0, 0]; }
      } else s.beat = 0;
    }
    const m = s.mili; if (m.mode === 'follow') { const by = s.heroes[m.by] ?? heroes[0], side = !s.table && heroes.length < 2 ? s.hold.findIndex(Boolean) : -1;
      if (side >= 0) { const [x, y] = ch.sides[1 - side], d = Math.hypot(x - m.x, y - m.y); m.walk = d > 8; if (m.walk) { const v = Math.min(d, 330 * dt); m.left = x < m.x; m.x += ((x - m.x) / d) * v; m.y += ((y - m.y) / d) * v; } else m.left = side === 0; }
      else if (by) { m.by ??= by.id; if (dist(m, by) > 460) { m.x = by.x - 40; m.y = by.y + 6; } follow(s, m, dt); } }
    fight(ch, s, heroes, dt, ev, 'shishi1');
  },
  glide: (s, dt) => { if (s.beat > 0) s.beat += dt; },
  counts: s => (s.stage === 'gate' ? { a: sumOf(s.sig), b: 3 } : { a: count(s), b: 3 }),
  // the line at the top: what there is to do in the hall where this child stands
  told(s, t, h) {
    const i = h ? hallOf(h) : -1; if (i < 0 || doneHall(s, i)) return t('goal.halls', { a: count(s), b: 3 });
    return i === 0 ? t('goal.tidy', { a: sumOf(s.put), b: s.put.length }) : i === 2 ? t('goal.table') : !ready(s) ? t('goal.warm') : s.way < 3 ? t('goal.ways', { a: s.way, b: 3 }) : t('goal.cool');
  },
  goal(ch, s, h) {
    const n = rankOf(s, h);
    switch (s.stage) {
      case 'gate': { const list = ch.sockets.map((_, i) => i).filter(i => !s.sig[i]); return list.length ? foot(ch.sockets[list[n % list.length]], 40) : null; } case 'hello': return { x: s.mili.x + 60, y: s.mili.y + 30 };
      case 'halls': {
        if (!tidy(s)) { if (h.carry >= THING && h.carry < GIFT) return foot(ch.homes[ch.things[h.carry - THING][3]]); const list = ch.things.map((_, k) => k).filter(k => !s.put[k] && !held(s, THING + k, h)); if (list.length) { const [, x, y] = ch.things[list[n % list.length]]; return { x, y: y + 14 }; } }
        if (!brave(s)) { if (!ready(s)) { const own = mine(s, h); return at(ch.circles[own >= 0 ? own : ch.circles.findIndex((_, i) => !s.heroes[s.by[i]])] ?? ch.circles[0]); } return s.way < 3 ? front(X, s.way, ch.right[s.way]) : at(ch.rest); }
        if (!s.table) { const own = s.hold.indexOf(h.id), i = own >= 0 ? own : s.hold[n % 2] ? 1 - (n % 2) : n % 2; return at(ch.sides[i]); } return null;
      }
      case 'guardian': { const g = s.guard; if (!g.shield || (h.carry >= GIFT && h.carry < WORD)) return { x: g.x, y: g.y }; const i = g.bells.findIndex((b, k) => !b && !held(s, GIFT + k, h)); return i < 0 ? null : at(ch.arena.bells[i]); }
      case 'duty': return { x: s.guard.x, y: s.guard.y }; default: return at(ch.places.north);
    }
  },
  // the arrow shows the next hall, or the hall where the twin is waiting; inside a hall it shows nothing that would be an answer
  arrow(ch, s, h) {
    const mark = p => ({ ...at(p), signed: true });
    switch (s.stage) {
      case 'gate': { const k = ch.sockets.map((_, i) => i).filter(i => !s.sig[i]).sort((a, b) => dist(h, at(ch.sockets[a])) - dist(h, at(ch.sockets[b])))[0]; return k === undefined ? null : mark(ch.sockets[k]); } case 'hello': return { x: s.mili.x, y: s.mili.y };
      case 'halls': {
        const doors = [[690, 1660], [1730, 1776], [1200, 1330]], pal = Object.values(s.heroes).find(o => o !== h), waits = pal ? (!brave(s) && mine(s, pal) >= 0 && !ready(s) && mine(s, h) < 0 ? 1 : !s.table && s.hold.includes(pal.id) && !s.hold.includes(h.id) ? 2 : -1) : -1, i = hallOf(h), to = waits >= 0 ? waits : i >= 0 && !doneHall(s, i) ? i : [0, 1, 2].find(k => !doneHall(s, k)); if (to === undefined) return null; if (i !== to) return at(doors[to]);
        if (to === 1) return !ready(s) ? mark(ch.circles[mine(s, h) >= 0 ? mine(s, h) : s.heroes[s.by[0]] ? 1 : 0]) : s.way < 3 ? mark([X.wayX[1], X.barY[s.way]]) : mark(ch.rest); if (to === 2) return mark(ch.table); return h.carry >= THING && h.carry < GIFT ? mark([440, 1130]) : null;
      }
      case 'guardian': if (!s.guard.shield) return { x: s.guard.x, y: s.guard.y, signed: true }; if (h.carry >= GIFT && h.carry < WORD) return { x: s.guard.x, y: s.guard.y, signed: true }; return RULES.goal(ch, s, h); case 'duty': return { x: s.guard.x, y: s.guard.y, signed: true }; default: return null;
    }
  },
  extraAt(ch, s, h) { if (h?.carry >= WORD) return null; const c = ch.chests.findIndex((_, i) => !s.chest[i]); return c < 0 ? null : at(ch.chests[c].at); },
  clean(ch, v, s, { n, spot, who }) {
    const no = RULES.stages.indexOf(s.stage), num = (x, hi) => Math.round(n(x, 0, hi)); s.sig = flags(s.sig, v.sig); s.put = flags(s.put, v.put); s.chest = flags(s.chest, v.chest); s.way = num(v.way, 3); s.cool = num(v.cool, MOVES); s.table = v.table ? 1 : 0; s.by = [who(v.by?.[0]), who(v.by?.[1])]; if (s.by[0] && s.by[0] === s.by[1]) s.by[1] = null;
    s.warm = s.warm.map((_, i) => (s.by[i] ? num(v.warm?.[i], MOVES) : 0)); s.hold = [who(v.hold?.[0]), who(v.hold?.[1])]; if (s.hold[0] && s.hold[0] === s.hold[1]) s.hold[1] = null; s.push = flags(s.push, v.push); s.beat = n(v.beat, 0, BEAT.again);
    s.mili = { ...spot(v.mili), mode: no >= 2 ? 'follow' : 'wait', by: no >= 2 ? who(v.mili?.by) : null, walk: v.mili?.walk === true, left: v.mili?.left === true }; if (no < 2) [s.mili.x, s.mili.y] = ch.places.mili;
    if (no === 0 && s.sig.every(Boolean)) return false; if (no >= 1) s.sig.fill(1); if (no < 2) { s.put.fill(0); s.way = s.cool = s.table = 0; } if (s.way < 3) s.cool = 0; if (no === 2 && count(s) === 3) return false; if (no >= 3) { s.put.fill(1); s.way = 3; s.cool = MOVES; s.table = 1; } if (s.table || no !== 2) { s.hold = [null, null]; s.push = [0, 0]; s.beat = 0; }
    return !(no >= 3 && !v.guard);
  }
});
function askForHelp(ch, s, ev) { s.warn = []; s.guard.hit = 0; s.stage = 'duty'; s.guard.shield = false; s.guard.act = null; for (const h of Object.values(s.heroes)) if (h.carry >= GIFT && h.carry < WORD) h.carry = 0; ev.push({ t: 'talk', who: 'shishi', key: 'shishiAsk', hero: Object.keys(s.heroes)[0] }); }

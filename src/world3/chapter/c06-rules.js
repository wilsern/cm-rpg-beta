// The story of Chapter 6, Scarab Labyrinth: little scarabs spell two words, sun stones lie on, in or under things in two old
// classrooms, and Sunny gets her courage back. A wrong scarab or parcel costs nothing. There is no clock: the scarabs only stroll.
import { at, dist, finish, follow, fight, touch, ring, asleep } from './core.js';
export const SUN = 41, STROLL = 34;   // h.carry: 41 a stone for the plate in the west, 42 for the east
const sum = a => a.reduce((n, v) => n + v, 0), flags = (own, given) => own.map((_, i) => (given?.[i] ? 1 : 0)), held = (s, code, h) => Object.values(s.heroes).some(o => o !== h && o.carry === code), rankOf = (s, h) => Math.max(0, Object.values(s.heroes).indexOf(h));
export const letters = ch => ch.words.map(w => w.word).join(''), nextLetter = (ch, s) => letters(ch)[s.spell] ?? null, sleeping = (ch, s, k) => letters(ch).slice(0, s.spell).includes(ch.bugs[k][0]);
// a little scarab walks from one end to the other and back, always at the same time on both tablets
export function bug(ch, s, k) { const [, a, b, y] = ch.bugs[k], L = b - a, p = (s.t * STROLL + k * 97) % (2 * L); return { x: p < L ? a + p : b - (p - L), y, left: p >= L }; }
const inRoom = (o, h) => Math.abs(h.x - o.at[0]) < 300 && h.y < 1057, late = (s, stage) => RULES.stages.indexOf(s.stage) >= RULES.stages.indexOf(stage);
export const taken = (ch, s, r, k) => { const o = ch.rooms[r]; return o.asks.slice(0, s.room[r]).includes(k) || (o.asks[s.room[r]] === k && Object.values(s.heroes).some(h => h.carry === SUN + r)); };
// ---- the way through the labyrinth, corner by corner: only for the arrow
const cell = (ch, p) => ({ c: Math.max(0, Math.min(ch.grid.cols - 1, Math.floor((p.x - 100) / 200))), r: Math.max(0, Math.min(ch.grid.rows - 1, Math.floor((p.y - 690) / 183.33))) }), middle = ({ c, r }) => ({ x: 200 + 200 * c, y: Math.round(690 + 183.33 * r + 82) });
function open(ch, s, a, b) { const g = ch.grid; if (a.r === b.r) { const line = Math.max(a.c, b.c); return !g.V.some(([i, p, q]) => i === line && p <= a.r && a.r < q); } const line = Math.max(a.r, b.r); return !g.H.some(([j, p, q]) => j === line && p <= a.c && a.c < q) && !g.doors.some(([j, c, stage]) => j === line && c === a.c && !late(s, stage)); }
export function corner(ch, s, from, to) {
  const a = cell(ch, from), z = cell(ch, to), key = q => q.r * ch.grid.cols + q.c, back = new Map([[key(z), null]]), q = [z];
  for (let k = 0; k < q.length && !back.has(key(a)); k++) for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = { c: q[k].c + dc, r: q[k].r + dr }; if (n.c < 0 || n.r < 0 || n.c >= ch.grid.cols || n.r >= ch.grid.rows || back.has(key(n)) || !open(ch, s, q[k], n)) continue; back.set(key(n), q[k]); q.push(n); }
  if (!back.has(key(a))) return null; let w = back.get(key(a)); if (!w) return to; const dc = w.c - a.c, dr = w.r - a.r; for (;;) { const n = back.get(key(w)); if (!n) return to; if (n.c - w.c !== dc || n.r - w.r !== dr) return middle(w); w = n; }
}
export const RULES = Object.freeze({
  stages: ['hello', 'letters', 'rooms', 'guardian', 'courage', 'clear'], fields: ['spell', 'room', 'box', 'bean'], pal: 'bean',
  begin: ch => ({ stage: 'hello', spell: 0, room: ch.rooms.map(() => 0), box: ch.chests.map(() => 0), bean: { x: ch.start[0] - 60, y: ch.start[1] + 6, mode: 'follow', by: null, walk: false, left: false } }),
  rank: s => s.spell * 15 + sum(s.room) * 22 + Math.round(s.guard?.calm ?? 0),
  extraDone: s => s.box.every(Boolean), askDone: (s, kind) => !!s.box[Number(kind.slice(4)) - 1],
  chance(ch, s, h, add) {
    for (const f of ch.folk) add('talk', f.id, at(f.at), s.stage === 'hello' ? 112 : 64);
    if (s.stage === 'letters') ch.bugs.forEach((_, k) => { if (!sleeping(ch, s, k)) add('bug', k, bug(ch, s, k), 74); });
    if (s.stage === 'rooms') ch.rooms.forEach((o, r) => { if (s.room[r] >= o.asks.length) return; if (h.carry === SUN + r) add('put', r, at(o.plate), 66); o.things.forEach(([, , x], k) => { if (!taken(ch, s, r, k)) add('pick', r * 10 + k, { x, y: ch.row + 30 }, 66); }); });
    if (s.guard?.shield) ch.arena.bells.forEach((b, i) => { if (!s.guard.bells[i]) add('bell', i, at(b), 90); }); if (s.stage === 'courage') add('talk', 'sunny', s.guard, 190);
    if (s.stage !== 'hello') ch.chests.forEach((o, k) => { if (!s.box[k]) add('chest', k, at(o), 84); });
  },
  useful(s, c, ch, h) { switch (c.what) { case 'talk': return s.stage === 'hello' ? c.id === 'gigi' : c.id === 'sunny'; case 'bug': return ch.bugs[c.id][0] === nextLetter(ch, s); case 'pick': { const r = Math.floor(c.id / 10); return !(h.carry >= SUN) && ch.rooms[r].asks[s.room[r]] === c.id % 10; } case 'chest': return false; default: return true; } },
  hitting: s => s.stage === 'guardian' && !s.guard.shield,
  use(ch, s, h, c, ev) {
    const p = { x: c.x, y: c.y, hero: h.id };
    if (c.what === 'talk') { if (c.id === 'sunny') ev.push({ t: 'ask', who: 'sunny', key: 'courage', hero: h.id }); else { const first = s.stage === 'hello'; ev.push({ t: 'talk', who: c.id, key: first ? 'maze1' : 'gigiIdle', hero: h.id }); if (first) s.stage = 'letters'; } }
    if (c.what === 'bug') { const right = ch.bugs[c.id][0] === nextLetter(ch, s); ev.push({ t: 'bug', i: s.spell, n: c.id, on: right, ...p }); if (right) { s.spell++; let n = 0; ch.words.forEach((w, i) => { n += w.word.length; if (n === s.spell) ev.push({ t: 'word', i, x: ch.places.letters[0], y: ch.places.letters[1] - 40 }); }); if (s.spell >= letters(ch).length) { s.stage = 'rooms'; finish(s, ev, ch.id + '.m01'); ev.push({ t: 'talk', who: 'bean', key: 'rooms1', hero: h.id }); } } }
    if (c.what === 'pick') { const r = Math.floor(c.id / 10), k = c.id % 10, right = ch.rooms[r].asks[s.room[r]] === k; ev.push({ t: 'pick', i: r, n: k, on: right, ...p }); if (right) h.carry = SUN + r; }
    if (c.what === 'put') { h.carry = 0; s.room[c.id]++; ev.push({ t: 'stone', i: c.id, n: s.room[c.id], ...p }); if (ch.rooms.every((o, r) => s.room[r] >= o.asks.length)) { s.stage = 'guardian'; s.guard = asleep(ch); for (const o of Object.values(s.heroes)) o.carry = 0; finish(s, ev, ch.id + '.m02'); ev.push({ t: 'hint', key: 'sunny' }); } }
    if (c.what === 'bell') ring(s, c, ev);
    if (c.what === 'chest') ev.push({ t: 'ask', who: 'bean', key: 'door' + (c.id + 1), hero: h.id });
  },
  answer(ch, s, c) {
    const ev = [], no = { right: false, ev };
    if (c === ch.asks.courage.code) { if (s.stage !== 'courage') return no; s.stage = 'clear'; s.open = true; s.warn = []; ev.push({ t: 'calmed', x: s.guard.x, y: s.guard.y }); finish(s, ev, ch.id + '.m03'); finish(s, ev, ch.id); return { right: true, ev }; }
    const k = ch.chests.findIndex((_, i) => ch.asks['door' + (i + 1)].code === c); if (k < 0 || s.box[k]) return no; s.box[k] = 1; ev.push({ t: 'chest', x: ch.chests[k][0], y: ch.chests[k][1] }); if (s.box.every(Boolean)) finish(s, ev, ch.id + '.m04'); return { right: true, ev };
  },
  strike: (ch, s, h, ev) => touch(ch, s, h, ev, askForCourage),
  tick(ch, s, heroes, dt, ev) {
    // a twin who has been here before helps from the beginning: nobody stands behind a door that is still shut
    for (const h of heroes) { const out = !late(s, 'rooms') ? h.y < 1423 : s.stage === 'rooms' && h.y < 1057 && Math.abs(h.x - 1200) < 500; if (out) { const [x, y] = late(s, 'rooms') ? ch.checkpoint : ch.start; h.x = x + (h.id === 'twin' ? 36 : 0); h.y = y; h.dir = 'front'; h.inv = 1; h.warp = (h.warp | 0) + 1; } }
    if (s.stage === 'rooms') for (const h of heroes) { const r = ch.rooms.findIndex(o => inRoom(o, h)); if (r >= 0 && h.on !== r + 1 && s.room[r] < ch.rooms[r].asks.length) ev.push({ t: 'room', i: r, hero: h.id }); h.on = r + 1; }
    { const by = s.heroes[s.bean.by] ?? heroes[0]; if (by) { s.bean.by ??= by.id; if (dist(s.bean, by) > 460) { s.bean.x = by.x - 40; s.bean.y = by.y + 6; } follow(s, s.bean, dt); } }
    fight(ch, s, heroes, dt, ev, 'sunny1');
  },
  counts: (s, ch) => (s.stage === 'letters' ? { a: s.spell, b: letters(ch).length, w: ch.words[s.spell < ch.words[0].word.length ? 0 : 1].word } : { a: sum(s.room), b: 4 }),
  goal(ch, s, h) {
    switch (s.stage) {
      case 'hello': return at(ch.places.gigi); case 'letters': { const k = ch.bugs.findIndex(b => b[0] === nextLetter(ch, s)); return k < 0 ? null : bug(ch, s, k); }
      case 'rooms': { if (h?.carry >= SUN) return at(ch.rooms[h.carry - SUN].plate); const list = ch.rooms.map((o, r) => (s.room[r] < o.asks.length && !held(s, SUN + r, h) ? r : -1)).filter(r => r >= 0); if (!list.length) return null; const r = list[rankOf(s, h) % list.length], o = ch.rooms[r]; return { x: o.things[o.asks[s.room[r]]][2], y: ch.row + 46 }; }
      case 'guardian': { const g = s.guard; if (g.shield) return at(ch.arena.bells[g.bells.findIndex(b => !b)]); return { x: g.x, y: g.y }; } case 'courage': return { x: s.guard.x, y: s.guard.y }; default: return at(ch.places.north);
    }
  },
  // the arrow shows the next corner on the way, never the answer
  arrow(ch, s, h) {
    const way = p => corner(ch, s, h, at(p));
    switch (s.stage) {
      case 'hello': return at(ch.places.gigi); case 'letters': return false;
      case 'rooms': { if (h.carry >= SUN) return way(ch.rooms[h.carry - SUN].plate); const list = ch.rooms.map((o, r) => (s.room[r] < o.asks.length ? r : -1)).filter(r => r >= 0), here = list.find(r => inRoom(ch.rooms[r], h)); return here !== undefined ? false : list.length ? way(ch.rooms[list[rankOf(s, h) % list.length]].at) : null; }
      case 'guardian': return s.guard.shield ? null : way([s.guard.x, s.guard.y]); case 'courage': return { x: s.guard.x, y: s.guard.y, signed: true }; default: return h.y < 1057 ? at(ch.places.north) : way(ch.places.north);
    }
  },
  extraAt(ch, s, h) { const k = ch.chests.map((o, i) => [i, s.box[i] ? 1e9 : dist(h, at(o))]).sort((a, b) => a[1] - b[1])[0]; return k[1] < 1e9 ? corner(ch, s, h, at(ch.chests[k[0]])) : null; },
  clean(ch, v, s, { n, spot, who }) {
    s.spell = Math.round(n(v.spell, 0, letters(ch).length)); s.room = s.room.map((_, r) => Math.round(n(v.room?.[r], 0, ch.rooms[r].asks.length))); s.box = flags(s.box, v.box);
    s.bean = { ...spot(v.bean), mode: 'follow', by: who(v.bean?.by), walk: v.bean?.walk === true, left: v.bean?.left === true };
    const no = RULES.stages.indexOf(s.stage), all = ch.rooms.every((o, r) => s.room[r] >= o.asks.length); if ((s.stage === 'letters' && s.spell >= letters(ch).length) || (s.stage === 'rooms' && all)) return false; if (no >= 2) s.spell = letters(ch).length; if (no >= 3) s.room = ch.rooms.map(o => o.asks.length); return !(no >= 3 && !v.guard);
  }
});
function askForCourage(ch, s, ev) { s.warn = []; s.guard.hit = 0; s.stage = 'courage'; s.guard.shield = false; s.guard.act = null; ev.push({ t: 'talk', who: 'sunny', key: 'sunnyAsk', hero: Object.keys(s.heroes)[0] }); }

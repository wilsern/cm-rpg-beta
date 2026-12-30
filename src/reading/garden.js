// 汉字花园: the rules of the character garden. They belong to no world and know no screen, no storage and no clock: the day is handed in.
// Every child has her own record (`w3.read.zh`); the letters and words of a unit grow by the same rules (units.js). Nothing here compares children, counts seconds or takes anything away.
//
//   a plant   0 not met yet · 1 seed (waits for water) · 2 sprout (once right) · 3 flower (right on two days, in two ways) · 4 tree (still known after a month)
//   record    { chars: { k002: [plant, step, day it comes back, times missed in a row] }, today: {…}, pace }
//   a word comes back after 1, 3, 7, 14 and 30 days; missed, it comes back tomorrow and climbs again from the step before
export const GAPS = Object.freeze([1, 3, 7, 14, 30]), CHECK = 12, REVIEW = 30, WAIT = 15, PACE = Object.freeze({ min: 5, start: 8, max: 15 }), REST = 60;
export const SEED = 1, SPROUT = 2, FLOWER = 3, TREE = 4;
const int = (v, a, b) => (Number.isSafeInteger(v) && v >= a && v <= b ? v : null), obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
// the day as a number, by the clock of the tablet: a new day begins at midnight at home, not in Greenwich
export const dayNo = ms => { const d = new Date(ms); return Math.floor((ms - d.getTimezoneOffset() * 60000) / 864e5); };
const fresh = day => ({ day, checked: 0, learned: 0, watered: 0, right: 0, missed: 0, secs: 0 });

// Any save in, a complete record out. Characters of a later pack stay as they are, so going back a version loses nothing.
export function clean(raw) {
  const r = obj(raw), chars = {}; for (const [id, v] of Object.entries(obj(r.chars))) { if (!/^[a-z][a-z0-9]{0,11}$/.test(id) || !Array.isArray(v)) continue; const plant = int(v[0], 1, 4); if (plant) chars[id] = [plant, int(v[1], 0, 6) ?? 0, int(v[2], 0, 99999) ?? 0, int(v[3], 0, 99) ?? 0]; }
  const t = obj(r.today), today = int(t.day, 0, 99999) ? { ...fresh(t.day), ...Object.fromEntries(['checked', 'learned', 'watered', 'right', 'missed', 'secs'].map(k => [k, int(t[k], 0, 99999) ?? 0])) } : null;
  const days = (Array.isArray(r.days) ? r.days : []).filter(d => Array.isArray(d) && d.length === 6 && d.every(n => int(n, 0, 99999) != null)).slice(-60);
  return { ...r, chars, today, days, pace: int(r.pace, PACE.min, PACE.max) ?? PACE.start };
}
// A new day: yesterday goes into the diary, and the number of new characters follows how it went.
export function begin(rec, day) {
  const r = clean(rec), t = r.today; if (t && t.day >= day) return r; if (!t) return { ...r, today: fresh(day) };
  const n = t.right + t.missed, share = n ? t.right / n : null, pace = n < 6 ? r.pace : share < .6 ? PACE.min : share < .75 ? Math.max(PACE.min, r.pace - 1) : share >= .9 ? Math.min(PACE.max, r.pace + 1) : r.pace;
  return { ...r, pace, today: fresh(day), days: [...r.days, [t.day, Math.min(999, Math.round(t.secs / 60)), t.right, t.missed, t.checked, t.learned]].slice(-60) };
}
export const plantOf = (r, id) => r.chars[id]?.[0] ?? 0;
export const count = (r, ids) => ids.reduce((n, id) => { n[plantOf(r, id)]++; return n; }, [0, 0, 0, 0, 0]);
const place = pack => new Map(pack.order.map((id, i) => [id, i]));

// What is waiting today. What is due always comes before anything new, the most important first; the rest waits its turn.
// While more than fifteen would be left for another day, nothing new is begun: with 520 characters the pile would grow and grow. With these numbers
// a child has met all of them after twelve to fourteen weeks, and hardly anything waits longer than a day (tests/garden.test.mjs).
export function plan(rec, pack, day) {
  const r = begin(rec, day), at = place(pack), known = pack.order.filter(id => r.chars[id]);
  const all = known.filter(id => plantOf(r, id) >= SPROUT && r.chars[id][2] <= day).sort((a, b) => plantOf(r, a) - plantOf(r, b) || r.chars[a][2] - r.chars[b][2] || at.get(a) - at.get(b));
  const water = all.slice(0, Math.max(0, REVIEW - r.today.watered)), left = pack.order.filter(id => !r.chars[id]), calm = all.length - water.length <= WAIT, check = calm ? Math.min(left.length, Math.max(0, CHECK - r.today.checked)) : 0;
  const seeds = known.filter(id => plantOf(r, id) === SEED).sort((a, b) => at.get(a) - at.get(b)), plant = calm ? seeds.slice(0, Math.max(0, r.pace - r.today.learned)) : [];
  return { rec: r, water, check, plant, unseen: left.length, seeds: seeds.length, later: all.length - water.length };
}
// The next character of the check-up. After two in a row she did not know, an easy one follows: nobody stands before a wall.
export function nextCheck(rec, pack, row = 0) {
  const left = pack.order.filter(id => !rec.chars[id]); if (!left.length) return null;
  return row >= 2 ? left.reduce((a, b) => (pack.chars[b].n < pack.chars[a].n ? b : a)) : left[0];
}
const put = (r, id, v, more) => ({ ...r, chars: { ...r.chars, [id]: v }, today: { ...r.today, ...Object.fromEntries(Object.entries(more).map(([k, n]) => [k, r.today[k] + n])) } });
// The check-up: once right is not proof yet (one of four can be luck), so it is asked again tomorrow in another way.
export function checked(rec, id, ok, day) { const r = begin(rec, day); if (r.chars[id]) return r; return put(r, id, ok ? [SPROUT, 2, day + 1, 0] : [SEED, 0, day, 0], { checked: 1, ...(ok ? { right: 1 } : {}) }); }
// A seed was planted: the card was seen and the character found twice. Whoever needed a second look meets it again one step lower.
export function planted(rec, id, ok, day) { const r = begin(rec, day); if (plantOf(r, id) !== SEED) return r; return put(r, id, [SPROUT, ok ? 1 : 0, day + 1, 0], { learned: 1, [ok ? 'right' : 'missed']: 1 }); }
// How one thing grows when it was asked again: [plant, step, day it comes back, missed in a row]. Characters, letters and the words of the
// Vocabulary Book all follow this one rule. `helped`: she listened or looked at the card first; that is no mistake, but no proof either.
export function grow(o, ok, day, helped = false) {
  if (ok && helped) return [o[0], o[1], day + 1, 0];
  if (!ok) { const miss = o[3] + 1, plant = o[0] === TREE ? FLOWER : miss >= 3 ? SEED : o[0]; return plant === SEED ? [SEED, 0, day, 0] : [plant, Math.max(0, Math.min(o[1], GAPS.length) - 1), day + 1, miss]; }
  const step = Math.min(GAPS.length + 1, o[1] + 1), plant = step > GAPS.length ? TREE : step >= 2 ? Math.max(o[0], FLOWER) : o[0]; return [plant, step, day + (plant === TREE && step > GAPS.length ? REST : GAPS[step - 1]), 0];
}
// A plant was watered.
export function watered(rec, id, ok, day, helped = false) { const r = begin(rec, day), o = r.chars[id]; if (!o || o[0] < SPROUT || o[2] > day) return r; return put(r, id, grow(o, ok, day, helped), { watered: 1, ...(ok && helped ? {} : { [ok ? 'right' : 'missed']: 1 }) }); }
// When things come back: how many wait on each of the next days. More than `most` on one day move on to the day after, as they do in the garden.
export function ahead(list, day, most = REVIEW, days = 7) { const n = Array(days).fill(0); for (const d of list) if (d < day + days) n[Math.max(0, d - day)]++; for (let i = 0; i < days - 1; i++) if (n[i] > most) { n[i + 1] += n[i] - most; n[i] = most; } return n; }
export const spent = (rec, secs, day) => { const r = begin(rec, day); return { ...r, today: { ...r.today, secs: Math.min(99999, r.today.secs + Math.max(0, Math.min(120, Math.round(secs)))) } }; };

// ---- exercises. Each one is made from the pack; none says anything about the answer.
//   hear  the character is said, then a word with it: find it among four characters
//   word  a word is said: find the written word
//   pic   the character stands there silently: find its picture (only where a picture says exactly that)
const shuffle = (a, rand) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const plain = p => p.normalize('NFD').replace(/[\u0300\u0301\u0304\u030c]/g, '').normalize('NFC');
// Two right answers on two days are two different exercises: the check-up asks with "hear", the day after with "word".
export const kindFor = (e, step) => (e.clear ? ['hear', 'pic', 'word', 'pic', 'hear', 'pic', 'word'] : ['hear', 'hear', 'word', 'hear', 'word', 'hear', 'word'])[Math.min(6, step)];
export function exercise(pack, id, kind, rand = Math.random, near = null) {
  const e = pack.chars[id], all = pack.order.filter(o => o !== id), at = all.length, two = e.w.filter(w => [...w[0]].length === 2), some = two.length ? two : e.w, word = (kind === 'word' ? some[Math.floor(rand() * some.length)] : e.w[0]) ?? null; let pool;
  if (kind === 'word') { if (!word) return exercise(pack, id, 'hear', rand, near); const seen = new Set([word[0]]); pool = shuffle(all, rand).flatMap(o => shuffle(pack.chars[o].w, rand)).filter(w => w && [...w[0]].length === [...word[0]].length && ![...w[0]].some(c => word[0].includes(c)) && !seen.has(w[0]) && seen.add(w[0])); { const used = new Set(); pool = pool.filter(w => ![...w[0]].some(c => used.has(c)) && [...w[0]].forEach(c => used.add(c)) === undefined).slice(0, 3); } return { id, kind, word, say: [word[0]], choices: shuffle([word, ...pool].map(w => w[0]), rand), answer: word[0] }; }
  if (kind === 'pic') { const pics = new Set([e.pic]); pool = shuffle(all, rand).filter(o => pack.chars[o].clear && !pics.has(pack.chars[o].pic) && pics.add(pack.chars[o].pic)).slice(0, 3); return { id, kind, show: e.c, say: [], choices: shuffle([e.pic, ...pool.map(o => pack.chars[o].pic)], rand), answer: e.pic }; }
  // never a character that sounds the same, and never one the child hears in the word
  const heard = e.w.map(w => w[0]).join(''), ok = o => { const c = pack.chars[o]; return plain(c.p) !== plain(e.p) && !(c.p2 ?? []).some?.(p => plain(String(p)) === plain(e.p)) && !heard.includes(c.c); }, mine = (near ? near.filter(o => o !== id) : []).filter(ok);
  pool = [...shuffle(mine, rand).slice(0, 1), ...shuffle(all.filter(o => ok(o) && Math.abs(pack.chars[o].n - e.n) <= 4), rand)]; pool = [...new Set(pool)].slice(0, 3); if (pool.length < 3) pool = [...new Set([...pool, ...shuffle(all.filter(ok), rand)])].slice(0, 3);
  return { id, kind: 'hear', say: [e.c, ...(word ? [word[0]] : [])], choices: shuffle([e.c, ...pool.map(o => pack.chars[o].c)], rand), answer: e.c, of: at };
}

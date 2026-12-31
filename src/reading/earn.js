// 阅读赚金币 · Read & Earn: what a child gets for reading. Rules only: no screen, no storage, no clock (approved by the owner on 28 December 2026).
// She earns for finishing her daily reading, never for speed and never for the number of right answers. Every reward has a name, and a name is
// paid once for ever: the save looks for it, and the database of the family takes each name once (cloud/migrations/0014).
//   read:2027-01-03:zh    her reading of that day in one language           read:2027-01-03:all   all three languages on one day
//   readunit:zh1          a unit known: every letter or word is a flower     readstep:80           40 more characters of the kindergarten list kept
//   readbook:ms1          a storybook read alone
// What is finished every day pays at most 20 stars; the others are paid once in a lifetime.
import { clean, begin, plantOf, count, FLOWER, TREE } from './garden.js'; import { clean as cleanBook } from './book.js';
export const PAY = Object.freeze({ read: 5, readall: 5, readunit: 25, readstep: 20, readbook: 10 });   // as many stars as gold; the table star_rule holds the same numbers
export const LANGS = Object.freeze(['zh', 'ms', 'en']), PARTS = Object.freeze({ zh: ['zh', 'py'], ms: ['ms'], en: ['en'] }), ENOUGH = 5, STEP = 40, KINDER = 480, DAILY = PAY.read * 3 + PAY.readall;
export const kindOf = name => (name.startsWith('read:') ? (name.endsWith(':all') ? 'readall' : 'read') : name.split(':')[0]);
export const isReading = name => typeof name === 'string' && /^(read:\d{4}-\d{2}-\d{2}:(zh|ms|en|all)|readunit:(zh|ms|en)\d{1,2}|readstep:\d{2,3}|readbook:(zh|ms|en)\d{1,2})$/.test(name);
// the day as it stands in the name: 20819 -> 2027-01-01
export const dateOf = day => new Date(day * 864e5).toISOString().slice(0, 10);

// ---- the games and the storybooks have one small record: { today: { day, zh, ms, en }, shop: { buku: 2 }, brew: { cat: 1 }, story: { zh1: [heard on day, read alone on day] } }
const int = (v, a, b) => (Number.isSafeInteger(v) && v >= a && v <= b ? v : null), obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const list = v => Object.fromEntries(Object.entries(obj(v)).filter(([k, n]) => /^[a-zA-Z]{1,16}$/.test(k) && int(n, 1, 999)).slice(0, 200));
export function cleanPlay(raw) {
  const r = obj(raw), t = obj(r.today), story = {}; for (const [k, v] of Object.entries(obj(r.story))) if (/^(zh|ms|en)\d{1,2}$/.test(k) && Array.isArray(v)) story[k] = [int(v[0], 0, 99999) ?? 0, int(v[1], 0, 99999) ?? 0];
  return { ...r, today: int(t.day, 0, 99999) != null ? { day: t.day, zh: int(t.zh, 0, 999) ?? 0, ms: int(t.ms, 0, 999) ?? 0, en: int(t.en, 0, 999) ?? 0 } : null, shop: list(r.shop), brew: list(r.brew), story };
}
// Something was read in a game or on a page of a storybook.
export function played(rec, l, day, n = 1) { const r = cleanPlay(rec), t = r.today?.day === day ? r.today : { day, zh: 0, ms: 0, en: 0 }; return { ...r, today: { ...t, [l]: Math.min(999, t[l] + n) } }; }
export const solved = (rec, game, word) => { const r = cleanPlay(rec); return { ...r, [game]: { ...r[game], [word]: Math.min(999, (r[game][word] ?? 0) + 1) } }; };
export const turned = (rec, id, alone, day) => { const r = cleanPlay(rec), o = r.story[id] ?? [0, 0]; return { ...r, story: { ...r.story, [id]: alone ? [o[0], o[1] || day] : [o[0] || day, o[1]] } }; };

// How much she has read today in one language: every exercise counts, right or wrong. A new character or letter is two of them.
export function readToday(read, l, day) {
  const parts = PARTS[l].reduce((n, k) => { const t = begin(clean(obj(read)[k]), day).today; return n + 2 * t.learned + t.watered + t.checked; }, 0), of = t => (t?.day === day ? t[l] : 0);
  return parts + of(cleanBook(obj(read).words).today) + of(cleanPlay(obj(read).play).today);
}
// The three tasks of today. A language is finished when nothing waits in it any more and she has read at least a little: one single word is no reading.
export function board(read, day, waits) {
  const langs = Object.fromEntries(LANGS.map(l => { const n = readToday(read, l, day), open = !!waits[l]; return [l, { read: n, waits: open, done: !open && n >= ENOUGH, more: open ? 0 : Math.max(0, ENOUGH - n) }]; })); return { langs, all: LANGS.every(l => langs[l].done) };
}
const unitKnown = (rec, unit) => { const r = clean(rec), ids = unit.stations.flatMap(s => s[1].split(' ')); return ids.length > 0 && ids.every(id => plantOf(r, id) >= FLOWER); };
export const kept = (read, order) => count(clean(obj(read).zh), order.filter(id => +id.slice(1) <= KINDER))[TREE];
// Everything she has earned up to now, by name. What has been paid already is sorted out by the save.
export function earned(read, { day, waits, units = null, order = [], books = [] }) {
  const b = board(read, day, waits), d = dateOf(day), out = LANGS.filter(l => b.langs[l].done).map(l => `read:${d}:${l}`); if (b.all) out.push(`read:${d}:all`);
  if (units) for (const [k, l] of [['py', 'zh'], ['ms', 'ms'], ['en', 'en']]) if (units[l] && unitKnown(obj(read)[k], units[l])) out.push('readunit:' + units[l].id);
  const n = kept(read, order); for (let s = STEP; s <= Math.min(n, KINDER); s += STEP) out.push('readstep:' + s);
  const story = cleanPlay(obj(read).play).story; for (const id of books) if (story[id]?.[1]) out.push('readbook:' + id); return out;
}

// ---- badges. Nothing here is stored: they are worked out from what the save proves, so none can be lost and none can be bought.
//   three reading badges, one for each language: Bronze the first unit, Silver half of the units, Gold all units, Diamond all units and all their storybooks read alone
//   four trophies: 120, 240, 360 and 480 characters of the kindergarten list kept
export const TROPHIES = Object.freeze([120, 240, 360, 480]);
export function badge(l, paid, total) {
  const n = [...paid].filter(s => s.startsWith('readunit:' + l)).length, books = [...paid].filter(s => s.startsWith('readbook:' + l)).length, half = Math.max(2, Math.ceil(total / 2)), level = n >= total ? (books >= total ? 4 : 3) : n >= half ? 2 : n ? 1 : 0; return { lang: l, level, have: n, of: total, books };
}
export const trophies = n => TROPHIES.map(k => ({ at: k, done: n >= k }));

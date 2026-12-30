// A unit of the Reading Academy (拼音 · Huruf dan bunyi · Letters and sounds): the rules. Like garden.js they know no screen, no storage and no
// clock, and the plants grow by the very same rules, so a letter comes back after 1, 3, 7, 14 and 30 days like a character.
//   a unit     { id, lang, who, stations: [[name, 'item item …']], items: { id: { k: kind of thing, c: what stands there, … } } }
//   a record   the one of garden.js, with `fin`: the day a station was last finished. One new station a day, so nobody rushes through.
import { begin, clean, plantOf, count, SEED, SPROUT } from './garden.js';
export const AGAIN = 10;   // what is due today, at most
export const idsOf = (unit, n) => unit.stations[n][1].split(' '), all = unit => unit.stations.flatMap((_, n) => idsOf(unit, n));
export const cleanUnit = raw => { const r = clean(raw); return Number.isSafeInteger(r.fin) && r.fin >= 0 && r.fin <= 99999 ? r : (({ fin, ...rest }) => rest)(r); };
const grown = (r, id) => plantOf(r, id) >= SPROUT;
export const stationDone = (r, unit, n) => idsOf(unit, n).every(id => grown(r, id));
// What is waiting today: first what has to come back, then the next station (or the rest of one that was left in the middle).
export function unitPlan(rec, unit, day, { full = false } = {}) {
  const r = begin(cleanUnit(rec), day), place = new Map(all(unit).map((id, i) => [id, i])), due = [...place.keys()].filter(id => grown(r, id) && r.chars[id][2] <= day).sort((a, b) => plantOf(r, a) - plantOf(r, b) || r.chars[a][2] - r.chars[b][2] || place.get(a) - place.get(b));
  const water = due.slice(0, Math.max(0, AGAIN - r.today.watered)), n = unit.stations.findIndex((_, i) => !stationDone(r, unit, i)), open = n >= 0 && !(r.fin === day) && !full, items = open ? idsOf(unit, n).filter(id => !grown(r, id)) : [];
  return { rec: r, water, station: open ? n : null, items, next: n < 0 ? null : n, any: water.length > 0 || items.length > 0, stations: unit.stations.filter((_, i) => stationDone(r, unit, i)).length, met: all(unit).filter(id => plantOf(r, id)).length, count: count(r, all(unit)) };
}
export const met = (rec, id, day) => { const r = begin(cleanUnit(rec), day); return plantOf(r, id) ? r : { ...r, chars: { ...r.chars, [id]: [SEED, 0, day, 0] } }; };
export const finished = (rec, unit, n, day) => { const r = begin(cleanUnit(rec), day); return stationDone(r, unit, n) ? { ...r, fin: day } : r; };

// ---- exercises: { id, kind, show, say, choices: [{ t: text } | { p: picture }], answer: number of the right one, after: what is said when it is solved }
//   hear   a sound is heard: find the letter             tone   a syllable is heard: find it with the right tone
//   syl    a syllable is heard: find it written          spell  a picture and its word: how is it written in pinyin?
//   first  a picture and its word: the first letter      pic    the letter stands there silently: which picture begins with it?
//   big    the capital letter: find the small one        build  sounds one after the other: find the word (only dots light up)
//   word   a word is heard: find it written              read   the word stands there silently: find its picture
const ORDER = { fin: ['hear', 'any', 'hear', 'any'], tone: ['tone', 'tone', 'tone'], ini: ['hear', 'syl', 'syl', 'spell', 'hear', 'read'], let: ['first', 'pic', 'big', 'first', 'pic', 'big'], snd: ['hear', 'pic', 'first', 'big', 'hear', 'pic'], cvc: ['build', 'word', 'read', 'word', 'read', 'build'] };
const SILENT = new Set(['pic', 'big', 'read']);   // right without a sound: she has read it herself
export const silent = kind => SILENT.has(kind);
const shuffle = (a, rand) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }, one = (a, rand) => a[Math.floor(rand() * a.length)];
const pictured = it => (it.w ?? []).filter(w => w[1]);
export function kindOf(unit, id, step) { const it = unit.items[id], L = ORDER[it.k], k = L[step % L.length]; if ((k === 'read' || k === 'spell') && !pictured(it).length) return it.k === 'cvc' ? 'word' : 'syl'; return k; }
export function ask(unit, id, kind, rand = Math.random, near = null) {
  const it = unit.items[id], ids = all(unit), out = (right, wrong, more) => { const list = shuffle([right, ...wrong.slice(0, 3)], rand); return { id, kind, show: null, say: [], after: [], ...more, choices: list, answer: list.indexOf(right) }; };
  // the letters or words of the same sort: first those of today, then those of the stations before, then of the next ones; never one that can sound the same (`no`)
  const like = ids.filter(o => o !== id && unit.items[o].k === it.k && unit.items[o].c !== it.c && !(it.no ?? []).includes(unit.items[o].c)), mine = near ? like.filter(o => near.includes(o)) : [], here = ids.indexOf(id), before = like.filter(o => ids.indexOf(o) < here), others = [...new Set([...shuffle(mine, rand), ...shuffle(before, rand), ...like])], seen = new Set([it.c]), letters = others.map(o => unit.items[o].c).filter(c => !seen.has(c) && seen.add(c)).map(t => ({ t }));
  const pics = (fits, mainOf = o => pictured(unit.items[o])) => { const used = new Set(pictured(it).map(w => w[1])); return shuffle(ids.filter(o => o !== id && unit.items[o].c !== it.c).flatMap(mainOf), rand).filter(w => fits(w) && !(it.not ?? []).includes(w[1]) && !used.has(w[1]) && used.add(w[1])).map(w => ({ p: w[1] })); };
  const w = pictured(it).length ? one(pictured(it), rand) : it.w?.[0];
  switch (kind) {
    case 'hear': return out({ t: it.c }, letters, { say: it.s, after: it.s });
    case 'any': { const s = one(it.r.slice(1), rand); return out({ t: it.c }, letters, { say: [s[1]], after: it.s }); }   // the same final in another tone
    case 'tone': { const f = one(unit.tones, rand), n = it.t - 1; return out({ t: f[n] }, f.filter((_, i) => i !== n).map(t => ({ t })), { say: [f[n]], after: [f[n]] }); }
    case 'syl': { const v = one(it.v, rand), i = it.v.indexOf(v), same = o => { const u = unit.items[o], k = u.v?.indexOf(v) ?? -1; return k >= 0 ? [u.r[k][0]] : []; }, own = it.r.filter((_, k) => k !== i).map(r => r[0]), s = it.r[i], a = others.flatMap(same).filter(t => t !== s[0]), L = [...a.slice(0, 2), ...shuffle(own, rand), ...a.slice(2)].filter((t, k, z) => z.indexOf(t) === k); return out({ t: s[0] }, L.map(t => ({ t })), { say: [s[1]], after: [s[1]] }); }
    case 'spell': case 'first': { const right = kind === 'first' ? it.c : w[2], L = kind === 'first' ? letters : shuffle(ids.flatMap(o => (o === id ? [] : pictured(unit.items[o]))).map(x => x[2]), rand).filter((t, k, z) => t && t !== right && z.indexOf(t) === k).map(t => ({ t })); return out({ t: right }, L, { show: { p: w[1] }, say: kind === 'first' ? [w[0]] : [w[2]], after: [w[2] ?? w[0]] }); }
    case 'pic': return out({ p: w[1] }, pics(x => !x[0].startsWith(it.c)), { show: { t: it.c }, after: [w[0]] });
    case 'big': return out({ t: it.c }, letters, { show: { t: it.big }, after: it.s ?? [w[0]] });
    case 'build': return out({ t: it.c }, letters, { show: { parts: it.p }, say: it.s, after: [it.c] });
    case 'word': return out({ t: it.c }, letters, { say: [it.c], after: [it.c] });
    case 'read': return out({ p: w[1] }, pics(x => x[1] !== w[1]), { show: { t: w[2] ?? it.c }, after: [w[2] ?? w[0]] });
    default: throw new Error(kind);
  }
}
// everything that can be heard in a unit, so the build can check that a recording is there
export const sounds = unit => [...new Set(Object.values(unit.items).flatMap(it => [...(it.s ?? []), ...(it.r ?? []).map(r => r[1]), ...(it.w ?? []).map(w => w[2] ?? w[0]), ...(it.l && !it.quiet ? [it.l] : [])]).concat((unit.tones ?? []).flat()))];

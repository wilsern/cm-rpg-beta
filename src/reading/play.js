// The mini-games of the Reading Academy. Rules only: no screen, no storage, no clock. They use the words and the record of the garden, of the units and of the
// Vocabulary Book, so a game is real practice. No countdown, no lost life, no prize for the number of right answers.
//   pairs   图文配对 · join the words with their pictures (all three languages; the words stand there silently)
//   shop    Kedai suku kata · build buku from bu and ku (Malay)            brew   Coco's sound potion · pour c, a, t until the word sounds (English)
import { clean, plantOf, SPROUT, FLOWER } from './garden.js'; import { clean as cleanBook, clear } from './book.js'; import { noteOf } from './engine.js'; import { cleanPlay } from './earn.js';
const shuffle = (a, rand) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
// pictures that could be taken for each other never lie on one table
const TWINS = [['pen', 'pencil', 'ink'], ['water', 'pond', 'milk', 'juice', 'cup', 'tap'], ['book', 'openbook', 'map'], ['house', 'school', 'tent', 'door'], ['plant', 'sprout', 'flower', 'tree', 'greens'], ['family', 'father', 'mother', 'grandpa', 'grandma', 'baby', 'mouth', 'eye', 'ear', 'tooth'], ['air', 'cloud', 'kite'], ['cat', 'dog', 'rabbit'], ['duck', 'goose', 'chick', 'bird'], ['bag', 'bucket', 'basket', 'bin'], ['stone', 'mountain'], ['hand', 'foot'], ['tincan', 'cup', 'bucket'], ['sun', 'fire', 'lamp'], ['car', 'van', 'toycar'], ['mat', 'towel'], ['ball', 'yoyo', 'balloon']];
export const alike = (a, b) => a === b || a.split('-').includes(b) || b.split('-').includes(a) || TWINS.some(t => t.includes(a) && t.includes(b));
export const PAIRS = 4, ROUNDS = 3;

// ---- picture pairs
// The words a child can be asked for, the most useful first: what is due today, then what is still growing, then what she knows, then easy ones she will meet.
//   { key, pic, from: 'garden' | 'book' | 'unit', id, due }
export function pairPool(l, { read, day, pack = null, units = null, help = null, sound = () => true }) {
  const r = read ?? {}, out = [], seen = new Set(), add = (key, pic, from, id, plant, due) => { if (!pic || seen.has(key) || !sound(key, l)) return; seen.add(key); out.push({ key, pic, from, id, due: !!due, rank: due ? 0 : plant >= SPROUT && plant < FLOWER ? 1 : plant >= FLOWER ? 2 : 3 }); };
  if (help) { const b = cleanBook(r.words)[l].book; for (const [k, o] of Object.entries(b)) if (clear(help, l, k)) add(k, noteOf(help, l, k)?.pic, 'book', k, o[0], o[2] <= day); }
  if (l === 'zh' && pack) { const g = clean(r.zh); for (const id of pack.order) { const e = pack.chars[id], p = plantOf(g, id); if (e.clear) add(e.c, e.pic, 'garden', id, p, p >= SPROUT && g.chars[id][2] <= day); } }
  if (l !== 'zh' && units?.[l]) { const u = units[l], g = clean(r[l]); for (const [, ids] of u.stations) for (const id of ids.split(' ')) for (const w of u.items[id].w ?? []) add(w[2] ?? w[0], w[1], 'unit', id, plantOf(g, id), false); }
  // easy ones first among those she has not met yet: the list is already in that order
  return out.map((w, i) => ({ ...w, i })).sort((a, b) => a.rank - b.rank || a.i - b.i);
}
// Four words with four pictures that nobody can mix up. Within the same rank they come in any order, so every game is another one.
export function deal(pool, rand = Math.random, used = new Set(), n = PAIRS) {
  const near = pool.filter(w => w.rank < 3), few = near.length >= n ? near : pool.slice(0, Math.max(n * 3, near.length + n * 2)), mixed = [0, 1, 2, 3].flatMap(k => shuffle(few.filter(w => w.rank === k), rand)), out = [];
  for (const again of [false, true]) for (const w of mixed) { if (out.length === n) break; if (out.includes(w) || (!again && used.has(w.key)) || out.some(o => alike(o.pic, w.pic) || o.key.includes(w.key) || w.key.includes(o.key))) continue; out.push(w); }
  return { words: shuffle(out, rand), pictures: shuffle(out, rand) };
}

// ---- building words: syllables in Malay, sounds in English
// [word, its parts, its picture]. The first shelf has only open syllables (KV + KV), the second also closed ones and vowels, the third three syllables.
const W = s => s.split(' ').map(x => { const [parts, pic] = x.split('='); return { key: parts.replace(/-/g, ''), parts: parts.split('-'), pic }; });
export const SHELVES = Object.freeze([W('bu-ku=book bo-la=ball to-pi=hat ma-ta=eye ka-ki=foot me-ja=table ro-ti=bread su-su=milk ba-tu=stone gi-gi=tooth na-si=rice da-du=dice'), W('i-kan=fish a-pi=fire u-bat=medicine i-tik=duck lam-pu=lamp pin-tu=door kun-ci=key ru-mah=house po-kok=tree ta-ngan=hand'), W('ke-re-ta=car ke-ru-si=chair ke-la-pa=coconut')]);
export const SHOP_NEW = [0, 8, 16];   // how many different words she has built before the next shelf opens
export const shelvesOpen = play => { const n = Object.keys(cleanPlay(play).shop).length; return SHOP_NEW.filter(k => n >= k).length; };
export const shopWords = play => SHELVES.slice(0, shelvesOpen(play)).flat();
// the words of the sound potion: every word of the unit that is made of single sounds
export const brewWords = unit => (unit ? unit.stations.flatMap(s => s[1].split(' ')).filter(id => unit.items[id].k === 'cvc').map(id => { const e = unit.items[id]; return { key: e.c, parts: e.p, say: e.s, pic: e.w?.[0]?.[1] ?? null }; }) : []);
export const BUILDS = 6;
// Six words for one visit: the ones she has built least often come first.
export function orders(words, done, rand = Math.random, n = BUILDS) { return shuffle(words, rand).sort((a, b) => (done[a.key] ?? 0) - (done[b.key] ?? 0)).slice(0, n); }
// What lies on the counter: the parts of the word and a few others, never one that would make another word of the list in its place.
export function counter(word, words, rand = Math.random, more = 3) {
  const all = new Set(words.map(w => w.key)), pool = [...new Set(words.flatMap(w => w.parts))].filter(p => !word.parts.includes(p) && !word.parts.some((_, i) => all.has(word.parts.map((q, k) => (k === i ? p : q)).join('')) && words[0].say === undefined)); return shuffle([...word.parts, ...shuffle(pool, rand).slice(0, Math.max(0, more))], rand);
}
// How far a row of parts is right from its beginning.
export const rightSoFar = (word, put) => { let i = 0; while (i < put.length && put[i] === word.parts[i]) i++; return i; };

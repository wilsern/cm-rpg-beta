// 我的生词本 · My Vocabulary Book, and the words before a lesson. Rules only: no screen, no storage, no clock. Every child has her own book (`w3.read.words`).
// A word is known by its name in the list of the reading help (reading/data/words.js), so the book never carries texts, only names.
//   record   { zh: { book: { 苹果: [plant, step, day it comes back, missed in a row, line it was met in] }, ask: { 漂亮: [asked on so many occasions, missed, line, day] }, met: '种子|叶子' }, ms: …, en: …, today }
//     book   her pages. They grow like the characters of the garden (garden.js) and a page is never taken away
//     ask    words she asked for: after three occasions, or missed twice, the book offers to take them in
//     met    words she found by herself in the preview of a lesson: they are not shown again
import { grow, SEED, SPROUT, FLOWER } from './garden.js'; import { keyOf, noteOf, word, letters } from './engine.js';
export const LANGS = Object.freeze(['zh', 'ms', 'en']), PER_DAY = 8, PREVIEW = 5; const PAGES = 240, ASKS = 60, MET = 700;
const int = (v, a, b) => (Number.isSafeInteger(v) && v >= a && v <= b ? v : null), obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), name = k => typeof k === 'string' && k.length > 0 && k.length <= 24 && !/[|<>"]/.test(k) && k !== '__proto__', line = v => (typeof v === 'string' && /^[\w.-]{1,32}$/.test(v) ? v : '');
export function clean(raw) {
  const r = obj(raw), out = { ...r }; for (const l of LANGS) { const s = obj(r[l]), book = {}, ask = {};
    for (const [k, v] of Object.entries(obj(s.book)).slice(0, PAGES)) if (name(k) && Array.isArray(v) && int(v[0], 1, 4)) book[k] = [v[0], int(v[1], 0, 6) ?? 0, int(v[2], 0, 99999) ?? 0, int(v[3], 0, 99) ?? 0, line(v[4])];
    for (const [k, v] of Object.entries(obj(s.ask))) if (name(k) && Array.isArray(v)) ask[k] = [int(v[0], 0, 99) ?? 0, int(v[1], 0, 99) ?? 0, line(v[2]), int(v[3], 0, 99999) ?? 0];
    out[l] = { ...s, book, ask, met: typeof s.met === 'string' ? s.met.split('|').filter(name).slice(-MET).join('|') : '' }; }
  const t = obj(r.today); out.today = int(t.day, 0, 99999) != null ? { day: t.day, zh: int(t.zh, 0, 999) ?? 0, ms: int(t.ms, 0, 999) ?? 0, en: int(t.en, 0, 999) ?? 0 } : null; return out;
}
const put = (r, l, more) => ({ ...r, [l]: { ...r[l], ...more } }), has = (r, l, k) => Object.hasOwn(r[l].book, k);
export const inBook = (rec, l, k) => has(clean(rec), l, k);
// She asked for the sound of a word (one occasion is one question or page, however often she taps), or missed it when it was asked.
function count(rec, l, k, at, from, day) { const r = clean(rec); if (!name(k)) return r; const o = r[l].ask[k] ?? [0, 0, '', 0], n = [...o]; n[at] = Math.min(99, n[at] + 1); if (line(from)) n[2] = from; n[3] = day; let ask = { ...r[l].ask, [k]: n }; const all = Object.keys(ask); if (all.length > ASKS) { const weight = q => ask[q][0] + 2 * ask[q][1]; const out = all.filter(q => q !== k).sort((a, b) => weight(a) - weight(b) || ask[a][3] - ask[b][3])[0]; ask = Object.fromEntries(Object.entries(ask).filter(([q]) => q !== out)); } return put(r, l, { ask }); }
export const asked = (rec, l, k, from, day) => count(rec, l, k, 0, from, day);
export const slipped = (rec, l, k, from, day) => count(rec, l, k, 1, from, day);
const wants = ([a, m]) => a >= 3 || m >= 2;
export const offered = (rec, l) => { const r = clean(rec); return Object.keys(r[l].ask).filter(k => wants(r[l].ask[k]) && !has(r, l, k)).sort((a, b) => r[l].ask[b][3] - r[l].ask[a][3]); };
// A page is opened: the word comes tomorrow for the first time.
export function keep(rec, l, k, from, day) { const r = clean(rec); if (!name(k) || has(r, l, k) || Object.keys(r[l].book).length >= PAGES) return r; const { [k]: was, ...ask } = r[l].ask; return put(r, l, { book: { ...r[l].book, [k]: [SEED, 0, day + 1, 0, line(from) || was?.[2] || ''] }, ask }); }
export const met = (rec, l, k) => { const r = clean(rec), all = r[l].met ? r[l].met.split('|') : []; return !name(k) || all.includes(k) ? r : put(r, l, { met: [...all, k].slice(-MET).join('|') }); };
export const pages = (rec, l) => Object.keys(clean(rec)[l].book);
const todays = (r, day) => (r.today?.day === day ? r.today : { day, zh: 0, ms: 0, en: 0 });
// What waits today: the weakest first, at most eight words a day for each language; the others wait for the day after.
export function due(rec, l, day) { const r = clean(rec), b = r[l].book, all = Object.keys(b).filter(k => b[k][2] <= day).sort((x, y) => b[x][0] - b[y][0] || b[x][2] - b[y][2]); return all.slice(0, Math.max(0, PER_DAY - todays(r, day)[l])); }
export function practised(rec, l, k, ok, day, helped = false) {
  const r = clean(rec), o = r[l].book[k]; if (!o || o[2] > day) return r; let n = grow(o, ok, day, helped); if (ok && !helped && n[0] === SEED) n = [SPROUT, ...n.slice(1)]; if (n[2] <= day) n[2] = day + 1;
  const t = todays(r, day); return { ...put(r, l, { book: { ...r[l].book, [k]: [...n, o[4]] } }), today: { ...t, [l]: t[l] + 1 } };
}

// ---- words of a lesson
// Small words that every sentence has. They are not worth a preview; the question words among them are learned in the garden.
const SMALL = { zh: new Set('的 了 是 有 在 和 不 个 这 那 就 都 也 要 会 用 来 去 看 说 我 你 他 她 它 们 我们 你们 他们 它们 自己 一 二 三 四 五 六 七 八 九 十 两 上 下 大 小 里 什么 哪 几 多少 哪个 哪里 哪一个 怎么 怎样 第 先 再 又 从 到 把 给 对 错 可以 不是 没有 一个 两个 几个 这个 那个 人 好 很 太 还 吗 呢 吧 着 过 地 得 中 时候 东西 一样 一起 才 或 被 向 比 更 最 共 每 请 能 想 哪一组 哪一题 哪一枚 哪一天 几枚 几天 第几 同 只 最好 那么 完 事'.split(' ')), ms: new Set('yang dan di ke dari itu ini ia ialah adalah ada ya tidak dengan untuk saya awak kita kami dia satu dua tiga apa apakah mana manakah berapa siapa pada oleh bagi mimi coco luna'.split(' ')), en: new Set('a an the is are am it i you he she we they to of and or in on at no yes not my your his her this that what which who how do does can one two three me with for what’s what\'s it’s it\'s mimi coco luna'.split(' ')) };
// which words can be learned as a word: in the list, with a sound of its own (`sound(word, lang)`), not a letter, a number or half a word
export const able = (help, l, k, sound) => { const e = noteOf(help, l, k); return !!e && !k.includes('/') && letters(k) && !/\d/.test(k) && !SMALL[l].has(k) && !!(e.meaning || e.zh || e.ms) && sound(k, l); };
// everything the texts tell about the words, made once: the pinyin of a Chinese word, and the lines it stands in
const made = new WeakMap();
export function facts(help) { if (made.has(help)) return made.get(help); const f = { reading: new Map(), lines: new Map() }; for (const [id, o] of Object.entries(help.lines)) for (const item of o.t) { if (typeof item === 'string') continue; const k = keyOf(help, o.l, item); if (k == null) continue; const n = o.l + ':' + k; if (o.l === 'zh' && typeof item[1] === 'string' && !f.reading.has(k)) f.reading.set(k, item[1]); (f.lines.get(n) ?? f.lines.set(n, []).get(n)).push(id); } made.set(help, f); return f; }
export const textOf = (help, id) => (Object.hasOwn(help.lines, id) ? help.lines[id].t.map(word).join('') : '');
// a line that may stand on a page: never an explanation (it says the answer), a short one first
export const sentenceFor = (help, l, k, lesson = null) => { const all = (facts(help).lines.get(l + ':' + k) ?? []).filter(id => !/\.(w|s)$/.test(id) && !id.includes('.e.') && (!lesson || id.startsWith(lesson + '.'))); return all.sort((a, b) => textOf(help, a).length - textOf(help, b).length).find(id => textOf(help, id).length >= 4) ?? ''; };
// The words of a lesson a child should meet before it starts: at most five, new to her or difficult for her, the most important ones first.
//   known(word): she can read it already (from her garden, for example)
export function preview(help, lesson, rec, { sound, known = () => false, most = PREVIEW }) {
  const r = clean(rec), l0 = lesson.lang, score = new Map(), place = new Map(), ids = [...lesson.teach.map((_, i) => [`${lesson.id}.t${i}`, 1]), ...lesson.questions.flatMap(q => [[q.id, 2], [q.id + '.s', 1]])];
  for (const [id, w] of ids) { const o = Object.hasOwn(help.lines, id) ? help.lines[id] : null; if (!o) continue; for (const k of new Set(o.t.filter(i => typeof i !== 'string').map(i => keyOf(help, o.l, i)).filter(Boolean))) { const n = o.l + ':' + k; score.set(n, (score.get(n) ?? 0) + w); if (!place.has(n)) place.set(n, place.size); } }
  const out = []; for (const [n, s] of score) { const l = n.slice(0, 2), k = n.slice(3); if (!able(help, l, k, sound)) continue; const b = r[l].book[k], a = r[l].ask[k], hard = (b && b[0] < FLOWER) || (a && (a[0] >= 2 || a[1] >= 1)); if (!hard && (r[l].met.split('|').includes(k) || (b && b[0] >= FLOWER) || known(k, l) || s < 3)) continue; out.push([n, s + (hard ? 6 : 0) + (noteOf(help, l, k).pic ? .6 : 0) + (l === l0 ? .3 : 0)]); }
  return out.sort((a, b) => b[1] - a[1] || place.get(a[0]) - place.get(b[0])).slice(0, most).sort((a, b) => place.get(a[0]) - place.get(b[0])).map(([n]) => ({ lang: n.slice(0, 2), key: n.slice(3) }));
}

// ---- exercises: { lang, key, kind, choices, answer }. Nothing in them says which one is right.
//   hear    the word is said: find it written                     look    it stands there silently: find its picture
//   voice   it stands there silently: which of three voices says it?      (right on two days in two ways is a flower)
const ORDER = [['hear', 'voice', 'hear', 'voice', 'hear', 'voice', 'hear'], ['hear', 'look', 'hear', 'voice', 'look', 'hear', 'voice']];
// the picture shows exactly this word, and not only something that belongs to it
export const clear = (help, l, k) => { const e = noteOf(help, l, k); return !!e?.pic && (l === 'en' ? k : e.en ?? '').toLowerCase() === e.pic; };
export const kindFor = (help, l, k, step) => ORDER[clear(help, l, k) ? 1 : 0][Math.min(6, step)];
export const silent = kind => kind !== 'hear';
const TWINS = [['pen', 'pencil'], ['water', 'pond', 'milk', 'juice', 'cup'], ['book', 'openbook'], ['house', 'school'], ['plant', 'sprout', 'flower', 'tree'], ['family', 'father', 'mother', 'grandpa', 'grandma', 'baby'], ['air', 'cloud'], ['cat', 'dog', 'rabbit'], ['bag', 'bucket'], ['stone', 'mountain']], alike = (a, b) => a === b || a.split('-').includes(b) || b.split('-').includes(a) || TWINS.some(t => t.includes(a) && t.includes(b));
const shuffle = (a, rand) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }, plain = p => String(p ?? '').normalize('NFD').replace(/[\u0300\u0301\u0304\u030c\s]/g, '').normalize('NFC');
const lists = new WeakMap(), others = (help, l, sound) => { const m = lists.get(help) ?? lists.set(help, {}).get(help), n = m[l]; if (n && n.sound === sound) return n.list; const list = Object.keys(help.words[l]).filter(o => able(help, l, o, sound)); m[l] = { sound, list }; return list; };   // looked up once, not for every question
// the first ones that fit, and no further
const take = (pool, fits, n) => { const out = []; for (const o of pool) { if (out.length === n) break; if (fits(o)) out.push(o); } return out; };
export function exercise(help, l, k, kind, { sound, rand = Math.random, near = [] }) {
  const list = others(help, l, sound).filter(o => o !== k), f = facts(help), first = shuffle(near.filter(o => list.includes(o)), rand).slice(0, 2), out = (right, wrong) => { const c = shuffle([right, ...wrong], rand); return { lang: l, key: k, kind, choices: c, answer: c.indexOf(right) }; };
  if (kind === 'look') { const pic = noteOf(help, l, k).pic, used = [pic]; const wrong = shuffle(list.filter(o => clear(help, l, o)), rand).map(o => noteOf(help, l, o).pic); return out(pic, take(wrong, p => !used.some(u => alike(u, p)) && used.push(p), 3)); }
  // never a word with a part of this one, and none that sounds like it; words of about the same length, so the length gives nothing away
  const size = o => [...o].length, apart = (a, b) => (l === 'zh' ? ![...a].some(c => b.includes(c)) && plain(f.reading.get(a)) !== plain(f.reading.get(b)) : !a.includes(b) && !b.includes(a)), used = [k], near2 = l === 'zh' ? 0 : 2, pool = [...first, ...shuffle(list.filter(o => Math.abs(size(o) - size(k)) <= near2), rand), ...shuffle(list, rand)];
  return out(k, take(pool, o => used.every(u => apart(u, o)) && used.push(o), kind === 'voice' ? 2 : 3));
}

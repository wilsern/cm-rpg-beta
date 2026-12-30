// The rules of the reading help. This module belongs to no world: World 3 uses it today, later worlds use the same one.
// It knows no screen. `help` is { words, lines } (reading/data, made from the reviewed lists by reading/tools/build.py).
//   lineOf(help, id, text)   the words of a text, only if the list was made for exactly this text
//   cardOf(help, line, i, q) what a child sees after tapping word i; never anything that points to the right answer of q
//   marksOf(line, q)         whether pinyin, syllables or sounds may stand over the text of this question
export const word = item => (typeof item === 'string' ? item : item[0]);
export const letters = s => /\p{L}|\d/u.test(s);
export function lineOf(help, id, text) { const l = Object.hasOwn(help?.lines ?? {}, id) ? help.lines[id] : null; return l && l.t.map(word).join('') === text ? l : null; }
export const timeOf = item => (typeof item === 'string' || item.length < 4 ? null : [item[2] / 100, item[3] / 100]);
// which word is being said now: the last one that has begun, and nothing before the first or long after the last
export function wordAt(line, sec) { let hit = -1; for (let i = 0; i < line.t.length; i++) { const t = timeOf(line.t[i]); if (t && t[0] <= sec + .04) hit = sec < t[1] + .45 ? i : -1; } return hit; }

// ---- the list entry of a word
const NOTES = { zh: ['meaning', 'ms', 'en', 'pic'], ms: ['parts', 'zh', 'en', 'pic'], en: ['parts', 'zh', 'ms', 'pic'] };
// under which name a word of a text stands in the list; null for a letter, a number and whatever is not in the list
export function keyOf(help, lang, item) { const w = word(item), list = help.words[lang] ?? {}, low = lang === 'zh' ? w : w.replace(/’/g, "'").toLowerCase(), reading = typeof item === 'string' ? '' : item[1]; if (reading === '#') return null; if (typeof reading === 'string' && Object.hasOwn(list, `${w}/${reading}`)) return `${w}/${reading}`; return Object.hasOwn(list, low) ? low : null; }
export function noteOf(help, lang, key) { const e = Object.hasOwn(help.words[lang] ?? {}, key) ? help.words[lang][key] : null; if (!e) return null; const out = {}; NOTES[lang].forEach((k, i) => { if (e[i]) out[k] = e[i]; }); if (out.parts === '*') { delete out.parts; out.sight = true; } return out; }
export function entry(help, lang, item) { if (typeof item !== 'string' && item[1] === '#') return { letter: true }; const key = keyOf(help, lang, item); return key == null ? null : { ...(key.includes('/') ? { piece: true } : {}), ...noteOf(help, lang, key) }; }

// ---- nothing that is shown may point to the right answer
const HAN = '零一二三四五六七八九', hanNumber = n => (n < 10 ? HAN[n] : n < 20 ? '十' + (n % 10 ? HAN[n % 10] : '') : n < 100 ? HAN[Math.floor(n / 10)] + '十' + (n % 10 ? HAN[n % 10] : '') : n === 100 ? '一百' : String(n));
const isHan = c => c >= '\u4e00' && c <= '\u9fff', han = s => [...String(s).replace(/\d+/g, n => hanNumber(+n))].filter(isHan).join('');
const SMALL = new Set('a an the is it i am are its it’s im i’m this that in to of and or yes no not you your my be do yang dan di ke itu ini ia ialah adalah ya tidak dengan untuk se'.split(' ')), latin = s => String(s).toLowerCase().replace(/'/g, '’').match(/[\p{Script=Latin}’]+/gu)?.filter(w => !SMALL.has(w)) ?? [];
const PLAIN = new Set(['是', '不是', '对', '错', '会', '不会', '可以', '不可以', '能', '不能', '有', '没有', '要', '不要']);
// a common piece of two or more characters counts, but not the small words every sentence has
const EVERY = new Set(['一个', '什么', '可以', '没有', '不是', '东西', '的东', '用来', '来的', '时候', '我们', '自己', '一样', '地方', '在一', '一起', '的时', '起来', '个一', '小的', '大的', '很多', '里面', '上面', '出来']);
export function touches(text, choice) {
  const c = han(choice), t = han(text); if (/^\d+$/.test(String(choice).trim())) { const n = String(choice).trim(); return new RegExp(`(^|[^${HAN}十百])${hanNumber(+n)}([个条只天边角月日点份颗根年]|$)`).test(t) || latin(text).some(w => w === n); }
  if (c && !PLAIN.has(c)) { if (c.length === 1) { if (t.includes(c)) return true; } else for (let i = 0; i + 2 <= c.length; i++) { const p = c.slice(i, i + 2); if (!EVERY.has(p) && t.includes(p)) return true; } }
  const w = latin(text); return latin(choice).some(x => w.some(y => x === y || (Math.min(x.length, y.length) > 3 && (x.startsWith(y) || y.startsWith(x)))));   // close and closed are the same word here
}
// the answers of a question as texts, with the names of their pictures
const answersOf = q => q.choices.map((c, i) => [c, q.faces?.[i]?.id, ...(q.faces?.[i]?.names ?? [])].filter(Boolean));
export function reveals(texts, q) {
  if (!q || q.type === 'order') return false; const hit = answersOf(q).map(a => a.some(c => texts.some(t => t && touches(t, c)))); return hit[q.answer] && !hit.every(Boolean);
}
const picks = (pic, q) => !!q?.faces?.some(f => f?.id === pic || f?.id?.split('-').includes(pic)) || (!!pic && q?.visual?.id === pic);
// Pinyin over the words would answer a question about pinyin, and so would the tone. In such a question it stays away.
const SOUNDS = /拼音|声母|韵母|声调|第.声|读音/;
export function marksOf(line, q) {
  if (!q) return true; if (line.l !== 'zh') return true;
  return !(SOUNDS.test(q.prompt) || SOUNDS.test(q.say ?? '') || q.choices.some(c => SOUNDS.test(c) || /[\p{Script=Latin}]/u.test(String(c).replace(/RM|sen/g, ''))));
}
const LIGHT = new Set(['de', 'le', 'zhe', 'ma', 'ne', 'ba', 'a', 'me', 'men', 'zi']);   // said alone these sound different: they are cut out of the sentence
export function cardOf(help, line, i, q = null) {
  const item = line.t[i], w = word(item), lang = line.l, e = entry(help, lang, item) ?? {}, card = { word: w, lang, letter: !!e.letter, piece: !!e.piece || (lang === 'zh' && [...w].length === 1 && LIGHT.has(item[1])) || /^\d+$/.test(w) };
  if (lang === 'zh' && typeof item !== 'string' && item[1] && marksOf(line, q)) card.reading = item[1];
  if (e.parts && !(q && q.type !== 'order' && q.choices.some(c => c.length <= 4 && e.parts.split('-').includes(c)))) card.parts = e.parts.split('-').filter(Boolean);
  if (e.sight) card.sight = true;
  // the word itself stands in the right answer, or its explanation does: then only the sound is given
  if (reveals([w, e.meaning, e.zh, e.ms, e.en], q)) { card.only = true; return card; }
  for (const k of ['meaning', 'zh', 'ms', 'en']) if (e[k]) card[k] = e[k]; if (e.pic && !picks(e.pic, q)) card.pic = e.pic; return card;
}

// ---- the answers read aloud
// A child who knows that a cat lives and a chair does not should not fail because she cannot read "生物" yet. So where the question is
// not about reading, the answers can be heard, one after the other, in the order in which they stand there. Never in a language
// lesson, and never where the ear would find what the eye has to find ("18 用汉字怎么写？").
const LANGUAGES = new Set(['chinese', 'malay', 'english']), WRITING = /汉字|怎[么样]写|怎[么样]读|拼音/, COUNTED = /^(?:\d+\s*(?:个十|个一|[个颗只条枚组盒盏本张朵步分排根棵杯箱仙时]|令吉)?\s*[和、，]?\s*)+$/, bare = s => String(s).replace(/[\s。，！？、：“”]/g, '');
export function speaksAnswers(q, subject) {
  if (!q || LANGUAGES.has(subject) || q.type !== 'choice' || q.listen || q.faces) return false; const all = q.choices.map(String), ask = q.prompt + ' ' + (q.say ?? '');
  if (WRITING.test(ask) || !all.some(c => [...c].some(isHan)) || all.every(c => COUNTED.test(c.trim()))) return false;
  const right = /[A-Z]\s*组/.test(all[q.answer]) ? '' : han(all[q.answer]); return !(right && han(q.say ?? q.prompt).includes(right) && !bare(ask).includes(bare(all[q.answer])));
}

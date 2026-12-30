// The four levels of reading, for each child and each language on its own. Rules only: no screen, no storage, no clock (the day is handed in).
//   1 listen and recognise   the question is read to her, the words light up            2 guided   she sees it first, then it is read with her
//   3 limited help           silent; a word she taps is heard                           4 independent   silent; the help stays there if she wants it
// A level never closes anything, is never announced and never compared. It only decides how a question begins.
//   how she did it   3 alone: right, nothing heard   2 right after tapping words   1 right after hearing the question   0 not yet
//   a record         { zh: { at, n, up, own, good, days }, ms: …, en: … }
//     n     questions so far            up    the last ten tried one level higher        good  the days on which one of them was right
//     own   the last ten on her level   days  [day, alone, with a word, after listening, not yet] of the last sixty days
export const LANGS = Object.freeze(['zh', 'ms', 'en']), ALONE = 3, WORD = 2, HEARD = 1, MISSED = 0;
const LAST = 10, NEED = 8, DAYS = { 1: 3, 2: 3, 3: 5 }, DOWN = 6, FIRST = 6;
const int = (v, a, b) => (Number.isSafeInteger(v) && v >= a && v <= b ? v : null), obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), hows = v => (Array.isArray(v) ? v : []).filter(h => int(h, 0, 3) != null).slice(-LAST);
export function clean(raw) { const r = obj(raw); return { ...r, at: int(r.at, 1, 4) ?? 1, n: int(r.n, 0, 999999) ?? 0, up: hows(r.up), own: hows(r.own), good: [...new Set((Array.isArray(r.good) ? r.good : []).filter(d => int(d, 0, 99999) != null))].slice(-9), days: (Array.isArray(r.days) ? r.days : []).filter(d => Array.isArray(d) && d.length === 5 && d.every(n => int(n, 0, 99999) != null)).slice(-60) }; }
export const levelOf = (rec, lang) => clean(obj(rec)[lang]).at;
// How the next question begins. On levels 1 and 2 every third question is tried one level higher: nobody can climb a step she never sees.
export function modeFor(rec, lang) { const l = clean(obj(rec)[lang]); return l.at < 3 && l.n >= FIRST && l.n % 3 === 2 ? l.at + 1 : l.at; }
// What happened with a question. The level goes up after eight good ones of the last ten, on several days, and quietly down when she needs help often.
export function noted(rec, lang, { mode, how, day }) {
  const all = obj(rec), l = clean(all[lang]), high = l.at === 3 ? mode >= 3 : mode > l.at, fine = l.at === 3 ? how === ALONE : how > MISSED; let { at, up, own, good } = l;
  if (high) { up = [...up, how].slice(-LAST); if (fine) good = [...new Set([...good, day])].slice(-9); } if (mode <= at) own = [...own, how].slice(-LAST);
  const days = l.days.map(d => [...d]); if (days.at(-1)?.[0] !== day) { if (!days.length || days.at(-1)[0] < day) days.push([day, 0, 0, 0, 0]); } const d = days.find(d => d[0] === day) ?? days.at(-1); d[1 + ALONE - how]++;
  const right = up.filter(h => (at === 3 ? h === ALONE : h > MISSED)).length, hard = own.filter(h => (at >= 3 ? h <= HEARD : h === MISSED)).length;
  if (at < 4 && up.length === LAST && right >= NEED && good.length >= DAYS[at]) { at++; up = []; own = []; good = []; } else if (at > 1 && own.length === LAST && hard >= DOWN) { at--; up = []; own = []; good = []; }
  return { ...all, [lang]: { ...l, at, n: l.n + 1, up, own, good, days: days.slice(-60) } };
}
// How long she may look at a text before it is read with her (level 2), in milliseconds: a slow finger for every character or word.
export const lookTime = (text, lang) => { const s = String(text), n = lang === 'zh' ? (s.match(/[\u4e00-\u9fff\d]/g) ?? []).length * .42 : (s.match(/[\p{L}\d’'-]+/gu) ?? []).length * .9; return Math.round(1000 * Math.min(10, Math.max(3, 1.8 + n))); };

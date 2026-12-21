// Question generators from V1. Prompts follow the interface language; the content stays as in V1
// (meanings are given in Chinese, and word and character questions are read aloud with the Chinese voice, as before).
import { G, P } from '../app/game-state.js';
import { ri, pick, shuffle } from '../app/util.js';
import { t, getLang } from '../i18n/index.js';
import { WORDS, HANZI } from './word-lists.js';

export const SUBJECTS = ['math', 'zh', 'ms', 'en'];
const VOICE = { zh: 'zh-CN', en: 'en-US', ms: 'ms-MY' };

export function near(ans, n) {
  const s = new Set([ans]); let tries = 0;
  while (s.size < n && tries < 60) { tries++; const v = ans + pick([1, 2, 3, -1, -2, -3, 10, -10]); if (v >= 0) s.add(v); }
  let k = ans + 4; while (s.size < n) s.add(k++);
  return shuffle([...s]);
}

export function qMath() {
  const p = P(), cap = Math.max(6, Math.min(G.store.settings.max, 8 + p.lvl * 2)), r = Math.random(), lang = VOICE[getLang()];
  let a, b, ans, text, say;
  if (r < .12) {
    a = ri(0, cap); do { b = ri(0, cap); } while (b === a); ans = Math.max(a, b);
    return { subj: 'math', text: `${a}   ${b}`, sub: t('math.bigger.sub'), say: t('math.bigger.say', { a, b }), lang, ans: String(ans), choices: shuffle([String(a), String(b)]) };
  }
  if (r < .5) { a = ri(1, cap - 1); b = ri(1, cap - a); ans = a + b; text = `${a} + ${b} = ?`; say = t('math.add.say', { a, b }); }
  else if (r < .86 || p.lvl < 3) { a = ri(2, cap); b = ri(1, a); ans = a - b; text = `${a} − ${b} = ?`; say = t('math.sub.say', { a, b }); }
  else { a = ri(1, cap - 2); const s = ri(a + 1, cap); ans = s - a; text = `${a} + ? = ${s}`; say = t('math.miss.say', { a, s }); }
  return { subj: 'math', text, say, lang, ans: String(ans), choices: near(ans, 4).map(String) };
}

export function qWord(L) {
  const i = ri(0, WORDS.length - 1), w = WORDS[i], set = [w, ...shuffle(WORDS.filter((_, j) => j !== i)).slice(0, 3)], col = L === 'en' ? 0 : 2;
  if (Math.random() < .5) return { subj: L, text: w[col], sub: t('word.mean.sub'), say: w[col], lang: L === 'en' ? 'en-US' : 'ms-MY', ans: w[1], choices: shuffle(set.map(x => x[1])) };
  const nmZh = L === 'en' ? '英文' : '国文';
  return { subj: L, text: w[1], sub: t('word.how.sub', { lang: t('lang.' + L) }), say: `${w[1]}，${nmZh}怎么说？`, lang: 'zh-CN', ans: w[col], choices: shuffle(set.map(x => x[col])) };
}

export function qZh() {
  const i = ri(0, HANZI.length - 1), w = HANZI[i], set = [w, ...shuffle(HANZI.filter((_, j) => j !== i)).slice(0, 3)];
  if (Math.random() < .5) return { subj: 'zh', text: w[1], sub: t('hz.which.sub'), say: w[0], lang: 'zh-CN', ans: w[0], choices: shuffle(set.map(x => x[0])) };
  return { subj: 'zh', text: w[0], sub: t('hz.read.sub'), say: '这个字怎么读？', lang: 'zh-CN', ans: w[1], choices: shuffle(set.map(x => x[1])) };
}

// Subjects the parent switched on; with weekday rotation, maths plus that day's language.
export function subjPool(day = new Date().getDay()) {
  const s = G.store.settings; let pool = SUBJECTS.filter(k => s.subj[k]);
  if (!pool.length) pool = ['math'];
  if (s.rotate) { const L = ['zh', 'zh', 'ms', 'en', 'zh', 'ms', 'en'][day]; const f = pool.filter(k => k === 'math' || k === L); if (f.length) pool = f; }
  return pool;
}

export function makeQ(force) { const k = force || pick(subjPool()); return k === 'math' ? qMath() : k === 'zh' ? qZh() : qWord(k); }

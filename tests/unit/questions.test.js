import { test, ok, eq } from '../harness.js';
import { G } from '../../src/app/game-state.js';
import { freshStore } from '../../src/systems/save-manager.js';
import { qMath, qWord, qZh, makeQ, subjPool } from '../../src/learning/questions.js';
import { setLang } from '../../src/i18n/index.js';

const valid = q => q.choices.includes(q.ans) && new Set(q.choices).size === q.choices.length;
test('questions: maths stays within the parent\u2019s maximum, at any level', () => {
  G.store = freshStore(); setLang('zh');
  for (const max of [10, 20, 50]) {
    G.store.settings.max = max;
    for (const lvl of [1, 5, 30]) {
      G.store.players[0].lvl = lvl;
      for (let i = 0; i < 300; i++) {
        const q = qMath(); ok(valid(q), 'answer missing from choices');
        const nums = q.text.match(/\d+/g).map(Number); ok(Math.max(...nums, +q.ans) <= max, `${q.text} over ${max}`); ok(+q.ans >= 0);
      }
    }
  }
});
test('questions: word and character questions always include the answer', () => {
  G.store = freshStore();
  for (let i = 0; i < 300; i++) { ok(valid(qWord('en'))); ok(valid(qWord('ms'))); ok(valid(qZh())); }
});
test('questions: only switched-on subjects are asked', () => {
  G.store = freshStore(); Object.assign(G.store.settings.subj, { math: false, zh: false, ms: true, en: false });
  for (let i = 0; i < 100; i++) eq(makeQ().subj, 'ms');
  Object.assign(G.store.settings.subj, { math: false, zh: false, ms: false, en: false });
  eq(makeQ().subj, 'math', 'nothing on falls back to maths');
});
test('questions: weekday rotation gives maths plus the day\u2019s language', () => {
  G.store = freshStore(); G.store.settings.rotate = true;
  eq(subjPool(1), ['math', 'zh'], 'Monday'); eq(subjPool(2), ['math', 'ms'], 'Tuesday'); eq(subjPool(3), ['math', 'en'], 'Wednesday');
});
test('questions: prompts follow the interface language', () => {
  G.store = freshStore();
  setLang('en'); let q; do { q = qZh(); } while (!q.sub.includes('read') && !q.sub.includes('Which')); ok(/[A-Za-z]/.test(q.sub));
  setLang('ms'); do { q = qZh(); } while (!q.sub.includes('Aksara') && !q.sub.includes('sebutan')); ok(true);
  setLang('zh');
});

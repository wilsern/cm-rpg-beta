import { test, ok, eq } from '../harness.js';
import zh from '../../src/i18n/zh.js';
import en from '../../src/i18n/en.js';
import ms from '../../src/i18n/ms.js';

const ph = s => (typeof s === 'string' ? (s.match(/\{\w+\}/g) || []).sort() : []);
for (const [name, dict] of [['en', en], ['ms', ms]]) {
  test(`i18n: ${name} has every Chinese key`, () => { const miss = Object.keys(zh).filter(k => !(k in dict)); eq(miss, [], 'missing keys'); });
  test(`i18n: ${name} has no extra keys`, () => { const extra = Object.keys(dict).filter(k => !(k in zh)); eq(extra, [], 'extra keys'); });
  test(`i18n: ${name} placeholders match Chinese`, () => {
    const bad = Object.keys(zh).filter(k => JSON.stringify(ph(zh[k])) !== JSON.stringify(ph(dict[k])));
    eq(bad, [], 'placeholder mismatch');
  });
  test(`i18n: ${name} list lengths match Chinese`, () => {
    const bad = Object.keys(zh).filter(k => Array.isArray(zh[k]) && (!Array.isArray(dict[k]) || dict[k].length !== zh[k].length));
    eq(bad, []);
  });
  test(`i18n: ${name} has no empty text`, () => { const empty = Object.keys(dict).filter(k => typeof dict[k] === 'string' && !dict[k].trim() && zh[k].trim()); eq(empty, []); });
}
test('i18n: rarity names are distinct within each language', () => {
  for (const d of [zh, en, ms]) ok(new Set(d['rar.name']).size === 4, 'duplicate rarity name');
});

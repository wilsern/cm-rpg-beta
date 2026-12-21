// Interface text lookup. t('key', {n: 3}) fills {n}. Missing keys fall back to Chinese, then to the key itself.
import zh from './zh.js';
import en from './en.js';
import ms from './ms.js';

export const LANGS = { zh, ms, en };
export const LANG_NAMES = { zh: '中文', ms: 'Bahasa Melayu', en: 'English' };
let cur = 'zh';

export function setLang(l) { cur = LANGS[l] ? l : 'zh'; document.documentElement.lang = cur === 'zh' ? 'zh' : cur; applyStatic(); }
export function getLang() { return cur; }

export function t(key, vars) {
  let s = LANGS[cur][key];
  if (s === undefined) s = zh[key];
  if (s === undefined) return key;
  if (Array.isArray(s)) return s;
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
  return s;
}
// Array-valued entries (item names, rarity names)
export const ta = key => { const v = LANGS[cur][key] ?? zh[key]; return Array.isArray(v) ? v : []; };

// Fill static HTML: data-i18n sets textContent, data-i18n-aria sets aria-label.
export function applyStatic(root = document) {
  root.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
  document.title = t('app.title');
}

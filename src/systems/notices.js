// Parent Panel notices: at most 10 kept (newest first), an unread badge on the Parent button, mark read, clear.
// A notice stores a text key and short values, so it shows in the current language; it is always shown as plain text.
import { G } from '../app/game-state.js';
import { $ } from '../app/util.js';
import { t } from '../i18n/index.js';
import { save } from './save-manager.js';

export const NOTICE_MAX = 10;

export function cleanNotices(list) {
  if (!Array.isArray(list)) return [];
  return list.filter(n => n && typeof n.k === 'string' && /^notice\.\w+$/.test(n.k)).slice(0, NOTICE_MAX).map(n => ({
    id: String(n.id || '').slice(0, 20), at: +n.at || 0, k: n.k, r: !!n.r,
    a: Object.fromEntries(Object.entries(n.a && typeof n.a === 'object' ? n.a : {}).slice(0, 4).map(([k, v]) => [String(k).slice(0, 8), String(v).slice(0, 40)]))
  }));
}

export function notice(k, a = {}) {
  const st = G.store; if (!st) return;
  st.notices = cleanNotices([{ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), at: Date.now(), k, a, r: false }, ...(st.notices || [])]);
  save(); badge();
}
export const unread = () => (G.store?.notices || []).filter(n => !n.r).length;
export function markRead() { (G.store.notices || []).forEach(n => { n.r = true; }); save(); badge(); }
export function clearNotices() { G.store.notices = []; save(); badge(); }
export const noticeText = n => t(n.k, n.a);

export function badge() {
  const b = $('bset'); if (!b) return;
  let el = b.querySelector('.badge'); const n = unread();
  if (!n) { el?.remove(); return; }
  if (!el) { el = document.createElement('span'); el.className = 'badge'; b.append(el); }
  el.textContent = n > 9 ? '9+' : String(n);
  el.setAttribute('aria-label', t('pp.unread', { n }));
}

// The notices list for the Parent Panel, built with textContent only.
export function fillNotices(box) {
  box.textContent = '';
  const list = G.store.notices || [];
  if (!list.length) { const p = document.createElement('p'); p.className = 'note'; p.textContent = t('pp.noNotices'); box.append(p); return; }
  for (const n of list) {
    const row = document.createElement('div'); row.className = 'nt' + (n.r ? '' : ' new');
    const when = document.createElement('time'); when.textContent = new Date(n.at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    const txt = document.createElement('span'); txt.textContent = noticeText(n);
    row.append(when, txt); box.append(row);
  }
}

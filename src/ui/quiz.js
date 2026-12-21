// Shows a question with its countdown and four answer buttons (V1's showQ / answer / tickTimer).
// Change from V1, as asked on the voice call: fast answers no longer deal double damage. The countdown stays.
import { G } from '../app/game-state.js';
import { $, esc, clamp } from '../app/util.js';
import { t } from '../i18n/index.js';
import { stat } from '../learning/stats.js';
import { beep } from '../systems/audio.js';
import { speak, hush } from '../systems/voice.js';

const SPK = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M15 8a5 5 0 0 1 0 8M18 5a9 9 0 0 1 0 14" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
let curQ = null, lock = false, onAns = null, qTok = 0, qEnd = 0, qDur = 0;

export const currentQ = () => curQ;
export const isLocked = () => lock;
// Run fn after ms unless the dialog changed in between (V1's later()).
export const later = (fn, ms) => { const k = qTok; setTimeout(() => { if (k === qTok) fn(); }, ms); };
export function resetQuiz() { qTok++; qEnd = 0; curQ = null; lock = false; }

export function showQ(q, cb, secs) {
  const box = $('qbox'); if (!box) return;
  curQ = q; lock = false; onAns = cb;
  const set = G.store.settings;
  qDur = secs ?? (set.time | 0);
  qEnd = qDur ? performance.now() + (qDur + (set.read ? 2 : 0)) * 1000 : 0;
  box.innerHTML = `${q.crit ? `<div class="crit">${esc(q.critText || t('q.crit'))}</div>` : ''}${q.top || ''}<div class="q"><div class="lbl">${esc(t('q.label', { s: t('subj.' + q.subj) }))}</div><div class="qt">${esc(q.text)}</div>${q.sub ? `<div class="qs">${esc(q.sub)}</div>` : ''}<button type="button" class="say" id="sayb">${SPK} ${esc(t('q.read'))}</button><div class="lbl" id="vnote" hidden></div></div>${qDur ? '<div class="timer"><i id="tfill"></i><span id="tsec"></span></div>' : ''}<div class="ans">${q.choices.map((c, i) => `<button type="button" class="a" data-i="${i}">${esc(c)}</button>`).join('')}</div><div class="msg" id="msg"></div>`;
  if (set.read) speakCurrent();
}
export function speakCurrent() {
  if (!curQ) return;
  if (!speak(curQ)) { const n = $('vnote'); if (n) { n.textContent = t('voice.none'); n.hidden = false; } }
}
export function setMsg(text, cls) { const m = $('msg'); if (m) { m.textContent = text; m.className = 'msg ' + (cls || ''); } }
function markRight(q) { document.querySelectorAll('.ans .a').forEach(x => { if (q.choices[+x.dataset.i] === q.ans) x.classList.add('right'); }); }

export function answer(b) {
  if (lock || !curQ) return;
  lock = true; qEnd = 0;
  const q = curQ, ok = q.choices[+b.dataset.i] === q.ans;
  b.classList.add(ok ? 'right' : 'wrong'); if (!ok) markRight(q); stat(q, ok);
  ok ? beep(784, .1, 0, 'triangle') : beep(200, .2, 0, 'triangle');
  onAns(ok, {});
}

export function tickTimer() {
  if (!qEnd || lock || !curQ) return;
  const f = $('tfill'); if (!f) { qEnd = 0; return; }
  const left = (qEnd - performance.now()) / 1000, pc = clamp(left / qDur, 0, 1);
  f.style.width = pc * 100 + '%'; f.style.background = pc > .5 ? '#7fcf6a' : pc > .25 ? '#f2c040' : '#e0402a';
  $('tsec').textContent = t('q.sec', { n: Math.ceil(Math.max(0, left)) });
  if (left <= 0) { qEnd = 0; lock = true; const q = curQ; markRight(q); stat(q, false); beep(150, .3, 0, 'sawtooth'); hush(); onAns(false, { timeout: true }); }
}

// The one dialog V1 reuses for battle, chest, shop, bag, hero select and settings.
// Buttons inside it name an action with data-act (and optional data-arg); modules register actions with onAct().
import { actions } from './actions.js';
import { G } from '../app/game-state.js';
import { $ } from '../app/util.js';
import { hush } from '../systems/voice.js';
import { audio } from '../systems/audio.js';
import { hud, questHud } from './hud.js';
import { resetQuiz, answer, speakCurrent } from './quiz.js';
import { stageClear } from './stage-dialogs.js';


export function openModal(html) {
  resetQuiz(); G.mode = 'modal'; G.hero.tx = null; G.keys = {};
  $('modal').classList.remove('world2-combat','world2-room','world2-map','saga-journal','saga-arcade','world-map','start'); $('card').innerHTML = html; $('modal').hidden = false; $('card').scrollTop = 0;
}
export function closeModal() {
  resetQuiz(); $('modal').classList.remove('world2-combat','world2-room','world2-map','saga-journal','saga-arcade','world-map','start'); $('modal').hidden = true; G.mode = 'play'; G.foe = null; G.menu = false;
  G.hero.inv = Math.max(G.hero.inv, 1.2); hush(); hud(); questHud();
  if (G.pendingClear && G.playing) { G.pendingClear = false; setTimeout(stageClear, 60); }
  else if (G.pendingPet && G.playing) { G.pendingPet = false; import('./cards.js').then(m => setTimeout(m.openPetNew, 60)); }
}

let wired = false;
export function wireDialogs() {
  if (wired) return; wired = true;   // one set of listeners for the whole session
  $('modal').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; audio();
    if (b.classList.contains('a')) return answer(b);
    if (b.id === 'sayb') return speakCurrent();
    const fn = actions.get(b.dataset.act); if (fn) fn(b.dataset.arg, b, e);
  });
  $('modal').addEventListener('input', e => { const fn = actions.get('input:' + e.target.dataset.input); if (fn) fn(e.target); });
  $('modal').addEventListener('change', e => { const fn = actions.get('change:' + e.target.dataset.change); if (fn) fn(e.target); });
}

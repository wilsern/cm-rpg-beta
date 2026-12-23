// The children's music button (action bar and hero menu) and one place that changes the music settings.
import { G } from '../app/game-state.js';
import { esc } from '../app/util.js';
import { t } from '../i18n/index.js';
import { save } from '../systems/save-manager.js';
import { audio } from '../systems/audio.js';
import { musicTick } from '../systems/music.js';
import { onAct } from './actions.js';

const on = () => G.store.settings.music !== false;
export const musicButton = () => `<button type="button" class="btn2 small mus" data-act="music" aria-pressed="${on()}">♪ ${esc(t('btn.music'))}: <span>${esc(t(on() ? 'music.on' : 'music.off'))}</span></button>`;
export function showMusic() {
  for (const b of document.querySelectorAll('.mus')) { b.setAttribute('aria-pressed', on()); const s = b.querySelector('[data-i18n]') ? null : b.querySelector('span'); if (s) s.textContent = t(on() ? 'music.on' : 'music.off'); }
}
export function setMusic(change) { Object.assign(G.store.settings, change); save(); audio(); showMusic(); musicTick(); }
export const toggleMusic = () => setMusic({ music: !on() });
onAct('music', toggleMusic);

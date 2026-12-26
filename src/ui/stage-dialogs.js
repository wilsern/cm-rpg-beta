// The obelisk trial and the stage-clear screen from V1.
import { G, P, burst } from '../app/game-state.js';
import { esc, shuffle, pick } from '../app/util.js';
import { t } from '../i18n/index.js';
import { OBEL } from '../world/map.js';
import { SUBJECTS, subjPool, makeQ } from '../learning/questions.js';
import { stageNeed } from '../combat/combat-rules.js';
import { save } from '../systems/save-manager.js';
import { fanfare } from '../systems/audio.js';
import { openModal, closeModal } from './dialogs.js';
import { onAct } from './actions.js';
import { showQ, setMsg, later } from './quiz.js';
import { questHud } from './hud.js';
import { hurt } from './battle.js';
import { notice } from '../systems/notices.js';
import { isFinalStage, STAGE_COUNT } from '../world/stages.js';
import { drawHero } from '../render-2d/canvas-renderer.js';

// After the demon king (stage 5): victory screen with both heroes, then a new, harder round from stage 1.
// Levels, gear, cards and pet are kept.
export function victory() {
  const p = P(), round = p.round || 1;
  p.round = round + 1; p.stage = 1; p.skills = 0; p.seal = false; save(); questHud();
  notice('notice.victory', { name: p.name, n: round });
  const pt = G.partner && G.partner.p ? { char: G.partner.ch, color: G.partner.c, name: G.partner.n } : null;
  const other = pt || (() => { const o = G.store.players[1 - G.store.cur]; return { char: o.char, color: o.color, name: o.name }; })();
  openModal(`<h2 class="big">${esc(t('win.title'))}</h2><canvas id="winCv" width="520" height="260" class="wincv" aria-hidden="true"></canvas><p class="lead">${esc(t('win.lead', { a: p.name, b: other.name }))}</p><p class="tip">${esc(t('win.next', { n: round + 1, m: STAGE_COUNT }))}</p><div class="row"><button type="button" class="btn" data-act="close">${esc(t('win.go'))}</button></div>`);
  fanfare(); setTimeout(fanfare, 700);
  const cn = document.getElementById('winCv'); if (!cn) return;
  const c = cn.getContext('2d'), start = performance.now(), bits = Array.from({ length: 90 }, () => ({ x: Math.random() * 520, y: -Math.random() * 260, v: 40 + Math.random() * 80, c: ['#ffd27a', '#ff6a5a', '#7ad8ff', '#9fe38a', '#e4a0ff'][Math.floor(Math.random() * 5)], r: Math.random() * 6 }));
  const tick = now => {
    if (!document.getElementById('winCv')) return;
    const s = (now - start) / 1000; const g = c.createRadialGradient(260, 170, 20, 260, 150, 300); g.addColorStop(0, '#5a4a2a'); g.addColorStop(1, '#0c0907');
    c.fillStyle = g; c.fillRect(0, 0, 520, 260);
    G.T = G.T || 0;
    drawHero(c, 190, 240, { char: p.char, wear: p.wear, color: p.color }, 0, 1, 1.9, 'front');
    drawHero(c, 330, 240, { char: other.char || 'mimi', wear: other.wear, color: other.color }, 0, -1, 1.9, 'front');
    for (const b of bits) { const y = (b.y + b.v * s) % 300 - 20; c.save(); c.translate(b.x + Math.sin(s * 2 + b.r) * 10, y); c.rotate(s * 3 + b.r); c.fillStyle = b.c; c.fillRect(-4, -2, 8, 4); c.restore(); }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export function openTrial() {
  const p = P(), pool = subjPool();
  const order = shuffle(SUBJECTS.filter(k => pool.includes(k))); while (order.length < 4) order.push(pick(pool));
  let i = 0;
  openModal(`<h2>${esc(t('trial.title', { n: p.stage }))}</h2><p class="lead">${esc(t('trial.lead', { n: order.length }))}</p><div id="qbox"></div><div class="row"><button type="button" class="btn2" data-act="close">${esc(t('trial.leave'))}</button></div>`);
  const dots = () => `<div class="dots">${order.map((k, j) => `<span class="${j < i ? 'ok' : j === i ? 'now' : ''}">${esc(t('subj.' + k))}</span>`).join('')}</div>`;
  const go = () => {
    const q = makeQ(order[i]); q.top = dots();
    showQ(q, (ok, info = {}) => {
      if (ok) {
        i++;
        if (i >= order.length) { p.seal = true; save(); questHud(); setMsg(t('trial.done'), 'good'); fanfare(); burst(OBEL.x, OBEL.y - 40, 60, '#7ab0ff', 180, 1, 3); later(closeModal, 1800); }
        else { setMsg(t('trial.more', { n: order.length - i }), 'good'); later(go, 900); }
        return;
      }
      if (info.timeout) { i = 0; setMsg(t('trial.restart'), 'bad'); save(); later(go, 2200); return; }
      if (!hurt(q, t('battle.pre.wrong'))) later(go, 2000);
    });
  };
  go();
}

export function stageClear() {
  const p = P(), n = p.stage;
  if (isFinalStage(n)) return victory();
  p.stage++; p.skills = 0; p.seal = false; save(); questHud(); notice('notice.stage', { name: p.name, n });
  openModal(`<h2 class="big">${esc(t('clear.title', { n }))}</h2><p class="lead">${esc(t('clear.lead', { n: p.stage, k: stageNeed(p) }))}</p><div class="row"><button type="button" class="btn" data-act="close">${esc(t('clear.go'))}</button></div>`);
  fanfare();
}

onAct('close', () => closeModal());

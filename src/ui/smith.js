// The camp blacksmith (M4): pay gold and answer one maths question to raise the equipped weapon a level (+1 to +5).
// A wrong answer costs nothing; the child can try again.
import { P, burst } from '../app/game-state.js';
import { esc } from '../app/util.js';
import { t } from '../i18n/index.js';
import { SMITH } from '../world/map.js';
import { qMath } from '../learning/questions.js';
import { itemName, icon, RAR_COLORS } from '../combat/loot.js';
import { wLevel, smithCost, canUpgrade, upgrade, WEAPON_MAX } from '../combat/weapons.js';
import { atk } from '../combat/combat-rules.js';
import { save } from '../systems/save-manager.js';
import { fanfare } from '../systems/audio.js';
import { openModal } from './dialogs.js';
import { onAct } from './actions.js';
import { showQ, setMsg, later, currentQ } from './quiz.js';
import { hud } from './hud.js';

export function openSmith() {
  const p = P(), w = p.eq.weapon, st = canUpgrade(p);
  const body = !w ? `<p class="lead">${esc(t('smith.noWeapon'))}</p>`
    : `<div class="loot">${icon(w, 72)}<div><div class="iname" style="color:${RAR_COLORS[w.r]}">${esc(itemName(w))}</div><div>${esc(t('smith.level', { n: wLevel(w), m: WEAPON_MAX }))} · ${esc(t('bag.atk', { n: atk(p) }))}</div>${st === 'max' ? `<div class="okmsg">${esc(t('smith.max'))}</div>` : `<div class="sm">${esc(t('smith.cost', { n: smithCost(w), g: p.gold }))}</div>`}</div></div>`;
  const btn = st === 'ok' ? `<button type="button" class="btn" data-act="smith-go">${esc(t('smith.go', { n: wLevel(w) + 1 }))}</button>` : '';
  const note = st === 'gold' ? `<p class="badmsg">${esc(t('smith.needGold', { n: smithCost(w) - p.gold }))}</p>` : '';
  openModal(`<h2>${esc(t('smith.title'))}</h2><p class="tip">${esc(t('smith.lead'))}</p>${body}${note}<div id="qbox"></div><div class="row">${btn}<button type="button" class="btn2" data-act="close">${esc(t('smith.leave'))}</button></div>`);
}

function smithQ() {
  const p = P(); if (canUpgrade(p) !== 'ok') return openSmith();
  document.querySelector('[data-act="smith-go"]')?.remove();
  const go = () => showQ(qMath(), ok => {
    if (ok) {
      upgrade(p); save(); hud(); fanfare(); burst(SMITH.x, SMITH.y - 40, 40, '#ffb040', 140, .8, 3);
      setMsg(t('smith.done', { n: wLevel(p.eq.weapon) }), 'good'); later(openSmith, 1500);
    } else { setMsg(t('smith.retry', { ans: currentQ().ans }), 'bad'); later(go, 2000); }
  });
  go();
}
onAct('smith-go', smithQ);

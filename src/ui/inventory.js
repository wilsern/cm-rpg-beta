// Chests, loot and the bag from V1.
import { G, P, float, burst } from '../app/game-state.js';
import { $, esc } from '../app/util.js';
import { t } from '../i18n/index.js';
import { SLOTK } from '../characters/character-data.js';
import { makeQ } from '../learning/questions.js';
import { atk, def, maxHp } from '../combat/combat-rules.js';
import { makeItem, itemName, kindName, slotName, statTxt, icon, equip, RAR_COLORS } from '../combat/loot.js';
import { save } from '../systems/save-manager.js';
import { fanfare, beep } from '../systems/audio.js';
import { openModal, closeModal } from './dialogs.js';
import { onAct } from './actions.js';
import { showQ, setMsg, later, currentQ } from './quiz.js';
import { hud } from './hud.js';
import { ALL_CARDS } from '../systems/cards.js';
import './cards.js';

export function openChest(d) {
  const p = P();
  if (p.bag.length >= 12) { float(G.hero.x, G.hero.y - 80, t('float.bagFull'), '#fff'); return; }
  openModal(`<h2>${esc(t(d.minR ? 'chest.bossTitle' : 'chest.title'))}</h2><p class="lead">${esc(t('chest.lead'))}</p><div id="qbox"></div><div class="row"><button type="button" class="btn2" data-act="close">${esc(t('chest.later'))}</button></div>`);
  const go = () => showQ(makeQ(), ok => {
    if (ok) {
      const it = makeItem(d.lvl, d.minR || 0); p.bag.push(it); G.drops = G.drops.filter(x => x !== d);
      if (G.hero.ignore === d) G.hero.ignore = null;
      save(); fanfare(); burst(d.x, d.y - 20, 30, RAR_COLORS[it.r], 120, .8, 3); later(() => showLoot(it), 700);
    } else { setMsg(t('chest.retry', { ans: currentQ().ans }), 'bad'); later(go, 2000); }
  });
  go();
}

function showLoot(it) {
  const p = P(), old = p.eq[it.s];
  $('card').innerHTML = `<h2>${esc(t('loot.title'))}</h2><div class="loot">${icon(it, 80)}<div><div class="iname" style="color:${RAR_COLORS[it.r]}">${esc(itemName(it))}</div><div>${esc(kindName(it))} · ${esc(statTxt(it))} · ${esc(t('loot.sell', { n: it.price }))}</div>${old ? `<div class="sm">${esc(t('loot.wearing', { name: itemName(old), stat: statTxt(old) }))}</div>` : ''}</div></div><div class="row"><button type="button" class="btn" data-act="equip" data-arg="${esc(it.id)}">${esc(t('loot.equipNow'))}</button><button type="button" class="btn2" data-act="close">${esc(t('loot.toBag'))}</button></div>`;
}

export function openBag(sel) {
  const p = P(), s = p.bag.find(x => x.id === sel);
  const slots = SLOTK.map(k => { const it = p.eq[k]; return `<div class="slot">${it ? icon(it, 48) : `<span class="emp">${esc(slotName(k))}</span>`}<small style="color:${it ? RAR_COLORS[it.r] : 'inherit'}">${esc(it ? itemName(it) : t('bag.empty'))}</small></div>`; }).join('');
  const bag = p.bag.map(it => `<button type="button" class="cell${sel === it.id ? ' on' : ''}" data-act="pick" data-arg="${esc(it.id)}" aria-label="${esc(itemName(it))}">${icon(it, 40)}</button>`).join('') + '<div class="cell"></div>'.repeat(Math.max(0, 12 - p.bag.length));
  const detail = s ? `<div class="iname" style="color:${RAR_COLORS[s.r]}">${esc(itemName(s))}</div><div>${esc(kindName(s))} · ${esc(statTxt(s))} · ${esc(t('loot.sell', { n: s.price }))}</div><div class="row"><button type="button" class="btn" data-act="equip-bag" data-arg="${esc(s.id)}">${esc(t('bag.equip'))}</button></div>` : esc(t('bag.hint'));
  openModal(`<h2>${esc(t('bag.title', { name: p.name }))}</h2><div class="stats"><b>${esc(t('bag.atk', { n: atk(p) }))}</b><b>${esc(t('bag.def', { n: def(p) }))}</b><b>${esc(t('bag.hp', { a: p.hp, b: maxHp(p) }))}</b><b>${esc(t('bag.gold', { n: p.gold }))}</b><b>${esc(t('bag.kills', { n: p.kills }))}</b><b>${esc(t('bag.bosses', { n: p.bosses || 0 }))}</b></div><div class="slots">${slots}</div><div class="grid">${bag}</div><div class="detail">${detail}</div><div class="row"><button type="button" class="btn" data-act="cards">${esc(t('bag.cards', { n: (p.cards || []).length, m: ALL_CARDS.length }))}</button><button type="button" class="btn2" data-act="close">${esc(t('btn.close'))}</button></div>${p.pet ? `<p class="tip">${esc(t('bag.pet'))}</p>` : ''}`);
}

onAct('equip', id => { equip(id); beep(700, .1); hud(); closeModal(); });
onAct('equip-bag', id => { equip(id); beep(700, .1); hud(); openBag(); });
onAct('pick', id => openBag(id));

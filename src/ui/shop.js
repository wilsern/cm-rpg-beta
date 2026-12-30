// The camp shop from V1: every sale and purchase first asks the money question.
import { P } from '../app/game-state.js';
import { $, esc, ri, shuffle } from '../app/util.js';
import { t, getLang } from '../i18n/index.js';
import { near } from '../learning/questions.js';
import { makeItem, itemName, statTxt, icon, RAR_COLORS } from '../combat/loot.js';
import { save } from '../systems/save-manager.js';
import { beep } from '../systems/audio.js';
import { openModal } from './dialogs.js';
import { onAct } from './actions.js';
import { showQ, setMsg, later, currentQ } from './quiz.js';
import { hud } from './hud.js';

export const GOODS = [{ k: 'potion', price: 7 }, { k: 'box', price: 15 }];
const POT = '<svg width="36" height="36" viewBox="0 0 32 32" aria-hidden="true"><path d="M13 3h6v6l6 9a7 7 0 0 1-6 10h-6a7 7 0 0 1-6-10l6-9z" fill="#c8241a" stroke="#000" stroke-width="1.2"/></svg>';
const BOX = '<svg width="36" height="36" viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="12" width="24" height="15" fill="#6a3e1a" stroke="#000" stroke-width="1.2"/><path d="M4 12a12 6 0 0 1 24 0z" fill="#8a5426" stroke="#000" stroke-width="1.2"/><rect x="14" y="12" width="4" height="7" fill="#e8c04a"/></svg>';
const VOICE = { zh: 'zh-CN', en: 'en-US', ms: 'ms-MY' };

export function openShop() {
  const p = P();
  const sell = p.bag.length ? p.bag.map(it => `<div class="li">${icon(it, 36)}<span style="color:${RAR_COLORS[it.r]}">${esc(itemName(it))}<small>${esc(statTxt(it))}</small></span><button type="button" class="btn" data-act="sell" data-arg="${esc(it.id)}">${esc(t('shop.sellBtn', { n: it.price }))}</button></div>`).join('') : `<p class="lead">${esc(t('shop.nothing'))}</p>`;
  const buy = GOODS.map(g => `<div class="li">${g.k === 'potion' ? POT : BOX}<span>${esc(t('goods.' + g.k))}<small>${esc(t('goods.' + g.k + '.d'))}</small></span><button type="button" class="btn" data-act="buy" data-arg="${g.k}" ${p.gold < g.price ? 'disabled' : ''}>${esc(t('shop.buyBtn', { n: g.price }))}</button></div>`).join('');
  const lead = esc(t('shop.lead', { n: '\u0000' })).replace('\u0000', `<b class="g">${p.gold}</b>`);
  openModal(`<h2>${esc(t('shop.title'))}</h2><p class="lead">${lead}</p><div class="cols"><div><h3>${esc(t('shop.sell'))}</h3>${sell}</div><div><h3>${esc(t('shop.buy'))}</h3>${buy}</div></div><div id="qbox"></div><div class="row"><button type="button" class="btn2" data-act="close">${esc(t('shop.leave'))}</button></div>`);
}

function shopQ(q, done) {
  const go = () => {
    showQ({ ...q, choices: shuffle(q.choices.slice()) }, ok => {
      // a child who already tapped the next button has a new question on the screen: it stays, and the shop is drawn anew after that one
      const mine = currentQ(), still = f => () => { if (currentQ() === mine) f(); };
      if (ok) { done(); save(); hud(); setMsg(t('shop.deal'), 'good'); beep(1046, .15, .1, 'triangle'); later(still(openShop), 1200); }
      else { setMsg(t('shop.retry', { ans: q.ans }), 'bad'); later(still(go), 2000); }
    });
    $('qbox')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  go();
}

function sellItem(id) {
  const p = P(), it = p.bag.find(x => x.id === id); if (!it) return;
  const a = ri(1, it.price - 1), b = it.price - a, line = t('shop.sellQ', { a, b });
  shopQ({ subj: 'math', text: `${a} + ${b} = ?`, sub: line, say: line, lang: VOICE[getLang()], ans: String(it.price), choices: near(it.price, 4).map(String) },
    () => { p.bag = p.bag.filter(x => x !== it); p.gold += it.price; });
}

function buyGood(k) {
  const p = P(), g = GOODS.find(x => x.k === k); if (!g || p.gold < g.price) return;
  if (k === 'box' && p.bag.length >= 12) { $('qbox').innerHTML = `<div class="msg bad">${esc(t('shop.bagFull'))}</div>`; return; }
  const pay = [10, 20, 50, 100].find(v => v > g.price && v <= p.gold) || p.gold, chg = pay - g.price;
  const line = t('shop.buyQ', { item: t('goods.' + k), p: g.price, pay });
  shopQ({ subj: 'math', text: `${pay} − ${g.price} = ?`, sub: line, say: line, lang: VOICE[getLang()], ans: String(chg), choices: near(chg, 4).map(String) },
    () => { p.gold -= g.price; if (k === 'potion') p.potions++; else p.bag.push(makeItem(p.lvl, 1)); });
}

onAct('sell', sellItem);
onAct('buy', buyGood);

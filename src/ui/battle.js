// Quiz battles from V1. A correct answer hits; a wrong answer or time-out lets the monster hit back.
// Bosses end with a critical question; running out of time on it refills the boss and resets the seal.
// Change from V1 (voice-call request): no double damage for fast answers.
// M4: class bonuses, the special power bar (Sword Storm, Triple Arrow, Meteor Spell), Coco's hint,
// the demon king's three critical questions, and the two-tablet combo message.
import { G, P, float, burst } from '../app/game-state.js';
import { $, esc, clamp } from '../app/util.js';
import { t } from '../i18n/index.js';
import { W, H, TOWN, OBEL } from '../world/map.js';
import { VILLAGE } from '../world/island.js';
import { makeQ } from '../learning/questions.js';
import { atk, def, block, maxHp, strike, refillBoss } from '../combat/combat-rules.js';
import { abilitiesOf, usable, abilityDamage, splashDamage, SPLASH_R, companionHelp } from '../combat/abilities.js';
import { clsOf, specialOf, answerDamage, addPower, powerFull, POWER_MAX } from '../characters/classes.js';
import { DEMON_CRITS } from '../world/stages.js';
import { save } from '../systems/save-manager.js';
import { beep, sample, fanfare } from '../systems/audio.js';
import { drawPortrait, battleHeroReady } from '../render/renderer.js';
import { startAct, clearAct } from '../combat/battle-act.js';
import { openModal, closeModal } from './dialogs.js';
import { onAct } from './actions.js';
import { showQ, setMsg, later, currentQ, isLocked } from './quiz.js';
import { hud, hearts, questHud } from './hud.js';

// Per-battle state: special armed, first hit done (Mimi's bonus), hints left (Coco).
export const bs = { armed: false, firstDone: false, hints: 0, ab: 0, shield: false, rights: 0 };
// Companions only in single-player (Parent Panel can switch them off). In Host or Join mode each child plays only
// the hero they chose: nobody follows, also while waiting for the other tablet (changed 20 Dec at the parent's request).
export const compOn = () => G.store.settings.comp !== false && !['host', 'guest'].includes(G.store.settings.netRole) && !(G.partner && G.partner.p);

export function startBattle(m) {
  G.foe = m; const p = P(); clearAct();
  Object.assign(bs, { armed: false, firstDone: false, hints: clsOf(p).hints, ab: 0, shield: false, rights: 0 });
  const abil = abilitiesOf(p).map((a, i) => `<button type="button" class="ab${i ? '' : ' on'}" data-act="ability" data-arg="${i}" id="ab${i}"><b>${esc(t('ab.' + a.id))}</b><small>${a.cost ? esc(t('ab.cost', { n: a.cost })) : esc(t('ab.free'))}</small></button>`).join('');
  const name = esc(t((m.boss ? 'boss.' : 'mon.') + m.k));
  openModal(`<div class="bt"><canvas id="fcv" width="500" height="380" aria-label="${esc(t('battle.aria'))}"></canvas><div><div class="fn${m.boss ? ' boss' : ''}">${m.boss && m.k !== 'demon' ? esc(t('battle.boss')) + ' ' : ''}${name} <span>${esc(t('battle.level', { n: m.lvl }))}</span></div><div class="mhp"><i id="fhp"></i></div><div class="lbl" id="fhpt"></div><div class="lbl">${esc(t('battle.yourHp'))}</div><div class="hearts" id="php"></div><div class="lbl">${esc(t('battle.stats', { a: atk(p), d: def(p) }))}</div>
<div class="abil" role="group" aria-label="${esc(t('ab.title'))}">${abil}</div><div class="pw"><span class="lbl">${esc(t('sp.' + specialOf(p)))}</span><i class="pwbar"><b id="pwf"></b></i></div><div class="row tight"><button type="button" class="btn sp" id="spBtn" data-act="special" hidden>${esc(t('battle.useSpecial', { name: t('sp.' + specialOf(p)) }))}</button>${bs.hints ? `<button type="button" class="btn2 small" id="hintBtn" data-act="hint">${esc(t('battle.hint'))}</button>` : ''}</div></div></div><div id="qbox"></div>${canRunAway() ? `<div class="row"><button type="button" class="btn2" data-act="run">${esc(t('battle.run'))}</button></div>` : ''}`);
  bhud(); drawPortrait(); nextBattleQ();
}

export function bhud() {
  const foe = G.foe; if (!foe) return; const p = P();
  if ($('fhp')) $('fhp').style.width = (foe.hp / foe.max * 100) + '%';
  if ($('fhpt')) $('fhpt').textContent = t('battle.monHp', { a: foe.hp, b: foe.max });
  if ($('php')) $('php').innerHTML = hearts(p.hp, maxHp(p));
  if ($('pwf')) { $('pwf').style.width = ((p.power | 0) / POWER_MAX * 100) + '%'; $('pwf').classList.toggle('full', powerFull(p)); }
  const sb = $('spBtn');
  if (sb) { sb.hidden = !powerFull(p); sb.disabled = bs.armed; sb.textContent = t(bs.armed ? 'battle.specialReady' : 'battle.useSpecial', { name: t('sp.' + specialOf(p)) }); }
  const hb = $('hintBtn'); if (hb) hb.disabled = bs.hints <= 0;
  abilitiesOf(p).forEach((a, i) => { const b = $('ab' + i); if (!b) return; b.disabled = (p.power | 0) < a.cost; b.classList.toggle('on', bs.ab === i); });
}
onAct('ability', i => { const p = P(), a = abilitiesOf(p)[+i]; if (!G.foe || !a || (p.power | 0) < a.cost) return; bs.ab = +i; beep(600 + 120 * +i, .06); bhud(); setMsg(t('ab.ready', { name: t('ab.' + a.id) }), 'good'); });

const critTime = () => G.store.settings.time ? Math.max(8, Math.round(G.store.settings.time * .75)) : 15;
function nextBattleQ() {
  const foe = G.foe; if (!foe) return;
  if (foe.boss && foe.hp <= Math.max(2, atk(P()))) {
    const q = makeQ(); q.crit = true;
    if (foe.k === 'demon' || foe.k === 'cguard') q.critText = t('q.critOf', { a: DEMON_CRITS - (foe.cr ?? DEMON_CRITS) + 1, b: DEMON_CRITS });
    showQ(q, battleAns, critTime());
  } else showQ(makeQ(), battleAns);
  if (performance.now() - (G.comboAt || 0) < 1500) setMsg(t('battle.teamCombo'), 'good');   // keep a fresh combo message visible
  bhud();
}
function shakeF(wait = 0) { if (wait) { setTimeout(shakeF, wait); return; } const f = $('fcv'); if (f) { f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); } }
// The hero in the battle picture acts out the answer (3D mode). Looks only: returns when the blow lands, in ms.
const act = clip => battleHeroReady() ? startAct(P().char, clip) : 0;

// Monster hits back (or the shield blocks). Returns true when the hero is knocked out.
export function hurt(q, pre) {
  const p = P(), ub = !!G.foe?.ub;   // Rock Guardians and the Crystal Guardian can't be blocked
  if (!q.crit && !ub && bs.shield && G.foe) { bs.shield = false; setMsg(t('battle.shieldBlock', { pre, ans: q.ans }), 'bad'); playFx('shield'); sample('block', .05); }
  else if (!q.crit && !ub && Math.random() < block(p)) { setMsg(t('battle.blocked', { pre, ans: q.ans }), 'bad'); sample('block', .05); }
  else {
    p.hp = Math.max(0, p.hp - 1); act(p.hp <= 0 ? 'defeat' : 'hit'); setMsg(t('battle.hurt', { pre, ans: q.ans }), 'bad'); if (!sample('hit', .05)) beep(140, .25, .05, 'sawtooth');
    document.querySelector('.card')?.classList.add('shake'); setTimeout(() => document.querySelector('.card')?.classList.remove('shake'), 400);
  }
  bhud(); hud();
  if (p.hp <= 0) { setMsg(t('battle.ko'), 'bad'); later(lose, 1800); save(); return true; }
  save(); return false;
}

// Special and combo animations play on the battle picture (drawPortrait reads G.spFx).
export function playFx(k) { G.spFx = { k, t: performance.now() }; }

function battleAns(ok, info = {}) {
  const p = P(), m = G.foe, q = currentQ(); if (!m) return;
  if (q.crit) {
    if (ok) {
      m.flash = .5; burst(m.rx, m.ry - 60, 60, '#ffe070', 220, .8, 3); shakeF(act('attack')); addPower(p);
      setMsg(t('battle.critHit'), 'good');   // before the hit: a win replaces this message with the reward
      strike(m, 99, true); save();
      if (G.foe === m && m.hp > 0) { setMsg(t('battle.critMore', { n: m.cr }), 'good'); bhud(); later(nextBattleQ, 1600); return; }
      if (!G.isHost && !G.rewarded.has(m.id)) waitHost(m);
      return;
    }
    if (info.timeout) { bossFail(m); return; }
    if (!hurt(q, t('battle.pre.wrong'))) later(nextBattleQ, 2000);
    return;
  }
  if (ok) {
    const armed = bs.armed, sp = specialOf(p);
    let d = answerDamage(p, atk(p), bs); const combo = !armed && p.streak >= 3 && p.streak % 3 === 0; if (combo) d++;
    const archer = !bs.firstDone && clsOf(p).first > 0;
    bs.firstDone = true;
    // the chosen ability (step I3); an armed special takes its place
    const a = armed ? null : usable(p, bs.ab), base = d;
    if (a) { p.power = Math.max(0, (p.power | 0) - a.cost); d = abilityDamage(d, a); bs.ab = 0; }
    if (armed) { bs.armed = false; p.power = 0; playFx(sp); fanfare(); burst(m.rx, m.ry - 40, 70, '#ffd27a', 200, .9, 3); }
    else addPower(p);
    if (a && a.cost) { playFx(a.id); burst(m.rx, m.ry - 30, 40, AB_COL[a.id] || '#ffd27a', 170, .8, 3); }
    // companions join in
    let help = null;
    if (compOn()) { bs.rights++; help = companionHelp(p, bs.rights); d += help.plus; if (help.heal && p.hp < maxHp(p)) p.hp++; else if (help.heal) help.heal = 0; }
    m.flash = .35; burst(m.rx, m.ry - (m.boss ? 60 : 22), 16, '#ffd27a', 150, .5, 3); sample('swing'); if (!sample('hit', .16)) beep(880, .1, .08);
    const comboBefore = G.comboAt || 0, lands = act(armed ? 'special' : 'attack');
    strike(m, d);
    if (a && a.splash) {   // Multi Arrow and Crystal Explosion also hit monsters nearby
      const list = (m.a === 'island' ? G.imons : G.mons).filter(o => o !== m && !o.boss && Math.hypot(o.x - m.x, o.y - m.y) < SPLASH_R).slice(0, a.max);
      for (const o of list) { o.flash = .35; burst(o.rx, o.ry - 22, 20, AB_COL[a.id], 140, .6, 3); strike(o, splashDamage(base, a)); }
    }
    if (a && a.heal) { const before = p.hp; p.hp = Math.min(maxHp(p), p.hp + a.heal); if (p.hp > before) float(G.hero.x, G.hero.y - 90, t('float.healN', { n: p.hp - before }), '#9fe38a'); }
    if (a && a.shield) bs.shield = true;
    const teamed = (G.comboAt || 0) > comboBefore;   // the two-tablet combo fired on this hit (host)
    // A winning hit already shows the reward message (set inside strike); keep it.
    const helpTxt = help && (help.plus || help.heal) ? ' ' + t(help.heal && !help.plus ? 'battle.compHeal' : help.heal ? 'battle.compBoth' : 'battle.compHit', { who: t('char.' + (help.by || 'coco')) }) : '';
    if (!G.rewarded.has(m.id)) setMsg((teamed ? t('battle.teamCombo') : armed ? t('battle.special', { name: t('sp.' + sp), d }) : a && a.cost ? t('battle.ability', { name: t('ab.' + a.id), d }) : t(combo ? 'battle.combo' : archer ? 'battle.firstShot' : 'battle.hit', { d })) + helpTxt, 'good');
    shakeF(lands); bhud(); save();
    if (G.foe !== m || G.rewarded.has(m.id)) return;
    if (m.hp <= 0) { if (!G.isHost) waitHost(m); return; }
    later(nextBattleQ, armed || teamed ? 1500 : 900); return;
  }
  if (!hurt(q, t(info.timeout ? 'battle.pre.timeout' : 'battle.pre.oops'))) later(nextBattleQ, 2000);
}

const AB_COL = { shield: '#7ab0ff', heavy: '#ff8a3a', multi: '#9fe38a', critshot: '#ffe066', heal: '#9fe38a', boom: '#d8a0ff' };

// Two-tablet combo (both right within 5 s on the same monster). Called on the host by netLink.combo and on the guest
// when the host's combo message arrives.
export function showCombo(id) {
  G.comboAt = performance.now();
  const m = G.mons.find(x => x.id === id);
  if (m) { burst(m.rx, m.ry - 40, 80, '#7ad8ff', 220, 1, 3); float(m.rx, m.ry - 120, t('float.teamCombo'), '#9fe8ff'); }
  if (G.foe && G.foe.id === id) { playFx('combo'); setMsg(t('battle.teamCombo'), 'good'); beep(660, .12); beep(990, .2, .12); }
}

// Guest only: the last hit is shown at once, but the reward comes from the host. If the host's answer is late
// (for example the Wi-Fi dropped), the battle closes and the reward is paid when it arrives.
function waitHost(m) {
  setMsg(t('battle.wait'), 'good');
  document.querySelectorAll('.ans .a').forEach(b => { b.disabled = true; });
  later(() => { if (G.foe === m && !G.rewarded.has(m.id)) closeModal(); }, 2500);
}

function bossFail(m) {
  const p = P(); refillBoss(m); p.seal = false; act('hit'); save(); bhud();
  setMsg(t('battle.bossFail'), 'bad');
  later(() => { closeModal(); G.hero.x = OBEL.x - 70; G.hero.y = OBEL.y + 50; G.hero.tx = null; G.hero.inv = 2; questHud(); }, 2600);
}

export function lose() {
  const p = P(); p.hp = maxHp(p);
  if (G.area === 'island') { G.hero.x = VILLAGE.x; G.hero.y = VILLAGE.y + 30; } else { G.hero.x = TOWN.x + 40; G.hero.y = TOWN.y + 120; }   // rest at the camp, or in Island Village
  closeModal(); G.hero.inv = 2; float(G.hero.x, G.hero.y - 80, t('float.rested'), '#fff'); save();
}

function canRunAway() {
  return G.area !== 'world2' || G.store.settings.world2RunAway === true;
}
function runAway() {
  if (!canRunAway()) return;
  const m = G.foe, hero = G.hero;
  if (m) {
    const d0 = Math.hypot(m.x - hero.x, m.y - hero.y) || 1; m.x += (m.x - hero.x) / d0 * 110; m.y += (m.y - hero.y) / d0 * 110;
    const d = Math.hypot(hero.x - m.rx, hero.y - m.ry) || 1;
    hero.x = clamp(hero.x + (hero.x - m.rx) / d * 60, 30, W - 30); hero.y = clamp(hero.y + (hero.y - m.ry) / d * 60, 50, H - 20);
  }
  closeModal(); hero.inv = 2.5;
}
onAct('run', runAway);
// Special: arms it; the next right answer unleashes it.
onAct('special', () => { if (G.foe && powerFull(P()) && !bs.armed) { bs.armed = true; beep(520, .1); beep(780, .15, .1); bhud(); setMsg(t('battle.armed'), 'good'); } });
// Coco's hint: two wrong answers disappear from the current question.
onAct('hint', () => {
  const q = currentQ(); if (!q || isLocked() || bs.hints <= 0) return;
  const wrong = [...document.querySelectorAll('.ans .a')].filter(b => q.choices[+b.dataset.i] !== q.ans && !b.disabled);
  wrong.sort(() => Math.random() - .5).slice(0, Math.max(0, Math.min(2, wrong.length - 1))).forEach(b => { b.disabled = true; b.classList.add('gone'); });
  bs.hints--; bhud();
});

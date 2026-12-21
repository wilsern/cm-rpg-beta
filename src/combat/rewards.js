// Rewards for a kill: XP, coins, chests, stage progress. Each monster id pays out once (G.rewarded).
import { G, P, float, burst } from '../app/game-state.js';
import { ri, clamp } from '../app/util.js';
import { W, H } from '../world/map.js';
import { t } from '../i18n/index.js';
import { save } from '../systems/save-manager.js';
import { fanfare } from '../systems/audio.js';
import { maxHp, need, stageNeed } from './combat-rules.js';
import { hud, questHud } from '../ui/hud.js';
import { setMsg, later } from '../ui/quiz.js';
import { closeModal } from '../ui/dialogs.js';
import { stageClear } from '../ui/stage-dialogs.js';
import { notice } from '../systems/notices.js';
import { dropCard, checkPet } from '../systems/cards.js';
import { cardName, openPetNew } from '../ui/cards.js';

export function rewardKill(info, inBattle) {
  if (G.rewarded.has(info.id)) return;
  G.rewarded.add(info.id);
  const p = P(), hero = G.hero, lvl = clamp(info.l | 0, 1, 99), boss = !!info.b, xp = boss ? 10 + lvl * 2 : 2 + lvl;
  p.kills++; if (boss) p.bosses = (p.bosses || 0) + 1;
  const x = clamp(+info.x || hero.x, 60, W - 60), y = clamp(+info.y || hero.y, 60, H - 60);
  const isl = info.a === 'island', a = isl ? { a: 'island' } : {};   // island drops stay on the island
  G.drops.push({ t: 'coin', x: x + ri(-25, 25), y: y + ri(-10, 10), amt: boss ? ri(10, 15) + lvl : ri(1, 3) + lvl, ...a });
  if (isl) islandLoot(info.k, x, y, lvl, boss);
  else if (boss) G.drops.push({ t: 'chest', x: x + 30, y: y + 34, lvl, minR: 2 });
  else if (Math.random() < .7) G.drops.push({ t: 'chest', x: x + ri(-30, 30), y: y + ri(20, 40), lvl });
  const clear = boss && p.seal && !isl;   // forest stage progress only counts forest monsters
  if (!isl && !boss && !p.seal && p.skills < stageNeed(p)) { p.skills++; if (p.skills >= stageNeed(p)) float(hero.x, hero.y - 140, t('float.trialOpen'), '#9fd0ff'); }
  gainXp(xp);
  // M4: monster cards, the pet that unlocks with the four monster cards, and the pet's heart after a battle won
  const card = dropCard(p, info), petNew = !!card && checkPet(p);
  const petHeal = inBattle && p.pet && !petNew && p.hp < maxHp(p);
  if (petHeal) p.hp++;
  if (card) notice('notice.card', { name: p.name, card: cardName(card) });
  save(); questHud(); hud();
  if (inBattle) {
    let msg = t(boss ? 'battle.winBoss' : 'battle.win', { xp });
    if (petHeal) msg += ' ' + t('battle.petHeal');
    if (card) msg += ' ' + t('battle.newCard', { name: cardName(card) });
    setMsg(msg, 'good'); fanfare();
    document.querySelectorAll('.ans .a').forEach(b => { b.disabled = true; });
    later(clear ? stageClear : petNew ? openPetNew : closeModal, card ? 2400 : 1500);
  } else {
    if (card) float(hero.x, hero.y - 150, t('float.card', { name: cardName(card) }), '#ffd27a');
    if (clear) { if (G.mode === 'play') stageClear(); else G.pendingClear = true; }
    else if (petNew) { if (G.mode === 'play') openPetNew(); else G.pendingPet = true; }
  }
}

// Island loot (plan step I3): crabs drop chests, goblins potions, bats crystal shards (worth gold),
// Rock Guardians and the Crystal Guardian rare chests; Beach Slimes only coins.
function islandLoot(k, x, y, lvl, boss) {
  const at = (dx, dy, o) => G.drops.push({ x: x + dx, y: y + dy, a: 'island', ...o });
  if (k === 'ccrab' && Math.random() < .7) at(ri(-30, 30), ri(20, 40), { t: 'chest', lvl });
  if (k === 'goblin' && Math.random() < .45) at(ri(-30, 30), ri(20, 36), { t: 'potion' });
  if (k === 'cbat') at(ri(-24, 24), ri(16, 30), { t: 'gem', amt: 3 + lvl });
  if (k === 'rockg' || boss) at(30, 34, { t: 'chest', lvl, minR: 2 });
}

export function gainXp(n) {
  const p = P(), hero = G.hero; p.xp += n;
  while (p.xp >= need(p)) {
    p.xp -= need(p); p.lvl++; p.hp = maxHp(p); notice('notice.level', { name: p.name, n: p.lvl });
    float(hero.x, hero.y - 120, t('float.levelUp'), '#ffe066'); burst(hero.x, hero.y - 30, 50, '#ffe070', 160, 1, 3, 40); fanfare();
  }
  hud();
}

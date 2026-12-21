// Life and XP orbs, name, gold, quest line and boss bar (V1's hud/questHud/bossHud).
import { G, P } from '../app/game-state.js';
import { $, esc, shade } from '../app/util.js';
import { t, getLang } from '../i18n/index.js';
import { world2Objective, world2Complete } from '../world/world2-mission.js';
import { world2Chapter, world2Text, WORLD2_STORY, world2MissionRoom } from '../world/world2-story.js';
import { maxHp, need, stageNeed } from '../combat/combat-rules.js';
import { STAGE_COUNT, isFinalStage } from '../world/stages.js';

const heart = c => `<svg class="hh ${c}" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C-6 9 3-4 12 5 21-4 30 9 12 21z"/></svg>`;
import { objective, fragCount } from '../world/mission.js';
export const hearts = (n, max) => Array.from({ length: max }, (_, i) => heart(i < n ? '' : 'e')).join('');

export function hud() {
  const p = P(); if (!p) return;
  $('hname').textContent = p.name; $('hname').style.color = shade(p.color, .4);
  $('hlv').textContent = t('hud.level', { n: p.lvl });
  const xpPct = Math.min(100, p.xp / need(p) * 100);
  $('hxp').style.width = xpPct + '%'; $('xpF').style.height = xpPct + '%'; $('xpT').textContent = `${p.xp}/${need(p)}`;
  $('lifeF').style.height = (p.hp / maxHp(p) * 100) + '%'; $('lifeT').textContent = `${p.hp}/${maxHp(p)}`;
  $('hgold').textContent = p.gold; $('hpot').textContent = p.potions;
  const bm = $('bmap'); if (bm) bm.hidden = G.area !== 'island';   // the island map button
}

export function questHud() {
  const p = P(), el = $('quest');
  const rooms=$('brooms');if(rooms)rooms.hidden=!G.playing||G.area!=='world2';
  if (!G.playing) { el.textContent = ''; el.hidden = true; return; }
  el.hidden = false;
  if (G.area === 'island') { const o = objective(p); el.innerHTML = `<b>${esc(t('place.island'))}</b> · ${esc(t('obj.' + (o || 'done')))} · 💎 ${esc(t('isl.crystals', { n: fragCount(p) }))}`; return; }
  if (G.area === 'world2') { const chapter = world2Chapter(world2Objective(p)); const lang = getLang(); const title = chapter ? world2Text(chapter.title, lang) : world2Text(WORLD2_STORY.title, lang); const goal = chapter ? world2Text(chapter.goal, lang) : world2Text(WORLD2_STORY.guide.complete, lang); const room=world2MissionRoom(world2Objective(p)); const progress=lang==='zh'?'任务':lang==='ms'?'Misi':'Mission'; el.innerHTML = `<b>${esc(progress)} ${Math.min(8,(p.w2?.stage||0)+1)}/8 · ${esc(title)}</b> · ${room?esc(world2Text(room.name,lang))+' — ':''}${esc(goal)}${world2Complete(p) ? ' · ✔' : ''}`; return; }
  const n = stageNeed(p);
  const line = p.seal ? t(isFinalStage(p.stage) ? 'quest.sealedFinal' : 'quest.sealed') : p.skills < n ? t('quest.kill', { a: p.skills, b: n }) : t('quest.trial');
  const stage = t('quest.stage', { n: p.stage, m: STAGE_COUNT }), round = (p.round || 1) > 1 ? t('quest.round', { r: p.round }) + ' · ' : '';
  el.innerHTML = `<b>${esc(round + stage)}</b> · ${esc(line)}`;
}

export function bossHud() {
  const b = G.mons.find(m => m.boss);
  const show = b && G.playing && G.area !== 'island' && G.area !== 'world2' && Math.hypot(G.hero.x - b.rx, G.hero.y - b.ry) < 650;
  $('bossbar').hidden = !show;
  if (show) { $('bossname').textContent = t('boss.bar', { name: t('boss.' + b.k), n: b.lvl }); $('bossfill').style.width = (b.hp / b.max * 100) + '%'; }
}

let toastTimer = 0;
export function toast(msg, ms = 6000) {
  const el = $('toast'); el.textContent = msg; el.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, ms);
}

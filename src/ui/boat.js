// The boat between the forest camp and Paradise Island (plan step I1).
// All text goes through esc(); nothing from the other tablet or the save is put in as HTML.
import { G, P, float } from '../app/game-state.js';
import { esc } from '../app/util.js';
import { t } from '../i18n/index.js';
import { save } from '../systems/save-manager.js';
import { beep } from '../systems/audio.js';
import { openModal, closeModal } from './dialogs.js';
import { onAct } from './actions.js';
import { hud, questHud } from './hud.js';
import { onIsland, sail, boatOpen } from '../world/areas.js';
import { world2Unlocked } from '../world/world2-mission.js';
import { partnerSrc } from '../world/spawner.js';
import { announce } from './island-ui.js';

const BOAT = '<svg class="boatpic" viewBox="0 0 120 80" aria-hidden="true"><path d="M10 52 L110 52 L96 72 L24 72 Z" fill="#8a5a2a" stroke="#2a1608" stroke-width="3"/><rect x="58" y="8" width="5" height="46" fill="#5a3a1a"/><path d="M63 10 L100 46 L63 46 Z" fill="#fff6e0" stroke="#c9a356" stroke-width="2"/><path d="M58 14 L30 46 L58 46 Z" fill="#f2e2c2" stroke="#c9a356" stroke-width="2"/><path d="M63 4 L80 9 L63 14 Z" fill="#8a5ac8"/><path d="M0 76 Q15 70 30 76 T60 76 T90 76 T120 76" fill="none" stroke="#7ad0ff" stroke-width="3"/></svg>';

export function openBoat() {
  const to = G.area === 'world2' || onIsland() ? 'forest' : world2Unlocked(P()) ? 'world2' : 'island';
  const key = to === 'island' ? 'boat.toIsland' : to === 'forest' ? 'boat.toForest' : null;
  const copy = {
    en: ['Enchanted Forest', 'A glowing path leads into the ancient forest. Are you ready to explore?'],
    ms: ['Hutan Ajaib', 'Laluan bercahaya menuju ke hutan purba. Bersedia untuk meneroka?'],
    zh: ['魔法森林', '一条发光的小径通往古老森林。准备好开始探索了吗？']
  };
  const lang = G.store?.settings?.lang || 'en';
  const [title, lead] = key ? [t(key), t(key + '.lead')] : copy[lang] || copy.en;
  const islandLabel = { en:'Paradise Island', ms:'Pulau Syurga', zh:'天堂岛' }[lang] || 'Paradise Island';
  const extra = G.area === 'forest' && to === 'world2' && boatOpen(P()) ? `<button type="button" class="btn2" data-act="sail" data-arg="island">${esc(islandLabel)}</button>` : '';
  openModal(`<h2>${esc(title)}</h2>${BOAT}<p class="lead">${esc(lead)}</p><div class="row"><button type="button" class="btn" data-act="sail" data-arg="${to}">${esc(t('boat.go'))}</button>${extra}<button type="button" class="btn2" data-act="close">${esc(t('boat.stay'))}</button></div>`);
}

// Two tablets (step I4): when the friend sails, offer to follow on a tap.
let lastPa = null;
export function followTick() {
  const pt = partnerSrc.get(); if (!pt) { lastPa = null; return; }
  const pa = pt.a === 'island' ? 'island' : pt.a === 'world2' ? 'world2' : 'forest';
  if (lastPa && pa !== lastPa && pa !== (G.area || 'forest') && G.mode === 'play' && G.playing && (pa === 'forest' || pa === 'world2' && world2Unlocked(P()) || pa === 'island' && boatOpen())) {
    const isW2 = pa === 'world2';
    const lang = G.store?.settings?.lang || 'en';
    const w2 = { en:['Enchanted Forest','Your friend has entered the Enchanted Forest. Travel there too?'], ms:['Hutan Ajaib','Rakan anda telah memasuki Hutan Ajaib. Mahu ikut bersama?'], zh:['魔法森林','你的伙伴已进入魔法森林。要一起前往吗？'] }[lang] || ['Enchanted Forest','Your friend has entered the Enchanted Forest. Travel there too?'];
    const lead = isW2 ? w2[1] : t(pa === 'island' ? 'travel.island' : 'travel.forest', { n: pt.n });
    const title = isW2 ? w2[0] : t(pa === 'island' ? 'boat.toIsland' : 'boat.toForest');
    openModal(`<h2>${esc(title)}</h2>${BOAT}<p class="lead">${esc(lead)}</p><div class="row"><button type="button" class="btn" data-act="sail" data-arg="${pa}">${esc(t('travel.follow'))}</button><button type="button" class="btn2" data-act="close">${esc(t('travel.stay'))}</button></div>`);
  }
  lastPa = pa;
}

onAct('sail', to => {
  const a = sail(to === 'island' ? 'island' : to === 'world2' ? 'world2' : 'forest');
  save(); closeModal(); hud(); questHud();
  beep(520, .12); beep(780, .16, .12);
  const arrived = a === 'world2' ? ({ en:'Welcome to the Enchanted Forest!', ms:'Selamat datang ke Hutan Ajaib!', zh:'欢迎来到魔法森林！' }[G.store?.settings?.lang || 'en']) : t(a === 'island' ? 'boat.arrivedIsland' : 'boat.arrivedForest');
  float(G.hero.x, G.hero.y - 100, arrived, '#9fe8ff');
  if (a === 'island') setTimeout(announce, 900);   // the current mission goal
});

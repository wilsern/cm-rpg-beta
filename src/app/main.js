// Entry point: load the save, set the language, start the renderer, controls, service worker and loop.
import { G } from './game-state.js';
import { $ } from './util.js';
import { rendererFlag } from './flags.js';
import { setLang, t } from '../i18n/index.js';
import { load, persist } from '../systems/save-manager.js';
import { registerSW, pwa } from '../systems/pwa.js';
import { initCanvas } from '../render-2d/canvas-renderer.js';
import { useRenderer } from '../render/renderer.js';
import { wireDialogs } from '../ui/dialogs.js';
import { wireControls } from '../ui/mobile-controls.js';
import { hud, toast } from '../ui/hud.js';
import { openMenu, showUpdate } from '../ui/hero-select.js';
import { startLoop, slowTick } from './loop.js';
import { resumeNet } from '../net/session.js';
import { badge, notice } from '../systems/notices.js';
import { initParentPhone } from '../parent-control/game.js';

load();
setLang(G.store.settings.lang);
initCanvas($('cv'));             // the 2D renderer always starts: it also paints the ground the 3D view uses
useRenderer(rendererFlag(G.store.settings.renderer))    // 3D loads in the background when chosen
  .then(k => { if (k === 'three' && !G.playing && document.querySelector('[data-pv]')) openMenu(); });   // 3D hero previews
wireDialogs();
wireControls();
hud();
openMenu();
badge();
resumeNet();     // reconnects as host or guest if this tablet was in two-tablet play last time
initParentPhone();   // the parent's phone: nothing happens until a parent has connected this tablet
slowTick();      // shows the sleep screen at once if it is bedtime
startLoop();

pwa.onChange = what => { if (what === 'update') { toast(t('update.ready')); notice('notice.update'); showUpdate(); } };
registerSW();
persist();

// Test hooks for the automated end-to-end tests only (?test=1). Not used in normal play.
if (new URLSearchParams(location.search).has('test')) {
  Promise.all([import('../ui/battle.js'), import('../ui/stage-dialogs.js'), import('../ui/quiz.js'), import('../ui/shop.js'), import('../ui/inventory.js'), import('../systems/save-manager.js'), import('../i18n/index.js'), import('../ui/parent-panel.js'), import('../net/session.js'), import('../systems/bedtime.js'), import('../systems/notices.js'), import('../systems/wake-lock.js'), import('../ui/hero-select.js'), import('../render/renderer.js'), import('../world/areas.js'), import('../world/island.js'), import('../world/mission.js'), import('../world3-door.js'), import('../parent-control/tablet.js'), import('../parent-control/game.js')])
    .then(([battle, stage, quiz, shop, inv, saveMgr, i18n, pp, session, bedtime, notices, wake, menu, render, areas, island, mission, door, tablet, phone]) => { window.__cmrpg = { G, battle, stage, quiz, shop, inv, saveMgr, i18n, pp, session, bedtime, notices, wake, menu, render, areas, island, mission, door, tablet, phone }; });
}

// The door to World 3 (Ancient Desert). World 3 lies in src/world3 and comes from the repository cm-rpg-world3
// (tools/to-game.mjs there copies it; never edit src/world3 by hand). It knows nothing about the game: everything it may ask
// for is the "port" below, and all it writes is `w3`, gold, and what the children win, one commit per change.
import { G, P } from './app/game-state.js';
import * as state from './app/game-state.js';
import * as saves from './systems/save-manager.js';
import * as hud from './ui/hud.js';
import * as audio from './systems/audio.js';
import * as voice from './systems/voice.js';
import * as i18n from './i18n/index.js';
import * as bedtime from './systems/bedtime.js';
import * as session from './net/session.js';
import * as art from './render-2d/hero-animation.js';
import * as clothes from './characters/outfits.js';
import { openModal } from './ui/dialogs.js';
import { w3Wire } from './world3/net/wire.js';
import { fromGame } from './world3/port.js';

let world = null, opening = false;
export const inWorld3 = () => !!world || opening;
// Which tune fits: a quiet one while a lesson is on the screen, the one of the chapter in the story, the theme in the Academy.
const TUNES = { 'w03.c01': 'kingdom', 'w03.c02': 'dunes', 'w03.c03': 'oasis', 'w03.c04': 'canyon', 'w03.c05': 'ruins', 'w03.c06': 'maze', 'w03.c07': 'bazaar', 'w03.c08': 'stars', 'w03.c09': 'pyramid', 'w03.c10': 'temple' };
// The story of World 3 ends with the Main Theme: from the moment the heart shines again.
const home = s => s?.film != null || (s?.s?.id === 'w03.c10' && s.s.stage === 'clear');
export const world3Music = () => (!inWorld3() ? null : world?.root.querySelector('.sheet') ? 'think' : world?.root.querySelector('.play') ? (home(world.screen?.state) ? 'theme' : TUNES[world.screen?.state?.s?.id] ?? 'kingdom') : 'theme');

// The chapters under the open sky of the desert, where the wind is heard.
const WINDY = ['w03.c01', 'w03.c02', 'w03.c05', 'w03.c09'];
export const world3Wind = () => inWorld3() && !!world?.root.querySelector('.play') && WINDY.includes(world.screen?.state?.s?.id);

// `garden`: open the Reading Academy (src/reading) in the same frame. It belongs to no world, so every child may go there at once.
export async function enterWorld3(i, leave, garden = false) {
  if (bedtime.isSleeping() || inWorld3()) return false;
  opening = true; G.store.cur = i === 1 ? 1 : 0; G.playing = false; saves.save();
  openModal(`<div id="world3Cover" class="sleep"><p class="lead">${i18n.t('wm.loading')}</p></div>`);
  try {
    const [{ openWorld3 }, { default: data }, { default: sheets }, { default: sounds }, { cloudLink, shopOpen }, help, plants] = await Promise.all([import('./world3/world3.js'), import('./world3/data.js'), import('./world3/sheets.js'), import('./world3/sounds.js'), import('./parent-control/game.js'), import('./reading/data/index.js'), garden ? import('./reading/data/garden.js') : null, art.loadHeroAnimations([clothes.lookOf(P().char, P().wear)])]);
    opening = false; if (bedtime.isSleeping()) return false;
    const port = fromGame({ state, saves, hud, audio, voice, i18n, bedtime, session, art, clothes, wire: w3Wire });
    world = openWorld3({ mount: document.body, shield: true, port, data, where: n => ({ src: `assets/world3/${n}.webp`, meta: sheets[n] }), sounds: { list: sounds, base: 'assets/sounds/', load: src => fetch(src).then(r => (r.ok ? r.blob() : Promise.reject(new Error('sound')))) }, help, garden: plants, sync: cloudLink(), shop: shopOpen, onClose: () => { world = null; w3Wire.receive = null; if (!bedtime.isSleeping()) leave(); } });
    return true;
  } catch (e) { opening = false; world = null; hud.toast(i18n.t('wm.failed')); leave(); return false; }
}
// Bedtime, a parent lock: World 3 saves and closes, so the sleep screen is never covered.
export function closeWorld3() { world?.close(); }
export const world3State = () => world;   // for the tests

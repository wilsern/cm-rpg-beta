// Loads the 2D hero sprites (6 views per hero, all cut from the official turnaround sheet;
// left/right views are separate images, the two diagonal views are mirrored for the other side).
// Until they load, the renderer falls back to V1's drawn hero.
import { CHAR_IDS } from '../characters/character-data.js';
const VIEWS = ['front', 'front45', 'back45', 'back', 'sideL', 'sideR'];
export const SPRITES = {};   // SPRITES.luna.front -> HTMLImageElement (only once loaded)
let started = false;
export function loadSprites() {
  if (started) return; started = true;
  for (const id of CHAR_IDS) {
    SPRITES[id] = {};
    for (const v of VIEWS) {
      const img = new Image();
      img.onload = () => { SPRITES[id][v] = img; };
      img.src = `assets/characters/2d/${id}-${v}.webp`;
    }
  }
}
export const spritesReady = id => !!(SPRITES[id] && VIEWS.every(v => SPRITES[id][v]));

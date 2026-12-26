// Loads the 2D hero sprites (6 views per hero, all cut from the official turnaround sheet;
// left/right views are separate images, the two diagonal views are mirrored for the other side).
// Until they load, the renderer falls back to V1's drawn hero. Other clothes (characters/outfits.js) load when they are first worn.
import { CHAR_IDS } from '../characters/character-data.js';
import { OUTFITS, lookOf } from '../characters/outfits.js';
const VIEWS = ['front', 'front45', 'back45', 'back', 'sideL', 'sideR'];
export const SPRITES = {};   // SPRITES.luna.front -> HTMLImageElement (only once loaded)
let started = false;
const LOOKS = new Set(CHAR_IDS.flatMap(id => OUTFITS.map(w => lookOf(id, w))));
function load(id) {
  SPRITES[id] = {};
  for (const v of VIEWS) {
    const img = new Image();
    img.onload = () => { SPRITES[id][v] = img; };
    img.src = `assets/characters/2d/${id}-${v}.webp`;
  }
}
export function loadSprites() {
  if (started) return; started = true;
  for (const id of CHAR_IDS) load(id);
}
// The set of pictures for a hero in his clothes. While new clothes load, the hero keeps the old ones.
export function dressed(char, wear) {
  const look = lookOf(char, wear); if (look === char) return char;
  if (!SPRITES[look] && LOOKS.has(look)) load(look);
  return spritesReady(look) ? look : char;
}
export const spritesReady = id => !!(SPRITES[id] && VIEWS.every(v => SPRITES[id][v]));

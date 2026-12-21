// Areas (plan step I1): the forest from V1 and Paradise Island. The hero is in one of them at a time;
// each hero's area is saved, so a reload resumes in the right place.
import { G, P, burst } from '../app/game-state.js';
import { FW, FH, setWorldSize, FARRIVE, FDOCK } from './map.js';
import { IW, IH, IARRIVE, IDOCK } from './island.js';
import { W2W, W2H, W2_ARRIVE } from './world2-map.js';
import { world2Unlocked } from './world2-mission.js';

export const AREA_IDS = ['forest', 'island', 'world2'];
// The boat runs once the first boss is beaten (or in any later round).
export const boatOpen = (p = P()) => (p.round || 1) > 1 || p.stage >= 2;
export const areaNow = () => G.area || 'forest';
export const onIsland = () => G.area === 'island';
export const onWorld2 = () => G.area === 'world2';
export const DOCKS = { forest: FDOCK, island: IDOCK, world2: W2_ARRIVE };

// Puts the hero in an area. Called when play starts (with the saved area) and when the boat sails.
export function setArea(id) {
  const p = P();
  const a = id === 'island' ? 'island' : id === 'world2' && world2Unlocked(p) ? 'world2' : 'forest';
  G.area = a;
  if (a === 'island') setWorldSize(IW, IH); else if (a === 'world2') setWorldSize(W2W, W2H); else setWorldSize(FW, FH);
  G.parts.length = 0; G.fx.length = 0;
  return a;
}
// Where a hero appears in an area: by the boat.
export const arrival = id => (id === 'island' ? IARRIVE : id === 'world2' ? W2_ARRIVE : FARRIVE);

export function sail(to) {
  const p = P();
  if (to === 'world2' && !world2Unlocked(p)) return G.area || 'forest';
  const a = setArea(to), s = arrival(a);
  p.area = a;
  Object.assign(G.hero, { x: s.x, y: s.y, tx: null, ty: null, face: a === 'island' ? 1 : 1, dir: 'front', walk: 0, inv: 1.2, atShop: false, atObel: false, atDock: true, tk: null, place: null, ignore: null });
  burst(s.x, s.y - 20, 30, '#9fe8ff', 110, .9, 3);
  return a;
}

// How Chapter 6 looks: a labyrinth of yellow stone on a bright morning, with green on its walls. Only for the eye; the walls that
// block a hero are in c06.js, and the pictures of the walls follow from the same grid.
import { GRID, X, Y } from './c06.js';
const units = (a, b) => Array.from({ length: b - a }, (_, k) => a + k), nodes = new Map(), node = (i, j) => nodes.set(i + ':' + j, [i, j]);
const across = GRID.H.flatMap(([j, a, b]) => { node(a, j); node(b, j); return units(a, b).map(i => { for (const q of [i, i + 1]) if (GRID.V.some(([v, p, r]) => v === q && (p === j || r === j || (p < j && j < r)))) node(q, j); return [`mh${(i * 7 + j * 5) % 4 === 0 ? 1 : (i * 3 + j) % 3 === 1 ? 2 : 0}`, X(i) + 100, Y(j)]; }); });
const back = GRID.V.flatMap(([i, a, b]) => { node(i, a); node(i, b); const y0 = Y(a), n = Math.round((Y(b) - y0) / 38); return Array.from({ length: n }, (_, k) => ['mv', X(i), Math.round(y0 + (Y(b) - y0) * (k + .5) / n)]); });
const posts = [...nodes.values()].filter(([, j]) => j > 0).map(([i, j]) => [(i * 5 + j * 3) % 7 === 0 ? 'mq' : 'mp', X(i), Y(j) + 1]);
export const LOOK = Object.freeze({
  horizon: 566, ground: 'w3-c06-ground', atlas: ['w3-c06-places', 'w3-c06-scenery'], people: 'w3-c06-people', guardian: 'w3-c06-sunny', pet: 'w3-pet-golden-scarab', tiny: 'w3-c01-small', more: ['w3-words'], theme: 'garden', warn: ['#ffd23e', '#a8620c'], tall: /^(palm|mq|rest|garden|ldoor|sdoor|mirror)/,
  view: { x: 480, bottom: 1590, w: 1440, hero: [1090, 1330] },                                      // the picture in the Academy
  floors: [[108, 700, 692, 1050], [708, 700, 1692, 1050], [1708, 700, 2292, 1050]],
  paths: [
    { w: 118, at: [[1200, 1900], [1200, 1700], [1200, 1500], [1200, 1300], [1200, 1060]] }, { w: 92, at: [[1200, 1700], [960, 1696], [690, 1696], [690, 1510], [400, 1510], [200, 1510], [200, 1690], [560, 1692]] }, { w: 92, at: [[1200, 1510], [1420, 1510], [1780, 1510], [1820, 1690], [2000, 1692], [2200, 1690], [2200, 1510], [2030, 1510]] }, { w: 88, at: [[1400, 1510], [1400, 1690], [1650, 1694]] },
    { w: 92, at: [[1200, 1146], [1000, 1146], [800, 1146], [600, 1146], [400, 1146], [400, 1040]] }, { w: 88, at: [[800, 1146], [800, 1328], [600, 1330], [420, 1330], [400, 1160]] }, { w: 86, at: [[400, 1330], [200, 1330], [200, 1160]] }, { w: 92, at: [[1200, 1146], [1400, 1146], [1600, 1146], [1800, 1146], [2000, 1146], [2000, 1040]] }, { w: 88, at: [[1600, 1146], [1600, 1328], [1800, 1330], [1980, 1330], [2000, 1160]] }, { w: 86, at: [[2000, 1330], [2200, 1330], [2200, 1200]] }, { w: 84, at: [[1200, 1328], [1010, 1330]] }
  ],
  places: [{ e: [1200, 890, 262, 122], round: true, star: true }, { e: [1200, 1332, 86, 42], round: true }],
  grass: [[200, 1560, 70, 30], [980, 1540, 60, 26], [1000, 1360, 60, 24], [1420, 1360, 60, 24], [2200, 1180, 80, 30], [600, 1740, 70, 22], [2000, 1560, 70, 24], [60, 1840, 120, 30], [700, 1850, 200, 24], [1700, 1850, 220, 24], [2340, 1840, 120, 30], [40, 1000, 50, 60], [2360, 1000, 50, 60], [40, 1400, 50, 60], [2360, 1400, 50, 60], [140, 670, 120, 24], [2240, 670, 120, 24]],
  walls: [],
  stands: [
    ...across, ...back, ...posts, ['class', 400, 702], ['class', 2000, 702], ['sunwallL', 902, 702], ['sunwallR', 1498, 702], ['rest', 970, 1300, .82], ['rest', 1420, 1300, .82], ['pool', 2200, 1130, .86],
    ['pots', 150, 1470, .9], ['pots', 1640, 1300, .9], ['pots', 760, 1660, .9], ['pots', 2240, 1660, .9], ['pots', 660, 1010, .9], ['pots', 1740, 1010, .9], ['bush2', 200, 1290, .5], ['bush2', 1600, 1660, .5], ['aloe', 560, 1286, .8], ['aloe', 1040, 1466, .8],
    ['palm1', 30, 1010, .9], ['palm2', 2380, 1010, .9], ['palm1', 24, 1500, .9], ['palm2', 2384, 1520, .9], ['palm1', 330, 1868, .9], ['palm2', 1960, 1872, .9], ['palm1', 860, 1876, .8], ['palm2', 1560, 1876, .8], ['bush2', 600, 1862], ['bush1', 1030, 1866, .8], ['bush1', 1390, 1866, .8], ['bush2', 1760, 1864], ['bush1', 120, 1866], ['bush1', 2260, 1866], ['bush2', 60, 700, .9], ['bush2', 2350, 700, .9], ['aloe', 1100, 1858], ['aloe', 1310, 1860]
  ],
  small: []
});

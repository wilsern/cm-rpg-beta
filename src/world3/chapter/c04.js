// Chapter 4, Crystal Canyon: places, blocking shapes and the numbers of the missions. The rules are in c04-rules.js, the look in
// c04-look.js. The plan follows the design of 25 December 2026 and the approved blueprint; all numbers are map pixels.
import { RULES } from './c04-rules.js';
const P = { start: [170, 1500], mole: [450, 1290], bridge: [622, 1250], cart: [590, 872], north: [1710, 700] };
const plates = (x, y, list) => list.map((s, k) => [x + [-132, -66, 66, 132][k], y + [14, 88, 88, 14][k], s]);
export const C04 = Object.freeze({
  id: 'w03.c04', no: 4, rules: RULES, boss: 'ajing', size: [2400, 1880], places: P, start: P.start, checkpoint: [1790, 1120],
  required: ['w03.c04.l01', 'w03.c04.l02', 'w03.c04.l03'], missions: [1, 2, 3], extra: [4],
  area: [[70, 700], [140, 650], [1640, 650], [1640, 585], [1780, 585], [1780, 650], [2345, 700], [2345, 1830], [70, 1830]],
  blocks: [
    { id: 'canyonN', l: [[-60, 1000], [330, 990], [560, 1030], [700, 1090], [738, 1131]], w: 190 }, { id: 'canyonS', l: [[768, 1369], [775, 1400], [830, 1540], [930, 1720], [990, 1900]], w: 190 },
    { id: 'gap', r: [668, 1192, 842, 1308], until: 'mine' },                                       // no way across before the last plank lies in its place
    { id: 'mine', r: [150, 600, 510, 748] }, { id: 'lampA', e: [980, 730, 26, 13] }, { id: 'lampB', e: [1070, 868, 26, 13] }, { id: 'lampC', e: [975, 1000, 26, 13] },
    { id: 'crystalA', e: [1700, 1440, 40, 20] }, { id: 'crystalB', e: [1470, 800, 40, 20] }, { id: 'throne', r: [1800, 600, 2330, 716] }, { id: 'bellL', e: [1838, 985, 30, 14] }, { id: 'bellR', e: [2296, 968, 30, 14] },
    { id: 'cave', r: [470, 1586, 730, 1676] }, { id: 'pierNW', e: [648, 1180, 26, 13] }, { id: 'pierSW', e: [648, 1322, 26, 13] }, { id: 'pierNE', e: [872, 1180, 26, 13] }, { id: 'pierSE', e: [872, 1322, 26, 13] },
    { id: 'blueA', e: [200, 1150, 62, 28] }, { id: 'pinkA', e: [1240, 1420, 76, 32] }, { id: 'blueB', e: [1290, 720, 62, 28] }, { id: 'pinkB', e: [2200, 1330, 76, 32] }, { id: 'blueC', e: [2060, 1660, 70, 30] }, { id: 'pinkC', e: [1330, 1740, 70, 30] }, { id: 'pinkD', e: [100, 820, 60, 28] },
    { id: 'rockA', e: [1160, 1620, 150, 48] }, { id: 'rockB', e: [1560, 1160, 62, 30] }, { id: 'rockC', e: [2290, 1540, 70, 34] }, { id: 'rockD', e: [340, 1790, 62, 30] }, { id: 'rockE', e: [1180, 1250, 60, 28] }, { id: 'flagA', e: [300, 1420, 18, 10] }, { id: 'flagB', e: [1000, 1330, 18, 10] }, { id: 'flagC', e: [1940, 1240, 18, 10] }
  ],
  say: { 'hint.shield': 'hint.shell', 'hint.open': 'hint.shellOpen', 'hint.ring': 'hint.ringLight', 'goal.clear': 'goal.clear4', 'goal.hello': 'goal.hello4', shut: 'shut4', open: 'open4', 'goal.guardian': 'goal.ajing', 'act.strike': 'act.touch' }, thanks: 'ajingThanks',
  gate: { id: 'rubble', r: [1640, 588, 1780, 650] },                                            // fallen crystals on the road to the ruins, until the guardian remembers
  folk: [{ id: 'mole', at: P.mole }],
  near: [[-60, 1000], [330, 990], [560, 1030], [700, 1090], [738, 1131], [768, 1369], [775, 1400], [830, 1540], [930, 1720], [990, 1900], [-60, 1900]],   // this side of the canyon
  // 1. Four gaps in the bridge: whole = a + ? ; planks: [x, y, number]
  gaps: [{ whole: 10, a: 6 }, { whole: 12, a: 7 }, { whole: 15, a: 9 }, { whole: 18, a: 10 }],
  planks: [[360, 1170, 5], [130, 1330, 8], [330, 1620, 4], [560, 1480, 6], [150, 1730, 3], [640, 1790, 7]],
  // 2. Three crystal carts, each with one sum; the lamps carry the answers
  lamps: [[980, 730], [1070, 868], [975, 1000]],
  carts: [{ n: 13, take: 5, lamps: [8, 7, 9] }, { n: 12, take: 3, lamps: [10, 9, 8] }, { n: 16, take: 9, lamps: [8, 6, 7] }],
  // 3. Two crystal platforms: two shapes each
  platforms: [{ at: [1700, 1440], asks: ['triangle', 'square'], plates: plates(1700, 1440, ['square', 'circle', 'triangle', 'rectangle']) }, { at: [1470, 800], asks: ['circle', 'rectangle'], plates: plates(1470, 800, ['triangle', 'rectangle', 'square', 'circle']) }],
  arena: { at: [2066, 860], r: 260, warn: 2, every: 4, bells: [[1838, 1003], [2296, 986]] },
  chest: [600, 1724],
  asks: {
    heart: { code: 600, stage: 'heart', steps: [{ say: 'heart1', choices: [{ shape: 'square' }, { shape: 'rectangle' }, { shape: 'triangle' }], answer: 1 }, { say: 'heart2', pic: { kind: 'bond', whole: 14, a: 8, b: 6, hide: 'b' }, choices: [{ n: '6' }, { n: '5' }, { n: '7' }], answer: 0 }, { say: 'heart3', pic: { kind: 'frames', n: 11, take: 4 }, choices: [{ n: '8' }, { n: '6' }, { n: '7' }], answer: 2 }] },
    cave: { code: 700, later: true, steps: [{ say: 'cave1', pic: { kind: 'frames', a: 8, b: 5 }, choices: [{ n: '12' }, { n: '13' }, { n: '3' }], answer: 1 }, { say: 'cave2', pic: { kind: 'frames', n: 13, take: 4 }, choices: [{ n: '9' }, { n: '8' }, { n: '17' }], answer: 0 }] }
  }
});

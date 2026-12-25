// Chapter 6, Scarab Labyrinth: the walls, the doors and the things of the missions. The rules are in c06-rules.js, the look in
// c06-look.js. The plan follows the design of 25 December 2026 and the approved blueprint; all numbers are map pixels.
// The labyrinth is a grid of 11 x 6 cells. H: [line, from, to] walls that run sideways, V: [line, from, to] walls that run to the back.
import { RULES } from './c06-rules.js';
export const X = i => 100 + 200 * i, Y = j => Math.round(690 + 183.33 * j);
export const GRID = Object.freeze({
  cols: 11, rows: 6,
  H: [[2, 0, 1], [2, 2, 5], [2, 6, 9], [2, 10, 11], [3, 2, 3], [3, 4, 5], [3, 6, 7], [3, 8, 9], [4, 0, 5], [4, 6, 11], [5, 2, 3], [5, 4, 5], [5, 7, 8], [5, 9, 10], [6, 0, 5], [6, 6, 11]],
  V: [[0, 0, 6], [11, 0, 6], [3, 0, 2], [8, 0, 2], [1, 2, 3], [10, 2, 3], [4, 3, 4], [6, 3, 4], [5, 4, 5], [9, 4, 5], [3, 5, 6], [6, 5, 6], [8, 5, 6]],
  doors: [[4, 5, 'rooms'], [2, 5, 'guardian']]                                                      // [line, cell, open from this stage]
});
const P = { start: [1200, 1730], gigi: [1262, 1662], letters: [1200, 1470], north: [1200, 704] };
const wallH = GRID.H.map(([j, a, b], i) => ({ id: 'h' + i, r: [X(a) - 14, Y(j) - 14, X(b) + 14, Y(j) + 6] })), wallV = GRID.V.map(([i, a, b], k) => ({ id: 'v' + k, r: [X(i) - 16, Y(a) - 12, X(i) + 16, Y(b) + 6] }));
export const C06 = Object.freeze({
  id: 'w03.c06', no: 6, rules: RULES, boss: 'sunny', size: [2400, 1880], places: P, start: P.start, checkpoint: [1200, 1330], grid: GRID,
  required: ['w03.c06.l01', 'w03.c06.l02', 'w03.c06.l03'], missions: [1, 2, 3], extra: [4],
  area: [[84, 694], [1120, 694], [1120, 585], [1280, 585], [1280, 694], [2316, 694], [2316, 1790], [1300, 1790], [1300, 1836], [1100, 1836], [1100, 1790], [84, 1790]],
  blocks: [...wallH, ...wallV, { id: 'letterDoor', r: [X(5), Y(4) - 14, X(6), Y(4) + 6], until: 'rooms' }, { id: 'sunDoor', r: [X(5), Y(2) - 14, X(6), Y(2) + 6], until: 'guardian' },
    { id: 'mirrorL', e: [840, 884, 30, 14] }, { id: 'mirrorR', e: [1560, 884, 30, 14] }, { id: 'chestA', e: [600, 1672, 36, 14] }, { id: 'chestB', e: [2000, 1488, 36, 14] }, { id: 'chestC', e: [200, 1092, 40, 16] },
    { id: 'restL', e: [970, 1290, 44, 18] }, { id: 'restR', e: [1420, 1290, 44, 18] }, { id: 'pool', e: [2200, 1112, 66, 34] }, { id: 'boardL', r: [100, 660, 700, 800] }, { id: 'boardR', r: [1700, 660, 2300, 800] },   // nobody walks behind the desks
    ...[190, 330, 470, 610].flatMap((x, k) => [{ id: 'west' + k, e: [x, 806, 44, 18] }, { id: 'east' + k, e: [x + 1600, 806, 44, 18] }])
  ],
  say: { 'hint.shield': 'hint.wings', 'hint.open': 'hint.wingsOpen', 'hint.ring': 'hint.ringLight', 'goal.clear': 'goal.clear6', 'goal.hello': 'goal.hello6', shut: 'shut6', open: 'open6', 'goal.guardian': 'goal.sunny', calm: 'brave', 'act.strike': 'act.touch', 'act.bell': 'act.turn' }, thanks: 'sunnyThanks',
  gate: { id: 'garden', r: [1120, 588, 1280, 650] },                                             // the gate to the garden, until Sunny is brave again
  folk: [{ id: 'gigi', at: P.gigi }],
  // 1. Little scarabs with letters walk up and down; two words open the first door. [letter, x from, x to, y]
  words: [{ word: 'sun', thing: 'sun' }, { word: 'map', thing: 'map' }],
  bugs: [['s', 750, 1020, 1692], ['u', 1330, 1690, 1506], ['n', 330, 660, 1506], ['m', 1340, 1660, 1692], ['a', 160, 430, 1692], ['p', 1770, 2230, 1692], ['t', 760, 1040, 1506], ['d', 1720, 1860, 1506]],
  // 2. Two old classrooms. A wrapped parcel lies on, in or under each thing; the board says where the sun stone is.
  rooms: [
    { at: [400, 880], door: [400, 1040], plate: [560, 962], board: [400, 700], things: [['desk', 'on', 190], ['box', 'in', 330], ['desk', 'under', 470], ['chair', 'under', 610]], asks: [2, 1] },
    { at: [2000, 880], door: [2000, 1040], plate: [1840, 962], board: [2000, 700], things: [['chair', 'on', 1790], ['bag', 'in', 1930], ['box', 'on', 2070], ['chair', 'under', 2210]], asks: [0, 1] }
  ],
  row: 806,                                                                                         // where the desks and chairs stand
  arena: { at: [1200, 866], r: 250, warn: 2, every: 4, bells: [[840, 902], [1560, 902]] },
  // extra: three hidden chambers
  chests: [[600, 1692], [2000, 1508], [200, 1112]],
  names: { sun: ['sun', 'sun', 'sun'], ball: ['ball', 'ball', 'ball'], tent: ['tent', 'tent', 'tent'] },
  asks: {
    courage: { code: 900, stage: 'courage', steps: [{ say: 'brave1', en: 'Which one starts with s?', choices: ['tent', 'sun', 'ball'], answer: 1 }, { say: 'brave2', en: 'What is it?', pic: { kind: 'thing', id: 'window' }, choices: [{ n: 'window' }, { n: 'ruler' }, { n: 'clock' }], answer: 0 }, { say: 'brave3', en: 'Where is the ball?', pic: { kind: 'thing', id: 'ball-under-desk' }, choices: [{ n: 'on the desk' }, { n: 'in the box' }, { n: 'under the desk' }], answer: 2 }] },
    door1: { code: 910, later: true, steps: [{ say: 'answer', en: 'Is it a book?', pic: { kind: 'thing', id: 'book' }, choices: [{ n: 'No, it isn’t.' }, { n: 'Yes, it is.' }, { n: 'I’m fine.' }], answer: 1 }] },
    door2: { code: 920, later: true, steps: [{ say: 'answer', en: 'What’s your name?', choices: [{ n: 'I’m Coco.' }, { n: 'I’m seven.' }, { n: 'It’s a pen.' }], answer: 0 }] },
    door3: { code: 930, later: true, steps: [{ say: 'answer', en: 'What’s this?', pic: { kind: 'thing', id: 'clock' }, choices: [{ n: 'It’s a chair.' }, { n: 'It’s a bag.' }, { n: 'It’s a clock.' }], answer: 2 }] }
  },
  // the word at the door and the sentence on the board are always read in English
  spoken: s => (s.stage === 'letters' ? [`${C06.words[s.spell < 3 ? 0 : 1].word}.`, 'en'] : null),
  // what is written on the board of a classroom
  sentence: (room, k) => { const [thing, where] = room.things[room.asks[k]]; return `The stone is ${where} the ${thing}.`; }
});

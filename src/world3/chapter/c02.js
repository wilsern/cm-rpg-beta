// Chapter 2, Whispering Dunes: places, blocking shapes and the words of the missions. The rules are in c02-rules.js, the look in
// c02-look.js. The plan follows the approved design proposal of 24 December 2026; all numbers are map pixels.
import { RULES } from './c02-rules.js';
const P = { start: [337, 1740], keeper: [470, 1408], pit: [1600, 1640], north: [2215, 660], cave: [2190, 1330] };
export const C02 = Object.freeze({
  id: 'w03.c02', no: 2, rules: RULES, boss: 'batu', thanks: 'named', size: [2400, 1880], places: P, start: P.start, checkpoint: [1480, 850],
  required: ['w03.c02.l01', 'w03.c02.l02', 'w03.c02.l03'], missions: [1, 2, 3], extra: [4],
  area: [[70, 720], [480, 660], [1500, 650], [2090, 640], [2130, 580], [2330, 580], [2345, 1830], [70, 1830]],
  blocks: [
    { id: 'shelter', e: [300, 1310, 176, 62] }, { id: 'jars', e: [560, 1330, 34, 16] }, { id: 'mill', e: [690, 1282, 58, 26] },
    { id: 'stoneA', e: [1270, 1085, 44, 22] }, { id: 'stoneB', e: [1850, 1358, 44, 22] }, { id: 'stoneC', e: [1620, 985, 44, 22] },
    { id: 'duneA', e: [1545, 1296, 92, 32] }, { id: 'duneB', e: [1900, 1200, 160, 40] }, { id: 'duneC', e: [1725, 880, 104, 28] },
    { id: 'pit', e: [1600, 1636, 56, 26] },
    { id: 'ruin', e: [1905, 648, 216, 36] }, { id: 'passL', r: [2098, 560, 2146, 650] }, { id: 'passR', r: [2284, 560, 2344, 650] },
    { id: 'cave', r: [2050, 1200, 2345, 1306] }, { id: 'caveRock', e: [2085, 1330, 46, 22] },
    { id: 'arch1', e: [838, 800, 46, 22] }, { id: 'arch2', e: [1092, 800, 46, 22] }, { id: 'rockA', e: [640, 1010, 158, 50] }, { id: 'rockB', e: [1075, 1300, 66, 32] }, { id: 'rockC', e: [2160, 1660, 158, 50] }, { id: 'rockD', e: [1330, 820, 60, 30] }, { id: 'rockE', e: [610, 1790, 64, 30] },
    { id: 'column1', e: [820, 1180, 30, 15] }, { id: 'column2', e: [930, 1120, 30, 15] }, { id: 'palm1', e: [118, 1420, 26, 14] }, { id: 'palm2', e: [2300, 1480, 24, 13] }, { id: 'cactus1', e: [1395, 1010, 24, 13] }, { id: 'cactus2', e: [1880, 1760, 24, 13] }, { id: 'cactus3', e: [230, 960, 24, 13] }
  ],
  say: { 'hint.shield': 'hint.storm', 'hint.open': 'hint.calmAir', 'goal.clear': 'goal.clear2', shut: 'shut2', open: 'open2' },   // the same moment, other words
  gate: { id: 'drift', r: [2146, 578, 2284, 640] },                                             // sand on the road to the oasis, until Batu clears it
  folk: [{ id: 'keeper', at: P.keeper }],
  // 1. Footprints: at every fork the sign with the first letter of the picture. right: which sign.
  forks: [
    { at: [690, 1590], thing: 'ball', word: 'bola', right: 0, signs: [[590, 1590, 'b'], [790, 1590, 'd']] },
    { at: [900, 1415], thing: 'cat', word: 'kucing', right: 1, signs: [[800, 1415, 't'], [1000, 1415, 'k']] },
    { at: [1130, 1580], thing: 'fish', word: 'ikan', right: 2, signs: [[1010, 1590, 'a'], [1130, 1520, 'u'], [1250, 1590, 'i']] },
    { at: [1360, 1730], thing: 'table', word: 'meja', right: 1, signs: [[1240, 1735, 'n'], [1360, 1665, 'm'], [1480, 1735, 'b']] }
  ],
  pit: [1600, 1640],
  // 2. Three wind stones. plates: [x, y, syllable, place in the word]; -1 is a syllable that does not belong.
  stones: [
    { at: [1270, 1085], thing: 'shirt', word: 'baju', plates: [[1180, 1185, 'ju', 1], [1360, 1185, 'ba', 0]], wind: [[1470, 1215], [1640, 1385]] },
    { at: [1850, 1358], thing: 'bread', word: 'roti', plates: [[1735, 1455, 'ti', 1], [1850, 1495, 'ra', -1], [1965, 1455, 'ro', 0]], wind: [[1880, 1290], [1880, 1110]] },
    { at: [1620, 985], thing: 'car', word: 'kereta', plates: [[1500, 1070, 're', 1], [1620, 1110, 'ke', 0], [1740, 1070, 'ta', 2]], wind: [[1720, 960], [1720, 790]] }
  ],
  // 3. Batu, the sand golem who has lost his name
  arena: { at: [2070, 800], r: 250, warn: 2, every: 4, bells: [[1865, 925], [2275, 905]] }, name: { choices: ['tu', 'ju', 'la'], answer: 0 },
  // extra: the hidden cave; its chest opens for a short sentence
  chest: [2190, 1366], sentence: { pieces: ['minum', 'air.', 'Coco'], answer: [2, 0, 1] }
});

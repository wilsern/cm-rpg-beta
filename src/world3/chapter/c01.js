// Chapter 1, Sunrise Gate. Places are measured from the approved concept picture (percent from the left and top edge), in map pixels.
// The texts live in src/i18n; here are only places, blocking shapes and the order of the story.
import { RULES } from './c01-rules.js';
const pct = (x, y) => [Math.round(x * 24), Math.round(y * 18.8)];
const P = { start: pct(37, 92), teacher: [1262, 912], ring: [576, 948], ringIn: [760, 1168], merchant: [500, 1455], keeper: [1560, 1330], yard: [1800, 1290], camel: [1925, 662], arena: [1830, 770], north: [2190, 648], chest: [2190, 1700], key: [150, 1700] };
export const C01 = Object.freeze({
  id: 'w03.c01', no: 1, rules: RULES, boss: 'guardian', size: [2400, 1880], places: P, start: P.start, checkpoint: [1560, 880],
  required: ['w03.c01.l01', 'w03.c01.l02', 'w03.c01.l03'], missions: [1, 2, 3], extra: [4],
  // where a hero can stand: inside `area`, outside every block. Gaps that lead nowhere are not allowed (tests/chapter.test.mjs).
  area: [[70, 640], [300, 560], [900, 560], [1010, 800], [1130, 850], [1660, 850], [1700, 600], [1960, 520], [2330, 520], [2345, 900], [2330, 1830], [70, 1830]],
  blocks: [
    { id: 'academy', r: [1046, 560, 1726, 822] }, { id: 'stairsL', r: [1120, 822, 1262, 868] }, { id: 'stairsR', r: [1522, 822, 1660, 868] },
    { id: 'tentA', e: [178, 1372, 118, 52] }, { id: 'tentB', e: [330, 1282, 128, 54] }, { id: 'tentC', e: [636, 1340, 118, 50] }, { id: 'tentD', e: [820, 1545, 104, 46] }, { id: 'fire', e: [420, 1650, 62, 34] },
    // training ring: a wall with one entrance in the south-east
    ...[[190, 905, 252, 1010], [205, 1010, 300, 1090], [260, 1080, 420, 1130], [400, 1110, 640, 1150], [190, 800, 270, 905], [240, 730, 360, 800], [340, 700, 820, 748], [800, 720, 920, 800], [880, 790, 952, 930], [892, 930, 962, 1060]].map((r, i) => ({ id: 'ring' + i, r })),
    // camel yard: wall with a gate in the west
    ...[[1290, 1130, 1420, 1190], [1390, 1090, 1960, 1140], [1272, 1180, 1332, 1330], [1290, 1460, 1420, 1520], [1390, 1500, 1640, 1560], [1620, 1530, 2090, 1586], [2070, 1450, 2230, 1540], [2200, 1130, 2270, 1470]].map((r, i) => ({ id: 'yard' + i, r })), { id: 'shed', r: [1930, 1090, 2230, 1212] },
    { id: 'rockA', e: [1790, 1735, 190, 62] }, { id: 'rockB', e: [2075, 1660, 70, 34] }, { id: 'palm1', e: [118, 700, 26, 14] }, { id: 'palm2', e: [985, 1190, 26, 14] }, { id: 'palm3', e: [1015, 770, 24, 13] }, { id: 'palm4', e: [1200, 1660, 28, 15] }, { id: 'palm5', e: [1330, 1700, 28, 15] }, { id: 'palm6', e: [2290, 1010, 24, 13] }, { id: 'palm7', e: [108, 1180, 26, 14] }, { id: 'palm8', e: [1590, 1052, 24, 13] }, { id: 'palm9', e: [690, 1735, 26, 14] }, { id: 'gateL', r: [1980, 500, 2112, 640] }, { id: 'gateR', r: [2262, 500, 2394, 640] }, { id: 'well', e: [1100, 1050, 66, 34] }, { id: 'dummyA', e: [480, 798, 22, 12] }, { id: 'dummyB', e: [690, 804, 22, 12] }, { id: 'barrel', e: [1912, 1192, 46, 18] }
  ],
  gate: { id: 'northDoor', r: [2112, 540, 2262, 596] },                                       // opens when the guardian is calm
  folk: [{ id: 'teacher', at: P.teacher }, { id: 'merchant', at: P.merchant }, { id: 'keeper', at: P.keeper }],
  targets: [[430, 900], [600, 850], [760, 930]], boxes: [[1070, 1240], [1880, 1000], [1150, 1790], [820, 640]].map(([x, y]) => [x, y]), key: P.key, chest: P.chest, camel: P.camel, yard: P.yard,
  arena: { at: P.arena, r: 300, bells: [[1650, 915], [2070, 716]] }, puzzle: { tens: 4, choices: [14, 40, 4, 44], answer: 1 }
});

// Chapter 5, Buried Ruins: places, blocking shapes and the things of the missions. The rules are in c05-rules.js, the look in
// c05-look.js. The plan follows the design of 25 December 2026 and the approved blueprint; all numbers are map pixels.
import { RULES } from './c05-rules.js';
const P = { start: [170, 1660], shasha: [440, 1540], gate: [1200, 1290], court: [1200, 1130], north: [500, 700] };
export const SIZE = 330;   // how wide a character on a stone slab is; seen from above at a slant it is less high
// Where a stroke begins, in the numbers of the stroke drawings (content/data/strokes.json: 1024 wide, the line at 0, 900 above it).
const dots = (x, y, list) => list.map(([a, b]) => [Math.round(x + (a / 1024 - .5) * SIZE), Math.round(y + ((900 - b) / 1024 - .5) * SIZE * .62)]);
const slab = (char, x, y, strokes, list) => ({ char, at: [x, y], strokes, dots: dots(x, y, list) });
const JARS = [[1280, 800, 0, 0], [1406, 800, 2, 1], [1532, 800, 1, 1], [1658, 800, 3, 0], [1280, 950, 3, 1], [1406, 950, 1, 0], [1532, 950, 0, 1], [1658, 950, 2, 0]];
const HEAPS = [['fish', 'yú', '鱼', 822, 1450], ['chick', 'jī', '鸡', 1010, 1440], ['rice', 'mǐ', '米', 1510, 1420], ['horse', 'mǎ', '马', 1800, 1420], ['goose', 'é', '鹅', 2130, 1530], ['rabbit', 'tù', '兔', 740, 1700], ['shirt', 'yī', '衣', 1640, 1720], ['book', 'shū', '书', 1960, 1710]];
export const C05 = Object.freeze({
  id: 'w03.c05', no: 5, rules: RULES, boss: 'ashou', size: [2400, 1880], places: P, start: P.start, checkpoint: [1790, 1120],
  required: ['w03.c05.l01', 'w03.c05.l02', 'w03.c05.l03'], missions: [1, 2, 3], extra: [4],
  area: [[70, 700], [430, 650], [430, 585], [570, 585], [570, 650], [1740, 660], [2345, 700], [2345, 1830], [70, 1830]],
  blocks: [
    { id: 'wallW', r: [60, 1222, 960, 1252] }, { id: 'wallE', r: [1440, 1222, 2360, 1252] }, { id: 'gateL', r: [950, 1196, 1112, 1262] }, { id: 'gateR', r: [1288, 1196, 1450, 1262] },
    { id: 'dune', r: [1100, 1196, 1300, 1262], until: 'write' },                                  // the sand in the gate, until it has run off
    { id: 'tent', r: [560, 1300, 800, 1370] }, { id: 'table', e: [300, 1500, 62, 26] }, { id: 'hall', r: [1800, 600, 2350, 716] }, { id: 'fireL', e: [1838, 985, 32, 15] }, { id: 'fireR', e: [2300, 968, 32, 15] },
    ...[[1846, 802], [1950, 758], [2190, 758], [2294, 802]].map(([x, y], i) => ({ id: 'fire' + i, e: [x, y, 20, 10] })), { id: 'colA', e: [110, 880, 30, 16] }, { id: 'colB', e: [1010, 760, 30, 16] }, { id: 'colC', e: [96, 1130, 30, 16] }, ...JARS.map(([x, y], i) => ({ id: 'jar' + i, e: [x, y - 4, 30, 13] })), ...HEAPS.map(([id, , , x, y]) => ({ id: 'sign ' + id, e: [x, y - 40, 40, 11] })), { id: 'colD', e: [1760, 800, 30, 16] }, { id: 'colE', e: [2290, 1390, 30, 16] }, { id: 'colF', e: [2230, 1160, 34, 18] },
    { id: 'rockA', e: [1160, 1810, 120, 40] }, { id: 'rockB', e: [2310, 1690, 60, 30] }, { id: 'rockC', e: [90, 1760, 60, 30] }, { id: 'rockD', e: [650, 660, 62, 30] }, { id: 'rockE', e: [340, 650, 62, 30] },
    { id: 'palmA', e: [1650, 1324, 24, 13] }, { id: 'palmB', e: [2200, 1790, 24, 13] }, { id: 'palmC', e: [100, 1410, 24, 13] }, { id: 'palmD', e: [1640, 700, 24, 13] }, { id: 'head', e: [1390, 1590, 92, 40] }
  ],
  say: { 'hint.shield': 'hint.stones', 'hint.open': 'hint.stonesGone', 'hint.ring': 'hint.ringLight', 'goal.clear': 'goal.clear5', 'goal.hello': 'goal.hello5', shut: 'shut5', open: 'open5', 'goal.guardian': 'goal.ashou', 'act.strike': 'act.touch', 'act.bell': 'act.light', 'goal.dig': 'goal.dig5' }, thanks: 'ashouThanks',
  gate: { id: 'slabs', r: [430, 588, 570, 650] },                                                // fallen stones on the road to the labyrinth, until the guardian can read again
  folk: [{ id: 'shasha', at: P.shasha }],
  near: [[-60, 1222], [2460, 1222], [2460, 1900], [-60, 1900]],                                    // the field in front of the wall
  // 1. The old map names four places in pinyin. Under the right pictures the sand runs off; the others are only sand.
  digs: [{ py: 'tù', char: '兔', heap: 5 }, { py: 'mǐ', char: '米', heap: 2 }, { py: 'shū', char: '书', heap: 7 }, { py: 'jī', char: '鸡', heap: 1 }],
  heaps: HEAPS,
  // 2. Three characters on stone slabs, written stroke by stroke
  slabs: [slab('大', 772, 1050, ['横', '撇', '捺'], [[232, 450], [442, 790], [505, 405]]), slab('山', 390, 1050, ['竖', '竖折', '竖'], [[500, 730], [222, 385], [824, 480]]), slab('火', 606, 832, ['点', '撇', '撇', '捺'], [[226, 520], [765, 590], [470, 760], [520, 365]])],
  // 3. Eight jars, four pairs of picture and character
  pairs: [['sun', '日'], ['moon', '月'], ['eye', '目'], ['bird', '鸟']],
  jars: JARS,
  fires: [[1846, 806], [1950, 762], [2190, 762], [2294, 806]],                                     // one is lit for every pair
  arena: { at: [2070, 866], r: 260, warn: 2, every: 4, bells: [[1838, 1003], [2300, 986]] },
  // extra: three old stone figures and the shelves of the museum
  figs: [{ id: 'fish', word: '鱼', at: [2210, 1320] }, { id: 'star', word: '星星', at: [1160, 700] }, { id: 'horse', word: '马', at: [150, 1010] }],
  shelves: [{ says: '山上有', fig: 2, at: [250, 1340] }, { says: '水里有', fig: 0, at: [370, 1340] }, { says: '天上有', fig: 1, at: [490, 1340] }],
  // the pinyin of the map is read aloud as the word it stands for
  spoken: (s, lang) => { const d = s.stage === 'dig' && C05.digs[s.dug]; return d ? [lang === 'zh' ? `找一找：${d.char}。` : `${d.char}。`, 'zh'] : null; },
  asks: { read: { code: 800, stage: 'read', steps: [{ say: 'read1', zh: '木', spoken: '木。树木的木。', choices: [{ n: 'mǔ' }, { n: 'mù' }, { n: 'bù' }], answer: 1 }, { say: 'read2', pic: { kind: 'hanzi', char: '人' }, choices: [{ pic: { kind: 'strokes', list: ['捺'] }, name: '捺' }, { pic: { kind: 'strokes', list: ['撇'] }, name: '撇' }, { pic: { kind: 'strokes', list: ['横'] }, name: '横' }], answer: 1 }, { say: 'read3', pic: { kind: 'thing', id: 'hand' }, choices: [{ n: '足' }, { n: '口' }, { n: '手' }], answer: 2 }] } }
});

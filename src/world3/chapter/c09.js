// Chapter 9, Sunspire Pyramid: three halls that can be played in any order, and a lion who never asks for help. The rules are in
// c09-rules.js, the look in c09-look.js. The plan follows the design the owner approved on 25 December 2026; all numbers are map pixels.
import { RULES } from './c09-rules.js';
const P = { start: [1200, 2100], mili: [1040, 1690], gate: [1200, 1880], door: [1200, 1030], north: [1200, 690] };
export const WAYS = [1800, 1980, 2160], BARS = [1630, 1430, 1230], WALLX = [760, 1640], WALLY = [1880, 1420, 1030];
const o3 = (zh, ms, en) => [zh, ms, en], SOCKETS = [[1000, 1950], [1200, 1928], [1400, 1950]], HOMES = [[230, 1130], [440, 1130], [640, 1130]], CHESTS = [[1790, 1984], [1990, 1984], [2190, 1984]], STONES = [1716, 1826, 1936, 2046, 2156, 2266].map(x => [x, 2096]), BRING = [[690, 900], [1710, 900]], RIGHT = [1, 0, 2];
const [XL, XR] = WALLX, [Y1, Y2, Y3] = WALLY, wide = 66;
// a wall that runs sideways, with doors: [from, to] pairs between the doors
const across = (y, parts, id) => parts.map(([a, b], i) => ({ id: id + i, r: [a, y - 22, b, y + 14] })), back = (x, parts, id) => parts.map(([a, b], i) => ({ id: id + i, r: [x - 20, a, x + 20, b] }));
export const C09 = Object.freeze({
  id: 'w03.c09', no: 9, rules: RULES, boss: 'shishi', size: [2400, 2200], places: P, start: P.start, checkpoint: [1200, 1330],
  required: ['w03.c09.l01', 'w03.c09.l02', 'w03.c09.l03'], missions: [1, 2, 3], extra: [4],
  area: [[84, 640], [1130, 640], [1130, 585], [1270, 585], [1270, 640], [2316, 640], [2316, 2160], [84, 2160]],
  blocks: [
    ...across(Y1, [[60, 1112], [1288, 2360]], 'front'), ...across(Y2, [[XL - 20, 1112], [1288, XR + 20]], 'inner'), ...across(Y3, [[60, 1112], [1288, 2360]], 'stairs'),
    ...back(XL, [[Y3, 1570], [1740, Y1]], 'left'), ...back(XR, [[Y3, 1150], [1290, 1700], [1850, Y1]], 'right'),
    { id: 'pyramid', r: [1112, Y1 - 14, 1288, Y1 + 8], until: 'hello' }, { id: 'lion', r: [1112, Y3 - 14, 1288, Y3 + 8], until: 'guardian' }, { id: 'side', r: [XR - 14, 1150, XR + 14, 1290], until: s => s.cool >= 3 },
    // three times three ways through the Hall of Courage: only the safe one opens, the others are closed and nobody is hurt to show why
    ...BARS.flatMap((y, k) => [[XR + 20, WAYS[0] - wide], [WAYS[0] + wide, WAYS[1] - wide], [WAYS[1] + wide, WAYS[2] - wide], [WAYS[2] + wide, 2360]].map(([a, b], i) => ({ id: `bar${k}${i}`, r: [a, y - 14, b, y + 10] }))),
    ...BARS.flatMap((y, k) => WAYS.map((x, j) => ({ id: `way${k}${j}`, r: [x - wide, y - 12, x + wide, y + 8], ...(j === RIGHT[k] ? { until: s => (s.way ?? 0) > k } : {}) }))),
    ...SOCKETS.filter((_, i) => i !== 1).map(([x, y], i) => ({ id: 'socket' + i, e: [x, y - 6, 34, 14] })), { id: 'shelf', e: [230, 1120, 76, 20] }, { id: 'basket', e: [440, 1122, 50, 18] }, { id: 'kitchen', e: [640, 1120, 72, 20] },
    { id: 'table', e: [1200, 1222, 112, 26] }, ...CHESTS.map(([x, y], i) => ({ id: 'chest' + i, e: [x, y - 6, 52, 18] })), { id: 'blankets', e: [690, 884, 54, 18] }, { id: 'waterjar', e: [1710, 884, 46, 18] },
    ...[[300, 760], [500, 960], [1900, 960], [2100, 760], [930, 1500], [1470, 1500], [930, 1140], [1470, 1140]].map(([x, y], i) => ({ id: 'column' + i, e: [x, y - 4, 34, 15] })), { id: 'vaseA', e: [180, 960, 34, 15] }, { id: 'vaseB', e: [2220, 960, 34, 15] }
  ],
  say: { 'hint.shield': 'hint.blocks', 'hint.open': 'hint.blocksGone', 'hint.ring': 'hint.ringLight', 'goal.clear': 'goal.clear9', 'goal.hello': 'goal.hello9', shut: 'shut9', open: 'open9', 'goal.guardian': 'goal.shishi', calm: 'comfort', 'act.strike': 'act.touch', 'act.sigil': 'act.place', 'act.thing': 'act.take', 'act.way': 'act.choose', 'act.bring': 'act.take', 'act.word': 'act.take' }, thanks: 'shishiThanks',
  gate: { id: 'temple', r: [1130, 588, 1270, 640] },                                                 // the door to the temple, until Shishi gives the Golden Key
  folk: [], sockets: SOCKETS,
  // 1. Hall of Light: every thing goes back to its place. home: 0 shelf, 1 basket, 2 kitchen
  homes: HOMES, things: [['openbook', 190, 1400, 0], ['ball', 430, 1320, 1], ['plate', 640, 1420, 2], ['toycar', 230, 1620, 1], ['book', 470, 1560, 0], ['cup', 600, 1800, 2]],
  // 2. Hall of Courage: warm up, three safe ways, cool down
  circles: [[1830, 1772], [2130, 1772]], right: RIGHT, rest: [1980, 1116],
  // 3. Hall of Wisdom: the stone table, one child at each side
  table: [1200, 1230], sides: [[1066, 1256], [1334, 1256]],
  arena: { at: [1200, 850], r: 250, warn: 2, every: 4, bells: BRING, bring: true },
  // extra: three chests, two words on each lid, the third one lies among six stones
  chests: CHESTS.map((at, i) => ({ at, thing: ['water', 'book', 'fish'][i], shown: [['水', 'air'], ['buku', 'book'], ['鱼', 'fish']][i], word: ['water', '书', 'ikan'][i] })), stones: STONES.map((at, i) => ({ at, word: ['书', 'sun', 'ikan', '山', 'water', 'bola'][i] })),
  asks: { duty: { code: 1200, stage: 'duty', steps: [
    { say: 'duty1', pic: { kind: 'thing', id: 'openbook' }, choices: [{ n: o3('先玩', 'Main dahulu', 'Play first') }, { n: o3('先做功课', 'Buat kerja sekolah dahulu', 'Do homework first') }, { n: o3('先看电视', 'Tonton TV dahulu', 'Watch TV first') }], answer: 1 },
    { say: 'duty2', pic: { kind: 'thing', id: 'car' }, choices: [{ n: o3('车子中间', 'celah kereta', 'between the cars') }, { n: o3('转弯的地方', 'selekoh jalan', 'at the bend') }, { n: o3('斑马线', 'lintasan zebra', 'the zebra crossing') }], answer: 2 },
    { say: 'duty3', pic: { kind: 'thing', id: 'table' }, choices: [{ n: o3('大家一起做', 'Semua buat bersama', 'Everybody helps') }, { n: o3('一个人做完', 'Seorang buat semua', 'One does it all') }, { n: o3('大家都等', 'Semua menunggu', 'Everybody waits') }], answer: 0 }] } },
  told: (s, t, h) => (s.stage !== 'halls' ? null : RULES.told(s, t, h))
});

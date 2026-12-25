// Chapter 7, Moonlight Bazaar: the market, the canal and the lantern garden. The rules are in c07-rules.js, the look in
// c07-look.js. The plan follows the design of 25 December 2026 and the approved blueprint; all numbers are map pixels.
import { RULES } from './c07-rules.js';
const P = { start: [170, 1430], tiao: [430, 1346], fu: [980, 1138], pay: [980, 1250], square: [980, 1510], bridge: [1710, 1348], north: [2070, 690] };
const STALLS = [330, 690, 1050, 1410].map(x => [x, 860]), PARCELS = [[170, 1640], [310, 1700], [450, 1640], [590, 1700]], RACK = [1340, 1200];
const COINS = [[1280, 1510, 50], [1192, 1602, 20], [980, 1640, 5], [768, 1602, 10], [680, 1510, 20], [768, 1418, 50], [980, 1380, 10], [1192, 1418, 5]];
const LAMPS = [[1930, 1230, 'RM1'], [2250, 1240, '10'], [2080, 1420, 'RM10'], [1930, 1630, '50'], [2240, 1640, 'RM5']];
export const C07 = Object.freeze({
  id: 'w03.c07', no: 7, rules: RULES, boss: 'dengdeng', size: [2400, 1880], places: P, start: P.start, checkpoint: [2080, 1100],
  required: ['w03.c07.l01', 'w03.c07.l02', 'w03.c07.l03'], missions: [1, 2, 3], extra: [4],
  area: [[84, 896], [1590, 896], [1800, 760], [1990, 700], [1990, 585], [2150, 585], [2150, 700], [2316, 740], [2316, 1800], [84, 1800]],
  blocks: [
    { id: 'canalN', r: [1640, 560, 1780, 1306] }, { id: 'canalS', r: [1640, 1390, 1780, 1900] }, { id: 'railN', r: [1552, 1302, 1868, 1306] }, { id: 'railS', r: [1552, 1390, 1868, 1394] },
    { id: 'ribbon', r: [1556, 1300, 1572, 1396], until: 'lamps' },                                  // the bridge is closed until everything for a lantern has been bought
    ...STALLS.map(([x, y], i) => ({ id: 'stall' + i, r: [x - 126, y - 80, x + 126, y + 34] })), { id: 'table', r: [866, 1150, 1094, 1212] }, { id: 'fu', e: [980, 1130, 44, 18] }, { id: 'tiao', e: [430, 1340, 26, 12] },
    ...PARCELS.map(([x, y], i) => ({ id: 'parcel' + i, e: [x, y - 6, 28, 11] })), { id: 'rack', r: [1150, 1180, 1530, 1212] }, ...LAMPS.map(([x, y], i) => ({ id: 'lamp' + i, e: [x, y - 4, 26, 13] })),
    { id: 'gongL', e: [1850, 948, 62, 12] }, { id: 'gongR', e: [2284, 948, 62, 12] }, { id: 'crates', e: [240, 1230, 70, 24] }, { id: 'potsA', e: [120, 1010, 40, 18] }, { id: 'potsB', e: [1470, 1560, 44, 18] }, { id: 'palmA', e: [1500, 1740, 24, 12] }, { id: 'bushA', e: [1870, 1470, 40, 18] }, { id: 'bushB', e: [860, 1780, 60, 18] }
  ],
  say: { 'hint.shield': 'hint.paper', 'hint.open': 'hint.paperOpen', 'hint.ring': 'hint.ringLight', 'goal.clear': 'goal.clear7', 'goal.hello': 'goal.hello7', shut: 'shut7', open: 'open7', 'goal.guardian': 'goal.dengdeng', calm: 'comfort', 'act.strike': 'act.touch', 'act.bell': 'act.gong', 'act.give': 'act.put', 'act.good': 'act.take', 'act.lantern': 'act.light' }, thanks: 'dengdengThanks',
  gate: { id: 'sky', r: [1990, 588, 2150, 650] },                                                  // the gate with the stars, until Dengdeng shines again
  folk: [{ id: 'tiao', at: P.tiao }, { id: 'fu', at: P.fu }],
  near: [[-60, 400], [1590, 400], [1590, 1960], [-60, 1960]],                                       // the market, this side of the canal
  // 1. Four parcels with a price. The cloth of every stall shows some money: the parcel belongs where it is just as much.
  parcels: [{ price: 'RM8', at: PARCELS[0], stall: 2 }, { price: '60', at: PARCELS[1], stall: 0 }, { price: 'RM6', at: PARCELS[2], stall: 3 }, { price: '85', at: PARCELS[3], stall: 1 }],
  stalls: [{ at: STALLS[0], money: ['50', '10'] }, { at: STALLS[1], money: ['50', '20', '10', '5'] }, { at: STALLS[2], money: ['RM5', 'RM1', 'RM1', 'RM1'] }, { at: STALLS[3], money: ['RM5', 'RM1'] }],
  // 2. Coins lie around the square. What a new lantern needs costs 45 sen, 70 sen and one ringgit; there is more than one right way.
  coins: COINS, shop: [{ id: 'paper', price: 45, way: [1, 4, 7] }, { id: 'wick', price: 70, way: [0, 1] }, { id: 'dust', price: 100, way: [0, 5] }],
  // 3. Five lanterns of the garden, from the smallest value to the biggest
  lamps: LAMPS,
  arena: { at: [2070, 880], r: 250, warn: 2, every: 4, bells: [[1850, 964], [2284, 964]] },
  // extra: three strings of little lanterns, as many as the tally marks say
  rack: { at: RACK, strings: [{ x: RACK[0] - 110, n: 4 }, { x: RACK[0], n: 2 }, { x: RACK[0] + 110, n: 5 }], y: RACK[1] + 46 },
  asks: { light: { code: 1000, stage: 'light', steps: [
    { say: 'light1', choices: ['RM1', 'RM5', 'RM10'].map(v => ({ pic: { kind: 'money', list: [v] }, name: v })), answer: 1 },
    { say: 'light2', pic: { kind: 'money', list: ['20', '10', '10'] }, choices: [{ n: '30' }, { n: '50' }, { n: '40' }], answer: 2 },
    { say: 'light3', pic: { kind: 'money', list: ['50'] }, choices: [{ n: '5' }, { n: '2' }, { n: '4' }], answer: 0 }] } },
  // what the line at the top says while the twins are shopping
  told: (s, t) => { const o = s.stage === 'shop' && C07.shop[s.bought]; return o ? t('bazaar.buy', { w: t('bazaar.things')[s.bought], p: t('bazaar.price')[s.bought] }) : null; }
});

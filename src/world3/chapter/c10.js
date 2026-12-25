// Chapter 10, Temple of the Golden Sun: the whole world once more. A number lock, three halls that the twins may share between them,
// and a giant of sun stone who gets his heart back. The rules are in c10-rules.js, the look in c10-look.js. All numbers are map pixels.
import { RULES } from './c10-rules.js';
const P = { start: [1200, 2100], gate: [1200, 1880], door: [1200, 1040], north: [1200, 760], teacher: [1010, 1640] }, X = [780, 1620], Y = [1880, 1440, 1040];
const o3 = (zh, ms, en) => [zh, ms, en], sen = n => o3(`${n} 仙`, `${n} sen`, `${n} sen`), hour = n => o3(`${n} 时`, `pukul ${n}`, `${n} o’clock`);
const across = (y, parts, id) => parts.map(([a, b], i) => ({ id: id + i, r: [a, y - 22, b, y + 14] })), back = (x, parts, id) => parts.map(([a, b], i) => ({ id: id + i, r: [x - 20, a, x + 20, b] }));
const STANDS = [180, 340, 500, 660].map(x => [x, 1540]), PLATES = [[700, 1234], [990, 1234], [1410, 1234], [1700, 1234], [700, 1356], [990, 1356], [1410, 1356], [1700, 1356]], SHARDS = [[540, 940], [1500, 1116], [1860, 940]];
export const C10 = Object.freeze({
  id: 'w03.c10', no: 10, rules: RULES, boss: 'yaoyao', size: [2400, 2200], places: P, start: P.start, checkpoint: [1200, 1200],
  required: ['w03.c10.l01', 'w03.c10.l02', 'w03.c10.l03'], missions: [1, 2, 3], extra: [4],
  area: [[84, 650], [2316, 650], [2316, 2160], [84, 2160]],
  blocks: [
    ...across(Y[0], [[60, 1112], [1288, 2360]], 'front'), ...across(Y[1], [[60, 1112], [1288, 2360]], 'inner'), ...across(Y[2], [[60, 1112], [1288, 2360]], 'stairs'), ...back(X[0], [[Y[1], 1580], [1745, Y[0]]], 'left'), ...back(X[1], [[Y[1], 1580], [1745, Y[0]]], 'right'), ...back(440, [[Y[2], Y[1]]], 'gardenL'), ...back(1960, [[Y[2], Y[1]]], 'gardenR'),
    { id: 'temple', r: [1112, Y[0] - 14, 1288, Y[0] + 8], until: 'hello' }, { id: 'sun', r: [1112, Y[2] - 14, 1288, Y[2] + 8], until: 'guardian' },
    { id: 'cornerL', r: [60, Y[2], 440, Y[1]] }, { id: 'cornerR', r: [1960, Y[2], 2360, Y[1]] },          // gardens with water, only to look at
    { id: 'wheelT', e: [1000, 1944, 44, 18] }, { id: 'wheelO', e: [1400, 1944, 44, 18] }, { id: 'legend', e: [430, 1996, 60, 20] }, { id: 'teacher', e: [P.teacher[0], P.teacher[1] - 6, 34, 15] },
    ...STANDS.map(([x, y], i) => ({ id: 'stand' + i, e: [x, y - 6, 40, 16] })), { id: 'board', e: [1970, 1534, 118, 20] }, { id: 'picture', e: [830, 1100, 92, 18] },
    ...SHARDS.map(([x, y], i) => ({ id: 'shard' + i, e: [x, y - 6, 34, 14] })), { id: 'altar', e: [1200, 936, 58, 16] }, { id: 'mirrorL', e: [740, 842, 50, 14] }, { id: 'mirrorR', e: [1660, 842, 50, 14] }, { id: 'sign', e: [1986, 716, 48, 14] },
    ...[[250, 760], [250, 940], [2150, 940], [2150, 760], [920, 1500], [1480, 1500]].map(([x, y], i) => ({ id: 'column' + i, e: [x, y - 4, 34, 15] }))
  ],
  say: { 'hint.shield': 'hint.clouds', 'hint.open': 'hint.cloudsGone', 'hint.ring': 'hint.ringLight', 'goal.clear': 'goal.clear10', 'goal.hello': 'goal.hello10', shut: 'shut10', open: 'open10', 'goal.guardian': 'goal.yaoyao', 'goal.gate': 'goal.lock', 'goal.halls': 'goal.trials', 'goal.heart': 'goal.sunheart', calm: 'warmth', 'act.strike': 'act.touch', 'act.wheel': 'act.turn', 'act.num': 'act.take', 'act.put': 'act.place', 'act.char': 'act.choose', 'act.syl': 'act.choose', 'act.bell': 'act.turn', 'act.legend': 'act.chest', 'act.piece': 'act.take', 'act.heart': 'act.place' }, thanks: 'yaoyaoThanks',
  gate: { id: 'world4', r: [1130, 540, 1270, 600] },                                               // World 4 is not open yet: only a sign stands there
  folk: [{ id: 'teacher', at: P.teacher }],
  // 1. The number lock: four tens and two ones
  wheels: [[1000, 1950], [1400, 1950]], from: [1, 7], number: [4, 2],
  // 2a. Number hall: four stands wait for the right stone
  stands: [{ at: STANDS[0], coins: ['20', '20', '10'], n: sen(50) }, { at: STANDS[1], hour: 7, n: hour(7) }, { at: STANDS[2], coins: ['RM5', 'RM1'], n: o3('RM6', 'RM6', 'RM6') }, { at: STANDS[3], hour: 11, n: hour(11) }],
  nums: [hour(11), sen(50), o3('RM5', 'RM5', 'RM5'), hour(7), o3('RM6', 'RM6', 'RM6'), sen(70)].map((n, i) => ({ at: [150 + i * 112, 1796], n })), fits: [1, 3, 4, 0],
  // 2b. Character hall: the picture asks, eight plates answer
  plates: PLATES.map((at, i) => ({ at, char: ['日', '火', '月', '山', '木', '水', '人', '口'][i] })), seek: [['moon', '月'], ['pond', '水'], ['sun', '日'], ['fire', '火']], picture: [830, 1100],
  // 2c. Word hall: one syllable or one letter is missing
  words: [{ thing: 'book', lang: 'ms', word: 'buku', show: 'bu＿', choices: ['la', 'ku', 'ju'], answer: 1 }, { thing: 'ball', lang: 'ms', word: 'bola', show: '＿la', choices: ['bu', 'be', 'bo'], answer: 2 }, { thing: 'sun', lang: 'en', word: 'sun', show: '＿un', choices: ['s', 'p', 'd'], answer: 0 }, { thing: 'dog', lang: 'en', word: 'dog', show: '＿og', choices: ['c', 'd', 'p'], answer: 1 }],
  board: [1970, 1534], tiles: [[1780, 1720], [1970, 1720], [2160, 1720]],
  // 3. The Heart of the Sun: three pieces for one place
  shards: SHARDS, altar: [1200, 940],
  arena: { at: [1200, 780], r: 280, warn: 3, every: 5, wide: 150, bells: [[740, 860], [1660, 860]] },
  legend: [430, 1996],
  asks: {
    riddle: { code: 1300, stage: 'riddle', steps: [
      { say: 'sun1', pic: { kind: 'tens-ones', tens: 3, ones: 6 }, choices: [{ n: '63' }, { n: '36' }, { n: '30' }], answer: 1 },
      { say: 'sun2', pic: { kind: 'thing', id: 'mountain' }, choices: [{ n: '水' }, { n: '木' }, { n: '山' }], answer: 2 },
      { say: 'sun3', pic: { kind: 'thing', id: 'ball' }, choices: [{ n: 'bola' }, { n: 'buku' }, { n: 'baju' }], answer: 0 }] },
    // extra: five friendly riddles about living things and safety, at the old chest beside the temple
    legend: { code: 1310, later: true, steps: [
      { say: 'old1', choices: ['stone', 'tree', 'car'], answer: 1 }, { say: 'old2', choices: ['chair', 'cat', 'horse'], answer: 0 }, { say: 'old3', choices: ['pond', 'burrow', 'nest'], answer: 2 },
      { say: 'old4', choices: [{ n: o3('斑马线', 'lintasan zebra', 'zebra crossing') }, { n: o3('车子中间', 'celah kereta', 'between cars') }, { n: o3('转弯的地方', 'selekoh jalan', 'road bend') }], answer: 0 },
      { say: 'old5', choices: [{ n: o3('睡觉', 'tidur', 'sleep') }, { n: o3('热身', 'panaskan badan', 'warm up') }, { n: o3('吃很多', 'makan banyak', 'eat a lot') }], answer: 1 }] } },
  names: { stone: o3('石头', 'batu', 'stone'), tree: o3('树', 'pokok', 'tree'), car: o3('车子', 'kereta', 'car'), chair: o3('椅子', 'kerusi', 'chair'), cat: o3('猫', 'kucing', 'cat'), horse: o3('马', 'kuda', 'horse'), pond: o3('池塘', 'kolam', 'pond'), burrow: o3('地洞', 'lubang', 'burrow'), nest: o3('鸟窝', 'sarang burung', 'nest') },
  // the film at the end: [second, middle x, middle y, how wide]
  finale: [[0, 1200, 640, 900], [3.6, 1200, 560, 760], [7.2, 1200, 330, 1100], [10.4, 1200, 700, 1900], [15, 1200, 780, 2100]],
  told: (s, t, h) => RULES.told(s, t, h)
});

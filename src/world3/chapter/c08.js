// Chapter 8, Starlight Observatory: two terraces on a hill under the stars. The rules are in c08-rules.js, the look in c08-look.js.
// The plan follows the design of 25 December 2026 and the approved blueprint; all numbers are map pixels.
import { RULES } from './c08-rules.js';
const P = { start: [170, 1690], yuan: [360, 1604], gate: [1200, 1470], north: [2200, 690], lever: [1010, 1300], board: [512, 1000] };
const CLOCKS = [[610, 1590], [1000, 1590], [1480, 1590]], RULERS = [[560, 1772], [960, 1772], [1400, 1772]], BEDS = [[1800, 1732], [2010, 1758], [2220, 1732]], MIRRORS = [[1600, 1300], [2160, 1180], [1920, 880]];
export const CAL = Object.freeze({ x: 206, y: 1070, w: 102, h: 52, first: 1, days: 31 });               // March 2027 begins on a Monday; the week begins with Sunday
export const dayAt = d => { const i = CAL.first + d - 1; return [CAL.x + (i % 7) * CAL.w, CAL.y + Math.floor(i / 7) * CAL.h]; };
// the four little pictures of the sky around a mirror: left morning, behind noon, right afternoon, in front night
export const PARTS = [[-112, 4], [0, -126], [112, 4], [0, 74]];
const o3 = (zh, ms, en) => [zh, ms, en];
export const C08 = Object.freeze({
  id: 'w03.c08', no: 8, rules: RULES, boss: 'beibei', size: [2400, 1880], places: P, start: P.start, checkpoint: [1200, 1350],
  required: ['w03.c08.l01', 'w03.c08.l02', 'w03.c08.l03'], missions: [1, 2, 3], extra: [4],
  area: [[84, 780], [1160, 780], [1230, 756], [1570, 756], [1640, 780], [1990, 740], [2130, 700], [2130, 585], [2270, 585], [2270, 700], [2316, 720], [2316, 1830], [84, 1830]],
  blocks: [
    { id: 'wallW', r: [60, 1448, 1112, 1486] }, { id: 'wallE', r: [1288, 1448, 2360, 1486] }, { id: 'pillarL', r: [1076, 1444, 1122, 1492] }, { id: 'pillarR', r: [1278, 1444, 1324, 1492] },
    { id: 'chain', r: [1122, 1456, 1278, 1482], until: 'month' },                                  // a chain of stars, until the three clocks are right
    ...CLOCKS.flatMap(([x, y], i) => [{ id: 'clock' + i, r: [x - 76, y - 34, x + 76, y + 10] }, { id: 'wheel' + i, e: [x - 132, y + 16, 24, 12] }, { id: 'cord' + i, e: [x + 122, y + 16, 20, 10] }]), { id: 'scope', r: [1868, 1548, 2052, 1608] }, { id: 'yuan', e: [360, 1598, 34, 15] },
    { id: 'dome', e: [1400, 666, 190, 78] }, { id: 'lever', r: [950, 1268, 1074, 1306] }, { id: 'headL', r: [150, 996, 874, 1024] },
    ...MIRRORS.flatMap(([x, y], i) => [{ id: 'mirror' + i, e: [x, y, 48, 24] }, ...PARTS.map(([dx, dy], k) => ({ id: `part${i}${k}`, e: [x + dx, y + dy - 3, 20, 8] }))]), ...BEDS.map(([x, y], i) => ({ id: 'bed' + i, e: [x, y - 4, 38, 15] })),
    { id: 'bellL', e: [1130, 964, 74, 12] }, { id: 'bellR', e: [1670, 964, 74, 12] }, { id: 'orrery', e: [300, 872, 38, 16] }, { id: 'books', e: [600, 850, 66, 20] }, { id: 'rockA', e: [2270, 960, 58, 26] }, { id: 'rockB', e: [120, 1330, 58, 26] }, { id: 'rockC', e: [2290, 1590, 50, 26] }, { id: 'palmA', e: [980, 850, 22, 12] }, { id: 'palmB', e: [1330, 1390, 20, 12] }
  ],
  say: { 'hint.shield': 'hint.stars', 'hint.open': 'hint.starsOpen', 'hint.ring': 'hint.ringLight', 'goal.clear': 'goal.clear8', 'goal.hello': 'goal.hello8', shut: 'shut8', open: 'open8', 'goal.guardian': 'goal.beibei', calm: 'awake', 'act.strike': 'act.touch', 'act.wheel': 'act.turn', 'act.toll': 'act.bell', 'act.mirror': 'act.turn', 'act.day': 'act.choose', 'act.gem': 'act.take', 'act.bed': 'act.place' }, thanks: 'beibeiThanks',
  gate: { id: 'sun', r: [2130, 588, 2270, 650] },                                                  // the gate to the pyramid, until the Great Bear knows the time again
  folk: [{ id: 'yuan', at: P.yuan }],
  near: [[-60, 1486], [2460, 1486], [2460, 1960], [-60, 1960]],                                      // the lower terrace
  // 1. Three stone clocks: the wheel moves the short hand by one hour, the bell says whether it is right
  clocks: [{ at: CLOCKS[0], from: 12, hour: 3 }, { at: CLOCKS[1], from: 5, hour: 7 }, { at: CLOCKS[2], from: 8, hour: 11 }],
  // 2. Three days on the calendar of March 2027
  find: [20, 7, 31], calendar: CAL,
  // 3. Three moon mirrors, each has to look to the right part of the day: 0 morning, 1 noon, 2 afternoon, 3 night
  mirrors: [{ at: MIRRORS[0], from: 2, want: 0 }, { at: MIRRORS[1], from: 3, want: 1 }, { at: MIRRORS[2], from: 0, want: 3 }], lamp: [998, 1224], roof: [1400, 520],
  arena: { at: [1400, 900], r: 250, warn: 2, every: 4, bells: [[1130, 980], [1670, 980]] },
  // extra: three moon crystals on their rulers, three stones that wait for a length
  rods: RULERS.map((at, i) => ({ at, cm: [7, 9, 4][i] })), beds: BEDS.map((at, i) => ({ at, cm: [4, 7, 9][i] })),
  asks: { night: { code: 1100, stage: 'night', steps: [
    { say: 'night1', pic: { kind: 'clock', hour: 8 }, choices: [{ n: '12' }, { n: '8' }, { n: '7' }], answer: 1 },
    { say: 'night2', pic: { kind: 'thing', id: 'moon' }, choices: [{ n: o3('上午', 'pagi', 'morning') }, { n: o3('中午', 'tengah hari', 'noon') }, { n: o3('晚上', 'malam', 'night') }], answer: 2 },
    { say: 'night3', choices: [{ n: o3('星期三', 'Rabu', 'Wednesday') }, { n: o3('星期一', 'Isnin', 'Monday') }, { n: o3('星期五', 'Jumaat', 'Friday') }], answer: 0 }] } },
  told: (s, t) => (s.stage === 'month' && s.found < 3 ? t('sky.seek', { d: t('sky.find')[s.found] }) : null)
});

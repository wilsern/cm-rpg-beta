// Chapter 3, Palm Oasis: places, blocking shapes and the things of the missions. The rules are in c03-rules.js, the look in
// c03-look.js. The plan follows the approved design proposal of 25 December 2026; all numbers are map pixels.
import { RULES } from './c03-rules.js';
const P = { start: [1152, 1770], heron: [1100, 1330], fountain: [700, 1150], jugs: [1225, 1345], bench: [345, 952], north: [1410, 700] };
export const C03 = Object.freeze({
  id: 'w03.c03', no: 3, rules: RULES, boss: 'xiaolu', size: [2400, 1880], places: P, start: P.start, checkpoint: [1610, 800],
  required: ['w03.c03.l01', 'w03.c03.l02', 'w03.c03.l03'], missions: [1, 2, 3], extra: [4],
  area: [[70, 700], [620, 660], [1330, 660], [1330, 585], [1490, 585], [1490, 660], [1760, 690], [2345, 700], [2345, 1830], [70, 1830]],
  blocks: [
    { id: 'hut', r: [800, 1240, 1062, 1306] }, { id: 'houseA', r: [452, 1262, 668, 1334] }, { id: 'houseB', r: [1236, 1130, 1462, 1200] }, { id: 'houseC', r: [190, 1408, 378, 1470] }, { id: 'fountain', e: [700, 1092, 96, 46] },
    { id: 'wallL', r: [70, 1004, 336, 1030] }, { id: 'wallR', r: [508, 1004, 640, 1030] }, { id: 'postL', e: [350, 1020, 14, 8] }, { id: 'postR', e: [494, 1020, 14, 8] }, { id: 'bench', e: [345, 905, 86, 20] },
    { id: 'plantA', e: [175, 840, 44, 22] }, { id: 'plantB', e: [345, 780, 44, 22] }, { id: 'plantC', e: [515, 840, 44, 22] },
    { id: 'gateA', e: [960, 930, 88, 22] }, { id: 'gateB', e: [1480, 985, 88, 22] }, { id: 'gateC', e: [1800, 1190, 88, 22] },
    { id: 'falls', r: [1720, 560, 2400, 690] }, { id: 'pond', e: [2080, 716, 215, 46] }, { id: 'dewL', e: [1848, 985, 28, 14] }, { id: 'dewR', e: [2312, 955, 28, 14] },
    { id: 'nesttree', e: [1950, 1560, 26, 14] }, { id: 'burrow', e: [2150, 1455, 92, 40] }, { id: 'holetree', e: [2240, 1650, 48, 24] },
    { id: 'rockL', e: [1262, 650, 66, 32] }, { id: 'rockR', e: [1560, 650, 66, 32] }, { id: 'rockC', e: [1180, 1590, 66, 32] }, { id: 'rockD', e: [90, 1590, 60, 30] },
    { id: 'palm1', e: [120, 1220, 26, 14] }, { id: 'palm2', e: [770, 760, 26, 14] }, { id: 'palm3', e: [2290, 1190, 24, 13] }, { id: 'palm4', e: [1600, 1640, 26, 14] }, { id: 'palm5', e: [1140, 760, 24, 13] }, { id: 'palm6', e: [640, 1700, 26, 14] }, { id: 'palm7', e: [1580, 1230, 24, 13] }, { id: 'palm8', e: [2080, 1780, 26, 14] }
  ],
  say: { 'hint.shield': 'hint.whirl', 'hint.open': 'hint.sunk', 'hint.ring': 'hint.ringWater', 'goal.clear': 'goal.clear3', 'goal.hello': 'goal.hello3', shut: 'shut3', open: 'open3', calm: 'comfort', 'act.strike': 'act.touch', 'act.bell': 'act.open' }, thanks: 'xiaoluThanks',
  gate: { id: 'thorns', r: [1330, 588, 1490, 650] },                                             // a dry hedge on the road to the canyon, until the water runs
  folk: [{ id: 'heron', at: P.heron }],
  // what the pictures of the missions are called; the Chinese words are the ones of the lessons
  names: { sprout: ['小树苗', 'anak pokok', 'the little tree'], stone: ['石头', 'batu', 'the stone'], chair: ['椅子', 'kerusi', 'the chair'], cat: ['小猫', 'kucing', 'the cat'], ball: ['球', 'bola', 'the ball'], toycar: ['玩具车', 'kereta mainan', 'the toy car'], flower: ['花', 'bunga', 'the flower'], lamp: ['灯', 'lampu', 'the lamp'], hat: ['帽子', 'topi', 'the hat'], chick: ['小鸡', 'anak ayam', 'the chick'], robot: ['机器人', 'robot', 'the robot'], balloon: ['气球', 'belon', 'the balloon'], tree: ['大树', 'pokok besar', 'the big tree'], rabbit: ['兔子', 'arnab', 'the rabbit'], family: ['一家人', 'keluarga', 'the family'], sun: ['阳光', 'cahaya matahari', 'sunlight'], water: ['水', 'air', 'water'], air: ['空气', 'udara', 'air'], bird: ['小鸟', 'burung', 'the bird'], squirrel: ['松鼠', 'tupai', 'the squirrel'], nest: ['鸟窝', 'sarang', 'the nest'], burrow: ['地洞', 'lubang tanah', 'the burrow'], treehole: ['树洞', 'lubang pokok', 'the tree hole'], greens: ['青菜', 'sayur', 'the vegetables'] },
  // 1. Four places in the village: at each one living thing that needs water, and two things that do not.
  jugs: 4,
  spots: [
    { at: [480, 1590], live: 1, things: [['stone', 380, 1600], ['sprout', 480, 1560], ['chair', 580, 1600]] },
    { at: [900, 1580], live: 0, things: [['cat', 800, 1590], ['ball', 900, 1550], ['toycar', 1000, 1590]] },
    { at: [1410, 1500], live: 2, things: [['lamp', 1310, 1510], ['hat', 1410, 1470], ['flower', 1510, 1510]] },
    { at: [1720, 1450], live: 1, things: [['robot', 1620, 1460], ['chick', 1720, 1420], ['balloon', 1820, 1460]] }
  ],
  // 2. Three plants of the crystal garden, each without one thing it needs; three things on the bench bring it back.
  plants: [{ at: [175, 868], sick: 'plantDark', need: 0 }, { at: [345, 808], sick: 'plantDry', need: 1 }, { at: [515, 868], sick: 'plantShut', need: 2 }],
  tools: [{ at: [272, 940], look: 'mirror', word: 'sun' }, { at: [345, 940], look: 'can', word: 'water' }, { at: [418, 940], look: 'fan', word: 'air' }],
  // 3. Three water gates. way: where the stone can point; right: who needs the water.
  gates: [
    { at: [960, 960], dial: [1100, 975], way: ['stone', 'chair', 'tree'], right: 2 },
    { at: [1480, 1015], dial: [1340, 1035], way: ['family', 'robot', 'ball'], right: 0 },
    { at: [1800, 1220], dial: [1940, 1235], way: ['balloon', 'rabbit', 'toycar'], right: 1 }
  ],
  arena: { at: [2080, 890], r: 260, warn: 2, every: 4, bells: [[1848, 1003], [2312, 973]] },
  // extra: three animals look for their homes
  animals: [{ id: 'bird', at: [230, 1720], home: 0 }, { id: 'rabbit', at: [1480, 1720], home: 1 }, { id: 'squirrel', at: [900, 800], home: 2 }],
  homes: [{ id: 'nest', at: [1950, 1592] }, { id: 'burrow', at: [2150, 1512] }, { id: 'treehole', at: [2240, 1692] }],
  // what Xiao Lu asks at the end: who needs what
  asks: { friends: { code: 500, stage: 'friends', steps: [{ say: 'friend1', who: 'tree', choices: ['hat', 'sun', 'toycar'], answer: 1 }, { say: 'friend2', who: 'bird', choices: ['nest', 'chair', 'ball'], answer: 0 }, { say: 'friend3', who: 'rabbit', choices: ['stone', 'balloon', 'greens'], answer: 2 }] } }
});

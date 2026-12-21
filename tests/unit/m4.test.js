// M4 rules: stages and the demon king, classes and specials, weapon levels, cards and pet, combo timing, save repair.
import { test, ok, eq } from '../harness.js';
import { G } from '../../src/app/game-state.js';
import { freshStore } from '../../src/systems/save-manager.js';
import { maxHp, atk, hitResult, applyHit, netLink } from '../../src/combat/combat-rules.js';
import { bossKind, monBonus, STAGE_COUNT, DEMON_CRITS } from '../../src/world/stages.js';
import { answerDamage, addPower, powerFull, POWER_MAX, clsOf } from '../../src/characters/classes.js';
import { canUpgrade, upgrade, wLevel, smithCost, WEAPON_MAX } from '../../src/combat/weapons.js';
import { dropCard, checkPet, MONSTER_CARDS, cleanCards } from '../../src/systems/cards.js';
import { comboExtra, COMBO_MS } from '../../src/net/host-authority.js';
import { fix } from '../../src/systems/migrate-v1.js';
import { clean } from '../../src/net/protocol.js';
import { itemName } from '../../src/combat/loot.js';
import { V1_SAMPLE } from './migrate.test.js';

const hero = (char = 'luna', o = {}) => { const p = freshStore().players[0]; p.char = char; return Object.assign(p, o); };
const sword = (o = {}) => ({ id: 'w1', s: 'weapon', r: 0, p: 2, b: 0, price: 6, ...o });

test('stages: five stages, a fixed boss each, the demon king last', () => {
  eq([1, 2, 3, 4, 5].map(bossKind), ['slime', 'mush', 'bat', 'ghost', 'demon']); eq(bossKind(9), 'demon'); eq(STAGE_COUNT, 5);
  eq([monBonus(1, 1), monBonus(5, 1), monBonus(1, 2), monBonus(3, 3)], [0, 4, 3, 8]);
});
test('demon king: three critical questions, the boss floor still holds', () => {
  const d = { k: 'demon', boss: true, hp: 10, max: 20, cr: DEMON_CRITS };
  eq(hitResult(d, 50, false), 'hit'); eq(d.hp, 1, 'normal hits never finish a boss');
  eq([hitResult(d, 99, true), d.cr, d.hp], ['crit-more', 2, 1]);
  eq([hitResult(d, 99, true), d.cr], ['crit-more', 1]);
  eq(hitResult(d, 99, true), 'dead');
  eq(hitResult({ k: 'ghost', boss: true, hp: 1, max: 9 }, 99, true), 'dead', 'other bosses need one');
});
test('classes: Luna +2 life, Mimi first hit +1, Coco one hint', () => {
  eq(maxHp(hero('luna')) - maxHp(hero('mimi')), 2);
  const st = { armed: false, firstDone: false };
  eq(answerDamage(hero('mimi'), 3, st), 4); st.firstDone = true; eq(answerDamage(hero('mimi'), 3, st), 3);
  eq(answerDamage(hero('luna'), 3, { firstDone: false }), 3);
  eq([clsOf(hero('coco')).hints, clsOf(hero('luna')).hints], [1, 0]);
});
test('specials: the power bar fills to 5 and an armed special hits 3×', () => {
  const p = hero('coco'); for (let i = 0; i < 9; i++) addPower(p); eq(p.power, POWER_MAX); ok(powerFull(p));
  eq(answerDamage(p, 4, { armed: true, firstDone: true }), 12);
});
test('blacksmith: gold and levels +1 to +5, attack +1 per level', () => {
  const p = hero('luna', { gold: 10 }); eq(canUpgrade(p), 'none');
  p.eq.weapon = sword(); eq([atk(p), wLevel(p.eq.weapon), smithCost(p.eq.weapon)], [3, 1, 15]); eq(canUpgrade(p), 'gold');
  p.gold = 500; ok(upgrade(p)); eq([atk(p), p.gold, wLevel(p.eq.weapon)], [4, 485, 2]);
  while (canUpgrade(p) === 'ok') upgrade(p);
  eq([wLevel(p.eq.weapon), canUpgrade(p), atk(p), p.gold], [WEAPON_MAX, 'max', 7, 500 - 15 - 25 - 40 - 60]);
  ok(itemName(p.eq.weapon).endsWith('+5'), itemName(p.eq.weapon));
});
test('cards: boss cards always, monster cards 30%, no repeats; four monster cards unlock the pet', () => {
  const p = hero();
  eq(dropCard(p, { k: 'bat', b: 1 }, () => .99), 'boss-bat'); eq(dropCard(p, { k: 'bat', b: 1 }, () => 0), null, 'once only');
  eq(dropCard(p, { k: 'slime', b: 0 }, () => .5), null); eq(dropCard(p, { k: 'slime', b: 0 }, () => .1), 'slime');
  eq(dropCard(p, { k: 'slime', b: 0 }, () => 0), null);
  ok(!checkPet(p));
  for (const k of MONSTER_CARDS) dropCard(p, { k, b: 0 }, () => 0);
  ok(checkPet(p)); eq(p.pet, 'star'); ok(!checkPet(p), 'unlocks once');
  eq(cleanCards(['slime', 'slime', 'dragon', 5, 'boss-demon']), ['slime', 'boss-demon']);
});
test('combo: both tablets right on the same monster within 5 s gives a 3× hit, once per 5 s', () => {
  const m = {};
  eq(comboExtra(m, 'me', 3, 1000), 0); eq(comboExtra(m, 'guest', 2, 1000 + COMBO_MS - 1), 4);
  eq(comboExtra(m, 'me', 3, 1000 + COMBO_MS + 100), 0, 'not twice within 5 s');
  const n = {}; comboExtra(n, 'me', 3, 0); eq(comboExtra(n, 'guest', 3, COMBO_MS + 1), 0, 'too slow');
  const o = {}; comboExtra(o, 'me', 3, 0); eq(comboExtra(o, 'me', 3, 10), 0, 'one tablet alone never combos');
  const q = {}; comboExtra(q, 'me', 3, 0, false); eq(comboExtra(q, 'guest', 3, 10, false), 0, 'no partner, no combo');
});
test('combo: applied by the host through applyHit', () => {
  G.store = freshStore(); G.rewarded = new Set(); G.foe = null; G.drops = [];
  const m = { id: 'mx', k: 'slime', x: 900, y: 900, rx: 900, ry: 900, lvl: 3, hp: 30, max: 30 }; G.mons = [m];
  netLink.combo = (mon, by, dmg) => comboExtra(mon, by, dmg, performance.now(), true);
  applyHit('mx', 2, 'me'); applyHit('mx', 3, 'guest');
  netLink.combo = null;
  eq(m.hp, 30 - 2 - 9);
});
test('save: stages past 5 continue at 5; rounds, power, cards, pet and weapon level are repaired', () => {
  const d = structuredClone(V1_SAMPLE); d.ver = 2;
  Object.assign(d.players[0], { stage: 8, power: 99, cards: ['slime', 'x'], pet: 'star', round: 0 });
  d.players[0].eq.weapon = { ...d.players[0].eq.weapon, lv: 9 };
  const s = fix(d), p = s.players[0];
  eq([p.stage, p.power, p.cards, p.pet, p.round, p.eq.weapon.lv], [5, 5, ['slime'], null, 1, 5]);
  const q = fix(structuredClone(V1_SAMPLE)).players[1]; eq([q.round, q.power, q.cards, q.pet], [1, 0, [], null]);
});
test('protocol v2: the demon king’s critical count, pet and round travel; combo message', () => {
  eq(clean({ t: 'snap', m: [['b1', 'demon', 1, 1, 9, 5, 30, 1, 2]] }).m[0].cr, 2);
  const h = clean({ t: 'pose', h: { x: 1, y: 1, pt: 1, r: 3 } }).h; eq([h.pt, h.r], [true, 3]);
  eq(clean({ t: 'combo', id: 'm1' }), { t: 'combo', id: 'm1' });
});

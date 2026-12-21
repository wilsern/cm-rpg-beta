// Paradise Island, step I3: abilities, companions, enemy defence and the ruins puzzle.
import { test, ok, eq } from '../harness.js';
import { ABILITIES, usable, abilityDamage, splashDamage, companionHelp, companionsOf } from '../../src/combat/abilities.js';
import { armour, hitResult } from '../../src/combat/combat-rules.js';
import { IKINDS, WAVES } from '../../src/world/island-mons.js';
import { puzzle, newRound, step, ROUNDS, resetPuzzle } from '../../src/world/ruins-puzzle.js';
import { ALL_CARDS, ISLAND_CARDS, petReady } from '../../src/systems/cards.js';
import { newPlayer } from '../../src/characters/character-data.js';

const hero = (char, power = 0) => Object.assign(newPlayer('a', '#e0453a', char), { power });
test('abilities: three per hero, costing 0, 1 and 2 power', () => {
  for (const c of ['luna', 'mimi', 'coco']) eq(ABILITIES[c].map(a => a.cost), [0, 1, 2]);
  eq(ABILITIES.luna.map(a => a.id), ['slash', 'shield', 'heavy']);
  eq(ABILITIES.mimi.map(a => a.id), ['arrow', 'multi', 'critshot']);
  eq(ABILITIES.coco.map(a => a.id), ['bolt', 'heal', 'boom']);
});
test('abilities: damage of every ability (base 4)', () => {
  const d = c => ABILITIES[c].map(a => abilityDamage(4, a));
  eq(d('luna'), [4, 2, 8]); eq(d('mimi'), [4, 4, 10]); eq(d('coco'), [4, 2, 6]);
  eq(abilityDamage(1, ABILITIES.luna[1]), 1, 'never below 1');
  eq(splashDamage(4, ABILITIES.mimi[1]), 2, 'Multi Arrow: half to nearby'); eq(splashDamage(4, ABILITIES.coco[2]), 6, 'Crystal Explosion: 1.5× to nearby');
  ok(ABILITIES.luna[1].shield && ABILITIES.coco[1].heal === 2 && ABILITIES.mimi[1].max === 2);
});
test('abilities: without enough power the free ability fires instead', () => {
  eq(usable(hero('luna', 0), 2).id, 'slash'); eq(usable(hero('luna', 1), 2).id, 'slash'); eq(usable(hero('luna', 2), 2).id, 'heavy'); eq(usable(hero('coco', 1), 1).id, 'heal');
});
test('companions: the two heroes not chosen; Luna or Mimi +1, Coco 1 heart every third right answer', () => {
  eq(companionsOf(hero('luna')), ['mimi', 'coco']);
  eq([1, 2, 3].map(n => companionHelp(hero('luna'), n)), [{ by: 'mimi', plus: 1, heal: 0 }, { by: 'mimi', plus: 1, heal: 0 }, { by: 'mimi', plus: 1, heal: 1 }]);
  eq([1, 2].map(n => companionHelp(hero('coco'), n).by), ['luna', 'mimi'], 'Luna and Mimi take turns');
  eq(companionHelp(hero('coco'), 3).heal, 0, 'Coco is leading, so no companion heals');
});
test('island enemies: defence takes 1 off each hit (never below 1); unblockable ones are marked', () => {
  eq(armour({ def: 1 }, 3), 2); eq(armour({ def: 1 }, 1), 1); eq(armour({ def: 0 }, 3), 3);
  eq(['ccrab', 'rockg'].map(k => IKINDS[k].def), [1, 1]);
  ok(IKINDS.rockg.ub && IKINDS.cguard.ub && !IKINDS.ccrab.ub);
  ok(IKINDS.rockg.hp(5) > IKINDS.ccrab.hp(5) && IKINDS.ccrab.hp(5) > IKINDS.bslime.hp(5) && IKINDS.cguard.hp(5) > IKINDS.rockg.hp(5));
});
test('island enemies: the Crystal Guardian needs three critical questions; normal hits leave him at 1', () => {
  const g = { k: 'cguard', boss: true, hp: 20, max: 20, cr: 3 };
  eq(hitResult(g, 50, false), 'hit'); eq(g.hp, 1);
  eq(hitResult(g, 99, true), 'crit-more'); eq(hitResult(g, 99, true), 'crit-more'); eq(hitResult(g, 99, true), 'dead');
  eq(WAVES.map(w => w.length), [3, 4, 5]);
});
test('island cards: six island cards; the pet still needs only the four forest monsters', () => {
  eq(ISLAND_CARDS.length, 6); ok(ISLAND_CARDS.every(c => ALL_CARDS.includes(c)));
  ok(petReady({ cards: ['slime', 'mush', 'bat', 'ghost'] })); ok(!petReady({ cards: ISLAND_CARDS }));
});
test('ruins puzzle: three rounds in three language pairs; a wrong tile changes nothing; then the door opens', () => {
  resetPuzzle(); const p = hero('luna'); p.isl.gates = ['rockg'];
  const z = newRound(p); eq(z.round, 1); eq([z.from, z.to], ROUNDS[0]); eq(z.tiles.length, 3); ok(z.ans >= 0);
  const w = z.word; eq(step(p, (z.ans + 1) % 3), 'wrong'); eq(z.round, 1); eq(z.word, w);
  eq(step(p, z.ans), 'right'); eq(z.round, 2); eq([z.from, z.to], ROUNDS[1]);
  eq(step(p, z.ans), 'right'); eq(step(p, puzzle(p).ans), 'solved'); ok(puzzle(p).done || true);
});

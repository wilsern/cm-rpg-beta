// Paradise Island, step I2: the mission's rules (world/mission.js).
import { test, ok, eq } from '../harness.js';
import * as M from '../../src/world/mission.js';
import { newPlayer } from '../../src/characters/character-data.js';
import { fix } from '../../src/systems/migrate-v1.js';

const hero = () => newPlayer('a', '#e0453a');
test('mission: nine objectives, eight required (Rainbow Bay is optional)', () => {
  eq(M.STEPS.length, 9); eq(M.REQUIRED.length, 8); ok(!M.REQUIRED.includes('bay'));
});
test('mission: a step only advances from the one before, and pays once', () => {
  const p = hero();
  eq(M.objective(p), 'arrive'); eq(M.advance(p, 'elder'), null); eq(M.advance(p, 'frag1'), null);
  ok(M.advance(p, 'arrive')); eq(M.advance(p, 'arrive'), null); eq(M.objective(p), 'elder');
  for (const s of M.REQUIRED.slice(1)) ok(M.advance(p, s), s);
  eq(M.objective(p), null); ok(M.complete(p)); eq(M.charm(p), 1); eq(M.fragCount(p), 3);
});
test('mission: places open in order (lagoon and bay after the Elder, cliff after fragment 1, cave after all three)', () => {
  const p = hero(); const open = () => ['lagoon', 'cliff', 'ruins', 'cave', 'bay'].filter(k => M.placeOpen(p, k));
  eq(open(), []); M.advance(p, 'arrive'); M.advance(p, 'elder'); eq(open(), ['lagoon', 'bay']);
  M.advance(p, 'frag1'); ok(M.ladderOpen(p)); eq(open(), ['lagoon', 'cliff', 'bay']);
  M.advance(p, 'frag2'); M.advance(p, 'frag3'); eq(open(), ['lagoon', 'cliff', 'ruins', 'cave', 'bay']);
});
test('mission: shells and treasure, once each and in order', () => {
  const p = hero();
  ok(!M.pickShell(p, 's1'), 'not before the bay opens'); M.advance(p, 'arrive'); M.advance(p, 'elder');
  ok(!M.pickShell(p, 's1'), 'not before Pip asks'); M.isl(p).talked.push('pip');
  eq(M.claimSide(p, 'treasure'), null);
  for (const s of ['s1', 's2', 's3', 's4']) ok(M.pickShell(p, s)); ok(!M.pickShell(p, 's1'), 'no double shell');
  eq(M.claimSide(p, 'shells'), null, 'only 4 shells'); ok(M.pickShell(p, 's5'));
  ok(M.claimSide(p, 'shells')); eq(M.claimSide(p, 'shells'), null); ok(M.claimSide(p, 'treasure')); eq(M.claimSide(p, 'treasure'), null);
});
test('mission: saves are repaired (old saves start at step 1; skipped or invented progress is dropped)', () => {
  eq(M.cleanIsl(undefined).step, 0);
  const odd = M.cleanIsl({ step: 7, claimed: ['arrive', 'frag2', 'charm', '<b>', 'frag1'], seen: ['beach', 'moon'], shells: ['s1', 's9'], talked: ['pip', 'X Y'], last: 'beach' });
  eq(odd.step, 1); eq(odd.claimed, ['arrive']); eq(odd.seen, ['beach']); eq(odd.shells, ['s1']); eq(odd.talked, ['pip']);
  const p = hero(); delete p.isl;
  const s = fix({ ver: 2, players: [p, hero()], settings: {} });
  eq(s.players[0].isl.step, 0); eq(s.players[0].isl.claimed, []);
});

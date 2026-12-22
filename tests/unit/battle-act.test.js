// The hero's act in the battle picture (3D mode): timing only.
import { test, eq, ok } from '../harness.js';
import { ACTS, actAt, actInfo, startAct } from '../../src/combat/battle-act.js';
import { G } from '../../src/app/game-state.js';

test('Battle act: every hero has an attack and a special whose blow lands within the clip and before the next question', () => {
  for (const c of ['luna', 'mimi', 'coco']) for (const k of ['attack', 'special']) { const a = actInfo(c, k); ok(a.hit > 0 && a.hit < a.len, c + k); ok(a.len / a.rate < (k === 'special' ? 1.5 : .9), `${c} ${k} ${a.len / a.rate}`); }
});
test('Battle act: idle → attack → blow and flash → idle; only Luna runs in', () => {
  for (const c of Object.keys(ACTS)) {
    const ms = startAct(c, 'attack', 1000), at = t => actAt(G.heroAct, 1000 + t, false);
    eq(at(0).clip, 'attack'); eq(at(ms - 20).flash, 0); ok(at(ms + 20).flash > .2); eq(at(1200).clip, 'idle'); eq(at(1200).left, 1);
    ok(c === 'luna' ? at(ms).dash > .9 : at(ms).dash === 0, c + ' dash');
  }
  G.heroAct = null;
});
test('Battle act: a beaten monster fades only after the blow, then the hero celebrates', () => {
  const ms = startAct('mimi', 'attack', 0);
  eq(actAt(G.heroAct, ms - 30, true).left, 1); ok(actAt(G.heroAct, ms + 600, true).left < .01); eq(actAt(G.heroAct, 1300, true).clip, 'victory');
  G.heroAct = null; eq(actAt(null, 0, false).clip, 'idle');
});
test('Battle act: a wrong answer shows a hit, the last heart shows the hero sitting down', () => {
  startAct('coco', 'hit', 0); eq(actAt(G.heroAct, 100, false).clip, 'hit'); eq(actAt(G.heroAct, 700, false).clip, 'idle');
  startAct('coco', 'defeat', 0); eq(actAt(G.heroAct, 1700, false).clip, 'defeat'); G.heroAct = null;
});

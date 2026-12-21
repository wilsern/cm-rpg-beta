import { test, ok, eq } from '../harness.js';
import { G } from '../../src/app/game-state.js';
import { freshStore } from '../../src/systems/save-manager.js';
import { applyHit, atk, stageNeed } from '../../src/combat/combat-rules.js';

const mon = (o = {}) => ({ id: 'm' + Math.random(), k: 'slime', x: 800, y: 800, rx: 800, ry: 800, lvl: 2, hp: 4, max: 4, ...o });
function reset() { G.store = freshStore(); G.mons = []; G.drops = []; G.rewarded = new Set(); G.foe = null; G.playing = true; G.mode = 'play'; }

test('combat: a boss never drops below 1 HP without the critical question', () => {
  reset(); const b = mon({ boss: true, hp: 3, max: 10 }); G.mons.push(b);
  applyHit(b.id, 99, 'me'); eq(b.hp, 1); ok(G.mons.includes(b));
  applyHit(b.id, 1, 'me', true); ok(!G.mons.includes(b), 'critical hit kills');
});
test('combat: a kill pays the hitter exactly once', () => {
  reset(); const m = mon({ hp: 1 }); G.mons.push(m);
  const p = G.store.players[0], xp0 = p.xp + p.lvl * 0, kills0 = p.kills;
  applyHit(m.id, 5, 'me');
  eq(p.kills, kills0 + 1); ok(G.drops.some(d => d.t === 'coin'));
  const drops = G.drops.length; applyHit(m.id, 5, 'me'); eq(p.kills, kills0 + 1, 'no second payout'); eq(G.drops.length, drops);
  ok(p.xp !== xp0 || p.lvl > 1);
});
test('combat: kills made by someone else pay nothing', () => {
  reset(); const m = mon({ hp: 1 }); G.mons.push(m); const p = G.store.players[0];
  applyHit(m.id, 5, 'other'); eq(p.kills, 0); eq(G.drops.length, 0);
});
test('combat: stage monster count and attack follow V1', () => {
  reset(); const p = G.store.players[0];
  eq([1, 2, 3, 4].map(s => stageNeed({ stage: s })), [5, 7, 9, 9]);
  eq(atk(p), 1); p.eq.weapon = { s: 'weapon', r: 1, p: 3 }; eq(atk(p), 4);
});

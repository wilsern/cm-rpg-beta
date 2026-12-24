// What moves and changes in Chapter 1: gate, targets, date boxes, chest, bells, people, the baby camel and the guardian.
import { pose } from '../ui/art.js';
export function scene({ c, ch, s, t, S, look, put, see, thing, ring, talking, heroes, people, big }) {
  const pet = S(look.pet), golem = S(look.guardian);
  put(642, () => thing(s.open ? 'gateOpen' : 'gateShut', 2187, 642));
  ch.targets.forEach(([x, y], i) => put(y, () => thing(s.targets[i] >= 2 ? 'target1' : 'target0', x, y))); ch.boxes.forEach(([x, y], i) => { if (!s.boxes[i] && s.stage === 'find') put(y, () => { ring(c, x, y, t); thing('box', x, y); }); }); if (!s.key) put(ch.key[1], () => thing('key', ch.key[0], ch.key[1] + Math.sin(t * 3) * 4)); put(ch.chest[1], () => thing(s.chest ? 'chest1' : 'chest0', ch.chest[0], ch.chest[1]));
  if (s.guard) ch.arena.bells.forEach(([x, y], i) => put(y, () => { if (s.guard.shield && !s.guard.bells[i]) ring(c, x, y, t); thing(s.guard.broken || s.guard.bells[i] ? 'bell1' : 'bell0', x, y, .82); }));
  people(); { const q = s.camel; if (q.mode !== 'gone') put(q.y, () => pose(c, pet, 'camel', q.walk ? 'follow' : q.mode === 'home' ? ['eat', 'rest', 'play'][Math.floor(t / 4) % 3] : 'rest', Math.floor(t * (q.walk ? 11 : 6)), q.x, q.y, .84, !!q.left)); }
  if (s.guard) { const g = s.guard, calm = g.calm >= 100, a = calm ? 'calmed' : g.act ? 'act' : g.shield ? 'shield' : 'rest'; big(golem, 'guardian', a, a === 'act' ? Math.min(7, Math.floor((1 - g.act / 1.35) * 5.4)) : Math.floor(t * (calm ? 3 : 5)), 1.02, g.shield); }
}

// Companions (plan step I3): in single-player only, the two heroes not chosen follow the leader in a short line,
// at the same scale. They can't be hurt and never fight on their own (their help in battle is in ui/battle.js).
import { G, P } from '../app/game-state.js';
import { companionsOf } from '../combat/abilities.js';
import { compOn } from '../ui/battle.js';

const trail = [], GAP = 7;   // points every ~10 units; each companion walks GAP points behind the one in front
export const followers = [];
export function resetTrail() { trail.length = 0; }
export function tickCompanions() {
  followers.length = 0;
  const list = compOn() ? companionsOf(P()) : [];   // two tablets: only each child's own hero (no third hero following)
  if (!G.playing || !list.length) { trail.length = 0; return; }
  const h = G.hero, last = trail[0];
  if (!last || Math.hypot(h.x - last.x, h.y - last.y) > 120) { trail.length = 0; for (let i = 0; i < GAP * 3; i++) trail.push({ x: h.x - h.face * 12 * i / GAP * 2, y: h.y }); }
  else if (Math.hypot(h.x - last.x, h.y - last.y) > 10) { trail.unshift({ x: h.x, y: h.y }); if (trail.length > GAP * 3) trail.pop(); }
  list.forEach((c, i) => {
    const pt = trail[Math.min(trail.length - 1, GAP * (i + 1))] || h, ahead = trail[Math.max(0, GAP * (i + 1) - 2)] || h;
    const dx = ahead.x - pt.x, dy = ahead.y - pt.y, ax = Math.abs(dx), ay = Math.abs(dy);
    const f = followers[i] || {};
    followers[i] = { c, x: pt.x, y: pt.y + 2, face: ax > 2 ? (dx > 0 ? 1 : -1) : (f.face || h.face), walk: h.walk ? h.walk + i * .3 : 0,
      dir: !h.walk ? 'front' : ay > ax * 1.6 ? (dy > 0 ? 'front' : 'back') : ax > ay * 1.6 ? 'side' : (dy > 0 ? 'front45' : 'back45') };
  });
}

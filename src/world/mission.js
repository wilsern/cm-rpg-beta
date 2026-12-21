// The Paradise Island mission, "The Lost Crystal of Paradise Island" (plan step I2): rules only, no drawing.
// Each hero keeps its own progress in p.isl. A step can only advance from the step before it, and every
// unique reward is recorded by ID, so it is paid once even after a reload or a second tablet.
export const STEPS = ['arrive', 'elder', 'frag1', 'frag2', 'frag3', 'bay', 'cave', 'guardian', 'home'];   // the nine objectives
export const REQUIRED = STEPS.filter(s => s !== 'bay');                                                    // Rainbow Bay is optional
export const FRAGS = ['frag1', 'frag2', 'frag3'];
export const SHELL_N = 5;
// XP and gold for each objective (paid once).
export const PAY = {
  arrive: [10, 10], elder: [15, 10], frag1: [30, 20], frag2: [35, 25], frag3: [40, 30], cave: [20, 10], guardian: [60, 50], home: [40, 40],
  shells: [25, 30], treasure: [20, 40]
};
const PLACE_IDS = ['beach', 'village', 'lagoon', 'cliff', 'ruins', 'cave', 'bay'];

export const newIsl = () => ({ step: 0, claimed: [], seen: [], shells: [], talked: [], gates: [], last: null });
// gates (step I3): 'crab' talked to Captain Crab; 'lagoon' cleared the three crabs; 'rockg' beat the Rock Guardians; 'ruins' solved the tile puzzle
export const GATES = ['crab', 'lagoon', 'rockg', 'ruins'];
// Repairs whatever was saved (old saves have no island progress and start at step 1).
export function cleanIsl(x) {
  const n = newIsl(); if (!x || typeof x !== 'object') return n;
  const ids = (a, ok) => Array.isArray(a) ? [...new Set(a.filter(v => typeof v === 'string' && ok(v)))] : [];
  n.claimed = ids(x.claimed, v => REQUIRED.includes(v) || v === 'shells' || v === 'treasure' || v === 'charm');
  n.seen = ids(x.seen, v => PLACE_IDS.includes(v));
  n.shells = ids(x.shells, v => /^s[1-5]$/.test(v));
  n.talked = ids(x.talked, v => /^[a-z]{2,12}$/.test(v));
  n.gates = ids(x.gates, v => GATES.includes(v));
  n.last = PLACE_IDS.includes(x.last) ? x.last : null;
  // the step can never be ahead of what was actually achieved: it is the first required objective not yet claimed
  let s = 0; while (s < REQUIRED.length && n.claimed.includes(REQUIRED[s])) s++;
  n.step = s;
  n.claimed = n.claimed.filter(v => !REQUIRED.includes(v) || REQUIRED.indexOf(v) < s);   // drop anything claimed out of order
  if (!n.claimed.includes('home')) n.claimed = n.claimed.filter(v => v !== 'charm');
  return n;
}
export const isl = p => (p.isl && typeof p.isl === 'object' ? p.isl : (p.isl = newIsl()));
export const objective = p => REQUIRED[isl(p).step] || null;            // null when the mission is complete
export const done = (p, id) => isl(p).claimed.includes(id);
export const fragCount = p => FRAGS.filter(f => done(p, f)).length;
export const complete = p => done(p, 'home');

// Advances the mission by one objective, only if id is the current one. Returns the [xp, gold] to pay, or null.
export function advance(p, id) {
  const s = isl(p);
  if (REQUIRED[s.step] !== id || s.claimed.includes(id)) return null;
  s.claimed.push(id); s.step++;
  if (id === 'home' && !s.claimed.includes('charm')) s.claimed.push('charm');
  return PAY[id];
}
// Side-quest rewards (once each).
export function claimSide(p, id) {
  const s = isl(p);
  if (s.claimed.includes(id) || !['shells', 'treasure'].includes(id)) return null;
  if (id === 'shells' && s.shells.length < SHELL_N) return null;
  if (id === 'treasure' && !s.claimed.includes('shells')) return null;
  s.claimed.push(id); return PAY[id];
}
export function pickShell(p, id) { const s = isl(p); if (!bayOpen(p) || !s.talked.includes('pip') || s.shells.includes(id)) return false; s.shells.push(id); return true; }
export function visit(p, place) { const s = isl(p); s.last = place; if (s.seen.includes(place)) return false; s.seen.push(place); return true; }

// What is open. The lagoon and Rainbow Bay open after meeting the Elder; the ladder grows with fragment 1;
// the ruins door wakes with fragment 2; the cave door opens only with all three fragments.
export const stepAtLeast = (p, id) => isl(p).step >= REQUIRED.indexOf(id);
export const bayOpen = p => done(p, 'elder');
export const ladderOpen = p => done(p, 'frag1');
export function placeOpen(p, id) {
  switch (id) {
    case 'beach': case 'village': return true;
    case 'lagoon': case 'bay': return done(p, 'elder');
    case 'cliff': return done(p, 'frag1');
    case 'ruins': return done(p, 'frag2');
    case 'cave': return fragCount(p) === 3;
    default: return false;
  }
}
// The hint shown on a locked place (an i18n key).
export const lockHint = id => ({ lagoon: 'isl.lock.elder', bay: 'isl.lock.elder', cliff: 'isl.lock.f1', ruins: 'isl.lock.f2', cave: 'isl.lock.f3' })[id] || null;
// Something still to do there (the map shows a sparkle).
export function placeTodo(p, id) {
  const o = objective(p), s = isl(p);
  const at = { arrive: 'beach', elder: 'village', frag1: 'lagoon', frag2: 'cliff', frag3: 'ruins', cave: 'cave', guardian: 'cave', home: 'village' }[o];
  if (at === id) return true;
  if (id === 'bay' && bayOpen(p) && !s.claimed.includes('treasure')) return true;
  return false;
}
// The Crystal Charm, given for completing the mission: +1 defence.
export const charm = p => (p.isl && p.isl.claimed && p.isl.claimed.includes('charm') ? 1 : 0);

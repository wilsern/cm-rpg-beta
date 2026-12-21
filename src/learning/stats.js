// Per-subject [correct, total] counts and the correct-answer streak, as in V1.
import { P } from '../app/game-state.js';
export function stat(q, ok) {
  const p = P(), s = p.stats[q.subj] || (p.stats[q.subj] = [0, 0]);
  s[1]++; if (ok) { s[0]++; p.streak++; } else p.streak = 0;
}

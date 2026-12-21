// The Ancient Ruins' floor-tile puzzle (plan step I3). Once the two Rock Guardians are beaten, the stone tablet
// shows a word in one language; the hero steps on the floor tile with the same word in another language.
// Three rounds (Chinese → Malay, English → Chinese, Malay → English) open the stone door. A wrong tile only
// flashes red; there is no penalty. Runs inside world/island-play.js; nothing is saved until the door opens.
import { G } from '../app/game-state.js';
import { shuffle } from '../app/util.js';
import { WORDS } from '../learning/word-lists.js';
import { isl } from './mission.js';

const COL = { en: 0, zh: 1, ms: 2 };
export const ROUNDS = [['zh', 'ms'], ['en', 'zh'], ['ms', 'en']];
const S = { owner: null, round: 0, word: null, from: null, to: null, tiles: [], ans: -1, done: false, bad: -1, badT: -9, good: -1, goodT: -9 };
export function puzzle(p) {
  if (S.owner !== p) Object.assign(S, { owner: p, round: 0, word: null, tiles: [], ans: -1, bad: -1, good: -1 });
  S.done = isl(p).gates.includes('ruins');
  return S;
}
export function newRound(p, rand = Math.random) {
  const z = puzzle(p); z.round++;
  const [from, to] = ROUNDS[(z.round - 1) % ROUNDS.length], pick = shuffle(WORDS.slice()).slice(0, 3), right = pick[0];
  void rand;
  z.from = from; z.to = to; z.word = right[COL[from]];
  const tiles = shuffle(pick.map(w => w[COL[to]]));
  z.tiles = tiles; z.ans = tiles.indexOf(right[COL[to]]);
  return z;
}
// The hero stepped on tile i. Returns 'right', 'wrong', 'solved' or null.
export function step(p, i) {
  const z = puzzle(p); if (z.done || !z.word || i < 0) return null;
  if (i !== z.ans) { z.bad = i; z.badT = G.T; return 'wrong'; }
  z.good = i; z.goodT = G.T;
  if (z.round >= ROUNDS.length) { z.word = null; z.tiles = []; z.done = true; return 'solved'; }
  newRound(p); return 'right';
}
export const resetPuzzle = () => { S.owner = null; };

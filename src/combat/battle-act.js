// What the hero does in the battle picture (3D mode): pure timing rules, no drawing and no effect on damage or rewards.
// An act starts when an answer is given; the clip names are those in the hero GLB files.
import { G } from '../app/game-state.js';

// len: clip length in seconds, rate: playback speed, hit: when the blow lands (clip seconds).
export const ACTS = {
  luna: { attack: { len: .8, rate: 1.25, hit: .38 }, special: { len: 1.53, rate: 1.2, hit: .5 } },
  mimi: { attack: { len: 1.27, rate: 1.45, hit: .82 }, special: { len: 1.57, rate: 1.2, hit: .62 } },
  coco: { attack: { len: 1.07, rate: 1.2, hit: .62 }, special: { len: 1.73, rate: 1.3, hit: .7 } }
};
const COMMON = { hit: { len: .53, rate: 1, hit: 0 }, defeat: { len: 1.4, rate: 1.1, hit: 0 } };
export const actInfo = (char, clip) => ACTS[char]?.[clip] || COMMON[clip] || null;

// Starts an act. Returns the milliseconds until the blow lands (0 when there is nothing to wait for).
export function startAct(char, clip, now = performance.now()) {
  const a = actInfo(char, clip); if (!a) return 0;
  G.heroAct = { char, clip, t: now };
  return Math.round(a.hit / a.rate * 1000);
}
export const clearAct = () => { G.heroAct = null; };

const ease = x => x * x * (3 - 2 * x), clamp01 = x => Math.min(1, Math.max(0, x));
// The picture at one moment: the clip, how far the hero (0..1) and the monster (0..1) have moved towards each other,
// how brightly the monster flashes, and how much of it is left after it has been beaten.
export function actAt(act, now, beaten) {
  const out = { clip: beaten ? 'victory' : 'idle', rate: 1, dash: 0, lunge: 0, flash: 0, left: beaten ? 0 : 1, sinceHit: -1 };
  const a = act && actInfo(act.char, act.clip); if (!a) return out;
  const s = (now - act.t) / 1000, end = a.len / a.rate, hit = a.hit / a.rate;
  if (act.clip === 'defeat') return { ...out, clip: 'defeat', rate: a.rate, left: 1, lunge: Math.sin(Math.PI * clamp01(s / .45)) };
  if (act.clip === 'hit') { if (s < end) Object.assign(out, { clip: 'hit', rate: a.rate }); out.lunge = Math.sin(Math.PI * clamp01(s / .45)); return out; }
  if (s < end) Object.assign(out, { clip: act.clip, rate: a.rate });
  if (act.char === 'luna') out.dash = ease(clamp01((s - .04) / Math.max(.05, hit - .08))) * (1 - ease(clamp01((s - end * .78) / .3)));   // only the sword needs to be close
  out.sinceHit = s - hit;
  if (out.sinceHit >= 0) out.flash = Math.max(0, .35 - out.sinceHit);
  if (beaten) out.left = 1 - ease(clamp01((out.sinceHit - .12) / .4));
  return out;
}

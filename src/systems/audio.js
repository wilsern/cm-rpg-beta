// Web Audio: the beeps of V1, unchanged, and a few real sounds. The context starts on the first tap (browsers require a user gesture).
let ac = null;
export const context = () => ac;
export function audio() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); loadFx(); } catch (e) { /* no audio */ } }
export function beep(f, d = .12, delay = 0, type = 'square') {
  try {
    if (!ac) return;
    const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.07, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .05);
  } catch (e) { /* ignore */ }
}
export function fanfare() { [523, 659, 784, 1046].forEach((f, i) => beep(f, .15, i * .12, 'triangle')); }

// Real sounds (approved by the owner on 26 December 2026): made with Earshot 1.0.0, no licence fee; assets/fx/CREDITS.txt.
// They are fetched after the first tap. As long as one is missing, sample() says false and the caller beeps as before.
const FX = { swing: .55, block: .6, hit: .75 }, got = new Map();
function fetchFx(name) { if (got.has(name)) return; got.set(name, null); fetch(`assets/fx/${name}.opus`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).then(b => got.set(name, b)).catch(() => { setTimeout(() => got.delete(name), 20000); }); }
export function sample(name, delay = 0) {
  try {
    if (!ac || !(name in FX)) return false; const b = got.get(name); if (!b) { fetchFx(name); return false; }
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = FX[name]; s.connect(g).connect(ac.destination); s.start(ac.currentTime + delay); return true;
  } catch (e) { return false; }
}
export const loadFx = () => { if (ac) for (const n of Object.keys(FX)) fetchFx(n); };

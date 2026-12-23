// Web Audio beeps, unchanged from V1. The context starts on the first tap (browsers require a user gesture).
let ac = null;
export const context = () => ac;
export function audio() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { /* no audio */ } }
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

// "Good morning, desert": the opening scene of World 3, 15 seconds, drawn live (approved by the owner on 26 December 2026).
// draw(c, t, v) is a pure function of time: the same t always gives the same picture. So it can be paused, skipped, tested and filmed.
//   v = { w, h, art: name => Image (or null while it loads), run(c, hero, x, y, height, t): a running hero with the pictures of the game, still: true for people who do not want movement }
import { sails, gungun as creature } from './gungun.js';
export const LENGTH = 15;
export const LINES = [
  { from: .6, to: 4.8, zh: '太阳出来了，沙漠醒了。', ms: 'Matahari terbit. Gurun pun bangun.', en: 'The sun is up. The desert wakes.' },
  { from: 5.4, to: 9.8, zh: '滚滚也醒了，它最爱和风一起跳。', ms: 'Gungun juga bangun. Ia suka melompat bersama angin.', en: 'Gungun wakes too. He loves to hop with the wind.' },
  { from: 10.6, to: 14.8, zh: '小勇士，我们出发吧！', ms: 'Wira kecil, mari kita mulakan!', en: 'Little heroes, let’s go!' },
];
export const PICTURES = ['w3-dunes-far', 'w3-dunes-mid', 'w3-dunes-near', 'w3-windmill', 'w3-sails', 'w3-gungun', 'w3-cheer-luna', 'w3-cheer-mimi', 'w3-cheer-coco'];
export const line = t => LINES.find(l => t >= l.from && t < l.to) ?? null;

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = x => (x = clamp(x), x * x * (3 - 2 * x)), mix = (a, b, x) => a + (b - a) * x;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), blend = (a, b, x) => { const p = hex(a), q = hex(b); return `rgb(${p.map((v, i) => Math.round(mix(v, q[i], x))).join()})`; };
const SKY = [[0, '#141d4a', '#5a3f7c', '#c0628a'], [2.6, '#3b4b95', '#d9788a', '#ffb676'], [5, '#5aa3d8', '#a9d7ea', '#ffe3ad'], [15, '#4b9fdc', '#a5daf0', '#fff0c6']];
function sky(c, t, v) {
  const i = Math.max(0, SKY.findLastIndex(s => s[0] <= t)), a = SKY[i], b = SKY[Math.min(i + 1, SKY.length - 1)], x = b === a ? 0 : (t - a[0]) / (b[0] - a[0]), g = c.createLinearGradient(0, 0, 0, v.h * .8);
  [0, .55, 1].forEach((p, k) => g.addColorStop(p, blend(a[k + 1], b[k + 1], x))); c.fillStyle = g; c.fillRect(0, 0, v.w, v.h);
  const night = 1 - ease(t / 2.4); if (night > 0) { c.fillStyle = '#fff'; for (let k = 0; k < 60; k++) { const s = Math.sin(k * 91.7) * 9973, q = s - Math.floor(s), r = Math.sin(k * 37.3) * 7919; c.globalAlpha = night * (.4 + .5 * Math.abs(Math.sin(t * 1.3 + k))); c.beginPath(); c.arc(q * v.w, (r - Math.floor(r)) * v.h * .5, v.h * .0022, 0, 7); c.fill(); } c.globalAlpha = 1; }
}
function sun(c, x, y, r) { let g = c.createRadialGradient(x, y, 0, x, y, r * 5); g.addColorStop(0, 'rgba(255,236,170,.85)'); g.addColorStop(.25, 'rgba(255,205,120,.35)'); g.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = g; c.fillRect(x - r * 5, y - r * 5, r * 10, r * 10); c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
// a line of dunes, repeated mirrored so that its ends always meet
function dunes(c, v, id, y, k, shift, below) { const i = v.art(id); if (!i) return; const w = i.width * k, h = i.height * k; if (below) { c.fillStyle = below; c.fillRect(0, y + h - 47 * k, v.w, v.h); } let n = Math.floor(-shift / w), x = shift + n * w; for (; x < v.w; x += w, n++) { c.save(); if (n & 1) { c.translate(x + w, y); c.scale(-1, 1); } else c.translate(x, y); c.drawImage(i, 0, 0, i.width, i.height, 0, 0, w + 1, h); c.restore(); } }
const turnOf = t => (t < 2 ? 0 : t < 6 ? .11 * (t - 2) ** 2 : 1.76 + .88 * (t - 6));
const windmill = (c, v, x, y, k, angle) => sails(c, v.art('w3-windmill'), v.art('w3-sails'), x, y, k, angle);
const gungun = (c, v, what, i, x, y, size, left = false) => creature(c, v.art('w3-gungun'), what, i, x, y, size, left);
function strip(c, v, id, i, cw, ch, x, y, k) { const s = v.art(id); if (!s) return; const n = s.width / cw; c.drawImage(s, (Math.floor(i) % n) * cw, 0, cw, ch, x - cw * k / 2, y - (ch - 16) * k, cw * k, ch * k); }
const STAND = { luna: 128, mimi: 115, coco: 121 };   // how tall a hero stands in the pictures of the game, in px
const shade = (c, x, y, r) => { c.fillStyle = 'rgba(92,52,30,.26)'; c.beginPath(); c.ellipse(x, y, r, r * .27, 0, 0, 7); c.fill(); };
function dust(c, x, y, age, r) { if (age < 0 || age > .6) return; c.fillStyle = `rgba(247,222,170,${.55 * (1 - age / .6)})`; for (let k = 0; k < 7; k++) { const a = k / 6 * Math.PI, d = r * (.5 + 1.5 * age / .6); c.beginPath(); c.arc(x + Math.cos(a) * d, y - Math.sin(a) * d * .35, r * (.20 + .26 * age), 0, 7); c.fill(); } }

function wide(c, t, v) {                                                                                       // 0 to 5: the sun rises behind the dunes
  const u = v.h / 540, z = v.still ? 1 : 1 + .05 * ease(t / 5); c.save(); c.translate(v.w / 2, v.h * .62); c.scale(z, z); c.translate(-v.w / 2, -v.h * .62); sky(c, t, v); sun(c, v.w * .63, mix(v.h * .80, v.h * .30, ease((t - .3) / 4.6)), 34 * u);
  dunes(c, v, 'w3-dunes-far', v.h * .555, u * .95, -90 * u - t * 4 * u, '#efadd9'); dunes(c, v, 'w3-dunes-mid', v.h * .625, u * 1.05, -260 * u - t * 9 * u, '#ffc88a'); windmill(c, v, v.w * .27, v.h * .875, .50 * u, turnOf(t)); dunes(c, v, 'w3-dunes-near', v.h * .80, u * 1.15, -40 * u - t * 20 * u, '#ffdc84');
  const dark = 1 - ease(t / 3.6); if (dark > 0) { c.fillStyle = `rgba(24,20,70,${.52 * dark})`; c.fillRect(-50, -50, v.w + 100, v.h + 100); } c.restore();
}
function ground(c, t, v, u, pan) { sky(c, t, v); sun(c, v.w * .80, v.h * .17, 30 * u); dunes(c, v, 'w3-dunes-far', v.h * .30, u * 1.1, -120 * u - pan * .2, '#efadd9'); dunes(c, v, 'w3-dunes-mid', v.h * .38, u * 1.4, -420 * u - pan * .4, '#ffc88a'); const g = c.createLinearGradient(0, v.h * .58, 0, v.h); g.addColorStop(0, '#f6cf90'); g.addColorStop(1, '#e2ab68'); c.fillStyle = g; c.beginPath(); c.moveTo(0, v.h * .64); c.quadraticCurveTo(v.w * .35, v.h * .56, v.w * .7, v.h * .63); c.quadraticCurveTo(v.w * .88, v.h * .665, v.w, v.h * .62); c.lineTo(v.w, v.h); c.lineTo(0, v.h); c.fill(); }
// Gungun's hops: each one is 0.75 s; crouch, fly, land
function hopper(c, v, t, from, start, dir, size, y, step) { const n = Math.max(0, (t - start) / .75), k = Math.floor(n), f = n - k, go = ease(clamp((f - .16) / .62)), x = from + dir * step * (k + go), frame = [.14, .30, .48, .64, .80, 1.01].findIndex(q => f < q); dust(c, from + dir * step * k, y, t - (start + k * .75), size * .16); if (k > 0 || f > .82) dust(c, from + dir * step * (k + (f > .82 ? 1 : 0)), y, f > .82 ? (f - .82) * .75 : f * .75 + .135, size * .16); gungun(c, v, 'hop', frame, x, y, size); return x; }
function wake(c, t, v) {                                                                                       // 5 to 10: Gungun wakes up and hops away
  const u = v.h / 540, s = t - 5; ground(c, t, v, u, v.still ? 0 : s * 16 * u); windmill(c, v, v.w * .74, v.h * .80, 1.0 * u, turnOf(t)); const x = v.w * .24, y = v.h * .88, size = 250 * u;
  if (s < 1.3) { gungun(c, v, 'down', 1 + Math.floor(s * 1.6) % 2, x, y, size); c.fillStyle = '#fff'; c.font = `700 ${26 * u}px sans-serif`; for (let k = 0; k < 3; k++) { const q = (s * .7 + k / 3) % 1; c.globalAlpha = (1 - q) * clamp((1.3 - s) * 4); c.fillText('z', x + (50 + q * 40 + k * 6) * u, y - (150 + q * 70) * u); } c.globalAlpha = 1; } else if (s < 2.0) gungun(c, v, 'idle', s < 1.5 ? 3 : 1, x, y, size); else hopper(c, v, t, x, 7.0, 1, size, y, 150 * u);
}
function start(c, t, v) {                                                                                      // 10 to 15: the heroes arrive and cheer
  const u = v.h / 540, s = t - 10; ground(c, t, v, u, 80 * u); windmill(c, v, v.w * .87, v.h * .72, .74 * u, turnOf(t)); const y = v.h * .86, k = 1.75 * u;
  gungun(c, v, s > 2.6 ? 'hop' : 'idle', s > 2.6 ? (s - 2.6) * 8 : s * 3, v.w * .74, y + 8 * u, 190 * u, true);
  [['coco', .20, .55], ['mimi', .37, .30], ['luna', .55, 0]].forEach(([h, at, wait], n) => { const goal = v.w * at, x0 = -140 * u, q = clamp((s - wait) / 1.7), x = mix(x0, goal, q), Y = y + (n === 1 ? 14 : 0) * u; shade(c, x, Y, 48 * u); if (q < 1) { v.run?.(c, h, x, Y, STAND[h] * k, t); if (s > wait) dust(c, x - 40 * u, Y, ((s * 3 + n * .3) % 1) * .6, 16 * u); } else strip(c, v, 'w3-cheer-' + h, ((s - wait - 1.7) * 9) % 10, 160, 184, x, Y, k); });
  if (s > 2.4) for (let n = 0; n < 26; n++) { const a = n * 2.4, q = clamp((s - 2.4 - (n % 5) * .12) / 1.7); if (q <= 0 || q >= 1) continue; const X = v.w * .38 + Math.cos(a) * v.w * .34 * ease(q ** .6), Y = v.h * .50 - Math.sin(a * 1.7) * v.h * .16 - v.h * .20 * Math.sin(q * 3.1) + v.h * .16 * q * q; c.globalAlpha = 1 - q; c.fillStyle = ['#ffd257', '#ff8fb0', '#8fe0d6', '#fff'][n % 4]; c.save(); c.translate(X, Y); c.rotate(a + q * 4); const r = 9 * u; c.beginPath(); for (let j = 0; j < 10; j++) { const w = j * Math.PI / 5, R = j % 2 ? r * .45 : r; c.lineTo(Math.cos(w) * R, Math.sin(w) * R); } c.fill(); c.restore(); } c.globalAlpha = 1;
}
const SHOTS = [[0, wide], [5, wake], [10, start]], CUT = .45;
export function draw(c, t, v) {
  t = clamp(t, 0, LENGTH); const n = SHOTS.findLastIndex(s => t >= s[0]), [from, shot] = SHOTS[n], into = (t - from) / CUT; c.save(); c.beginPath(); c.rect(0, 0, v.w, v.h); c.clip();
  if (n && into < 1) { SHOTS[n - 1][1](c, t, v); v.layer ??= null; const l = v.layer ??= document.createElement('canvas'); if (l.width !== c.canvas.width || l.height !== c.canvas.height) { l.width = c.canvas.width; l.height = c.canvas.height; } const q = l.getContext('2d'); q.setTransform(c.getTransform()); shot(q, t, v); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = ease(into); c.drawImage(l, 0, 0); c.restore(); } else shot(c, t, v);
  const end = clamp((t - (LENGTH - .5)) / .5); if (end > 0) { c.fillStyle = `rgba(255,244,214,${end})`; c.fillRect(0, 0, v.w, v.h); } c.restore();
}

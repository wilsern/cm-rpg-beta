// The companion of World 3: one of the pets a child has won stays beside the hero in the Academy and wears what the child has
// won or got in the Star Shop. Only for the eye: no strength, no reward. `w3.buddy` = { pet, neck, back }; what is not owned is not worn.
import { owns } from '../cloud/w3save.js'; import { pose } from './art.js';
const TAU = Math.PI * 2, INK = '#3a2418';
// Where things sit, in parts of the drawn picture (measured on the resting pictures). neck: middle, half width, half height, turn, medal.
export const PETS = Object.freeze({
  'baby-camel': { sheet: 'w3-pet-baby-camel', who: 'camel', k: 1.42, neck: [.712, .402, .082, .030, .10], back: [.385, .375, .92], mid: [.54, .5] },
  'desert-fox': { sheet: 'w3-pet-desert-fox', who: 'fox', k: 1.05, neck: [.722, .612, .070, .028, .06], back: [.510, .585, .8], mid: [.52, .5] },
  'oasis-spirit': { sheet: 'w3-pet-oasis-spirit', who: 'drop', k: 1.42, neck: [.5, .770, .205, .035, 0], back: [.755, .555, 1, true], mid: [.5, .5] },
  'crystal-dragon': { sheet: 'w3-pet-crystal-dragon', who: 'dragon', k: 1.18, neck: [.688, .570, .080, .030, .22], back: [.470, .560, .82], mid: [.5, .5] },
  'starlight-owl': { sheet: 'w3-pet-starlight-owl', who: 'owl', k: 1.45, neck: [.513, .612, .140, .034, 0], back: [.690, .600, .8, true], mid: [.5, .6] },
  'golden-scarab': { sheet: 'w3-pet-golden-scarab', who: 'bean', k: 1.35, neck: [.650, .690, .034, .098, -.16], back: [.420, .480, .78], mid: [.52, .65] }
});
export const NECK = Object.freeze({ 'collar-teal': ['#2ea7a6', '#7fdcd2'], 'collar-moon': ['#5a4a9c', '#fff3c9'], 'collar-sun': ['#cf6a43', '#ffd76a'] }), BACK = Object.freeze(['explorer-pack']);
export const slotOf = item => (NECK[item] ? 'neck' : BACK.includes(item) ? 'back' : null);
export const petsOf = w3 => Object.keys(PETS).filter(p => owns(w3, p));
export function buddyOf(w3) { const mine = petsOf(w3), b = w3.buddy ?? {}, ok = (i, slot) => (typeof i === 'string' && slotOf(i) === slot && owns(w3, i) ? i : null); return mine.length ? { pet: mine.includes(b.pet) ? b.pet : mine[0], neck: ok(b.neck, 'neck'), back: ok(b.back, 'back') } : null; }
// One change of the save: choose a pet, or put something on ('' takes it off). Returns false when it is not the child's.
export function dress(player, w3, change) { const now = buddyOf(w3), next = { ...(w3.buddy ?? {}), ...now, ...change }; const all = Object.entries(change).every(([k, v]) => (k === 'pet' ? petsOf(w3).includes(v) : !v || (slotOf(v) === k && owns(w3, v)))); if (!all) return false; player.w3 = { ...w3, buddy: { pet: next.pet ?? null, neck: next.neck || null, back: next.back || null } }; return true; }

function pack(c, u) {   // the explorer pack, about 40 units wide
  c.save(); c.scale(u, u); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 2.6;
  const box = (x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); c.stroke(); };
  box(-22, -23, 44, 10, 5, '#5fb7a6'); c.beginPath(); c.moveTo(-12, -23); c.lineTo(-12, -13); c.moveTo(12, -23); c.lineTo(12, -13); c.strokeStyle = '#b97a22'; c.stroke(); c.strokeStyle = INK;   // the rolled blanket
  box(-19, -14, 38, 35, 9, '#6d4aa3'); box(-12, 4, 24, 13, 4, '#8a63c4'); c.beginPath(); c.moveTo(-19, -7); c.quadraticCurveTo(-19, -15, -11, -15); c.lineTo(11, -15); c.quadraticCurveTo(19, -15, 19, -7); c.lineTo(19, -2); c.quadraticCurveTo(0, 7, -19, -2); c.closePath(); c.fillStyle = '#f3dca9'; c.fill(); c.stroke(); c.beginPath(); c.arc(0, 2, 3.4, 0, TAU); c.fillStyle = '#ffd468'; c.fill(); c.stroke(); c.restore();
}
function collar(c, item, rx, ry, medal) {
  const [band, gem] = NECK[item], w = Math.max(5, Math.max(rx, ry) * .20); c.lineCap = 'round'; const arc = () => { c.beginPath(); if (rx >= ry) c.ellipse(0, 0, rx, ry, 0, .06, Math.PI - .06); else c.ellipse(0, 0, rx, ry, 0, -Math.PI / 2 + .1, Math.PI / 2 - .1); };
  arc(); c.strokeStyle = INK; c.lineWidth = w + 3.4; c.stroke(); arc(); c.strokeStyle = band; c.lineWidth = w; c.stroke(); c.save(); c.translate(0, ry + medal * .55); c.lineWidth = 2.2; c.strokeStyle = INK;
  if (item === 'collar-sun') { c.fillStyle = '#ff9a3c'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = i % 2 ? medal * .78 : medal * 1.12; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
  c.beginPath(); c.arc(0, 0, medal * .74, 0, TAU); c.fillStyle = item === 'collar-moon' ? '#33296b' : gem; c.fill(); c.stroke();
  if (item === 'collar-moon') { c.beginPath(); c.arc(0, 0, medal * .48, .6, TAU - .9); c.quadraticCurveTo(-medal * .1, 0, Math.cos(.6) * medal * .48, Math.sin(.6) * medal * .48); c.fillStyle = gem; c.fill(); } else { c.globalAlpha = .75; c.beginPath(); c.arc(-medal * .22, -medal * .24, medal * .2, 0, TAU); c.fillStyle = '#fff'; c.fill(); }
  c.restore();
}
// Draws the pet with its things, its feet at x, y. `size`: 1 = as large as in a window of the Academy.
export function drawBuddy(c, art, b, x, y, size, i = 0) {
  const p = PETS[b?.pet]; if (!p) return false; const s = art.load(p.sheet); s.done.catch(() => {}); if (!s.ready) return false;
  const m = s.meta.who[p.who], k = p.k * size, at = ([fx, fy]) => [x + (fx * m.cell - m.foot[0]) * k, y + (fy * m.cell - m.foot[1]) * k], bag = () => { const [X, Y] = at(p.back); c.save(); c.translate(X, Y); pack(c, m.cell / 160 * 1.05 * p.back[2] * k); c.restore(); };
  if (b.back && p.back[3]) bag(); pose(c, s, p.who, 'rest', i, x, y, k); if (b.back && !p.back[3]) bag();
  if (b.neck) { const [X, Y] = at(p.neck), [, , rx, ry, turn] = p.neck; c.save(); c.translate(X, Y); c.rotate(turn); collar(c, b.neck, rx * m.cell * k, ry * m.cell * k, m.cell * .058 * k); c.restore(); } return true;
}

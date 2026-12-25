// What moves and changes in Chapter 6: little scarabs with letters, two doors, parcels in two classrooms, sun plates, and Sunny.
import { pose } from '../ui/art.js'; import { label, note, bubble, hand, INK } from './marks.js'; import { SUN, bug, sleeping, taken } from './c06-rules.js'; import { X, Y } from './c06.js';
const TAU = Math.PI * 2;
export function scene({ c, ch, s, t, S, look, view, put, see, thing, ring, heroes, people, big, under, calmEye }) {
  const words = S('w3-words'), pet = S(look.pet), sun = S(look.guardian), done = s.stage === 'clear', lit = done || (s.stage === 'view' && !!s.whole), at = ch.rules.stages.indexOf(s.stage), near = (p, r) => heroes.some(h => Math.hypot(h.x - p[0], h.y - p[1]) < r), high = y => Math.max(y, view.y + 128), door = X(5) + 100;
  // the gate to the garden, and the two doors on the way
  put(653, () => thing(lit ? 'garden1' : 'garden0', 1200, 654));
  { const open = lit || at >= 2, fade = near([door, Y(4) - 50], 80) && heroes.some(h => h.y < Y(4)); put(Y(4) + 2, () => { if (fade) c.globalAlpha = .55; thing(open ? 'ldoor1' : 'ldoor0', door, Y(4) + 2); c.globalAlpha = 1; });
    if (!open) { const first = s.spell < ch.words[0].word.length || at < 1, w = ch.words[first ? 0 : 1], n = at < 1 ? 0 : s.spell - (first ? 0 : ch.words[0].word.length); put(Y(4) + 2.5, () => { [...w.word].forEach((l, k) => { if (k < n) label(c, l, door - 46 + k * 46, Y(4) - 60, 40, INK); else if (k === n && s.stage === 'letters') { c.globalAlpha = .45 + .35 * Math.sin(t * 4); label(c, '?', door - 46 + k * 46, Y(4) - 60, 34, '#b8741a'); c.globalAlpha = 1; } }); }); if (s.stage === 'letters') put(9e4, () => bubble(c, words, w.thing, door, high(Y(4) - 236), t)); } }
  { const open = lit || at >= 3, fade = near([door, Y(2) - 50], 80) && heroes.some(h => h.y < Y(2)); put(Y(2) + 2, () => { if (fade) c.globalAlpha = .55; thing(open ? 'sdoor1' : 'sdoor0', door, Y(2) + 2); c.globalAlpha = 1; }); }
  // 1. little scarabs stroll through the corridors, each with a letter on its back
  if (at <= 1) ch.bugs.forEach(([l], k) => { if (at === 1 && sleeping(ch, s, k)) return; const b = bug(ch, s, k); if (!see(b.x, b.y)) return; put(b.y, () => { if (s.stage === 'letters' && near([b.x, b.y], 170)) ring(c, b.x, b.y, t + k); c.save(); c.translate(b.x, b.y); if (b.left) c.scale(-1, 1); c.translate(-b.x, -b.y); thing('bug' + (Math.floor(s.t * 5 + k) % 2), b.x, b.y); c.restore(); label(c, l, b.x + (b.left ? 2 : -2), b.y - 32, 38, INK); }); });
  // 2. two old classrooms
  ch.rooms.forEach((o, r) => { const n = lit || at >= 3 ? o.asks.length : s.room[r], [px, py] = o.plate; if (!see(o.at[0], o.at[1], 420)) return; under(() => { if (heroes.some(h => h.carry === SUN + r)) ring(c, px, py, t); thing('splate' + n, px, py); });
    o.things.forEach(([kind, where, x], k) => { const empty = taken(ch, s, r, k) || ((lit || at >= 3) && o.asks.includes(k)); put(ch.row, () => { if (s.stage === 'rooms' && n < o.asks.length && !empty && near([x, ch.row], 230)) ring(c, x, ch.row + 24, t + k); thing(empty ? kind : `${kind}-${where}`, x, ch.row); }); });
    if (s.stage === 'rooms' && n < o.asks.length) put(9e4 + r, () => note(c, ch.sentence(o, n), o.at[0], high(662), t, 31)); });
  // Sunny's mirrors, the hidden chambers
  ch.arena.bells.forEach(([x, y], i) => put(y - 18, () => { if (s.guard?.shield && !s.guard.bells[i]) ring(c, x, y, t); if (heroes.some(h => h.y < y - 18 && h.y > y - 150 && Math.abs(h.x - x) < 70)) c.globalAlpha = .55; thing(s.guard?.broken || s.guard?.bells?.[i] || lit ? 'mirror1' : 'mirror0', x, y - 18); c.globalAlpha = 1; }));
  ch.chests.forEach(([x, y], k) => { if (!see(x, y)) return; put(y - 20, () => { if (at > 0 && !s.box[k] && near([x, y], 240)) ring(c, x, y, t); thing(s.box[k] ? 'chest1' : 'chest0', x, y - 20, .86); }); });
  for (const h of heroes) if (h.carry >= SUN) { const p = hand(h); put(p.row, () => thing('sunstone', p.x, p.y + 10 + Math.sin(t * 5) * 2)); }
  people();
  // Jindou
  { const b = s.stage === 'view' ? { x: heroes[0]?.x - 74, y: heroes[0]?.y + 8, walk: false, left: false } : s.bean, a = done ? (Math.floor(t / 2) % 2 ? 'cheer' : 'rest') : b?.walk ? 'run' : 'rest'; if (b && Number.isFinite(b.x)) put(b.y + .4, () => pose(c, pet, 'bean', a, Math.floor(t * (a === 'run' ? 11 : a === 'cheer' ? 6 : 2.2)), b.x, b.y, .60, b.left)); }
  // butterflies over the walls; when the garden is open there are more of them
  if (!calmEye) put(9.1e4, () => { c.save(); for (let i = 0; i < (lit ? 12 : 6); i++) { const x = view.x + ((i * 311 + t * (16 + i * 3)) % (view.w + 80)) - 40, y = view.y + 150 + ((i * 197) % Math.max(200, view.h - 230)) + Math.sin(t * 1.4 + i * 2) * 34, f = Math.abs(Math.sin(t * 11 + i)) * .85 + .15; c.fillStyle = ['#ff9dbb', '#ffd45e', '#ffffff', '#9fdcf5', '#c9a4ff'][i % 5]; c.strokeStyle = 'rgba(80,50,40,.7)'; c.lineWidth = 1.4; for (const q of [-1, 1]) { c.beginPath(); c.ellipse(x + q * 6 * f, y - 2, 7 * f, 8, q * .5, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(x + q * 4.5 * f, y + 6, 4.5 * f, 5, -q * .4, 0, TAU); c.fill(); c.stroke(); } c.fillStyle = '#5a3a24'; c.fillRect(x - 1.2, y - 6, 2.4, 14); } c.restore(); });
  // Sunny
  if (!s.guard) put(ch.arena.at[1], () => pose(c, sun, 'sunny', lit ? 'happy' : 'sleep', Math.floor(t * 1.2), ch.arena.at[0], ch.arena.at[1], .92)); else {
    const g = s.guard, a = done ? (Math.floor(t / 3) % 3 === 0 ? 'cheer' : 'happy') : s.stage === 'courage' ? 'sad' : !g.awake ? 'sleep' : g.act ? 'act' : 'rest', i = a === 'act' ? Math.min(5, Math.floor((1 - g.act / 2) * 5.2)) : Math.floor(t * (a === 'sleep' ? 1.2 : a === 'cheer' ? 5 : 2.6)); big(sun, 'sunny', a, i, .92, false);
    // her closed wings: two golden shells of light around her
    if (g.shield) put(g.y + 1, () => { c.save(); c.translate(g.x, g.y - 6); for (const q of [-1, 1]) { c.save(); c.scale(q, 1); c.beginPath(); c.moveTo(-3, 8); c.lineTo(-3, -236); c.bezierCurveTo(74, -252, 148, -176, 146, -96); c.bezierCurveTo(144, -26, 88, 6, -3, 8); c.closePath(); c.fillStyle = 'rgba(58,124,206,.50)'; c.fill(); c.lineWidth = 9; c.strokeStyle = '#ffd35c'; c.stroke(); c.globalAlpha = .55 + .3 * Math.sin(t * 3); c.lineWidth = 4; c.strokeStyle = '#fff6cc'; for (const k of [.32, .58, .82]) { c.beginPath(); c.moveTo(4, -218); c.bezierCurveTo(146 * k, -210, 150 * k, -40, 6, -4); c.stroke(); } c.globalAlpha = 1; c.restore(); } c.restore(); });
    if (s.stage === 'courage') put(9e4, () => note(c, 'Hello?', g.x, high(g.y - 262), t, 34));
  }
}

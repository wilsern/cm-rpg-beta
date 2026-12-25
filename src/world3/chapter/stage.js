// Draws a chapter: the ground once into its own picture, then every frame only what is on the screen, from back to front.
// It reads the state of engine.js and changes nothing.
import { stamp, pose } from '../ui/art.js'; import { place } from './core.js';
const TAU = Math.PI * 2, rng = s => () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const curve = (c, P) => { c.beginPath(); c.moveTo(...P[0]); for (let i = 1; i < P.length - 1; i++) c.quadraticCurveTo(...P[i], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); c.lineTo(...P.at(-1)); };
const blob = (c, x, y, rx, ry, f, a = 1) => { c.globalAlpha = a; c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); c.globalAlpha = 1; };

// The ground is one painted picture (art/paint/ground.py). It is copied once into a canvas, so that the browser never has to
// unpack it again while a child is playing; after that the picture itself is let go.
export function paintGround(ch, look, art) { const cv = document.createElement('canvas'), [W, H] = ch.size; cv.width = W; cv.height = H; const c = cv.getContext('2d', { alpha: false }); c.fillStyle = '#e9c88f'; c.fillRect(0, 0, W, H); c.drawImage(art.load(look.ground).img, 0, 0, W, H); if (!look.ground2) art.drop(look.ground); return cv; }
// Chapter 3: the ground was painted twice, dry and green. Where water runs again, the green picture grows into the dry one with
// a soft edge (look.greens), and it stays there. Both pictures stay loaded, because a child can begin the chapter once more.
function greener(ch, look, art, ground) {
  const [W, H] = ch.size, grown = look.greens.map(() => 0), all = look.greens.length - 1; let run = null, at = 0, soft = null;
  const draw = (i, k) => { const c = ground().getContext('2d', { alpha: false }), img = art.load(look.ground2).img; if (i === all) { c.globalAlpha = k >= 1 ? 1 : .22; c.drawImage(img, 0, 0, W, H); c.globalAlpha = 1; return; }
    const [x, y, rx, ry] = look.greens[i].e, a = rx * k, b = ry * k, l = Math.max(0, Math.floor(x - a)), u = Math.max(0, Math.floor(y - b)), w = Math.min(W, Math.ceil(x + a)) - l, h = Math.min(H, Math.ceil(y + b)) - u; if (w < 2 || h < 2) return; soft ??= document.createElement('canvas'); soft.width = w; soft.height = h; const m = soft.getContext('2d'); m.drawImage(img, l * img.naturalWidth / W, u * img.naturalHeight / H, w * img.naturalWidth / W, h * img.naturalHeight / H, 0, 0, w, h); m.globalCompositeOperation = 'destination-in'; m.translate(x - l, y - u); m.scale(1, b / a); const g = m.createRadialGradient(0, 0, 0, 0, 0, a); g.addColorStop(0, '#000'); g.addColorStop(.66, '#000'); g.addColorStop(1, 'transparent'); m.fillStyle = g; m.fillRect(-a, -a, a * 2, a * 2); c.drawImage(soft, l, u); };
  return (s, t) => {
    const want = look.greens.map(g => !!g.on(s)), first = run !== s; run = s; if (want.some((w, i) => !w && grown[i])) { ground().getContext('2d', { alpha: false }).drawImage(art.load(look.ground).img, 0, 0, W, H); grown.fill(0); }
    if (first) { want.forEach((w, i) => { if (w && !grown[i]) { grown[i] = 1; draw(i, 1); } }); return; } if (Math.abs(t - at) < .13) return; at = t; want.forEach((w, i) => { if (w && grown[i] < 1) { grown[i] = Math.min(1, grown[i] + .08); draw(i, grown[i]); if (grown[i] >= 1 && soft) { soft.width = soft.height = 0; soft = null; } } });
  };
}
// A wall is a row of short pieces along a line, with a pillar at both ends. Every piece was painted in eight directions; the one
// that fits is chosen on the ground, where a step to the back is twice as long as it looks.
export function wallBlocks(line) {
  const out = [], G = line.map(([x, y]) => [x, y * 2]), step = 80; let rest = step / 2;
  for (let i = 1; i < G.length; i++) { const [a, b] = [G[i - 1], G[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), way = ((Math.round(Math.atan2(a[1] - b[1], b[0] - a[0]) / (Math.PI / 8)) % 8) + 8) % 8; let d = rest; for (; d < L; d += step) out.push(['wall' + way, a[0] + (b[0] - a[0]) * (d / L), (a[1] + (b[1] - a[1]) * (d / L)) / 2]); rest = d - L; }
  // where the wall runs sideways its last piece ends inside the pillar, so the pillar is drawn after it (fourth value: the order)
  const pillar = (p, n) => ['post', ...p, n && /[017]$/.test(n[0]) ? Math.max(p[1], n[2] + .5) : p[1]]; return [...out, pillar(line[0], out[0]), pillar(line.at(-1), out.at(-1))];
}

const DIR = { front: ['front', 1], back: ['back', 1], sideR: ['side', 1], sideL: ['side', -1], frontR: ['front45', 1], frontL: ['front45', -1], backR: ['back45', 1], backL: ['back45', -1] }, HERO = 112;
export function createStage({ ch, look, art, drawHero, scene }) {
  const S = n => art.load(n), still = [...look.stands.map(([id, x, y, k = 1]) => ({ id, x, y, k })), ...look.walls.flatMap(w => wallBlocks(w).map(([id, x, y, z = y]) => ({ id, x, y, z, k: 1 })))].sort((a, b) => a.y - b.y); let ground = null, over = false; const green = look.ground2 ? greener(ch, look, art, () => ground) : null; const tall = look.tall ?? /^(tent|palm|shed|gate|well|rock3|flag)/, calmEye = globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches ?? false;
  const names = [look.ground, ...(look.ground2 ? [look.ground2] : []), ...look.atlas, look.people, look.guardian, look.pet, look.tiny, ...(look.more ?? [])], sheet = new Map(), at = id => { if (!sheet.has(id)) { const f = look.atlas.find(n => S(n).meta.frames[id]); if (!f) throw new Error('no picture ' + id); sheet.set(id, S(f)); } return sheet.get(id); };
  // view: { x, y, w, h } the part of the map on the screen; k: screen pixels per map pixel
  function draw(c, s, view, k, t, { fx = [], talking = null, arrow = null, lang } = {}) {
    if (!ground) return; green?.(s, t); c.setTransform(k, 0, 0, k, -view.x * k, -view.y * k); const sx = clamp(view.x, 0, ch.size[0] - 1), sy = clamp(view.y, 0, ch.size[1] - 1), sw = Math.min(view.w, ch.size[0] - sx), sh = Math.min(view.h, ch.size[1] - sy); c.drawImage(ground, sx, sy, sw, sh, sx, sy, sw, sh);
    const folk = S(look.people), small = S(look.tiny), thing = (id, x, y, q) => stamp(c, at(id), id, x, y, q), list = [], ground_ = [], see = (x, y, m = 260) => x > view.x - m && x < view.x + view.w + m && y > view.y - 40 && y < view.y + view.h + 380, put = (y, f) => list.push({ y, f }), heroes = Object.values(s.heroes);
    // the people of the chapter, and the big one with his shield
    const people = () => { for (const f of ch.folk) { const [x, y] = f.at; if (see(x, y)) put(y, () => pose(c, folk, f.id, talking === f.id ? 'talk' : 'idle', Math.floor(t * (talking === f.id ? 5 : 2.2)), x, y, .86, heroes[0] && heroes[0].x < x && f.id !== 'keeper')); } };
    const big = (sheet_, who, a, i, size, shield) => { const g = s.guard; put(g.y, () => { if (g.hit > 0) c.globalAlpha = .75; pose(c, sheet_, who, a, i, g.x + (g.hit > 0 ? Math.sin(t * 60) * 4 : 0), g.y, size); c.globalAlpha = 1; if (shield) { c.save(); c.translate(g.x, g.y - 98); c.beginPath(); c.ellipse(0, 0, 118, 108, 0, 0, TAU); c.fillStyle = 'rgba(127,220,214,.3)'; c.fill(); c.lineWidth = 7; c.strokeStyle = '#dffffb'; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#1f8f9c'; c.stroke(); c.restore(); } }); };
    scene({ c, ch, s, t, S, look, view, put, see, thing, ring, talking, heroes, people, big, under: f => ground_.push(f), calmEye, lang }); for (const f of ground_) f();
    const [warn, rim] = look.warn ?? ['#e2452f', '#a32414']; for (const w of s.warn) { const p = clamp(1 - w.t / (ch.arena.warn ?? 1.35), 0, 1); c.save(); c.translate(w.x, w.y); c.scale(1, .62); c.globalAlpha = .28 + p * .2; c.fillStyle = warn; c.beginPath(); c.arc(0, 0, w.r, 0, TAU); c.fill(); c.globalAlpha = .55; c.beginPath(); c.arc(0, 0, w.r * p, 0, TAU); c.fill(); c.globalAlpha = 1; c.lineWidth = 6; c.strokeStyle = '#fff'; c.beginPath(); c.arc(0, 0, w.r, 0, TAU); c.stroke(); c.lineWidth = 3; c.strokeStyle = rim; c.stroke(); c.restore(); }
    for (const b of still) if (see(b.x, b.y, at(b.id).meta.frames[b.id][2] > 700 ? 440 : 280)) put(b.z ?? b.y, () => { const hide = tall.test(b.id) && heroes.some(h => { const m = at(b.id).meta, f = m.frames[b.id], q = b.k / m.scale, up = f[5] * q; return h.y < b.y - 4 && h.y > b.y - up * .8 && Math.abs(h.x - b.x) < f[2] * q * .36; }); c.globalAlpha = hide ? .5 : 1; thing(b.id, b.x, b.y, b.k); c.globalAlpha = 1; });
    for (const [who, anim, x, y, way] of look.small) if (see(x, y)) { const p = (t * .13 + x * .01) % 2, l = p < 1 ? p : 2 - p, px = x + (way ? l * way : 0); put(y, () => pose(c, small, who, anim === 'rest' && Math.floor(t * .7 + x) % 3 === 0 ? 'rest' : anim, Math.floor(t * (anim === 'fly' ? 9 : anim === 'run' ? 9 : 1.4) + x), px, y - (anim === 'fly' ? 90 : 0), .8, way ? p >= 1 : false)); }
    for (const h of heroes) { const p = place(h); put(h.fly > 0 ? 8.5e4 : h.y, () => { blob(c, p.x, p.y, 24, 8, '#4a2a14', p.up ? .16 : .34); if (h.fast && h.move) for (let i = 0; i < 3; i++) { const q = (t * 2.2 + i / 3) % 1; blob(c, h.x + Math.sin(i * 9 + Math.floor(t * 2.2 + i / 3)) * 16, h.y - 3 - q * 10, 6 + q * 11, 4 + q * 6, '#f3dcb4', .55 * (1 - q)); } const [dir, face] = DIR[h.dir]; if (h.inv > 0 && !p.up) c.globalAlpha = .72 + Math.abs(Math.sin(t * 14)) * .28; drawHero(c, { char: h.char, dir, face, hp: 1, move: h.move || p.up > 0, motion: h.hit > 0 ? { kind: 1, elapsed: .3 - h.hit, duration: .3 } : null }, p.x, p.y + 2 - p.up, HERO, t); c.globalAlpha = 1; }); }
    list.sort((a, b) => a.y - b.y); for (const o of list) o.f();
    for (const f of fx) spark(c, f, t); if (arrow) bounce(c, arrow, t); c.setTransform(1, 0, 0, 1, 0, 0);
  }
  return { names, prepare: async () => { await art.all(names); if (!over) ground ??= paintGround(ch, look, art); }, draw, free: () => { over = true; if (ground) { ground.width = ground.height = 0; ground = null; } }, get ready() { return !!ground; } };
}
const ring = (c, x, y, t) => { c.save(); c.translate(x, y); c.scale(1, .5); c.globalAlpha = .5 + Math.sin(t * 4) * .2; c.strokeStyle = '#fff6c9'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 52 + Math.sin(t * 4) * 5, 0, TAU); c.stroke(); c.restore(); };
const bounce = (c, { x, y: y0, turn = 0 }, t) => { c.save(); c.translate(x, y0); c.rotate(turn); x = 0; const q = Math.sin(t * 5) * 8 + (turn ? 22 : 0); c.fillStyle = '#ffc53d'; c.strokeStyle = '#5a3a24'; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 9, q - 40); c.lineTo(x + 9, q - 40); c.lineTo(x + 9, q - 20); c.lineTo(x + 20, q - 20); c.lineTo(x, q); c.lineTo(x - 20, q - 20); c.lineTo(x - 9, q - 20); c.closePath(); c.fill(); c.stroke(); c.restore(); };
// Effects: { kind, x, y, t0, seed, text }
function spark(c, f, t) {
  const p = (t - f.t0) / (f.time ?? .7); if (p < 0 || p > 1) return; const r = rng(f.seed ?? 1); c.save(); c.translate(f.x, f.y);
  if (f.kind === 'dust') { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, d = f.r * (.3 + p * .9); blob(c, Math.cos(a) * d, Math.sin(a) * d * .6, 16 * (1 - p) + 5, 11 * (1 - p) + 4, '#e8c792', .7 * (1 - p)); } }
  else if (f.kind === 'sing') { for (let i = 0; i < 3; i++) { const q = p * 1.5 - i * .25; if (q <= 0 || q >= 1) continue; c.globalAlpha = .85 * (1 - q); c.strokeStyle = i % 2 ? '#ffffff' : '#35c9c1'; c.lineWidth = 7 - q * 4; c.beginPath(); c.ellipse(0, -70, 40 + q * 95, 30 + q * 72, 0, 0, TAU); c.stroke(); } }   // a stone that hums
  else if (f.kind === 'text') { c.globalAlpha = p < .75 ? 1 : (1 - p) * 4; c.font = '800 26px "Baloo 2","Noto Sans SC",system-ui,sans-serif'; c.textAlign = 'center'; c.lineWidth = 7; c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.strokeText(f.text, 0, -70 - p * 46); c.fillStyle = f.color ?? '#0c6560'; c.fillText(f.text, 0, -70 - p * 46); }
  else { const n = f.kind === 'big' ? 34 : 11, far = f.kind === 'big' ? 190 : 62; for (let i = 0; i < n; i++) { const a = r() * TAU, d = far * (.35 + r() * .65) * (1 - (1 - p) ** 3), q = (5 + r() * 8) * (1 - p * .7); c.save(); c.translate(Math.cos(a) * d, -40 + Math.sin(a) * d * .8 + p * p * 40); c.rotate(r() * 6 + p * 4); c.globalAlpha = 1 - p * p; c.fillStyle = ['#ffc53d', '#fff3b8', '#7fdcd2', '#ff9db8'][i % 4]; c.strokeStyle = '#a87400'; c.lineWidth = 1.2; c.beginPath(); for (let k = 0; k < 10; k++) { const b = k / 10 * TAU, z = k % 2 ? q * .45 : q; c.lineTo(Math.cos(b) * z, Math.sin(b) * z); } c.closePath(); c.fill(); c.stroke(); c.restore(); } }
  c.restore();
}

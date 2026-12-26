// Paradise Island in 2D (plan step I1). Drawn by code like the forest: a painted ground (sea, sand, grass, paths,
// river, lagoon) made once, then palms, huts, ruins, the cave and the heroes sorted by depth each frame.
// The island has its own random sequence (irnd), so painting it never changes the forest picture.
import { G, P } from '../app/game-state.js';
import { clamp, shade } from '../app/util.js';
import { t } from '../i18n/index.js';
import {
  IW, IH, irnd, ipk, PLACES, LAND, LAGOON, FALLS, RIVER, RIVER_HW, BAYWATER, CLIFF, LADDER, IPATHS, BRIDGES, IPIER, IBOAT, IDOCK,
  CAVE, HUTS, STALLS, PILLARS, ARCH, CRYSTALS, UMBRELLAS, BLOSSOM, VILLAGE, palms, rocks, flowers, rim,
  NPCS, SHRINES, CAVEDOOR, GUARDIAN, WELL, SHELLS, DIG, gate, STONES, STONE_R, SKY, WALL, TABLET, TILES, TILE_R
} from '../world/island.js';
import { puzzle } from '../world/ruins-puzzle.js';
import { objective, done, isl, bayOpen, fragCount } from '../world/mission.js';
import { ell, circ, rr, rgrad, label, drawHero, drawPet, HERO_H, petFollow, PET, drawDrops, drawMon } from './canvas-renderer.js';
import { followers } from '../world/companions.js';
import { compColor } from '../combat/abilities.js';
import { spritesReady } from './sprites.js';

let ground = null;
const line = (c, pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); };
const landPath = (c, grow) => { c.beginPath(); for (const e of LAND) { c.moveTo(e.x + e.rx * grow, e.y); c.ellipse(e.x, e.y, e.rx * grow, e.ry * grow, 0, 0, Math.PI * 2); } };

// The painted ground, made once (also used as the 3D ground texture).
export function islandGround() {
  if (ground) return ground;
  ground = document.createElement('canvas'); ground.width = IW; ground.height = IH;
  const c = ground.getContext('2d');
  // sea
  let g = c.createLinearGradient(0, 0, 0, IH); g.addColorStop(0, '#1d7fc0'); g.addColorStop(1, '#1668a8'); c.fillStyle = g; c.fillRect(0, 0, IW, IH);
  c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2;
  for (let i = 0; i < 260; i++) { const x = irnd() * IW, y = irnd() * IH, w = 14 + irnd() * 26; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 5, x + w, y); c.stroke(); }
  // shallow water, foam, sand, grass
  c.fillStyle = '#38b8d8'; landPath(c, 1.1); c.fill();
  c.fillStyle = '#7ad8e8'; landPath(c, 1.045); c.fill();
  c.fillStyle = '#f2ead0'; landPath(c, 1.012); c.fill();
  c.fillStyle = '#ecd8a4'; landPath(c, 1); c.fill();
  c.save(); landPath(c, .94); c.clip();
  c.fillStyle = '#6cbc4a'; c.fillRect(0, 0, IW, IH);
  for (let i = 0; i < 900; i++) { c.globalAlpha = .25 + irnd() * .3; ell(c, irnd() * IW, irnd() * IH, 12 + irnd() * 50, 8 + irnd() * 26, ipk(['#78c856', '#5eae40', '#84d060', '#62b448', '#8ad468'])); }
  c.globalAlpha = .55; c.lineWidth = 1.3;
  for (let i = 0; i < 7000; i++) { const x = irnd() * IW, y = irnd() * IH; c.strokeStyle = irnd() < .5 ? '#4e9a34' : '#9ae078'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (irnd() - .5) * 4, y - 3 - irnd() * 4); c.stroke(); }
  c.globalAlpha = 1; c.restore();
  // Coconut Beach: a wider sandy shore in the south-west
  c.save(); landPath(c, 1); c.clip(); g = c.createRadialGradient(330, 1330, 40, 330, 1330, 330); g.addColorStop(0, '#f6e6b8'); g.addColorStop(.75, 'rgba(240,222,170,.9)'); g.addColorStop(1, 'rgba(240,222,170,0)'); c.fillStyle = g; c.fillRect(0, 900, 800, 700);
  // Rainbow Bay: pastel sand stripes
  ['#ffb0c8', '#ffd89a', '#fff2a0', '#b8f0b0', '#a8d8ff', '#d8b8ff'].forEach((col, i) => { c.globalAlpha = .35; ell(c, 1980, 1320 - i * 8, 260 - i * 30, 120 - i * 14, col); });
  c.globalAlpha = 1; c.restore();
  // Sky Cliff: a raised rocky plateau with grass on top
  ell(c, CLIFF.x + 8, CLIFF.y + 26, CLIFF.rx + 20, CLIFF.ry + 26, 'rgba(40,30,20,.35)');
  ell(c, CLIFF.x, CLIFF.y + 14, CLIFF.rx + 10, CLIFF.ry + 14, '#8a7a6a');
  ell(c, CLIFF.x, CLIFF.y, CLIFF.rx, CLIFF.ry, '#7ec85a');
  for (let i = 0; i < 120; i++) { const a = irnd() * 6.28, d = Math.sqrt(irnd()) * .9; c.globalAlpha = .35; ell(c, CLIFF.x + Math.cos(a) * CLIFF.rx * d, CLIFF.y + Math.sin(a) * CLIFF.ry * d, 8 + irnd() * 20, 5 + irnd() * 10, ipk(['#94d86e', '#6ab448'])); }
  c.globalAlpha = 1;
  // Sky Cliff's gap (step I3): open sky with clouds between the two halves of the plateau
  c.save(); c.beginPath(); c.ellipse(CLIFF.x, CLIFF.y, CLIFF.rx * Math.sqrt(.8), CLIFF.ry * Math.sqrt(.8), 0, 0, 7); c.clip();
  c.beginPath(); c.moveTo(CLIFF.x - 400, SKY.u0 + 200); c.lineTo(CLIFF.x + 400, SKY.u0 - 200); c.lineTo(CLIFF.x + 400, SKY.u1 - 200); c.lineTo(CLIFF.x - 400, SKY.u1 + 200); c.closePath();
  const sg = c.createLinearGradient(0, SKY.u0 - 150, 0, SKY.u1 + 150); sg.addColorStop(0, '#9ad8ff'); sg.addColorStop(1, '#5aa8f0'); c.fillStyle = sg; c.fill();
  c.clip(); for (let i = 0; i < 14; i++) { c.globalAlpha = .85; ell(c, CLIFF.x - 260 + i * 40, SKY.u0 + 160 - i * 20 + (i % 3) * 30, 34, 12, '#ffffff'); }
  c.globalAlpha = 1; c.restore();
  // paths
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [w, col] of [[66, '#c8a874'], [54, '#e2c890'], [38, '#eed8a8']]) for (const pl of IPATHS) { line(c, pl); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
  for (const pl of IPATHS) for (let i = 1; i < pl.length; i++) {
    const [a, b] = [pl[i - 1], pl[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let d = 0; d < L; d += 14) { const k = d / L; c.globalAlpha = .5; ell(c, a[0] + (b[0] - a[0]) * k + (irnd() - .5) * 34, a[1] + (b[1] - a[1]) * k + (irnd() - .5) * 34, 2 + irnd() * 3, 1.5 + irnd() * 2, ipk(['#b89a6a', '#d8c098', '#a88a5a'])); }
  }
  c.globalAlpha = 1;
  // village plaza
  g = c.createRadialGradient(VILLAGE.x, VILLAGE.y, 20, VILLAGE.x, VILLAGE.y, 160); g.addColorStop(0, '#e8d4a8'); g.addColorStop(1, 'rgba(232,212,168,0)'); c.fillStyle = g; c.fillRect(VILLAGE.x - 170, VILLAGE.y - 170, 340, 340);
  for (let a = 0; a < 6.28; a += .26) for (const r of [40, 70]) { c.globalAlpha = .45; rr(c, VILLAGE.x + Math.cos(a) * r - 7, VILLAGE.y + Math.sin(a) * r * .7 - 5, 14, 10, 3); c.fillStyle = '#c8b08a'; c.fill(); }
  c.globalAlpha = 1;
  // ruins floor
  for (let i = 0; i < 40; i++) { const x = 1780 + irnd() * 240, y = 260 + irnd() * 220; c.globalAlpha = .55; rr(c, x, y, 18 + irnd() * 16, 12 + irnd() * 10, 3); c.fillStyle = ipk(['#b8b0a0', '#a09888', '#c8c0b0']); c.fill(); }
  c.globalAlpha = 1;
  // river, lagoon, bay
  for (const [w, col] of [[RIVER_HW * 2 + 18, '#d8c890'], [RIVER_HW * 2 + 6, '#5ac0e0'], [RIVER_HW * 2 - 14, '#3aa0d8']]) { line(c, RIVER); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
  ell(c, LAGOON.x, LAGOON.y, LAGOON.rx + 16, LAGOON.ry + 14, '#d8c890'); ell(c, LAGOON.x, LAGOON.y, LAGOON.rx + 4, LAGOON.ry + 3, '#5ac8e8');
  g = c.createRadialGradient(LAGOON.x, LAGOON.y + 10, 10, LAGOON.x, LAGOON.y, LAGOON.rx); g.addColorStop(0, '#9ae8f8'); g.addColorStop(1, '#3aa8e0'); c.fillStyle = g; c.beginPath(); c.ellipse(LAGOON.x, LAGOON.y, LAGOON.rx - 6, LAGOON.ry - 6, 0, 0, 7); c.fill();
  ell(c, BAYWATER.x, BAYWATER.y, BAYWATER.rx + 14, BAYWATER.ry + 12, '#7ad8e8'); ell(c, BAYWATER.x, BAYWATER.y, BAYWATER.rx, BAYWATER.ry, '#38b8d8');
  // bridges and the pier (wooden planks)
  const planks = (x0, y0, x1, y1, hw) => {
    const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0); c.save(); c.translate(x0, y0); c.rotate(a);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(4, -hw + 6, L, hw * 2);
    for (let d = 0; d < L; d += 12) { c.fillStyle = (d / 12) % 2 ? '#a8783e' : '#b88848'; c.fillRect(d, -hw, 11, hw * 2); }
    c.fillStyle = '#6a4420'; c.fillRect(0, -hw - 4, L, 5); c.fillRect(0, hw - 1, L, 5); c.restore();
  };
  for (const b of BRIDGES) planks(b.x - Math.cos(b.ang) * b.len, b.y - Math.sin(b.ang) * b.len, b.x + Math.cos(b.ang) * b.len, b.y + Math.sin(b.ang) * b.len, b.hw);
  planks(IPIER.x0, IPIER.y0, IPIER.x1, IPIER.y1, IPIER.hw);
  // the cliff face where the vine ladder will grow (the ladder itself is drawn while it is there)
  ell(c, LADDER.x, CLIFF.y + CLIFF.ry - 2, 30, 34, '#7a6a5a');
  // flowers
  for (const f of flowers) { circ(c, f.x, f.y, 3.2, f.c); circ(c, f.x, f.y, 1.3, '#fff6c0'); }
  return ground;
}

// ---- things that stand up (drawn by depth) ----
function palm(c, p) {
  const s = p.s, sw = Math.sin(G.T * 1.4 + p.x) * .04;
  ell(c, p.x + 20 * s, p.y + 3, 34 * s, 10 * s, 'rgba(0,0,0,.25)');
  c.save(); c.translate(p.x, p.y); c.lineCap = 'round';
  const tx = p.lean * 60 * s, ty = -112 * s;
  c.strokeStyle = '#8a6438'; c.lineWidth = 11 * s; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(tx * .2, ty * .55, tx, ty); c.stroke();
  c.strokeStyle = '#6a4a28'; c.lineWidth = 2; for (let k = .15; k < 1; k += .14) { const x = tx * k * k, y = ty * k; c.beginPath(); c.moveTo(x - 5 * s, y); c.lineTo(x + 5 * s, y + 2); c.stroke(); }
  c.translate(tx, ty); c.rotate(sw);
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2 + .3, L = 58 * s, ex = Math.cos(a) * L, ey = Math.sin(a) * L * .45 + 14 * s;
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(ex * .5, ey * .5 - 22 * s, ex, ey); c.quadraticCurveTo(ex * .55, ey * .5 - 6 * s, 0, 0);
    c.fillStyle = i % 2 ? '#3e9a34' : '#52b03e'; c.fill(); c.strokeStyle = '#2a6a22'; c.lineWidth = 1; c.stroke();
  }
  circ(c, -5 * s, 6 * s, 6 * s, '#7a5020'); circ(c, 5 * s, 7 * s, 6 * s, '#8a5a24'); circ(c, 0, 11 * s, 5.5 * s, '#6a4418');
  c.restore();
}
function rock(c, r) { ell(c, r.x + 4, r.y + 3, r.r * 1.1, r.r * .45, 'rgba(0,0,0,.3)'); c.beginPath(); c.ellipse(r.x, r.y - r.r * .4, r.r, r.r * .75, 0, 0, 7); c.fillStyle = rgrad(c, r.x, r.y - r.r * .5, r.r, '#d0c8b8', '#9a9080', '#5a5448'); c.fill(); }
function hut(c, h) {
  const { x, y, s } = h; c.save(); c.translate(x, y); c.scale(s, s);
  ell(c, 6, 6, 62, 16, 'rgba(0,0,0,.3)');
  rr(c, -46, -62, 92, 66, 6); let g = c.createLinearGradient(-46, 0, 46, 0); g.addColorStop(0, '#e8c890'); g.addColorStop(1, '#b08850'); c.fillStyle = g; c.fill(); c.strokeStyle = '#5a3a1a'; c.lineWidth = 2; c.stroke();
  rr(c, -12, -38, 24, 42, 10); c.fillStyle = '#6a3e1a'; c.fill();
  rr(c, 18, -46, 18, 16, 3); c.fillStyle = `rgba(255,220,130,${.8 + Math.sin(G.T * 2 + x) * .1})`; c.fill();
  c.beginPath(); c.moveTo(-62, -58); c.lineTo(0, -112); c.lineTo(62, -58); c.closePath(); g = c.createLinearGradient(0, -112, 0, -58); g.addColorStop(0, '#5a8ad8'); g.addColorStop(1, '#2e5aa8'); c.fillStyle = g; c.fill(); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.25)'; for (let i = -50; i < 50; i += 12) { c.beginPath(); c.moveTo(i, -60); c.lineTo(i * .2, -104); c.stroke(); }
  // a bunny banner over the door
  c.fillStyle = '#f2e6d0'; circ(c, 0, -76, 9, '#f2e6d0'); ell(c, -4, -90, 3, 8, '#f2e6d0'); ell(c, 4, -90, 3, 8, '#f2e6d0');
  c.restore();
}
function stall(c, s) {
  ell(c, s.x + 4, s.y + 4, 40, 10, 'rgba(0,0,0,.3)');
  c.fillStyle = '#8a5a2a'; c.fillRect(s.x - 32, s.y - 56, 5, 56); c.fillRect(s.x + 27, s.y - 56, 5, 56);
  rr(c, s.x - 34, s.y - 24, 68, 24, 3); c.fillStyle = '#b07a40'; c.fill();
  for (let i = 0; i < 5; i++) circ(c, s.x - 22 + i * 11, s.y - 27, 5, ['#ff7a3a', '#ffd040', '#7ad040', '#ff5a6a', '#ffb040'][i]);
  for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(s.x - 40 + i * 13.3, s.y - 56); c.lineTo(s.x - 40 + (i + 1) * 13.3, s.y - 56); c.lineTo(s.x - 40 + (i + .5) * 13.3, s.y - 44); c.closePath(); c.fillStyle = i % 2 ? '#ffffff' : s.c; c.fill(); }
  rr(c, s.x - 40, s.y - 70, 80, 15, 4); c.fillStyle = s.c; c.fill();
}
function pillar(c, p) {
  ell(c, p.x + 6, p.y + 3, 24, 8, 'rgba(0,0,0,.3)');
  const g = c.createLinearGradient(p.x - 16, 0, p.x + 16, 0); g.addColorStop(0, '#d8d0c0'); g.addColorStop(1, '#8a8274');
  c.fillStyle = g; c.fillRect(p.x - 15, p.y - p.h, 30, p.h);
  c.strokeStyle = 'rgba(90,80,70,.5)'; c.lineWidth = 2; for (let k = -8; k <= 8; k += 8) { c.beginPath(); c.moveTo(p.x + k, p.y - p.h + 6); c.lineTo(p.x + k, p.y - 4); c.stroke(); }
  if (p.broken) { c.beginPath(); c.moveTo(p.x - 15, p.y - p.h); c.lineTo(p.x - 4, p.y - p.h - 10); c.lineTo(p.x + 6, p.y - p.h + 4); c.lineTo(p.x + 15, p.y - p.h - 6); c.lineTo(p.x + 15, p.y - p.h + 2); c.closePath(); c.fillStyle = '#c8c0b0'; c.fill(); }
  else { c.fillStyle = '#e8e0d0'; c.fillRect(p.x - 20, p.y - p.h - 10, 40, 12); }
  c.fillStyle = 'rgba(80,150,60,.75)'; ell(c, p.x - 10, p.y - p.h * .4, 7, 14, 'rgba(80,150,60,.7)');
}
function arch(c) {
  const { x, y, w } = ARCH;
  for (const sx of [-1, 1]) pillar(c, { x: x + sx * w / 2, y, h: 140 });
  c.fillStyle = '#d0c8b8'; c.fillRect(x - w / 2 - 22, y - 168, w + 44, 26); c.strokeStyle = '#8a8274'; c.lineWidth = 2; c.strokeRect(x - w / 2 - 22, y - 168, w + 44, 26);
  c.fillStyle = '#b8a8f0'; circ(c, x, y - 155, 7, `rgba(190,160,255,${.7 + Math.sin(G.T * 3) * .25})`);
}
function cave(c) {
  const { x, y, r } = CAVE;
  ell(c, x + 10, y + 16, r * 1.3, r * .5, 'rgba(0,0,0,.3)');
  c.beginPath(); c.ellipse(x, y + 10, r * 1.25, r * 1.05, 0, Math.PI, 0); c.closePath(); c.fillStyle = rgrad(c, x - 30, y - 60, r * 1.3, '#a898b8', '#6a5a7a', '#3a2e48'); c.fill();
  for (let i = 0; i < 9; i++) { const a = Math.PI + (i + .5) / 9 * Math.PI; ell(c, x + Math.cos(a) * r * .9, y + 10 + Math.sin(a) * r * .8, 22, 14, 'rgba(60,140,60,.55)'); }
  // the mouth faces west, glowing purple
  const mx = x - r * .85, my = y + 6; c.beginPath(); c.ellipse(mx + 30, my, 44, 52, 0, Math.PI, 0); c.closePath();
  const g = c.createRadialGradient(mx + 30, my - 10, 4, mx + 30, my - 10, 60); g.addColorStop(0, `rgba(220,160,255,${.85 + Math.sin(G.T * 2.5) * .1})`); g.addColorStop(1, '#2a1640'); c.fillStyle = g; c.fill();
}
function crystal(c, k) {
  const s = k.s, x = k.x, y = k.y;
  ell(c, x + 4, y + 2, 20 * s, 7 * s, 'rgba(0,0,0,.3)');
  for (const [dx, h, w, col] of [[-10, 38, 9, '#c8a0ff'], [0, 58, 12, '#e8c8ff'], [11, 42, 9, '#a878ff']]) {
    c.beginPath(); c.moveTo(x + (dx - w) * s, y); c.lineTo(x + dx * s, y - h * s); c.lineTo(x + (dx + w) * s, y); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = '#6a40b0'; c.lineWidth = 1.2; c.stroke();
  }
}
function umbrella(c, u) {
  ell(c, u.x + 20, u.y + 4, 40, 12, 'rgba(0,0,0,.22)');
  c.fillStyle = '#f2f2f2'; c.fillRect(u.x - 2, u.y - 66, 4, 66);
  for (let i = 0; i < 8; i++) { const a0 = Math.PI + i / 8 * Math.PI, a1 = Math.PI + (i + 1) / 8 * Math.PI; c.beginPath(); c.moveTo(u.x, u.y - 74); c.ellipse(u.x, u.y - 64, 44, 18, 0, a0, a1); c.closePath(); c.fillStyle = i % 2 ? '#ffffff' : u.c; c.fill(); }
}
function blossom(c) {
  const { x, y } = BLOSSOM; ell(c, x + 24, y + 4, 70, 20, 'rgba(0,0,0,.25)');
  c.fillStyle = '#6a4428'; c.beginPath(); c.moveTo(x - 10, y); c.lineTo(x - 6, y - 70); c.lineTo(x + 6, y - 70); c.lineTo(x + 10, y); c.closePath(); c.fill();
  for (const [dx, dy, r] of [[-40, -96, 38], [36, -98, 36], [0, -124, 44], [-24, -138, 30], [28, -140, 30], [0, -88, 34]]) { c.beginPath(); c.arc(x + dx, y + dy, r, 0, 7); c.fillStyle = rgrad(c, x + dx, y + dy, r, '#ffe0f0', '#ff9ac8', '#d86aa0'); c.fill(); }
}
function rimRock(c, r) { c.beginPath(); c.ellipse(r.x, r.y - r.r * .35, r.r, r.r * .7, 0, 0, 7); c.fillStyle = rgrad(c, r.x, r.y - r.r * .5, r.r, '#b8a898', '#8a7a6a', '#5a4a3a'); c.fill(); }
function waterfall(c) {
  const { x, y } = FALLS;
  ell(c, x, y - 10, 150, 60, '#8a7a6a'); ell(c, x, y - 30, 140, 50, '#6cbc4a');
  c.beginPath(); c.moveTo(x - 50, y - 30); c.lineTo(x + 50, y - 30); c.lineTo(x + 60, y + 70); c.lineTo(x - 60, y + 70); c.closePath();
  const g = c.createLinearGradient(0, y - 30, 0, y + 70); g.addColorStop(0, '#7ad0f0'); g.addColorStop(1, '#c8f2ff'); c.fillStyle = g; c.fill();
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3;
  for (let i = 0; i < 7; i++) { const sx = x - 45 + i * 15, off = (G.T * 120 + i * 37) % 100; c.beginPath(); c.moveTo(sx, y - 30 + off * .6); c.lineTo(sx + (sx - x) * .02, y - 30 + off * .6 + 24); c.stroke(); }
  for (let i = 0; i < 8; i++) { const a = G.T * 2 + i; circ(c, x - 55 + i * 15, y + 70 + Math.sin(a) * 3, 9 + Math.sin(a * 1.7) * 3, 'rgba(255,255,255,.75)'); }
}
function boat(c) {
  const { x, y } = IBOAT, b = Math.sin(G.T * 1.8) * 3;
  ell(c, x, y + 18, 62, 12, 'rgba(0,40,80,.35)');
  c.save(); c.translate(x, y + b);
  c.beginPath(); c.moveTo(-60, -6); c.lineTo(60, -6); c.lineTo(44, 16); c.lineTo(-44, 16); c.closePath(); c.fillStyle = '#8a5a2a'; c.fill(); c.strokeStyle = '#3a200a'; c.lineWidth = 2; c.stroke();
  c.fillStyle = '#5a3a1a'; c.fillRect(-3, -96, 6, 92);
  c.beginPath(); c.moveTo(4, -92); c.lineTo(52, -16); c.lineTo(4, -16); c.closePath(); c.fillStyle = '#fff6e0'; c.fill(); c.strokeStyle = '#c9a356'; c.stroke();
  c.beginPath(); c.moveTo(-4, -84); c.lineTo(-40, -16); c.lineTo(-4, -16); c.closePath(); c.fillStyle = '#f2e2c2'; c.fill(); c.stroke();
  c.beginPath(); c.moveTo(3, -104); c.lineTo(24, -98); c.lineTo(3, -92); c.closePath(); c.fillStyle = '#8a5ac8'; c.fill();
  c.restore();
}
function rainbow(c) {
  const x = 2000, y = 1330; c.save(); c.globalAlpha = .45 + Math.sin(G.T * .8) * .08; c.lineWidth = 9;
  ['#ff5a5a', '#ffa040', '#ffe040', '#60d060', '#40a8ff', '#a070ff'].forEach((col, i) => { c.strokeStyle = col; c.beginPath(); c.arc(x, y, 170 - i * 9, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); });
  c.restore();
}

// ---- the mission's people and things (plan step I2) ----
function ladder(c) {
  const x = LADDER.x, y0 = CLIFF.y + CLIFF.ry - 44, y1 = CLIFF.y + CLIFF.ry + 34;
  c.fillStyle = '#5a8a2a'; c.fillRect(x - 22, y0, 6, y1 - y0); c.fillRect(x + 16, y0, 6, y1 - y0);
  c.fillStyle = '#8a6a3a'; for (let y = y0 + 6; y < y1; y += 12) c.fillRect(x - 18, y, 36, 4);
  c.strokeStyle = '#3a9a2a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 20, y0); c.quadraticCurveTo(x - 34, (y0 + y1) / 2, x - 18, y1); c.moveTo(x + 20, y0); c.quadraticCurveTo(x + 34, (y0 + y1) / 2, x + 18, y1); c.stroke();
  for (let y = y0; y < y1; y += 16) { ell(c, x - 26, y, 6, 4, '#4ab03a'); ell(c, x + 26, y + 8, 6, 4, '#4ab03a'); }
}
// People, drawn standing at (x, y) at size s (also used for the dialogue portraits).
export function drawNpc(c, id, x, y, s = 1, bob = 0) {
  c.save(); c.translate(x, y + bob); c.scale(s, s);
  ell(c, 0, 2, 24, 7, 'rgba(0,0,0,.28)');
  if (id === 'crab') {
    for (const k of [-1, 1]) { c.strokeStyle = '#b8281a'; c.lineWidth = 4; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(k * 14, -10 + i * 4); c.lineTo(k * 28, -4 + i * 6); c.stroke(); } }
    for (const k of [-1, 1]) { circ(c, k * 30, -30, 11, '#e0402a'); c.beginPath(); c.moveTo(k * 30, -30); c.lineTo(k * 42, -40); c.lineTo(k * 38, -26); c.closePath(); c.fillStyle = '#f8f0e0'; c.fill(); }
    c.beginPath(); c.ellipse(0, -18, 24, 16, 0, 0, 7); c.fillStyle = rgrad(c, -6, -24, 24, '#ff8a6a', '#e0402a', '#a02010'); c.fill();
    for (const k of [-1, 1]) { c.strokeStyle = '#a02010'; c.lineWidth = 3; c.beginPath(); c.moveTo(k * 7, -30); c.lineTo(k * 9, -42); c.stroke(); circ(c, k * 9, -45, 6, '#fff'); circ(c, k * 9.5, -45, 3, '#1a1a1a'); }
    c.beginPath(); c.arc(0, -16, 7, .2, Math.PI - .2); c.strokeStyle = '#6a1008'; c.lineWidth = 2; c.stroke();
    rr(c, -14, -64, 28, 10, 3); c.fillStyle = '#ffffff'; c.fill(); rr(c, -9, -72, 18, 10, 4); c.fillStyle = '#ffffff'; c.fill(); c.fillStyle = '#2a4a9a'; c.fillRect(-14, -58, 28, 3); circ(c, 0, -67, 3, '#ffcf3a');
  } else if (id === 'elder') {
    c.fillStyle = '#7a5428'; c.fillRect(20, -78, 4, 78); circ(c, 22, -82, 7, `rgba(190,150,255,${.8 + Math.sin(G.T * 3) * .2})`);
    c.beginPath(); c.moveTo(-22, 0); c.lineTo(-16, -44); c.lineTo(16, -44); c.lineTo(22, 0); c.closePath(); c.fillStyle = '#8a6ac8'; c.fill();
    c.beginPath(); c.moveTo(-18, -44); c.lineTo(0, -30); c.lineTo(18, -44); c.lineTo(14, -50); c.lineTo(-14, -50); c.closePath(); c.fillStyle = '#e8a0c8'; c.fill();
    for (const k of [-1, 1]) { c.save(); c.translate(k * 9, -78); c.rotate(k * .35); ell(c, 0, -22, 7, 24, '#f6f0ea'); ell(c, 0, -20, 3.5, 17, '#f2c0d0'); c.restore(); }
    c.beginPath(); c.ellipse(0, -64, 20, 18, 0, 0, 7); c.fillStyle = rgrad(c, -6, -70, 22, '#ffffff', '#f2ece6', '#d8cfc6'); c.fill();
    for (const k of [-1, 1]) { c.strokeStyle = '#5a4a3a'; c.lineWidth = 1.6; c.beginPath(); c.arc(k * 7, -64, 5, 0, 7); c.stroke(); circ(c, k * 7, -64, 2, '#2a1a1a'); }
    c.beginPath(); c.moveTo(-2, -64); c.lineTo(2, -64); c.stroke();
    circ(c, 0, -57, 2, '#e88aa0'); c.beginPath(); c.arc(0, -55, 4, .3, Math.PI - .3); c.stroke();
    ell(c, -13, -57, 4, 2.5, 'rgba(255,140,160,.5)'); ell(c, 13, -57, 4, 2.5, 'rgba(255,140,160,.5)');
  } else if (id === 'pip') {
    c.beginPath(); c.moveTo(-14, 0); c.lineTo(-12, -30); c.lineTo(12, -30); c.lineTo(14, 0); c.closePath(); c.fillStyle = '#4a8ad8'; c.fill();
    c.fillStyle = '#ffffff'; for (let y = -26; y < 0; y += 8) c.fillRect(-13, y, 26, 3);
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 6, -56); c.lineTo(k * 16, -68); c.lineTo(k * 18, -50); c.closePath(); c.fillStyle = '#f0a050'; c.fill(); }
    c.beginPath(); c.ellipse(0, -46, 17, 15, 0, 0, 7); c.fillStyle = rgrad(c, -5, -52, 18, '#ffd0a0', '#f0a050', '#c87a30'); c.fill();
    for (const k of [-1, 1]) { circ(c, k * 6, -47, 3, '#2a1a1a'); circ(c, k * 6.5, -48, 1, '#fff'); }
    circ(c, 0, -42, 1.8, '#e06a7a'); c.strokeStyle = '#6a3a1a'; c.lineWidth = 1; c.beginPath(); c.moveTo(-14, -42); c.lineTo(-6, -41); c.moveTo(14, -42); c.lineTo(6, -41); c.stroke();
  }
  c.restore();
}
export function drawGuardian(c, x, y, s = 1, calm = false) {
  c.save(); c.translate(x, y); c.scale(s, s);
  ell(c, 0, 4, 52, 14, 'rgba(0,0,0,.3)');
  const glow = .6 + Math.sin(G.T * 2) * .2;
  for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 26, -70); c.lineTo(k * 54, -40); c.lineTo(k * 44, -16); c.lineTo(k * 24, -40); c.closePath(); c.fillStyle = '#9a78e8'; c.fill(); }
  c.beginPath(); c.moveTo(-30, 0); c.lineTo(-36, -70); c.lineTo(0, -96); c.lineTo(36, -70); c.lineTo(30, 0); c.closePath(); c.fillStyle = rgrad(c, -10, -70, 60, '#e8d8ff', '#a888f0', '#5a3aa8'); c.fill(); c.strokeStyle = '#3a2070'; c.lineWidth = 2; c.stroke();
  c.beginPath(); c.moveTo(-14, -96); c.lineTo(-6, -124); c.lineTo(2, -98); c.lineTo(10, -118); c.lineTo(16, -94); c.closePath(); c.fillStyle = `rgba(220,190,255,${glow})`; c.fill();
  for (const k of [-1, 1]) { circ(c, k * 12, -62, 6, '#2a1050'); circ(c, k * 12, -63, 2.4, calm ? '#ffffff' : '#c8a0ff'); }
  c.strokeStyle = '#2a1050'; c.lineWidth = 3; c.beginPath();
  if (calm) c.arc(0, -48, 8, .2, Math.PI - .2); else c.arc(0, -40, 8, Math.PI + .3, -.3);
  c.stroke();
  if (calm) for (let i = 0; i < 3; i++) { const a = G.T * 1.5 + i * 2.1; c.fillStyle = '#ff7ab0'; c.font = '16px sans-serif'; c.fillText('♥', Math.cos(a) * 46 - 6, -110 + Math.sin(a * 1.3) * 8); }
  c.restore();
}
function shrine(c, sh, got) {
  const { x, y } = sh;
  ell(c, x + 4, y + 4, 30, 9, 'rgba(0,0,0,.3)');
  rr(c, x - 22, y - 28, 44, 28, 4); c.fillStyle = rgrad(c, x - 8, y - 24, 30, '#e0d8c8', '#a8a090', '#6a6458'); c.fill();
  rr(c, x - 28, y - 34, 56, 8, 3); c.fillStyle = '#c8c0b0'; c.fill();
  if (!got) {
    const by = y - 62 + Math.sin(G.T * 2) * 5;
    c.globalCompositeOperation = 'lighter'; circ(c, x, by, 26, 'rgba(200,150,255,.28)'); c.globalCompositeOperation = 'source-over';
    c.beginPath(); c.moveTo(x, by - 20); c.lineTo(x + 11, by); c.lineTo(x, by + 16); c.lineTo(x - 11, by); c.closePath(); c.fillStyle = '#e8c8ff'; c.fill(); c.strokeStyle = '#7a48d0'; c.lineWidth = 1.5; c.stroke();
  } else { for (let i = 0; i < 3; i++) circ(c, x + Math.sin(G.T + i * 2) * 14, y - 44 - i * 6, 2, 'rgba(230,210,255,.7)'); }
}
function stoneDoor(c) {   // the slab in the ruins' arch, until fragment 3 is found
  const { x, y, w } = ARCH; rr(c, x - w / 2 + 14, y - 136, w - 28, 136, 6); c.fillStyle = rgrad(c, x - 20, y - 90, 90, '#c8c0b0', '#9a9284', '#6a6458'); c.fill();
  c.strokeStyle = '#5a5448'; c.lineWidth = 2; c.stroke(); circ(c, x, y - 80, 12, `rgba(190,150,255,${.6 + Math.sin(G.T * 3) * .25})`);
}
function crystalDoor(c) {   // bars of crystal across the cave mouth, until all three fragments are brought
  const mx = CAVE.x - CAVE.r * .85 + 30, my = CAVE.y + 6;
  for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(mx + i * 15 - 6, my); c.lineTo(mx + i * 15, my - 70 + Math.abs(i) * 10); c.lineTo(mx + i * 15 + 6, my); c.closePath(); c.fillStyle = '#c8a0ff'; c.fill(); c.strokeStyle = '#6a40b0'; c.lineWidth = 1.5; c.stroke(); }
}
function well(c) {
  const { x, y } = WELL; ell(c, x + 4, y + 4, 32, 10, 'rgba(0,0,0,.3)');
  c.beginPath(); c.ellipse(x, y - 10, 26, 12, 0, 0, 7); c.fillStyle = '#9a9284'; c.fill(); c.fillRect(x - 26, y - 10, 52, 12); ell(c, x, y + 2, 26, 9, '#8a8274');
  ell(c, x, y - 11, 19, 8, `rgb(90,180,230)`); circ(c, x - 6 + Math.sin(G.T * 2) * 4, y - 12, 2, 'rgba(255,255,255,.8)');
  c.fillStyle = '#6a4420'; c.fillRect(x - 24, y - 58, 4, 50); c.fillRect(x + 20, y - 58, 4, 50);
  c.beginPath(); c.moveTo(x - 32, y - 54); c.lineTo(x, y - 74); c.lineTo(x + 32, y - 54); c.closePath(); c.fillStyle = '#c85a3a'; c.fill();
}
function shell(c, sh) {
  const { x, y } = sh, b = Math.sin(G.T * 3 + x) * 2;
  c.globalCompositeOperation = 'lighter'; circ(c, x, y - 6 + b, 14, 'rgba(255,200,240,.25)'); c.globalCompositeOperation = 'source-over';
  c.beginPath(); c.moveTo(x - 9, y + b); c.quadraticCurveTo(x, y - 18 + b, x + 9, y + b); c.closePath(); c.fillStyle = '#ffb0d8'; c.fill();
  c.strokeStyle = '#ffffff'; c.lineWidth = 1.2; for (let k = -6; k <= 6; k += 4) { c.beginPath(); c.moveTo(x, y + b); c.lineTo(x + k, y - 10 + b); c.stroke(); }
}
function digSpot(c) {
  const { x, y } = DIG;
  for (let i = 0; i < 6; i++) { const a = G.T * 2 + i; const r = 10 + (i % 3) * 7; c.globalCompositeOperation = 'lighter'; circ(c, x + Math.cos(a) * r, y + Math.sin(a) * r * .4 - 3, 2.5, ['#ff5a5a', '#ffd040', '#60d060', '#40a8ff', '#a070ff', '#ffffff'][i]); c.globalCompositeOperation = 'source-over'; }
  c.strokeStyle = 'rgba(160,110,60,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 9, y - 9); c.lineTo(x + 9, y + 9); c.moveTo(x + 9, y - 9); c.lineTo(x - 9, y + 9); c.stroke();
}
function bubble(c, x, y) {
  const b = Math.sin(G.T * 4) * 3; circ(c, x, y + b, 13, '#ffd84a'); c.strokeStyle = '#8a5a10'; c.lineWidth = 2; c.beginPath(); c.arc(x, y + b, 13, 0, 7); c.stroke();
  c.fillStyle = '#5a3a08'; c.font = 'bold 18px sans-serif'; c.textAlign = 'center'; c.fillText('!', x, y + b + 6);
}
function stone(c, s, i) {
  const b = Math.sin(G.T * 1.6 + i) * 3, x = s.x, y = s.y + b;
  ell(c, x + 3, y + 10, STONE_R * .9, 6, 'rgba(40,80,140,.35)');
  c.beginPath(); c.ellipse(x, y, STONE_R, STONE_R * .55, 0, 0, 7); c.fillStyle = rgrad(c, x - 6, y - 6, STONE_R, '#d8d0c0', '#9a9284', '#6a6458'); c.fill();
  ell(c, x, y - 3, STONE_R * .75, STONE_R * .3, '#7ec85a');
  c.beginPath(); c.moveTo(x - 12, y + 8); c.lineTo(x, y + 26); c.lineTo(x + 12, y + 8); c.closePath(); c.fillStyle = '#8a8274'; c.fill();
}
function wallStone(c, w) { rr(c, w.x - 14, w.y - 26, 28, 30, 5); c.fillStyle = rgrad(c, w.x - 4, w.y - 18, 20, '#d0c8b8', '#a09888', '#6a6458'); c.fill(); c.strokeStyle = 'rgba(70,64,54,.6)'; c.lineWidth = 1.5; c.stroke(); }
function tablet(c, p) {
  const { x, y } = TABLET, z = puzzle(p);
  ell(c, x + 4, y + 4, 34, 9, 'rgba(0,0,0,.3)');
  rr(c, x - 34, y - 70, 68, 70, 8); c.fillStyle = rgrad(c, x - 10, y - 50, 50, '#e0d8c8', '#a8a090', '#6a6458'); c.fill(); c.strokeStyle = '#5a5448'; c.lineWidth = 2; c.stroke();
  c.fillStyle = z.word ? '#3a2a6a' : '#5a5448'; c.font = `bold ${z.word && z.word.length > 6 ? 13 : 17}px sans-serif`; c.textAlign = 'center';
  c.fillText(z.word || (z.done ? '✔' : '?'), x, y - 30);
  if (z.round) { c.font = '12px sans-serif'; c.fillText(`${z.round}/3`, x, y - 10); }
}
function tile(c, t, i, p) {
  const z = puzzle(p), w = z.tiles?.[i], hot = z.bad === i && G.T - z.badT < .8, good = z.good === i && G.T - z.goodT < .8;
  c.beginPath(); c.ellipse(t.x, t.y, TILE_R + 4, (TILE_R + 4) * .55, 0, 0, 7); c.fillStyle = hot ? '#e0604a' : good ? '#7ad060' : w ? '#c8b8f0' : '#b8b0a0'; c.fill();
  c.strokeStyle = '#5a5448'; c.lineWidth = 2; c.stroke();
  if (w) { c.fillStyle = '#2a1a4a'; c.font = `bold ${w.length > 7 ? 11 : 14}px sans-serif`; c.textAlign = 'center'; c.fillText(w, t.x, t.y + 5); }
}

// Who has something new to say (a yellow "!" over them).
export function npcNews(p, id) {
  const o = objective(p), s = isl(p);
  if (id === 'crab') return o === 'arrive';
  if (id === 'elder') return o === 'elder' || o === 'home';
  if (id === 'pip') return bayOpen(p) && (!s.talked.includes('pip') || (s.shells.length >= 5 && !done(p, 'shells')));
  return false;
}
function missionEnts(c, ents, inV, p) {
  STONES.forEach((s, i) => { if (inV(s.x, s.y)) ents.push([s.y - 30, () => stone(c, s, i)]); });
  for (const w of WALL) if (inV(w.x, w.y)) ents.push([w.y, () => wallStone(c, w)]);
  if (inV(TABLET.x, TABLET.y, 200)) { ents.push([TABLET.y, () => tablet(c, p)]); TILES.forEach((t, i) => ents.push([t.y - 40, () => tile(c, t, i, p)])); }
  if (gate.ladder) ents.push([CLIFF.y + CLIFF.ry + 10, () => ladder(c)]);
  for (const n of NPCS) if (inV(n.x, n.y)) ents.push([n.y, () => { drawNpc(c, n.id, n.x, n.y, 1, n.id === 'crab' ? Math.abs(Math.sin(G.T * 3)) * -2 : 0); if (npcNews(p, n.id)) bubble(c, n.x, n.y - (n.id === 'elder' ? 120 : 96)); }]);
  for (const sh of SHRINES) if (inV(sh.x, sh.y)) ents.push([sh.y, () => shrine(c, sh, done(p, sh.id))]);
  if (!done(p, 'frag3') && inV(ARCH.x, ARCH.y, 200)) ents.push([ARCH.y + 1, () => stoneDoor(c)]);
  if (!done(p, 'cave') && inV(CAVE.x, CAVE.y, 260)) ents.push([CAVE.y + 11, () => crystalDoor(c)]);
  if (done(p, 'cave') && !G.imons.some(m => m.k === 'cguard') && inV(GUARDIAN.x, GUARDIAN.y, 200)) ents.push([GUARDIAN.y, () => drawGuardian(c, GUARDIAN.x, GUARDIAN.y, 1, done(p, 'guardian'))]);
  if (inV(WELL.x, WELL.y)) ents.push([WELL.y, () => well(c)]);
  const s = isl(p);
  if (s.talked.includes('pip') && !done(p, 'shells')) for (const sh of SHELLS) if (!s.shells.includes(sh.id) && inV(sh.x, sh.y)) ents.push([sh.y, () => shell(c, sh)]);
  if (done(p, 'shells') && !done(p, 'treasure') && inV(DIG.x, DIG.y)) ents.push([DIG.y - 30, () => digSpot(c)]);
}

// ---- one frame ----
const partnerHere = () => { const pt = G.partner; return pt && pt.p && pt.a === 'island' && performance.now() - pt.at < 3000 ? pt : null; };
export function drawIsland(c, cw, ch, dpr, scale) {
  const vw = cw / scale, vh = ch / scale, p = P();
  G.camX = clamp(G.hero.x - vw / 2, 0, Math.max(0, IW - vw)); G.camY = clamp(G.hero.y - vh / 2, 0, Math.max(0, IH - vh));
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#1668a8'; c.fillRect(0, 0, cw, ch);
  c.setTransform(dpr * scale, 0, 0, dpr * scale, -G.camX * dpr * scale, -G.camY * dpr * scale);
  c.drawImage(islandGround(), 0, 0);
  // sparkles on the water
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 24; i++) { const x = (i * 337 + G.T * 6) % IW, y = (i * 211) % IH, a = Math.max(0, Math.sin(G.T * 2 + i)); circ(c, x, y, 2 + a * 2, `rgba(255,255,255,${a * .35})`); }
  c.globalCompositeOperation = 'source-over';
  const ents = [], inV = (x, y, m = 140) => x > G.camX - m && x < G.camX + vw + m && y > G.camY - 60 && y < G.camY + vh + 200;
  for (const pm of palms) if (inV(pm.x, pm.y)) ents.push([pm.y, () => palm(c, pm)]);
  for (const r of rocks) if (inV(r.x, r.y)) ents.push([r.y, () => rock(c, r)]);
  for (const r of rim) if (inV(r.x, r.y)) ents.push([r.y, () => rimRock(c, r)]);
  for (const h of HUTS) if (inV(h.x, h.y, 160)) ents.push([h.y, () => hut(c, h)]);
  for (const s of STALLS) if (inV(s.x, s.y)) ents.push([s.y, () => stall(c, s)]);
  for (const pl of PILLARS) if (inV(pl.x, pl.y)) ents.push([pl.y, () => pillar(c, pl)]);
  if (inV(ARCH.x, ARCH.y, 220)) ents.push([ARCH.y, () => arch(c)]);
  if (inV(CAVE.x, CAVE.y, 260)) ents.push([CAVE.y + 10, () => cave(c)]);
  for (const k of CRYSTALS) if (inV(k.x, k.y)) ents.push([k.y, () => crystal(c, k)]);
  for (const u of UMBRELLAS) if (inV(u.x, u.y)) ents.push([u.y, () => umbrella(c, u)]);
  if (inV(BLOSSOM.x, BLOSSOM.y, 200)) ents.push([BLOSSOM.y, () => blossom(c)]);
  if (inV(FALLS.x, FALLS.y, 220)) ents.push([FALLS.y - 40, () => waterfall(c)]);
  if (inV(IBOAT.x, IBOAT.y, 200)) ents.push([IBOAT.y, () => boat(c)]);
  if (inV(2000, 1330, 300)) ents.push([1150, () => rainbow(c)]);
  missionEnts(c, ents, inV, p);
  drawDrops(c, 'island');
  for (const m of G.imons) if (inV(m.rx, m.ry, 200)) ents.push([m.ry, () => drawMon(c, m, m.rx, m.ry, m.boss ? 1 : 1)]);
  if (G.playing) for (const f of followers) if (inV(f.x, f.y)) ents.push([f.y, () => drawHero(c, f.x, f.y, { char: f.c, color: compColor(f.c) }, f.walk, f.face, 1, f.dir)]);
  if (G.playing && p.pet) { petFollow(G.hero.x, G.hero.y, G.hero.face); ents.push([PET.y, () => drawPet(c, PET.x, PET.y, G.T, 1)]); }
  if (G.playing) ents.push([G.hero.y, () => { drawHero(c, G.hero.x, G.hero.y - (G.hero.jz || 0), p, G.hero.walk, G.hero.face, 1, G.hero.dir || 'front'); }]);
  const pt = partnerHere();
  if (pt && inV(pt.rx, pt.ry)) { ents.push([pt.ry, () => drawHero(c, pt.rx, pt.ry, { char: pt.ch, wear: pt.wr, color: pt.c }, pt.walk, pt.f, 1, pt.d)]); if (pt.pt) ents.push([pt.ry - 1, () => drawPet(c, pt.rx - 38 * pt.f, pt.ry - 6, G.T + 1.3, 1)]); }
  ents.sort((a, b) => a[0] - b[0]).forEach(e => e[1]());
  // warm daylight, a little dimmer with the darker brightness settings
  const dim = { dark: .22, mid: .1, bright: 0 }[G.store.settings.bright] ?? .1;
  if (dim) { c.fillStyle = `rgba(20,30,60,${dim})`; c.fillRect(G.camX, G.camY, vw, vh); }
  c.globalCompositeOperation = 'lighter';
  for (const q of G.parts) { const a = 1 - q.t / q.l; c.globalAlpha = Math.max(0, a); circ(c, q.x, q.y, Math.max(.5, q.s * a), q.c); }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  if (G.hero.tx != null && G.playing) { const r = 10 + Math.sin(G.T * 8) * 3; c.beginPath(); c.ellipse(G.hero.tx, G.hero.ty, r * 1.6, r * .7, 0, 0, 7); c.lineWidth = 2.5; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke(); }
  // place names and the pier
  for (const pl of PLACES) if (inV(pl.x, pl.y, 300)) {   // place names, faded while a hero stands right under one
    const ly = pl.y - pl.r * .8, near = Math.hypot(G.hero.x - pl.x, G.hero.y - 40 - ly) < 150;
    c.globalAlpha = near ? .35 : .95; label(c, t('place.' + pl.id), pl.x, ly, '#fff2c0', 18); c.globalAlpha = 1;
  }
  if (inV(IDOCK.x, IDOCK.y)) label(c, '⛵ ' + t('map.boat'), IDOCK.x + 10, IDOCK.y - 70, '#bfeaff', 15);
  if (pt && inV(pt.rx, pt.ry)) label(c, `${pt.n} Lv${pt.l}`, pt.rx, pt.ry - (spritesReady(pt.ch) ? HERO_H + 12 : 82), shade(pt.c, .5), 14);
  if (G.playing) label(c, p.name, G.hero.x, G.hero.y - (spritesReady(p.char) ? HERO_H + 12 : 82), shade(p.color, .5), 14);
  for (const m of G.imons) if (inV(m.rx, m.ry, 200)) {   // enemy names and life bars
    const y = m.ry - (m.boss ? 170 : m.k === 'rockg' ? 86 : 70), w = m.boss ? 90 : 38;
    label(c, t((m.boss ? 'boss.' : 'mon.') + m.k) + ' Lv' + m.lvl, m.rx, y - 6, m.boss ? '#ffcf6a' : '#f2eadb', m.boss ? 18 : 13);
    c.fillStyle = '#000'; c.fillRect(m.rx - w / 2 - 1, y - 1, w + 2, 6); c.fillStyle = '#b8180c'; c.fillRect(m.rx - w / 2, y, w * m.hp / m.max, 4);
  }
  for (const f of G.fx) { c.globalAlpha = Math.max(0, 1 - f.t / 1.4); label(c, f.txt, f.x, f.y - f.t * 40, f.c, 20); }
  c.globalAlpha = 1;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const vg = c.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * .4, cw / 2, ch / 2, Math.max(cw, ch) * .8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,20,40,.3)'); c.fillStyle = vg; c.fillRect(0, 0, cw, ch);
}
export const disposeIsland = () => { ground = null; };

// ---- island enemies (plan step I3): friendly-looking, drawn standing at (x, y) ----
export const IMON_KINDS = ['bslime', 'ccrab', 'goblin', 'rockg', 'cbat', 'cguard'];
function face(c, x, y, w, col = '#1a1a1a', mood = 1) {
  for (const k of [-1, 1]) { circ(c, x + k * w, y, 4, '#fff'); circ(c, x + k * w + 1, y, 2.2, col); }
  c.strokeStyle = col; c.lineWidth = 1.8; c.beginPath(); if (mood > 0) c.arc(x, y + 6, 4, .2, Math.PI - .2); else c.arc(x, y + 10, 4, Math.PI + .3, -.3); c.stroke();
}
export function drawIslandMon(c, m, x, y, s = 1) {
  const T = m.ph || 0; c.save(); c.translate(x, y); c.scale(s, s);
  if (m.flash > 0) c.filter = 'brightness(1.8)';
  ell(c, 0, 1, 22, 7, 'rgba(0,0,0,.3)');
  if (m.k === 'bslime') {
    const q = Math.abs(Math.sin(T * 3)) * 6; c.translate(0, -q);
    c.beginPath(); c.moveTo(-24, 0); c.quadraticCurveTo(-26, -34, 0, -35); c.quadraticCurveTo(26, -34, 24, 0); c.closePath();
    c.fillStyle = rgrad(c, -4, -20, 30, '#c8fff4', '#4ad0c0', '#1a7a80'); c.fill(); ell(c, -9, -25, 6, 3.5, 'rgba(255,255,255,.6)');
    face(c, 0, -16, 7, '#0a3a40'); c.fillStyle = '#ffb0c8'; c.beginPath(); c.moveTo(4, -34); c.quadraticCurveTo(12, -50, 18, -34); c.closePath(); c.fill();
  } else if (m.k === 'ccrab') {
    const sx = Math.sin(T * 6) * 2;
    for (const k of [-1, 1]) { c.strokeStyle = '#a0501a'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(k * 14, -8 + i * 4); c.lineTo(k * 26 + sx, -2 + i * 6); c.stroke(); } circ(c, k * 28 + sx, -26, 9, '#e8742a'); }
    c.beginPath(); c.ellipse(0, -18, 22, 17, 0, 0, 7); c.fillStyle = rgrad(c, -6, -24, 24, '#c89a6a', '#8a5a2a', '#4a2a10'); c.fill();
    c.strokeStyle = 'rgba(60,30,10,.6)'; c.lineWidth = 2; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 8, -32); c.lineTo(i * 10, -6); c.stroke(); }
    for (const k of [-1, 1]) { c.strokeStyle = '#a0501a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(k * 6, -32); c.lineTo(k * 7, -42); c.stroke(); circ(c, k * 7, -44, 4.5, '#fff'); circ(c, k * 7.5, -44, 2.2, '#1a1a1a'); }
  } else if (m.k === 'goblin') {
    const b = Math.abs(Math.sin(T * 8)) * 3; c.translate(0, -b);
    c.fillStyle = '#7a5a30'; c.fillRect(-14, -22, 28, 22); c.fillStyle = '#5a8a3a'; c.fillRect(-14, -22, 28, 6);
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 10, -40); c.lineTo(k * 26, -46); c.lineTo(k * 14, -32); c.closePath(); c.fillStyle = '#8ad060'; c.fill(); }
    c.beginPath(); c.ellipse(0, -38, 15, 14, 0, 0, 7); c.fillStyle = rgrad(c, -4, -42, 16, '#c8f0a0', '#7ac050', '#3a7a20'); c.fill();
    face(c, 0, -40, 6, '#1a3a0a');
    c.beginPath(); c.moveTo(-14, -48); c.quadraticCurveTo(0, -66, 14, -48); c.closePath(); c.fillStyle = '#3a9a3a'; c.fill(); circ(c, 0, -60, 3, '#ff5a5a');
    c.strokeStyle = '#8a5a2a'; c.lineWidth = 4; c.beginPath(); c.moveTo(16, -14); c.lineTo(26, -38); c.stroke();
  } else if (m.k === 'rockg') {
    const b = Math.sin(T * 2) * 1.5;
    rr(c, -24, -62 + b, 48, 62, 10); c.fillStyle = rgrad(c, -8, -44, 50, '#c8c0b0', '#8a8274', '#4a4438'); c.fill(); c.strokeStyle = '#3a342a'; c.lineWidth = 2; c.stroke();
    for (const k of [-1, 1]) { rr(c, k * 24 - (k > 0 ? 0 : 14), -44 + b, 14, 30, 5); c.fillStyle = '#9a9284'; c.fill(); c.stroke(); }
    ell(c, 0, -62 + b, 22, 8, '#6aa040');
    for (const k of [-1, 1]) { circ(c, k * 9, -40 + b, 5, '#2a3a5a'); circ(c, k * 9, -40 + b, 3, `rgba(120,200,255,${.7 + Math.sin(T * 3) * .3})`); }
    c.strokeStyle = 'rgba(120,200,255,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-8, -22 + b); c.lineTo(0, -16 + b); c.lineTo(8, -22 + b); c.stroke();
  } else if (m.k === 'cbat') {
    const f = Math.sin(T * 14) * .5, h = -46 + Math.sin(T * 3) * 4;
    for (const k of [-1, 1]) { c.save(); c.translate(k * 10, h); c.rotate(k * f); c.beginPath(); c.moveTo(0, 0); c.lineTo(k * 30, -10); c.lineTo(k * 22, 4); c.lineTo(k * 30, 12); c.closePath(); c.fillStyle = '#b890ff'; c.fill(); c.strokeStyle = '#6a40c0'; c.lineWidth = 1.5; c.stroke(); c.restore(); }
    c.beginPath(); c.moveTo(0, h - 18); c.lineTo(13, h); c.lineTo(0, h + 16); c.lineTo(-13, h); c.closePath(); c.fillStyle = rgrad(c, -3, h - 6, 16, '#f0e0ff', '#a878ff', '#5a30b0'); c.fill();
    face(c, 0, h - 2, 5, '#2a1050');
  } else if (m.k === 'cguard') { c.restore(); drawGuardian(c, x, y, s * .85, false); return; }
  c.restore();
}
// Loot on the island's ground (gems and potions; coins and chests look as in the forest).
export function drawGemDrop(c, d) {
  const b = Math.sin(G.T * 5 + d.x) * 2; ell(c, d.x, d.y + 4, 9, 4, 'rgba(0,0,0,.3)');
  if (d.t === 'gem') { c.beginPath(); c.moveTo(d.x, d.y - 18 + b); c.lineTo(d.x + 8, d.y - 6 + b); c.lineTo(d.x, d.y + 2 + b); c.lineTo(d.x - 8, d.y - 6 + b); c.closePath(); c.fillStyle = '#d8b8ff'; c.fill(); c.strokeStyle = '#7a48d0'; c.lineWidth = 1.5; c.stroke(); }
  else { c.beginPath(); c.arc(d.x, d.y - 6 + b, 8, 0, 7); c.fillStyle = '#e0302a'; c.fill(); c.fillStyle = '#f2e2c2'; c.fillRect(d.x - 3, d.y - 20 + b, 6, 7); }
}

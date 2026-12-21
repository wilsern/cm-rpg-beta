// Paradise Island in 3D (plan step I1). The painted 2D island is the ground texture; everything that stands up
// (palms, huts, stalls, ruins, the cave, crystals, rocks, the boat) is low-poly and merged into ONE mesh with bake(),
// so the whole island costs only a few draw calls. The waterfall is a separate animated sheet.
import * as THREE from 'three';
import { S, mat, bake } from './models.js';
import { islandGround } from '../render-2d/island-2d.js';
import {
  IW, IH, LADDER, CLIFF, BRIDGES, CAVE, HUTS, STALLS, PILLARS, ARCH, CRYSTALS, UMBRELLAS, BLOSSOM, FALLS, IBOAT, palms, rocks, rim,
  NPCS, SHRINES, GUARDIAN, WELL, SHELLS, DIG, gate, STONES, STONE_R, WALL, TABLET, TILES, TILE_R
} from '../world/island.js';
import { done, isl } from '../world/mission.js';
import { G } from '../app/game-state.js';

// low-poly geometries used only while building (bake() copies them; they are disposed afterwards)
const LG = () => ({ cyl6: new THREE.CylinderGeometry(1, 1, 1, 6), cyl8: new THREE.CylinderGeometry(1, 1, 1, 8), leaf: new THREE.ConeGeometry(1, 1, 4),
  cone8: new THREE.ConeGeometry(1, 1, 8), ico0: new THREE.IcosahedronGeometry(1, 0), ico1: new THREE.IcosahedronGeometry(1, 1), box: new THREE.BoxGeometry(1, 1, 1),
  hemi: new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), roof: new THREE.ConeGeometry(1, 1, 4) });

const part = (g, geo, m, sx, sy, sz, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.scale.set(sx, sy, sz); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; };

// A boat (also used at the forest pier).
export function boatModel() {
  const g = new THREE.Group(), L = LG();
  part(g, L.box, mat('#8a5a2a'), 2.6, .5, 1.0, 0, .25, 0);
  part(g, L.box, mat('#6a4420'), 2.0, .2, .8, 0, .55, 0);
  part(g, L.cyl6, mat('#5a3a1a'), .06, 2.6, .06, 0, 1.8, 0);
  part(g, L.box, mat('#fff6e0'), .04, 1.8, 1.2, .05, 1.9, .55, 0, 0, 0).rotation.x = .08;
  part(g, L.leaf, mat('#8a5ac8'), .18, .4, .06, 0, 3.2, .15, 0, 0, -Math.PI / 2);
  bake(g); Object.values(L).forEach(x => x.dispose()); return g;
}

export function buildIsland(prof) {
  const root = new THREE.Group(), props = new THREE.Group(), L = LG();
  // sea all round, then the painted island
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(IW * S + 160, IH * S + 160), new THREE.MeshLambertMaterial({ color: '#1d78b8' }));
  sea.rotation.x = -Math.PI / 2; sea.position.set(IW * S / 2, -.04, IH * S / 2); root.add(sea);
  const src = islandGround(), gw = prof.ground, gc = document.createElement('canvas'); gc.width = gw; gc.height = Math.round(gw * IH / IW);
  gc.getContext('2d').drawImage(src, 0, 0, gc.width, gc.height);
  const tex = new THREE.CanvasTexture(gc); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 2;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(IW * S, IH * S), new THREE.MeshLambertMaterial({ map: tex }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(IW * S / 2, 0, IH * S / 2); ground.receiveShadow = true; root.add(ground);
  const at = (x, y) => [x * S, y * S];
  // palms
  const trunk = mat('#8a6438'), leafA = mat('#3e9a34'), leafB = mat('#52b03e'), nut = mat('#7a5020');
  for (const p of palms) {
    const [x, z] = at(p.x, p.y), s = p.s, h = 2.8 * s, lean = p.lean * .5;
    const tg = new THREE.Group(); tg.position.set(x, 0, z); tg.rotation.z = -lean; props.add(tg);
    part(tg, L.cyl6, trunk, .14 * s, h, .14 * s, 0, h / 2, 0);
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const lf = part(tg, L.leaf, i % 2 ? leafA : leafB, .32 * s, 1.5 * s, .1 * s, Math.cos(a) * .7 * s, h + .05, Math.sin(a) * .7 * s); lf.rotation.set(0, -a, Math.PI / 2 + .45); }
    for (let i = 0; i < 3; i++) part(tg, L.ico0, nut, .13 * s, .13 * s, .13 * s, Math.cos(i * 2.1) * .16 * s, h - .1, Math.sin(i * 2.1) * .16 * s);
  }
  // rocks and the cliff rim
  for (const r of rocks) { const [x, z] = at(r.x, r.y), k = r.r * S; part(props, L.ico0, mat('#a8a090'), k * 1.1, k * .8, k, x, k * .3, z, 0, r.x, 0); }
  for (const r of rim) { const [x, z] = at(r.x, r.y), k = r.r * S; part(props, L.ico0, mat('#8a7a6a'), k * 1.2, k * 1.3, k, x, k * .5, z, 0, r.y, 0); }
  // the mission's people (static), the healing well and the shrine pedestals (plan step I2)
  for (const n of NPCS) { const [x, z] = at(n.x, n.y), g = new THREE.Group(); g.position.set(x, 0, z); props.add(g); npcModel(g, n.id, L); }
  { const [x, z] = at(WELL.x, WELL.y); part(props, L.cyl8, mat('#9a9284'), .6, .45, .6, x, .22, z); part(props, L.cyl8, mat('#5ab4e6'), .5, .02, .5, x, .46, z);
    for (const sx of [-.55, .55]) part(props, L.box, mat('#6a4420'), .08, 1.3, .08, x + sx, .65, z); part(props, L.roof, mat('#c85a3a'), .95, .45, .7, x, 1.45, z, 0, Math.PI / 4, 0); }
  for (const sh of SHRINES) { const [x, z] = at(sh.x, sh.y); part(props, L.box, mat('#b8b0a0'), .9, .55, .9, x, .27, z); part(props, L.box, mat('#d0c8b8'), 1.1, .14, 1.1, x, .6, z); }
  // the ruins' courtyard wall, the word tablet and the floor tiles (step I3)
  for (const w of WALL) { const [x, z] = at(w.x, w.y); part(props, L.box, mat('#b8b0a0'), .62, .75, .62, x, .37, z); }
  { const [x, z] = at(TABLET.x, TABLET.y); part(props, L.box, mat('#c8c0b0'), 1.5, 1.5, .35, x, .75, z); }
  for (const tl of TILES) { const [x, z] = at(tl.x, tl.y); part(props, L.cyl8, mat('#c8b8f0'), TILE_R * S * 1.1, .06, TILE_R * S * .8, x, .03, z); }
  // village huts and market stalls
  for (const h of HUTS) {
    const [x, z] = at(h.x, h.y), s = h.s, hg = new THREE.Group(); hg.position.set(x, 0, z); hg.rotation.y = Math.atan2(830 * S - x, 1050 * S - z); hg.scale.setScalar(s); props.add(hg);
    part(hg, L.box, mat('#d8b880'), 2.2, 1.5, 1.8, 0, .75, 0);
    part(hg, L.roof, mat('#3e6ec0'), 1.75, 1.1, 1.55, 0, 2.05, 0, 0, Math.PI / 4, 0);
    part(hg, L.box, mat('#6a3e1a'), .55, .95, .05, 0, .48, .91);
    part(hg, L.box, mat('#ffd890', { emissive: '#6a4a10' }), .4, .35, .05, .65, 1.0, .91);
  }
  for (const s of STALLS) {
    const [x, z] = at(s.x, s.y), sg = new THREE.Group(); sg.position.set(x, 0, z); props.add(sg);
    for (const sx of [-.75, .75]) part(sg, L.box, mat('#8a5a2a'), .1, 1.5, .1, sx, .75, 0);
    part(sg, L.box, mat('#b07a40'), 1.7, .55, .7, 0, .3, 0);
    part(sg, L.box, mat(s.c), 2.0, .12, 1.0, 0, 1.55, 0, .15, 0, 0);
    for (let i = 0; i < 5; i++) part(sg, L.ico0, mat(['#ff7a3a', '#ffd040', '#7ad040', '#ff5a6a', '#ffb040'][i]), .12, .12, .12, -.6 + i * .3, .66, 0);
  }
  // beach umbrellas
  for (const u of UMBRELLAS) { const [x, z] = at(u.x, u.y); part(props, L.cyl6, mat('#f2f2f2'), .04, 1.8, .04, x, .9, z); part(props, L.cone8, mat(u.c), 1.1, .45, 1.1, x, 1.85, z); }
  // ancient ruins
  for (const p of PILLARS) { const [x, z] = at(p.x, p.y), h = p.h * S * 1.6; part(props, L.cyl8, mat('#d0c8b8'), .32, h, .32, x, h / 2, z); if (!p.broken) part(props, L.box, mat('#e8e0d0'), .85, .2, .85, x, h + .1, z); }
  { const [x, z] = at(ARCH.x, ARCH.y), w = ARCH.w * S; for (const sx of [-1, 1]) part(props, L.cyl8, mat('#d0c8b8'), .36, 3.6, .36, x + sx * w / 2, 1.8, z); part(props, L.box, mat('#d8d0c0'), w + 1.2, .5, .7, x, 3.85, z); part(props, L.ico0, mat('#b8a0ff', { emissive: '#6040c0' }), .18, .18, .18, x, 4.25, z); }
  // the crystal cave and its crystals
  { const [x, z] = at(CAVE.x, CAVE.y), r = CAVE.r * S; part(props, L.hemi, mat('#7a6a8a'), r * 1.25, r * 1.15, r * 1.05, x, 0, z);
    part(props, L.hemi, mat('#3a2450', { emissive: '#8a50d0', emissiveIntensity: .6 }), r * .45, r * .6, r * .3, x - r * 1.05, 0, z + .1, 0, 0, 0); }
  for (const k of CRYSTALS) { const [x, z] = at(k.x, k.y), s = k.s; for (const [dx, h, c] of [[-.25, 1.0, '#c8a0ff'], [0, 1.5, '#e8c8ff'], [.28, 1.1, '#a878ff']]) part(props, L.leaf, mat(c, { emissive: '#7040d0', emissiveIntensity: .5 }), .2 * s, h * s, .2 * s, x + dx * s, h * s / 2, z); }
  // Sky Cliff's blossom tree
  { const [x, z] = at(BLOSSOM.x, BLOSSOM.y); part(props, L.cyl6, mat('#6a4428'), .22, 2.2, .22, x, 1.1, z); for (const [dx, dy, dz, r] of [[-.6, 2.8, 0, .9], [.6, 2.9, .2, .85], [0, 3.4, -.2, 1.0], [0, 2.6, .6, .8]]) part(props, L.ico1, mat('#ff9ac8'), r, r * .85, r, x + dx, dy, z + dz); }
  // bridge rails
  for (const b of BRIDGES) { const c = Math.cos(b.ang), s = Math.sin(b.ang); for (const side of [-1, 1]) { const ox = -s * b.hw * side, oy = c * b.hw * side; const [x, z] = at(b.x + ox, b.y + oy); part(props, L.box, mat('#6a4420'), b.len * 2 * S, .1, .08, x, .45, z, 0, -b.ang, 0); } }
  // the boat at Coconut Beach
  const boat = boatModel(); { const [x, z] = at(IBOAT.x, IBOAT.y); boat.position.set(x, 0, z); boat.rotation.y = .7; }
  props.traverse(o => { if (o.isMesh) o.castShadow = prof.shadows; });
  bake(props); root.add(props); root.add(boat);
  // the waterfall: an animated sheet of falling water
  const wc = document.createElement('canvas'); wc.width = 64; wc.height = 128; const w2 = wc.getContext('2d');
  const g = w2.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#7ad0f0'); g.addColorStop(1, '#d8f6ff'); w2.fillStyle = g; w2.fillRect(0, 0, 64, 128);
  w2.strokeStyle = 'rgba(255,255,255,.8)'; w2.lineWidth = 3; for (let i = 0; i < 9; i++) { const x = 4 + i * 7; w2.beginPath(); w2.moveTo(x, (i * 37) % 128); w2.lineTo(x, (i * 37) % 128 + 30); w2.stroke(); }
  const wt = new THREE.CanvasTexture(wc); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.colorSpace = THREE.SRGBColorSpace;
  const falls = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.2), new THREE.MeshBasicMaterial({ map: wt, transparent: true, opacity: .92 }));
  { const [x, z] = at(FALLS.x, FALLS.y); falls.position.set(x, 1.6, z + .3); }
  const cliffBack = new THREE.Mesh(L.box.clone(), mat('#8a7a6a')); { const [x, z] = at(FALLS.x, FALLS.y); cliffBack.scale.set(4.2, 3.4, 1.4); cliffBack.position.set(x, 1.7, z - .6); }
  root.add(falls, cliffBack);
  root.userData = { falls: wt, mission: missionProps(root, L) };
  Object.values(L).forEach(x => x.dispose());
  return root;
}

function npcModel(g, id, L) {
  if (id === 'crab') {
    part(g, L.ico1, mat('#e0402a'), .45, .26, .34, 0, .32, 0);
    for (const k of [-1, 1]) { part(g, L.ico1, mat('#e0402a'), .17, .14, .14, k * .55, .48, .12); part(g, L.cyl6, mat('#a02010'), .03, .25, .03, k * .12, .62, .15); part(g, L.ico1, mat('#ffffff'), .07, .07, .07, k * .12, .76, .15); }
    part(g, L.cyl8, mat('#ffffff'), .2, .12, .2, 0, .64, 0); part(g, L.cyl8, mat('#2a4a9a'), .21, .04, .21, 0, .6, 0);
  } else if (id === 'elder') {
    part(g, L.cone8, mat('#8a6ac8'), .38, 1.0, .38, 0, .5, 0);
    part(g, L.ico1, mat('#f6f0ea'), .32, .3, .3, 0, 1.2, 0);
    for (const k of [-1, 1]) { const e = part(g, L.ico1, mat('#f6f0ea'), .09, .42, .07, k * .14, 1.62, 0); e.rotation.z = -k * .3; }
    part(g, L.cyl6, mat('#7a5428'), .03, 1.4, .03, .38, .7, .1); part(g, L.ico0, mat('#c8a0ff', { emissive: '#7040d0', emissiveIntensity: .6 }), .1, .1, .1, .38, 1.45, .1);
  } else if (id === 'pip') {
    part(g, L.cyl8, mat('#4a8ad8'), .22, .5, .2, 0, .25, 0);
    part(g, L.ico1, mat('#f0a050'), .27, .25, .25, 0, .72, 0);
    for (const k of [-1, 1]) part(g, L.leaf, mat('#f0a050'), .08, .2, .06, k * .15, .98, 0);
  }
}
// Things that change as the mission goes on (each one or two draw calls, shown or hidden by syncMission).
function missionProps(root, L) {
  const keep = g => { bake(g); root.add(g); return g; };
  const shard = new THREE.OctahedronGeometry(.22, 0), shardM = new THREE.MeshLambertMaterial({ color: '#e8c8ff', emissive: '#9060ff', emissiveIntensity: .7 });
  const shards = SHRINES.map(sh => { const m = new THREE.Mesh(shard, shardM); m.scale.set(1, 1.6, 1); m.position.set(sh.x * S, 1.3, sh.y * S); root.add(m); return { id: sh.id, m }; });
  const slab = new THREE.Group(); part(slab, L.box, mat('#a8a090'), ARCH.w * S - .6, 3.4, .4, 0, 1.7, 0); part(slab, L.ico0, mat('#c8a0ff', { emissive: '#6040c0', emissiveIntensity: .8 }), .25, .25, .12, 0, 2.1, .22); slab.position.set(ARCH.x * S, 0, ARCH.y * S); keep(slab);
  const door = new THREE.Group(); for (let i = -2; i <= 2; i++) part(door, L.leaf, mat('#c8a0ff', { emissive: '#7040d0', emissiveIntensity: .5 }), .2, 1.6 - Math.abs(i) * .25, .2, i * .35, .8 - Math.abs(i) * .12, 0);
  door.position.set((CAVE.x - CAVE.r * 1.0) * S, 0, CAVE.y * S + .2); door.rotation.y = Math.PI / 2; keep(door);
  const guard = new THREE.Group(); part(guard, L.cone8, mat('#a888f0'), .9, 2.4, .8, 0, 1.2, 0); part(guard, L.ico0, mat('#d8c8ff', { emissive: '#8060e0', emissiveIntensity: .5 }), .6, .55, .55, 0, 2.6, 0);
  for (const k of [-1, 1]) { part(guard, L.leaf, mat('#9a78e8'), .25, .9, .25, k * .9, 1.6, 0, 0, 0, -k * .8); part(guard, L.ico1, mat('#2a1050'), .09, .09, .05, k * .2, 2.65, .5); }
  guard.position.set(GUARDIAN.x * S, 0, GUARDIAN.y * S); keep(guard);
  const shellGeo = new THREE.ConeGeometry(.16, .22, 6), shellM = new THREE.MeshLambertMaterial({ color: '#ffb0d8', emissive: '#ff70b0', emissiveIntensity: .35 });
  const shells = SHELLS.map(s => { const m = new THREE.Mesh(shellGeo, shellM); m.position.set(s.x * S, .12, s.y * S); root.add(m); return { id: s.id, m }; });
  const dig = new THREE.Mesh(new THREE.TorusGeometry(.35, .06, 6, 16), new THREE.MeshBasicMaterial({ color: '#ffe066' })); dig.rotation.x = -Math.PI / 2; dig.position.set(DIG.x * S, .06, DIG.y * S); root.add(dig);
  const ladder = new THREE.Group(); { const [x, z] = [LADDER.x * S, (CLIFF.y + CLIFF.ry) * S]; for (const sx of [-.45, .45]) part(ladder, L.box, mat('#5a8a2a'), .08, 1.8, .08, x + sx, .9, z); for (let i = 0; i < 6; i++) part(ladder, L.box, mat('#8a6a3a'), .9, .06, .08, x, .2 + i * .3, z); } keep(ladder);
  const stoneG = new THREE.Group(); part(stoneG, L.cyl8, mat('#9a9284'), STONE_R * S * 1.1, .35, STONE_R * S * .7, 0, 0, 0); part(stoneG, L.cyl8, mat('#7ec85a'), STONE_R * S * .9, .06, STONE_R * S * .55, 0, .2, 0); part(stoneG, L.cone8, mat('#8a8274'), STONE_R * S * .7, .7, STONE_R * S * .5, 0, -.5, 0, Math.PI, 0, 0); bake(stoneG);
  const stones = STONES.map(s => { const g = stoneG.clone(); g.position.set(s.x * S, .2, s.y * S); root.add(g); return g; });
  return { shards, slab, door, guard, shells, dig, ladder, stones };
}
// Shows the mission's things for the hero in play (called each frame on the island; only flips visibility).
export function syncMission(root, p, T) {
  const m = root.userData.mission; if (!m) return; const s = isl(p);
  for (const { id, m: o } of m.shards) { o.visible = !done(p, id); o.position.y = 1.3 + Math.sin(T * 2) * .12; o.rotation.y = T; }
  m.slab.visible = !gate.ruins; m.door.visible = !done(p, 'cave'); m.guard.visible = done(p, 'cave') && !G.imons.some(x => x.k === 'cguard');
  m.stones.forEach((g, i) => { g.position.y = .2 + Math.sin(T * 1.6 + i) * .08; });
  m.guard.rotation.y = done(p, 'guardian') ? Math.sin(T) * .3 : Math.sin(T * 3) * .08;
  for (const { id, m: o } of m.shells) { o.visible = s.talked.includes('pip') && !done(p, 'shells') && !s.shells.includes(id); o.position.y = .12 + Math.abs(Math.sin(T * 3 + o.position.x)) * .08; }
  m.dig.visible = done(p, 'shells') && !done(p, 'treasure'); m.dig.rotation.z = T * 2;
  m.ladder.visible = gate.ladder;
}

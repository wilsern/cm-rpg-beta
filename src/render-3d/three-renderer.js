// Three.js 3D renderer (M3). Same interface as the 2D renderer: init, draw, screenToWorld, dispose.
// It reads the same game state (G), so gameplay, saves and two-tablet play are unchanged.
// The world is the same map in 3D: the painted 2D ground becomes the ground texture; trees, fence posts and stones
// are instanced (one draw per kind). A tilted camera follows the hero and can be turned. Names, life bars,
// floating text and sparks are drawn on the 2D canvas above the 3D view.
// Heroes: the rigged GLB models of Luna, Mimi and Coco are loaded from assets/characters/3d/<luna|mimi|coco>.glb.
// While a file loads, or if it cannot be read, that hero is a TEMPORARY stand-in with a "temporary model" label.
import * as THREE from 'three';
import { actAt } from '../combat/battle-act.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { G, P } from '../app/game-state.js';
import { t } from '../i18n/index.js';
import { shade } from '../app/util.js';
import { W, H, TOWN, FIRE, SHOP, SMITH, HOUSES, LAIR, OBEL, trees, stakes, menhirs, torches, FBOAT, FDOCK } from '../world/map.js';
import { PLACES, IDOCK } from '../world/island.js';
import { buildIsland, boatModel, syncMission } from './island-3d.js';
import { npcNews } from '../render-2d/island-2d.js';
import { NPCS, TABLET, TILES } from '../world/island.js';
import { followers } from '../world/companions.js';
import { puzzle } from '../world/ruins-puzzle.js';
import { boatOpen } from '../world/areas.js';
import { groundCanvas, overlay, label, obelState } from '../render-2d/canvas-renderer.js';
import { S, GEO, mat, monster, tempHero, pet, coin, chest, tent, forge, house, campfire, torch, obelisk, blobTexture, disposeShared, gemDrop, potionDrop } from './models.js';
import { profileFor, AdaptiveScale, Benchmark, FRAME_MS } from './quality.js';

const CLIPS = ['idle', 'walk', 'run', 'attack', 'special', 'hit', 'victory', 'defeat'];
const HERO_M = 2.4;          // hero height in metres (the 2D sprites are 96 px tall)
let R = null;                // everything this renderer owns; null when not running

// ---- GLB heroes ----
const glb = { luna: null, mimi: null, coco: null }, glbState = { luna: 'none', mimi: 'none', coco: 'none' };
let loader = null;
function loadGLBs() {
  loader = loader || new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  for (const id of Object.keys(glb)) {
    if (glbState[id] !== 'none') continue;
    glbState[id] = 'loading';
    loader.load(`assets/characters/3d/${id}.glb`, gl => {
      const box = new THREE.Box3().setFromObject(gl.scene), h = box.max.y - box.min.y || 1;
      gl.scene.userData.fit = HERO_M / h; gl.scene.userData.lift = -box.min.y;
      glb[id] = gl; glbState[id] = 'glb';
    }, undefined, () => { glbState[id] = 'temporary'; });
  }
}
export const status = () => ({ ...glbState });

// A hero model: the GLB (with its animations) when loaded, otherwise the temporary stand-in.
function heroModel(char) {
  const gl = glb[char];
  if (gl) {
    const root = new THREE.Group(), m = cloneSkinned(gl.scene); m.scale.setScalar(gl.scene.userData.fit); m.position.y = gl.scene.userData.lift * gl.scene.userData.fit;
    root.add(m);
    const mixer = new THREE.AnimationMixer(m), actions = {};
    for (const name of CLIPS) { const c = gl.animations.find(a => a.name.toLowerCase() === name); if (c) actions[name] = mixer.clipAction(c); }
    (actions.idle || Object.values(actions)[0])?.play();
    root.userData = { char, temporary: false, mixer, actions, cur: 'idle' };
    return root;
  }
  const m = tempHero(char); m.userData.temporary = true; return m;
}
const RUN_AT = 2.6, WALK_AT = 1.8;   // metres per second; two limits, so a hero near the line does not flicker between clips
function animateHero(h, dt, walking, jump, speed = 0) {
  const u = h.userData;
  if (u.mixer) {
    u.speed = walking ? (u.speed || 0) + (speed - (u.speed || 0)) * Math.min(1, dt * 8) : 0;   // smoothed: starts as a walk, then runs
    const run = u.actions.run && u.speed > (u.cur === 'run' ? WALK_AT : RUN_AT), want = !walking ? 'idle' : run ? 'run' : 'walk';
    if (u.cur !== want && u.actions[want]) { u.actions[u.cur]?.fadeOut(.2); u.actions[want].reset().fadeIn(.2).play(); u.cur = want; }
    u.mixer.update(dt);
  } else {
    const ph = G.T * 11;
    u.body.position.y = (walking ? Math.abs(Math.sin(ph)) * .12 : Math.sin(G.T * 2.2) * .02) + jump;
    u.legs[0].rotation.x = walking ? Math.sin(ph) * .6 : 0; u.legs[1].rotation.x = walking ? -Math.sin(ph) * .6 : 0;
    u.hand.rotation.x = walking ? Math.sin(ph) * .3 : 0;
  }
  if (u.mixer) h.position.y = jump;
}

// ---- set-up ----
export async function init(overlayCanvas) {
  if (R) return;
  const stage = overlayCanvas.parentElement, gl = document.createElement('canvas');
  gl.className = 'gl3d'; gl.setAttribute('aria-hidden', 'true'); stage.insertBefore(gl, overlayCanvas);
  const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: false, powerPreference: 'low-power', alpha: false });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, 16 / 9, .5, 120);
  R = { renderer, scene, camera, gl, stage, overlayCanvas, yaw: 0, yawTarget: 0, last: 0, lastFrame: 0, rendered: [], mons: new Map(), pool: {}, drops: new Map(),
    hero: null, heroChar: null, partner: null, partnerChar: null, prev: { x: 0, y: 0, rot: 0 }, pprev: { x: 0, y: 0, rot: 0 }, heroDirty: true,
    adaptive: new AdaptiveScale(), bench: new Benchmark(), ray: new THREE.Raycaster(), v: new THREE.Vector3(), plane: new THREE.Plane(new THREE.Vector3(0, 1, 0), 0) };
  applyQuality();
  buildWorld();
  loadGLBs();
  document.body.dataset.renderer = 'three';
}

function applyQuality() {
  const s = G.store.settings, prof = profileFor(s.gfx, s.gfxRec);
  R.prof = prof; R.adaptive.setMax(prof.scale); R.adaptive.scale = prof.scale;
  R.renderer.shadowMap.enabled = prof.shadows; R.renderer.shadowMap.type = THREE.PCFShadowMap;
  setScale();
}
export function setQuality() { if (R) { applyQuality(); rebuildLights(); } }
function setScale() { R.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1) * R.adaptive.scale); R.size = null; }

const DARK = { dark: .55, mid: .8, bright: 1.15 };
function rebuildLights() {
  const { scene } = R, isl = G.area === 'island'; R.litFor = G.area || 'forest';
  for (const l of R.lights || []) { scene.remove(l); l.dispose?.(); if (l.shadow?.map) l.shadow.map.dispose(); }
  const k = DARK[G.store.settings.bright] ?? .8;
  if (isl) {   // Paradise Island: sunny daytime
    const hemi = new THREE.HemisphereLight('#ffffff', '#6a8a4a', 1.5 * (.6 + k * .5)), sun = new THREE.DirectionalLight('#fff2d8', 1.6 * (.6 + k * .5));
    sun.position.set(-8, 20, 10);
    if (R.prof.shadows) { sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 }); }
    R.moon = sun; R.lights = [hemi, sun, sun.target]; R.fireLight = null;
    if (R.prof.lights >= 2) { const h = new THREE.PointLight('#ffe0b0', 3, 8, 1.8); R.heroLight = h; R.lights.push(h); } else R.heroLight = null;
    for (const l of R.lights) scene.add(l);
    scene.fog = new THREE.FogExp2('#9ad8f0', .012); scene.background = new THREE.Color('#7ac4ec');
    return;
  }
  const hemi = new THREE.HemisphereLight('#8a9ac8', '#3a2a18', 1.6 * k), moon = new THREE.DirectionalLight('#c8d4ff', 1.1 * k);
  moon.position.set(-8, 20, 10);
  if (R.prof.shadows) { moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 }); }
  R.moon = moon; R.lights = [hemi, moon, moon.target];
  R.fireLight = null;
  if (R.prof.lights >= 1) { const f = new THREE.PointLight('#ff9a40', 18, 14, 1.6); f.position.set(FIRE.x * S, 1.2, FIRE.y * S); R.fireLight = f; R.lights.push(f); }
  if (R.prof.lights >= 2) { const h = new THREE.PointLight('#ffe0b0', 6, 8, 1.8); R.heroLight = h; R.lights.push(h); } else R.heroLight = null;
  for (const l of R.lights) scene.add(l);
  scene.fog = new THREE.FogExp2('#0b0908', .028 / k);
  scene.background = new THREE.Color('#0b0908');
}

function instanced(geo, material, items, setter) {
  const m = new THREE.InstancedMesh(geo, material, items.length), o = new THREE.Object3D(), c = new THREE.Color();
  items.forEach((it, i) => { setter(o, it, c); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (m.instanceColor || c.userSet) m.setColorAt(i, c); });
  m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.frustumCulled = false; return m;
}

function buildWorld() {
  const scene = R.forestG = new THREE.Group(); R.scene.add(scene);   // the forest; Paradise Island is built on its first visit
  rebuildLights();
  // ground: the 2D map's painted ground, scaled to the profile's texture size
  const src = groundCanvas(), gw = R.prof.ground, gc = document.createElement('canvas'); gc.width = gw; gc.height = Math.round(gw * H / W);
  if (src) gc.getContext('2d').drawImage(src, 0, 0, gc.width, gc.height);
  const tex = new THREE.CanvasTexture(gc); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 2;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(W * S, H * S), new THREE.MeshLambertMaterial({ map: tex }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(W * S / 2, 0, H * S / 2); ground.receiveShadow = true; scene.add(ground); R.ground = ground;
  // trees, fence, stones: one draw each
  const trunkGeo = new THREE.CylinderGeometry(.12, .2, 1, 6), round = new THREE.IcosahedronGeometry(1, 1), pine = new THREE.ConeGeometry(1, 1, 8);
  scene.add(instanced(trunkGeo, mat('#4a3018'), trees, (o, t2) => { o.position.set(t2.x * S, .7 * t2.s, t2.y * S); o.scale.set(t2.s, 1.4 * t2.s, t2.s); o.rotation.set(0, 0, 0); }));
  const rt = trees.filter(x => x.v < 2), pt = trees.filter(x => x.v >= 2);
  scene.add(instanced(round, new THREE.MeshLambertMaterial({ color: '#ffffff' }), rt, (o, t2, c) => { o.position.set(t2.x * S, 2.2 * t2.s, t2.y * S); o.scale.setScalar(1.05 * t2.s); o.rotation.set(0, t2.x, 0); c.set(t2.v % 2 ? '#4f7e34' : '#3f6c2c'); c.userSet = true; }));
  scene.add(instanced(pine, new THREE.MeshLambertMaterial({ color: '#ffffff' }), pt, (o, t2, c) => { o.position.set(t2.x * S, 2.2 * t2.s, t2.y * S); o.scale.set(1.0 * t2.s, 2.8 * t2.s, 1.0 * t2.s); o.rotation.set(0, 0, 0); c.set(t2.v % 2 ? '#2f6038' : '#24502e'); c.userSet = true; }));
  scene.add(instanced(new THREE.CylinderGeometry(.03, .14, 1, 5), mat('#6a4a2a'), stakes, (o, s) => { o.position.set(s.x * S, s.h * S / 2, s.y * S); o.scale.set(1, s.h * S, 1); o.rotation.set(0, 0, 0); }));
  scene.add(instanced(GEO.box, mat('#7a746a'), menhirs, (o, m) => { o.position.set(m.x * S, m.h * S / 2, m.y * S); o.scale.set(.5, m.h * S, .4); o.rotation.set(0, m.x, 0); }));
  // fairy lights on every third fence post (Fairy Village)
  const posts = stakes.filter((_, i) => i % 3 === 0), fl = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  R.fairy = instanced(GEO.sphereLo, fl, posts, (o, s, c) => { o.position.set(s.x * S, s.h * S + .12, s.y * S); o.scale.setScalar(.08); c.set(['#ffd27a', '#9fe8ff', '#ffb0e0', '#b0ffb0'][Math.floor(s.x) % 4]); c.userSet = true; });
  scene.add(R.fairy);
  // buildings
  const at = (o, x, y, rot = 0) => { o.position.set(x * S, 0, y * S); o.rotation.y = rot; scene.add(o); return o; };
  at(tent(), SHOP.x, SHOP.y + 20); R.forge = at(forge(), SMITH.x, SMITH.y); R.fire = at(campfire(), FIRE.x, FIRE.y);
  R.obel = at(obelisk(), OBEL.x, OBEL.y);
  R.houses = HOUSES.map(h => at(house(h.s), h.x, h.y, Math.atan2(TOWN.x - h.x, TOWN.y - h.y)));
  R.torches = torches.map(tc => at(torch(), tc.x, tc.y));
  // lair ring, boss barrier, tap target
  const ring = (r1, r2, color, op) => { const m = new THREE.Mesh(new THREE.RingGeometry(r1, r2, 48), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .03; scene.add(m); return m; };
  R.barrier = ring(175 * S - .08, 175 * S + .08, '#ff3214', .5); R.barrier.position.set(LAIR.x * S, .04, LAIR.y * S);
  R.target = ring(.25, .38, '#ecd38e', .8); R.scene.add(R.target);   // the tap marker works in every area
  { const b = boatModel(); b.position.set(FBOAT.x * S, 0, FBOAT.y * S); b.rotation.y = -.4; b.scale.setScalar(.85); scene.add(b); }
  // blob shadows (one draw for all characters)
  R.blobs = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTexture(), transparent: true, depthWrite: false }), 64);
  R.blobs.frustumCulled = false; R.scene.add(R.blobs);
}

// ---- per-frame ----
// Shows the forest or Paradise Island (built the first time the boat arrives there).
function syncArea() {
  const isl = G.area === 'island';
  if (isl && !R.islandG) { R.islandG = buildIsland(R.prof); R.scene.add(R.islandG); }
  R.forestG.visible = !isl; if (R.islandG) R.islandG.visible = isl;
  if (R.litFor !== (G.area || 'forest')) rebuildLights();
  if (isl) { const ft = R.islandG.userData.falls; ft.offset.y = (ft.offset.y + .02) % 1; if (G.playing) syncMission(R.islandG, P(), G.T); }
}
function project(x, h, y) {
  const v = R.v.set(x * S, h, y * S).project(R.camera);
  if (v.z > 1 || v.z < -1) return null;
  return [(v.x + 1) / 2 * R.cw, (1 - v.y) / 2 * R.ch];
}

function syncMonsters(dt) {
  const seen = new Set();
  for (const m of G.area === 'island' ? G.imons : G.mons) {   // each area's own monsters
    let g = R.mons.get(m.id);
    if (!g || g.userData.kind !== m.k || g.userData.boss !== !!m.boss) {
      if (g) release(g);
      const key = m.k + (m.boss ? '!' : ''), pool = R.pool[key] || (R.pool[key] = []);
      g = pool.pop() || monster(m.k, m.boss); g.userData.boss = !!m.boss; R.scene.add(g); R.mons.set(m.id, g);
    }
    seen.add(m.id);
    const s = m.k === 'demon' || m.k === 'cguard' ? 1.25 : m.boss ? 2.2 : 1, u = g.userData;
    g.position.set(m.rx * S, 0, m.ry * S); g.scale.setScalar(s);
    const t2 = m.ph || 0;
    if (m.k === 'bslime') u.body.position.y = Math.abs(Math.sin(t2 * 3)) * .15;
    else if (m.k === 'ccrab') u.body.position.x = Math.sin(t2 * 6) * .05;
    else if (m.k === 'cbat') { u.body.position.y = Math.sin(t2 * 3) * .12; u.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * Math.sin(t2 * 14) * .6; }); }
    else if (m.k === 'slime') u.body.scale.set(1 + Math.sin(t2 * 5) * .06, 1 - Math.sin(t2 * 5) * .06, 1 + Math.sin(t2 * 5) * .06);
    else if (m.k === 'mush') u.body.position.y = Math.abs(Math.sin(t2 * 5)) * .08;
    else if (m.k === 'bat') { u.body.position.y = Math.sin(t2 * 4) * .1; u.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * Math.sin(t2 * 16) * .6; }); }
    else u.body.position.y = Math.sin(t2 * 3) * .12;
    const fl = m.flash > 0 ? Math.min(1, m.flash * 3) : 0;
    for (const mt of u.mats) if (mt) mt.emissiveIntensity = fl * .7;
    const dx = G.hero.x - m.rx, dy = G.hero.y - m.ry; g.rotation.y = Math.atan2(dx, dy);
  }
  for (const [id, g] of R.mons) if (!seen.has(id)) { release(g); R.mons.delete(id); }
}
function release(g) { R.scene.remove(g); const key = g.userData.kind + (g.userData.boss ? '!' : ''); (R.pool[key] || (R.pool[key] = [])).push(g); }

function syncDrops() {
  const seen = new Set();
  for (const d of G.drops.filter(d => (d.a || 'forest') === (G.area || 'forest'))) {
    let o = R.drops.get(d); if (!o) { o = d.t === 'coin' ? coin() : d.t === 'gem' ? gemDrop() : d.t === 'potion' ? potionDrop() : chest(); R.scene.add(o); R.drops.set(d, o); }
    const spin = d.t !== 'chest';
    seen.add(d); o.position.set(d.x * S, spin ? Math.sin(G.T * 5 + d.x) * .06 : 0, d.y * S);
    if (spin) o.rotation.y = G.T * 3 + d.x;
  }
  for (const [d, o] of R.drops) if (!seen.has(d)) { R.scene.remove(o); R.drops.delete(d); }
}

function placeHero(which, x, y, char, walking, jump, dt) {
  const cur = R[which], key = which + 'Char';
  if (!cur || R[key] !== char || (cur.userData.temporary && glbState[char] === 'glb')) {   // swap in the GLB once it has loaded
    if (cur) R.scene.remove(cur);
    R[which] = heroModel(char); R[key] = char; R.scene.add(R[which]);
    R[which].traverse(o => { if (o.isMesh) o.castShadow = R.prof.shadows; });
  }
  const pk = which === 'hero' ? 'prev' : which === 'partner' ? 'pprev' : which + 'Prev', h = R[which], prev = R[pk] || (R[pk] = { x, y, rot: 0 }), dx = x - prev.x, dy = y - prev.y;
  if (Math.hypot(dx, dy) > .5) prev.rot = Math.atan2(dx, dy);
  prev.x = x; prev.y = y;
  h.position.set(x * S, 0, y * S);
  const speed = dt > 0 ? Math.min(8, Math.hypot(dx, dy) * S / dt) : 0;
  let d = prev.rot - h.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); h.rotation.y += d * Math.min(1, dt * 12);
  animateHero(h, dt, walking, jump, speed);
  return h;
}

let petObj = null, petPos = { x: 0, y: 0, on: false };
function syncHeroes(dt) {
  const p = P();
  if (G.playing) {
    const hero = placeHero('hero', G.hero.x, G.hero.y, p.char, !!G.hero.walk, (G.hero.jz || 0) * S, dt);
    hero.visible = !(G.hero.inv > 0 && Math.floor(G.T * 10) % 2);
  } else if (R.hero) R.hero.visible = false;
  const pt = G.partner && G.partner.p && (G.partner.a || 'forest') === (G.area || 'forest') && performance.now() - G.partner.at < 3000 ? G.partner : null;
  if (pt) placeHero('partner', pt.rx, pt.ry, pt.ch, !!pt.walk, 0, dt).visible = true; else if (R.partner) R.partner.visible = false;
  for (let i = 0; i < 2; i++) {   // companions (step I3)
    const f = G.playing && followers[i];
    if (f) placeHero('comp' + i, f.x, f.y, f.c, !!f.walk, 0, dt).visible = true; else if (R['comp' + i]) R['comp' + i].visible = false;
  }
  // pet
  const wantPet = G.playing && p.pet;
  if (wantPet && !petObj) { petObj = pet(); R.scene.add(petObj); }
  if (petObj) {
    petObj.visible = !!wantPet;
    if (wantPet) {
      const tx = G.hero.x - 40 * G.hero.face, ty = G.hero.y - 8;
      if (!petPos.on) Object.assign(petPos, { x: tx, y: ty, on: true });
      petPos.x += (tx - petPos.x) * .08; petPos.y += (ty - petPos.y) * .08;
      petObj.position.set(petPos.x * S, 1.2 + Math.sin(G.T * 4) * .12, petPos.y * S);
      petObj.rotation.y = Math.atan2(R.camera.position.x - petObj.position.x, R.camera.position.z - petObj.position.z);
      petObj.userData.star.rotation.z = Math.sin(G.T * 2) * .2;
    }
  }
}

function syncBlobs() {
  const o = new THREE.Object3D(); let n = 0;
  const put = (x, y, r) => { if (n >= 64) return; o.position.set(x * S, .02, y * S); o.rotation.set(-Math.PI / 2, 0, 0); o.scale.set(r, r * .7, 1); o.updateMatrix(); R.blobs.setMatrixAt(n++, o.matrix); };
  if (!R.prof.shadows) {
    if (G.playing) put(G.hero.x, G.hero.y, 1.1);
    if (R.partner?.visible) put(G.partner.rx, G.partner.ry, 1.1);
    for (const m of G.area === 'island' ? G.imons : G.mons) put(m.rx, m.ry, m.k === 'demon' || m.k === 'cguard' ? 2.2 : m.boss ? 2.4 : 1.1);
  }
  R.blobs.count = n; R.blobs.instanceMatrix.needsUpdate = true;
}

function syncProps() {
  R.target.visible = G.playing && G.hero.tx != null;
  if (R.target.visible) { R.target.position.set(G.hero.tx * S, .05, G.hero.ty * S); R.target.scale.setScalar(1 + Math.sin(G.T * 8) * .15); }
  if (R.heroLight && G.playing) R.heroLight.position.set(G.hero.x * S, 2.2, G.hero.y * S);
  if (G.area === 'island') return;
  const fl = .8 + Math.sin(G.T * 9) * .15 + Math.sin(G.T * 23) * .07;
  R.fire.userData.flame.scale.set(.3 * fl, .8 * (1.6 - fl * .6), .3 * fl);
  if (R.fireLight) R.fireLight.intensity = 16 * fl;
  for (const tc of R.torches) tc.userData.flame.scale.setScalar(.12 * (.9 + Math.sin(G.T * 11 + tc.position.x) * .15));
  R.forge.userData.fire.material.color.setHSL(.07, 1, .5 + Math.sin(G.T * 9) * .08);
  const st = obelState(); R.obel.userData.rune.visible = st !== 'locked'; R.obel.userData.rune.material.color.set(st === 'done' ? '#9fe8ff' : '#5a8aff');
  R.barrier.visible = G.playing && !P().seal && Math.hypot(G.hero.x - LAIR.x, G.hero.y - LAIR.y) < 420;
  R.barrier.material.opacity = .35 + Math.sin(G.T * 3) * .15;
  R.fairy.material.color.setScalar(.8 + Math.sin(G.T * 2) * .2);
}

function placeCamera(dt) {
  R.yaw += (R.yawTarget - R.yaw) * Math.min(1, dt * 6);
  const tx = (G.playing ? G.hero.x : TOWN.x) * S, tz = (G.playing ? G.hero.y : TOWN.y + 60) * S, back = 6.5, up = 11;   // steep tilt: trees in front hide less
  const cx = Math.min(W * S - 2, Math.max(2, tx)), cz = Math.min(H * S - 1, Math.max(1, tz));
  R.camera.position.set(cx + Math.sin(R.yaw) * back, up, cz + Math.cos(R.yaw) * back);
  R.camera.lookAt(cx, .8, cz);
  if (R.moon) { R.moon.position.set(cx - 8, 20, cz + 10); R.moon.target.position.set(cx, 0, cz); }
}

function resizeIfNeeded() {
  const o = overlay(); R.cw = o.cw; R.ch = o.ch; R.dpr = o.dpr;
  const key = `${o.cw}x${o.ch}@${R.renderer.getPixelRatio()}`;
  if (R.size === key) return; R.size = key;
  R.renderer.setSize(o.cw, o.ch, false); R.camera.aspect = o.cw / Math.max(1, o.ch); R.camera.updateProjectionMatrix();
}

function drawOverlay() {
  const { c, dpr } = overlay(), cw = R.cw, ch = R.ch; if (!c) return;
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, cw, ch);
  // sparks (capped by the profile)
  c.globalCompositeOperation = 'lighter';
  const parts = G.parts, step = Math.max(1, Math.ceil(parts.length / R.prof.particles));
  for (let i = 0; i < parts.length; i += step) { const q = parts[i], s = project(q.x, .6, q.y); if (!s) continue; const a = 1 - q.t / q.l; c.globalAlpha = Math.max(0, a); c.fillStyle = q.c; c.beginPath(); c.arc(s[0], s[1], Math.max(.8, q.s * a), 0, 7); c.fill(); }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  // monster names and life bars
  for (const m of G.area === 'island' ? G.imons : G.mons) {
    const hgt = m.k === 'demon' ? 3.4 : m.boss ? 2.6 : m.k === 'bat' ? 1.6 : 1.4, s = project(m.rx, hgt, m.ry); if (!s) continue;
    const w = m.boss ? 90 : 40;
    label(c, t((m.boss ? 'boss.' : 'mon.') + m.k) + ' Lv' + m.lvl, s[0], s[1] - 8, m.boss ? '#ffcf6a' : '#f2eadb', m.boss ? 16 : 12);
    c.fillStyle = '#000'; c.fillRect(s[0] - w / 2 - 1, s[1] - 1, w + 2, 6); c.fillStyle = '#b8181c'; c.fillRect(s[0] - w / 2, s[1], w * m.hp / m.max, 4);
  }
  // heroes: name, and the "temporary model" tag when the GLB could not be read
  const tag = (x, y, name, col, char) => {
    const s = project(x, HERO_M + .5, y); if (!s) return;
    label(c, name, s[0], s[1], col, 14);
    if (glbState[char] === 'temporary') label(c, t('r3.temp'), s[0], s[1] + 15, '#ffb0a0', 11);
  };
  if (G.playing && R.hero?.visible !== false) tag(G.hero.x, G.hero.y, P().name, shade(P().color, .5), P().char);
  if (R.partner?.visible) tag(G.partner.rx, G.partner.ry, `${G.partner.n} Lv${G.partner.l}`, shade(G.partner.c, .5), G.partner.ch);
  // places
  const place = (x, y, h, txt, col) => { const s = project(x, h, y); if (s) label(c, txt, s[0], s[1], col, 13); };
  if (G.area === 'island') {
    for (const pl of PLACES) place(pl.x, pl.y - pl.r * .8, 2.2, t('place.' + pl.id), '#fff2c0');
    place(IDOCK.x, IDOCK.y, 2.6, '⛵ ' + t('map.boat'), '#bfeaff');
    if (G.playing) for (const n of NPCS) place(n.x, n.y, n.id === 'elder' ? 2.3 : 1.7, (npcNews(P(), n.id) ? '❗ ' : '') + t('npc.' + n.id), '#ffe9a0');
    if (G.playing) { const z = puzzle(P()); if (z.word) { place(TABLET.x, TABLET.y, 1.7, `${z.word}  (${z.round}/3)`, '#e8d8ff'); TILES.forEach((tl, i) => z.tiles[i] && place(tl.x, tl.y, .3, z.tiles[i], i === z.bad && G.T - z.badT < .8 ? '#ff8a7a' : i === z.good && G.T - z.goodT < .8 ? '#9fe38a' : '#ffffff')); } }
  } else {
  place(FDOCK.x, FDOCK.y, 2.6, (boatOpen() ? '⛵ ' : '🔒 ') + t('map.boat'), '#bfeaff');
  const st = obelState();
  place(OBEL.x, OBEL.y, 2.8, t(st === 'ready' ? 'map.obelReady' : st === 'done' ? 'map.obelDone' : 'map.obel'), st === 'ready' ? '#9fd0ff' : '#cbbf9f');
  place(SMITH.x, SMITH.y, 3.0, t('map.smith'), '#ffcf8a');
  place(SHOP.x, SHOP.y + 20, 3.6, t('map.shop'), '#ffe0a0');
  place(HOUSES[0].x, HOUSES[0].y, 3.2, t('map.village'), '#ffd0f0');
  }
  // floating text
  c.font = '900 20px system-ui,sans-serif';
  for (const f of G.fx) { const s = project(f.x, 1.5, f.y + 60); if (!s) continue; c.globalAlpha = Math.max(0, 1 - f.t / 1.4); label(c, f.txt, s[0], s[1] - f.t * 40, f.c, 18); }
  c.globalAlpha = 1;
  const vg = c.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * .35, cw / 2, ch / 2, Math.max(cw, ch) * .75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); c.fillStyle = vg; c.fillRect(0, 0, cw, ch);
}

export function draw() {
  if (!R) return;
  const now = performance.now(), tick = R.lastTick ? now - R.lastTick : 16; R.lastTick = now;
  const rec = R.bench.tick(tick);
  if (rec && G.store.settings.gfx === 'auto' && G.store.settings.gfxRec !== rec) { G.store.settings.gfxRec = rec; applyQuality(); rebuildLights(); }
  // 30 FPS cap (on average: the next slot is one frame time later). Behind the battle window the world is almost hidden,
  // so it is drawn 10 times a second there and the power goes to the hero in the battle picture.
  const calm = !!G.foe && battleReady(), step = calm ? 100 : FRAME_MS, steady = !calm && !R.calm;
  if (now - R.last < step - 1) return;
  R.calm = calm;
  const since = R.lastDraw ? now - R.lastDraw : FRAME_MS, dt = Math.min(.1, since / 1000); R.lastDraw = now;
  R.last = Math.max(R.last + step, now - step);
  if (steady && R.adaptive.frame(since)) setScale();
  R.rendered.push(now); while (R.rendered.length && now - R.rendered[0] > 1000) R.rendered.shift();
  resizeIfNeeded();
  syncArea();
  syncMonsters(dt); syncDrops(); syncHeroes(dt); syncBlobs(); syncProps(); placeCamera(dt);
  R.renderer.render(R.scene, R.camera);
  drawOverlay();
}

// Tap-to-walk: the point on the ground under the finger.
export function screenToWorld(clientX, clientY) {
  if (!R) return { x: G.hero.x, y: G.hero.y };
  const r = R.gl.getBoundingClientRect(), ndc = new THREE.Vector2((clientX - r.left) / r.width * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
  R.ray.setFromCamera(ndc, R.camera); const hit = new THREE.Vector3();
  if (!R.ray.ray.intersectPlane(R.plane, hit)) return { x: G.hero.x, y: G.hero.y };
  return { x: Math.min(W - 30, Math.max(30, hit.x / S)), y: Math.min(H - 20, Math.max(50, hit.z / S)) };
}
// Joystick (screen up = away from the camera) to a world direction.
export function stickToWorld(sx, sy) {
  const y = R ? R.yaw : 0, fx = -Math.sin(y), fz = -Math.cos(y), rx = Math.cos(y), rz = -Math.sin(y);
  return { x: rx * sx + fx * -sy, y: rz * sx + fz * -sy };
}
export function rotateCamera(deg) { if (R) R.yawTarget += deg * Math.PI / 180; }

export function stats() {
  if (!R) return null;
  const i = R.renderer.info, mem = performance.memory;
  return { fps: R.rendered.length, calls: i.render.calls, triangles: i.render.triangles, geometries: i.memory.geometries, textures: i.memory.textures,
    scale: R.adaptive.scale, heapMB: mem && Number.isFinite(mem.usedJSHeapSize) ? Math.round(mem.usedJSHeapSize / 1048576) : null, profile: G.store.settings.gfx, rec: G.store.settings.gfxRec || null, heroes: status() };
}

// Hero select: turn a hero 360° (small separate view, drawn into the 2D preview canvas).
let pv = null;
function smallView(w, h) {   // one small WebGL view, shared by the hero picker and the battle picture (never open together)
  if (!pv) {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(w, h, false); r.outputColorSpace = THREE.SRGBColorSpace;
    const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight('#ffffff', '#4a3a2a', 2.2)); const d = new THREE.DirectionalLight('#ffffff', 1.4); d.position.set(2, 4, 5); sc.add(d);
    const cam = new THREE.PerspectiveCamera(32, w / h, .1, 50); cam.position.set(0, 1.5, 6.2); cam.lookAt(0, 1.15, 0);
    pv = { r, sc, cam, models: {}, w, h, fight: null };
  }
  if (pv.w !== w || pv.h !== h) { pv.r.setSize(w, h, false); pv.w = w; pv.h = h; }
  return pv;
}
export function renderPreview(ctx, char, yawDeg, w = 200, h = 200) {
  smallView(w, h);
  if (!pv.models[char] || pv.models[char].userData.temporary !== (glbState[char] !== 'glb')) {
    if (pv.models[char]) pv.sc.remove(pv.models[char]);
    pv.models[char] = heroModel(char); pv.sc.add(pv.models[char]);
  }
  for (const [k, m] of Object.entries(pv.models)) m.visible = k === char;
  const m = pv.models[char]; m.rotation.y = yawDeg * Math.PI / 180; if (m.userData.mixer) m.userData.mixer.update(1 / 30);
  pv.r.render(pv.sc, pv.cam); ctx.drawImage(pv.r.domElement, 0, 0, ctx.canvas.width, ctx.canvas.height);
  return glbState[char] !== 'glb';
}

// Battle picture: the hero stands on the left, turned towards the monster on the right, and acts out each answer.
// The view covers the whole 250 × 190 picture (52.8 px per metre), so Mimi's arrow can fly across it.
const PX = 52.8, FIGHT_W = 500, FIGHT_H = 380, HERO_AT = -1.19, DASH = 1.25, FACE = 62 * Math.PI / 180;
export const battleReady = () => !!R && glbState[P()?.char] === 'glb';
export function battleScene() {
  if (!battleReady() || !G.foe) return null;
  const char = P().char, now = performance.now(), v = smallView(FIGHT_W, FIGHT_H);
  if (!v.fight) {
    const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight('#ffffff', '#5a4a3a', 2.3)); const d = new THREE.DirectionalLight('#fff4e0', 1.6); d.position.set(-1, 4, 6); sc.add(d);
    const cam = new THREE.PerspectiveCamera(20, 250 / 190, .1, 40), mid = (95 - 30) / PX, dist = 95 / PX / Math.tan(10 * Math.PI / 180); cam.position.set(0, mid, dist); cam.lookAt(0, mid, 0);
    v.fight = { sc, cam, heroes: {}, last: 0, foe: null };
  }
  const f = v.fight, at = actAt(G.heroAct, now, G.foe.hp <= 0);
  if (!f.heroes[char]) { f.heroes[char] = heroModel(char); f.heroes[char].traverse(o => { o.frustumCulled = false; }); f.sc.add(f.heroes[char]); }   // the arrow flies outside the resting bounds
  for (const [k, m] of Object.entries(f.heroes)) m.visible = k === char;
  if (now - f.last >= FRAME_MS - 4) {   // at most 30 pictures a second, like the world
    const m = f.heroes[char], u = m.userData, want = u.actions[at.clip] ? at.clip : 'idle', start = G.heroAct?.t || 0;
    if (f.foe !== G.foe) { f.foe = G.foe; u.cur = null; for (const a of Object.values(u.actions)) a.stop(); }   // a new battle starts at rest
    if (u.cur !== want || (want === G.heroAct?.clip && u.actStart !== start)) {
      const old = u.actions[u.cur], next = u.actions[want], once = want !== 'idle' && want !== 'victory';
      next.reset(); next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat); next.clampWhenFinished = once; next.timeScale = at.rate; next.setEffectiveWeight(1);
      if (old && old !== next) { old.fadeOut(.1); next.fadeIn(.1); } next.play(); u.cur = want; u.actStart = start;
    }
    u.mixer.update(Math.min(.1, f.last ? (now - f.last) / 1000 : 0)); f.last = now;
    m.position.set(HERO_AT + at.dash * DASH, 0, 0); m.rotation.y = FACE;
    v.r.render(f.sc, f.cam);
  }
  return { char, at, draw: c => c.drawImage(v.r.domElement, 0, 0, 250, 190) };
}
export const battleSeen = () => { const u = pv?.fight?.heroes[P()?.char]?.userData; return u ? { char: u.char, clip: u.cur } : null; };

export function dispose() {
  if (!R) return;
  R.scene.traverse(o => { if (o.isMesh || o.isInstancedMesh) { o.geometry?.dispose?.(); const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const m of ms) { m?.map?.dispose?.(); m?.dispose?.(); } } });
  disposeShared();
  R.renderer.dispose(); R.renderer.forceContextLoss?.(); R.gl.remove();
  if (pv) { pv.r.dispose(); pv = null; }
  petObj = null; petPos.on = false;
  const { c, cw, ch, dpr } = overlay(); if (c) { c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, cw, ch); }
  R = null; document.body.dataset.renderer = 'canvas';
}
export const running = () => !!R;
// What the 3D view shows right now (for the Parent Panel and the automated tests).
export function seen() {
  if (!R) return null;
  const info = h => h ? { char: h.userData.char, temporary: !!h.userData.temporary, visible: h.visible, clips: Object.keys(h.userData.actions || {}), clip: h.userData.cur || null } : null;
  return { area: G.area, island: !!R.islandG?.visible, forest: !!R.forestG?.visible, hero: info(R.hero), partner: info(R.partner), battle: battleSeen(), monsters: R.mons.size, drops: R.drops.size, yaw: R.yawTarget, scale: R.adaptive.scale, shadows: R.renderer.shadowMap.enabled, pixelRatio: R.renderer.getPixelRatio() };
}

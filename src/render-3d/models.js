// Procedural low-poly models for the 3D renderer: monsters, bosses and the Demon King, buildings, Fairy Village,
// props, the pet, and TEMPORARY hero models. The temporary heroes are simple stand-ins (body, head, ears, weapon)
// that show until the real rigged GLB files for Luna, Mimi and Coco are added to assets/characters/3d/.
// They are labelled "temporary model" on screen and are not a substitute for the real characters.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const S = 1 / 40;   // world pixels → metres (the 2000 × 1400 map becomes 50 × 35)

const mats = new Map();
export function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!mats.has(key)) { const mt = new THREE.MeshLambertMaterial({ color, ...o }); mt.userData.shared = true; mats.set(key, mt); }
  return mats.get(key);
}
export function disposeShared() { for (const m of mats.values()) m.dispose(); mats.clear(); for (const g of Object.values(GEO)) g.dispose(); }

// Shared geometries (one copy each, reused by every model).
export const GEO = {
  sphere: new THREE.SphereGeometry(1, 16, 12), sphereLo: new THREE.SphereGeometry(1, 10, 8), hemi: new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 12), cone: new THREE.ConeGeometry(1, 1, 12), box: new THREE.BoxGeometry(1, 1, 1),
  capsule: new THREE.CapsuleGeometry(1, 1, 4, 10), torus: new THREE.TorusGeometry(1, .12, 6, 16, Math.PI), ico: new THREE.IcosahedronGeometry(1, 1)
};
// Merges every lit part under `root` into ONE mesh with vertex colours (one draw call instead of many).
// Parts marked userData.keep (moving parts: legs, wings, the weapon hand) and unlit glowing parts stay separate.
// Returns the merged mesh's material, so the caller can make it flash.
export function bake(root, { transparent = false, opacity = 1 } = {}) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), geos = [], gone = [], col = new THREE.Color();
  const kept = o => { for (let p = o; p && p !== root; p = p.parent) if (p.userData.keep) return true; return false; };
  root.traverse(o => {
    if (!o.isMesh || kept(o) || !o.material.isMeshLambertMaterial) return;
    const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone());
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    g.clearGroups(); g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    col.copy(o.material.color); if (o.material.emissive) col.add(o.material.emissive.clone().multiplyScalar(o.material.emissiveIntensity * .6));
    const n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); geos.push(g); gone.push(o);
  });
  if (!geos.length) return null;
  for (const o of gone) o.parent.remove(o);
  const merged = mergeGeometries(geos); geos.forEach(g => g.dispose());
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, transparent, opacity, emissive: '#ffffff', emissiveIntensity: 0 });
  const mesh = new THREE.Mesh(merged, material); root.add(mesh); root.userData.baked = mesh;
  return material;
}

const part = (geo, m, sx, sy, sz, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.scale.set(sx, sy, sz); o.position.set(x, y, z); return o; };

function eyes(g, y, z, gap, r, glow) {
  const white = glow ? mat('#ffe9a0', { emissive: glow, emissiveIntensity: .9 }) : mat('#ffffff', { emissive: '#666666' }), black = mat('#120a06');
  for (const sx of [-1, 1]) { g.add(part(GEO.sphereLo, white, r, r, r * .6, sx * gap, y, z)); g.add(part(GEO.sphereLo, black, r * .5, r * .5, r * .35, sx * gap, y, z + r * .45)); }
}
function crown(g, y) {
  const gold = mat('#e8b830', { emissive: '#6a4a00' }), c = new THREE.Group();
  c.add(part(GEO.cyl, gold, .22, .08, .22)); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; c.add(part(GEO.cone, gold, .06, .16, .06, Math.cos(a) * .18, .12, Math.sin(a) * .18)); }
  c.position.y = y; g.add(c);
}

// ---- monsters (about 1 m tall; bosses are scaled up by the renderer) ----
export function monster(kind, boss) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); g.userData = { kind, body, wings: [], mats: [] };
  const glow = boss ? '#ff4a1a' : null, add = o => { body.add(o); if (o.material && !o.material.userData.shared && !g.userData.mats.includes(o.material)) g.userData.mats.push(o.material); return o; };
  if (kind === 'slime') {
    const m = new THREE.MeshLambertMaterial({ color: '#4fbe3a', transparent: true, opacity: .92, emissive: '#0a2a06' });
    add(part(GEO.sphere, m, .55, .45, .55, 0, .42, 0)); eyes(body, .5, .42, .16, .09, glow); if (boss) crown(body, .95);
  } else if (kind === 'mush') {
    add(part(GEO.cyl, mat('#efe0c0'), .22, .5, .22, 0, .25, 0));
    const cap = add(part(GEO.hemi, new THREE.MeshLambertMaterial({ color: '#c8301e', emissive: '#300404' }), .55, .45, .55, 0, .5, 0)); void cap;
    for (const [x, y, z] of [[-.25, .78, .25], [.2, .86, .15], [.3, .7, -.2], [-.15, .8, -.3]]) body.add(part(GEO.sphereLo, mat('#f2ead8'), .08, .06, .08, x, y, z));
    eyes(body, .3, .2, .09, .06, glow); if (boss) crown(body, 1.0);
  } else if (kind === 'bat') {
    add(part(GEO.sphere, new THREE.MeshLambertMaterial({ color: '#6a3aa8', emissive: '#1a0830' }), .3, .3, .3, 0, .9, 0));
    for (const sx of [-1, 1]) {
      const wg = new THREE.Group(); wg.userData.keep = true; const w = part(GEO.box, mat('#4a2a72', { side: THREE.DoubleSide }), .6, .04, .35, sx * .32, 0, 0); wg.add(w); wg.position.set(sx * .2, .9, 0); body.add(wg); g.userData.wings.push(wg);
      body.add(part(GEO.cone, mat('#4a2a72'), .07, .2, .07, sx * .14, 1.2, 0));
    }
    eyes(body, .95, .24, .1, .07, glow || '#ff6a3a'); if (boss) crown(body, 1.32);
  } else if (kind === 'ghost') {
    const m = new THREE.MeshLambertMaterial({ color: '#dfe8ff', transparent: true, opacity: .85, emissive: '#3a5a8a' });
    add(part(GEO.capsule, m, .36, .32, .36, 0, .85, 0)); add(part(GEO.cone, m, .36, .4, .36, 0, .35, 0));
    for (const sx of [-1, 1]) body.add(part(GEO.sphereLo, mat('#120a06'), .06, .09, .04, sx * .12, .95, .33));
    if (boss) crown(body, 1.4);
  } else if (kind === 'demon') {
    const cape = new THREE.MeshLambertMaterial({ color: '#8a1010', emissive: '#2a0000' });
    add(part(GEO.cone, cape, .7, 1.6, .55, 0, .8, 0));
    add(part(GEO.sphere, new THREE.MeshLambertMaterial({ color: '#3a2a4a', emissive: '#0a0610' }), .38, .45, .38, 0, 1.75, 0));
    for (const sx of [-1, 1]) { const h = part(GEO.cone, mat('#e8dcc0'), .09, .5, .09, sx * .3, 2.2, 0); h.rotation.z = -sx * .5; body.add(h); }
    eyes(body, 1.8, .32, .14, .08, '#ff3a1a');
    body.add(part(GEO.box, mat('#ffd27a', { emissive: '#6a4a00' }), .7, .08, .1, 0, 1.15, .42));
    crown(body, 2.25);
  } else if (kind === 'bslime') {   // Paradise Island (step I3): friendly-looking enemies
    add(part(GEO.sphere, new THREE.MeshLambertMaterial({ color: '#4ad0c0', transparent: true, opacity: .92, emissive: '#0a3a3a' }), .5, .42, .5, 0, .4, 0));
    body.add(part(GEO.cone, mat('#ffb0c8'), .12, .22, .08, .15, .86, 0)); eyes(body, .48, .4, .14, .08, null);
  } else if (kind === 'ccrab') {
    add(part(GEO.sphere, new THREE.MeshLambertMaterial({ color: '#8a5a2a', emissive: '#1a0a00' }), .5, .36, .42, 0, .38, 0));
    for (const sx of [-1, 1]) { body.add(part(GEO.sphere, mat('#e8742a'), .17, .14, .14, sx * .6, .45, .15)); body.add(part(GEO.cyl, mat('#a0501a'), .03, .22, .03, sx * .14, .78, .12)); body.add(part(GEO.sphereLo, mat('#ffffff'), .07, .07, .07, sx * .14, .92, .12)); }
  } else if (kind === 'goblin') {
    add(part(GEO.box, new THREE.MeshLambertMaterial({ color: '#7a5a30', emissive: '#100800' }), .42, .45, .32, 0, .25, 0));
    add(part(GEO.sphere, new THREE.MeshLambertMaterial({ color: '#7ac050', emissive: '#0a1a04' }), .3, .28, .28, 0, .72, 0));
    for (const sx of [-1, 1]) { const e = part(GEO.cone, mat('#8ad060'), .07, .3, .05, sx * .34, .78, 0); e.rotation.z = -sx * 1.2; body.add(e); }
    body.add(part(GEO.cone, mat('#3a9a3a'), .28, .25, .28, 0, 1.0, 0)); body.add(part(GEO.cyl, mat('#8a5a2a'), .04, .6, .04, .32, .45, .1));
    eyes(body, .74, .26, .09, .06, null);
  } else if (kind === 'rockg') {
    add(part(GEO.box, new THREE.MeshLambertMaterial({ color: '#9a9284', emissive: '#0a0a0a' }), .8, 1.1, .6, 0, .6, 0));
    for (const sx of [-1, 1]) body.add(part(GEO.box, mat('#8a8274'), .22, .55, .25, sx * .55, .55, 0));
    body.add(part(GEO.sphere, mat('#6aa040'), .4, .1, .3, 0, 1.18, 0));
    eyes(body, .85, .3, .16, .09, '#78c8ff');
  } else if (kind === 'cbat') {
    add(part(GEO.cone, new THREE.MeshLambertMaterial({ color: '#c8a0ff', emissive: '#3a1a70' }), .25, .5, .25, 0, 1.0, 0));
    for (const sx of [-1, 1]) {
      const wg = new THREE.Group(); wg.userData.keep = true; wg.add(part(GEO.box, mat('#b890ff', { side: THREE.DoubleSide }), .6, .04, .35, sx * .32, 0, 0)); wg.position.set(sx * .18, .95, 0); body.add(wg); g.userData.wings.push(wg);
    }
    eyes(body, .98, .22, .08, .06, null);
  } else if (kind === 'cguard') {
    add(part(GEO.cone, new THREE.MeshLambertMaterial({ color: '#a888f0', emissive: '#2a1060' }), .9, 2.4, .8, 0, 1.2, 0));
    body.add(part(GEO.sphereLo, mat('#d8c8ff', { emissive: '#8060e0', emissiveIntensity: .5 }), .55, .5, .5, 0, 2.55, 0));
    for (const sx of [-1, 1]) { const w = part(GEO.cone, mat('#9a78e8'), .25, .9, .25, sx * .9, 1.6, 0); w.rotation.z = -sx * .8; body.add(w); }
    eyes(body, 2.6, .22, .11, .08, '#c8a0ff');
  }
  const see = kind === 'ghost' || kind === 'slime' || kind === 'bslime';
  g.userData.mats = [bake(body, { transparent: see, opacity: see ? .88 : 1 })];
  return g;
}

// ---- temporary heroes ----
export const HERO_LOOK = {
  luna: { fur: '#f4efe8', cloth: '#c8301e', trim: '#e8b830', ears: 'bunny', item: 'sword' },
  mimi: { fur: '#c9b6e8', cloth: '#2f8a4a', trim: '#f2a0c0', ears: 'cat', item: 'bow' },
  coco: { fur: '#f0dcb4', cloth: '#6a3aa8', trim: '#e8b830', ears: 'lop', item: 'staff' }   // lop-eared bunny
};
export function tempHero(char) {
  const L = HERO_LOOK[char] || HERO_LOOK.luna, g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const fur = mat(L.fur), cloth = mat(L.cloth), trim = mat(L.trim);
  body.add(part(GEO.capsule, cloth, .38, .35, .32, 0, .7, 0));        // body / tunic
  body.add(part(GEO.sphere, fur, .42, .4, .4, 0, 1.45, 0));             // head
  body.add(part(GEO.sphereLo, mat('#ffffff'), .18, .13, .1, 0, 1.35, .33)); // muzzle
  eyes(body, 1.5, .34, .15, .07);
  const legs = []; for (const sx of [-1, 1]) { const l = part(GEO.capsule, fur, .1, .12, .1, sx * .16, .2, 0); l.userData.keep = true; body.add(l); legs.push(l); }
  if (L.ears === 'bunny') for (const sx of [-1, 1]) { const e = part(GEO.capsule, fur, .09, .38, .07, sx * .17, 2.0, 0); e.rotation.z = -sx * .15; body.add(e); body.add(part(GEO.capsule, mat('#f2b0c0'), .05, .3, .03, sx * .17, 2.0, .05)); }
  if (L.ears === 'cat') for (const sx of [-1, 1]) { const e = part(GEO.cone, fur, .14, .3, .1, sx * .24, 1.85, 0); e.rotation.z = -sx * .3; body.add(e); }
  if (L.ears === 'lop') for (const sx of [-1, 1]) { const e = part(GEO.sphere, mat('#d8b888'), .12, .26, .08, sx * .42, 1.4, 0); e.rotation.z = sx * .25; body.add(e); }
  if (char === 'luna') { body.add(part(GEO.cyl, trim, .12, .06, .12, 0, 1.9, 0)); }                     // little crown
  if (char === 'coco') { const hat = part(GEO.cone, cloth, .45, .6, .45, 0, 2.0, 0); body.add(hat); body.add(part(GEO.cyl, cloth, .55, .04, .55, 0, 1.75, 0)); }
  if (char === 'mimi') body.add(part(GEO.sphereLo, mat('#f2a0c0'), .12, .1, .06, -.25, 1.85, .1));      // flower
  const hand = new THREE.Group(); hand.userData.keep = true; hand.position.set(.48, .8, .1); body.add(hand);
  if (L.item === 'sword') { hand.add(part(GEO.box, mat('#d8dde8', { emissive: '#333844' }), .07, .7, .02, 0, .35, 0)); hand.add(part(GEO.box, trim, .26, .05, .06)); const sh = part(GEO.cyl, mat('#c8301e'), .26, .05, .26, -.48, .85, .12); sh.rotation.z = Math.PI / 2; body.add(sh); }
  if (L.item === 'bow') { const b = part(GEO.torus, mat('#b8862a'), .35, .35, .35, 0, .3, 0); b.rotation.z = -Math.PI / 2; hand.add(b); }
  if (L.item === 'staff') { hand.add(part(GEO.cyl, mat('#7a4a2a'), .04, 1.0, .04, 0, .3, 0)); hand.add(part(GEO.ico, mat('#c08aff', { emissive: '#7a3ad8', emissiveIntensity: .8 }), .1, .1, .1, 0, .85, 0)); }
  bake(body); bake(hand);
  g.userData = { body, legs, hand, temporary: true, char };   // char and temporary are read by the label and the tests
  return g;
}

// ---- props, buildings, Fairy Village ----
export function pet() {
  const g = new THREE.Group(), shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .12 : .28; i ? shape.lineTo(Math.cos(a) * r, -Math.sin(a) * r) : shape.moveTo(Math.cos(a) * r, -Math.sin(a) * r); }
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: .08, bevelEnabled: false }), mat('#ffd84a', { emissive: '#c88a10', emissiveIntensity: .8 }));
  star.position.z = -.04; g.add(star);
  for (const sx of [-1, 1]) { const w = part(GEO.sphereLo, new THREE.MeshLambertMaterial({ color: '#c8e6ff', transparent: true, opacity: .7 }), .18, .08, .03, sx * .26, .1, -.05); g.add(w); }
  bake(g); g.userData.star = g;
  return g;
}
export function coin() { const m = part(GEO.cyl, mat('#e8b830', { emissive: '#6a4a00' }), .18, .04, .18, 0, .3, 0); m.rotation.x = Math.PI / 2; const g = new THREE.Group(); g.add(m); bake(g); return g; }
// Island loot (step I3): a crystal shard and a red potion.
export function gemDrop() { const g = new THREE.Group(); g.add(part(GEO.cone, mat('#d8b8ff', { emissive: '#7040d0', emissiveIntensity: .5 }), .14, .3, .14, 0, .35, 0)); bake(g); return g; }
export function potionDrop() { const g = new THREE.Group(); g.add(part(GEO.sphere, mat('#e0302a'), .14, .14, .14, 0, .18, 0)); g.add(part(GEO.cyl, mat('#f2e2c2'), .05, .1, .05, 0, .36, 0)); bake(g); return g; }
export function chest() {
  const g = new THREE.Group(); g.add(part(GEO.box, mat('#7a4a22'), .7, .4, .45, 0, .2, 0)); const lid = part(GEO.cyl, mat('#9a6030'), .23, .7, .23, 0, .42, 0); lid.rotation.z = Math.PI / 2; g.add(lid);
  g.add(part(GEO.box, mat('#c9a356', { emissive: '#3a2a00' }), .12, .18, .05, 0, .32, .24)); bake(g); return g;
}
export function tent() {
  const g = new THREE.Group();
  g.add(part(GEO.cyl, mat('#e8dcc0'), 1.6, 1.3, 1.6, 0, .65, 0));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.1, 1.6, 12), new THREE.MeshLambertMaterial({ color: '#b8281a' })); roof.position.y = 2.1; g.add(roof);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, s = part(GEO.box, mat('#f2ead8'), .16, 1.6, .02, Math.cos(a) * 1.05, 2.1, Math.sin(a) * 1.05); s.lookAt(0, 2.1, 0); s.rotateX(.92); g.add(s); }
  g.add(part(GEO.box, mat('#1a120a'), .7, 1.0, .05, 0, .5, 1.6));
  bake(g); return g;
}
export function forge() {
  const g = new THREE.Group();
  g.add(part(GEO.box, mat('#6a625a'), 1.2, 1.8, 1.0, -.3, .9, 0)); g.add(part(GEO.box, mat('#4a443e'), .7, .5, .7, -.3, 2.0, 0));
  const fire = part(GEO.box, new THREE.MeshBasicMaterial({ color: '#ff9a30' }), .5, .45, .05, -.3, .5, .51); g.add(fire);
  g.add(part(GEO.box, mat('#3a3a42'), .7, .3, .35, .75, .65, .2)); g.add(part(GEO.box, mat('#3a3a42'), .3, .5, .25, .75, .3, .2));
  bake(g); g.userData.fire = fire; return g;
}
export function house(s = 1) {
  const g = new THREE.Group();
  g.add(part(GEO.cyl, mat('#efe0c0'), .7, 1.3, .7, 0, .65, 0));
  g.add(part(GEO.hemi, new THREE.MeshLambertMaterial({ color: '#c8281a', emissive: '#300404' }), 1.25, .9, 1.25, 0, 1.25, 0));
  for (const [x, y, z, r] of [[-.6, 1.75, .6, .14], [.2, 2.05, .5, .17], [.7, 1.65, -.3, .12], [-.3, 1.9, -.7, .15]]) g.add(part(GEO.sphereLo, mat('#f2ead8'), r, r * .7, r, x, y, z));
  g.add(part(GEO.box, mat('#6a3e1a'), .38, .6, .05, 0, .3, .7));
  const win = part(GEO.sphereLo, new THREE.MeshBasicMaterial({ color: '#ffd27a' }), .14, .14, .04, .35, .85, .63); g.add(win);
  bake(g); g.scale.setScalar(s); g.userData.win = win; return g;
}
export function campfire() {
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) { const l = part(GEO.cyl, mat('#5a3a1a'), .08, .9, .08, 0, .08, 0); l.rotation.z = Math.PI / 2; l.rotation.y = i * Math.PI / 4; g.add(l); }
  const flame = part(GEO.cone, new THREE.MeshBasicMaterial({ color: '#ffb040', transparent: true, opacity: .9 }), .3, .8, .3, 0, .45, 0); g.add(flame);
  bake(g); g.userData.flame = flame; return g;
}
export function torch() {
  const g = new THREE.Group(); g.add(part(GEO.cyl, mat('#5a3a1a'), .05, 1.4, .05, 0, .7, 0));
  const f = part(GEO.sphereLo, new THREE.MeshBasicMaterial({ color: '#ffb040' }), .12, .18, .12, 0, 1.5, 0); g.add(f); bake(g); g.userData.flame = f; return g;
}
export function obelisk() {
  const g = new THREE.Group(); g.add(part(new THREE.CylinderGeometry(.18, .38, 2.0, 4), mat('#4a4a56'), 1, 1, 1, 0, 1.0, 0));
  g.add(part(new THREE.ConeGeometry(.2, .35, 4), mat('#4a4a56'), 1, 1, 1, 0, 2.17, 0));
  const rune = part(GEO.box, new THREE.MeshBasicMaterial({ color: '#7ab0ff' }), .14, .3, .02, 0, 1.3, .27); g.add(rune);
  bake(g); g.userData.rune = rune; return g;
}
// Soft round shadow texture for blob shadows (one draw for all of them).
export function blobTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

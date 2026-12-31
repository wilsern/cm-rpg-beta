// Loads picture sheets when they are needed and forgets them when World 3 is closed.
//   where(name) => { src, meta }   the address of a sheet and its description (art/out/*.json)
export function createArt(where) {
  const got = new Map();
  const load = name => { if (!got.has(name)) { const s = where(name), img = new Image(), o = { name, img, meta: s.meta, ready: false }; o.done = new Promise((ok, no) => { img.onload = () => { o.ready = true; (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => ok(o)); }; img.onerror = () => { got.delete(name); no(new Error('picture ' + name)); }; }); img.src = s.src; got.set(name, o); } return got.get(name); };
  const drop = name => { const o = got.get(name); if (o) { got.delete(name); o.img.src = ''; } };
  return { load, drop, src: name => where(name)?.src ?? '', all: names => Promise.all(names.map(n => load(n).done)), free() { for (const o of got.values()) o.img.src = ''; got.clear(); }, get count() { return got.size; } };
}
// One picture of an atlas, standing with its foot at x, y.
export function stamp(c, s, id, x, y, k = 1) { const f = s.meta.frames[id]; if (!f || !s.ready) return; const q = k / s.meta.scale; c.drawImage(s.img, f[0], f[1], f[2], f[3], x - f[4] * q, y - f[5] * q, f[2] * q, f[3] * q); }
// One frame of a moving figure. `k` is its size on the map, `left` turns it round.
export function pose(c, s, who, anim, i, x, y, k = 1, left = false) {
  const m = s.meta.who[who], a = m?.anims[anim]; if (!a || !s.ready) return; const n = a[0] + (((i % a[1]) + a[1]) % a[1]), z = s.meta.size, q = (m.cell / z) * k; c.save(); c.translate(x, y); if (left) c.scale(-1, 1); c.drawImage(s.img, (n % s.meta.cols) * z, Math.floor(n / s.meta.cols) * z, z, z, -m.foot[0] * k, -m.foot[1] * k, z * q, z * q); c.restore();
}
// A hero jumps for joy: ten pictures in a row, 160 x 184 px, the feet 16 px above the lower edge, as large as in the pictures of the game.
const STAND = { luna: 128, mimi: 115, coco: 121 };
export const cheerOf = (char, wear) => `w3-cheer-${char}${wear ? '-' + wear : ''}`;   // in the clothes the hero wears
export function cheerful(c, img, char, x, y, height, i) { const k = height / STAND[char], n = ((Math.floor(i) % 10) + 10) % 10; c.drawImage(img, n * 160, 0, 160, 184, x - 80 * k, y - 168 * k, 160 * k, 184 * k); }

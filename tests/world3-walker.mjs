// An automatic player for chapters: walks the shortest way to the goal, presses the big button when it helps, and steps out
// of danger circles (`dodge`: how reliably, `press`: how often per frame). Used in Node and, bundled, in the browser tests.
import { free, goal, chance } from '../src/world3/chapter/engine.js';
export const CELL = 20;
// What stands in the way changes with the story: one map of free ground for every phase of a chapter.
const phase = (ch, s) => (s.open ? 1 : 0) + 2 * ch.blocks.filter(b => b.until && ch.rules.stages.indexOf(s.stage) >= ch.rules.stages.indexOf(b.until)).length;
export function gridOf(ch, open) { const W = ch.size[0] / CELL, H = ch.size[1] / CELL, g = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) g[y * W + x] = free(ch, open, x * CELL + 10, y * CELL + 10) ? 1 : 0; return g; }
export function nearest(ch, g, p, r = 4) { const W = ch.size[0] / CELL; let best = null; const cx = Math.floor(p.x / CELL), cy = Math.floor(p.y / CELL); for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if (g[y * W + x]) { const d = Math.hypot(x - cx, y - cy); if (!best || d < best.d) best = { d, i: y * W + x }; } return best?.i ?? null; }
export function flood(ch, g, from) { const W = ch.size[0] / CELL, d = new Int32Array(g.length).fill(-1), q = [from]; d[from] = 0; for (let k = 0; k < q.length; k++) { const i = q[k], x = i % W; for (const [j, ok] of [[i - 1, x > 0], [i + 1, x < W - 1], [i - W, true], [i + W, true]]) if (ok && g[j] && d[j] < 0) { d[j] = d[i] + 1; q.push(j); } } return d; }
export function createWalker(ch, { dodge = .93, press = .5 } = {}) {
  const W = ch.size[0] / CELL, G = new Map(), grid = s => { const k = phase(ch, s); if (!G.has(k)) G.set(k, gridOf(ch, { stage: s.stage, open: s.open })); return G.get(k); }, maps = new Map(), way = (s, key) => { const k = phase(ch, s) + ':' + key; if (!maps.has(k)) { if (maps.size > 60) maps.clear(); maps.set(k, flood(ch, grid(s), key)); } return maps.get(k); };
  return (s, id, rand, want) => {
    const g = grid(s), h = s.heroes[id], to = want ?? goal(ch, s, h), danger = s.warn.find(w => Math.hypot(w.x - h.x, w.y - h.y) < w.r + 24);
    if (danger && rand() < dodge) { const a = Math.atan2(h.y - danger.y, h.x - danger.x) + (rand() - .5) * .6; for (const k of [0, .8, -.8, 1.7, -1.7]) if (free(ch, s, h.x + Math.cos(a + k) * 40, h.y + Math.sin(a + k) * 40)) return { x: Math.cos(a + k), y: Math.sin(a + k), act: false }; }
    const c = chance(ch, s, h), useful = c && ch.rules.useful(s, c, ch, h), far = to ? Math.hypot(to.x - h.x, to.y - h.y) : 1e9; if (useful) return { x: 0, y: 0, act: rand() < press };
    if (ch.rules.hitting(s) && !c && far < 90) return { x: 0, y: 0, act: rand() < press }; if (!to) return { x: 0, y: 0, act: false };
    const key = nearest(ch, g, to, 4), d = way(s, key), x = Math.floor(h.x / CELL), y = Math.floor(h.y / CELL); let best = null; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const j = (y + dy) * W + x + dx; if (g[j] && d[j] >= 0 && (!best || d[j] < best.d)) best = { d: d[j], x: (x + dx) * CELL + 10, y: (y + dy) * CELL + 10 }; }
    if (!best || best.d === 0) return { x: Math.sign(to.x - h.x), y: Math.sign(to.y - h.y), act: false }; const L = Math.hypot(best.x - h.x, best.y - h.y) || 1; return { x: (best.x - h.x) / L, y: (best.y - h.y) / L, act: false };
  };
}

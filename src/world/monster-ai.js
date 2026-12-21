// Host-side monster movement from V1: wander, chase heroes outside the camp, keep out of the camp,
// the boss stays in its lair and other monsters stay out of it.
import { G } from '../app/game-state.js';
import { ri, clamp } from '../app/util.js';
import { FW as W, FH as H, TOWN, LAIR, inTown, nearLair, inCove } from './map.js';   // monsters live in the forest
import { heroesList, spawn, spawnBoss } from './spawner.js';

export function simMons(dt) {
  const hs = heroesList(), busy = new Set(hs.map(h => h.b).filter(Boolean));
  for (const m of G.mons) {
    m.ct -= dt;
    if (busy.has(m.id)) { m.rx = m.x; m.ry = m.y; continue; }
    let tg = null, td = 1e9;
    for (const h of hs) { if (h.a !== 'forest' || inTown(h.x, h.y)) continue; const d = Math.hypot(h.x - m.x, h.y - m.y); if (d < td) { td = d; tg = h; } }
    const sp = m.boss ? 38 : 45;
    if (tg && td < (m.boss ? 280 : 210) && td > 1) { m.vx = (tg.x - m.x) / td * sp; m.vy = (tg.y - m.y) / td * sp; }
    else if (m.ct <= 0) { m.ct = ri(15, 35) / 10; const a = Math.random() * 6.28, s = Math.random() < .3 ? 0 : 28; m.vx = Math.cos(a) * s; m.vy = Math.sin(a) * s; }
    m.x = clamp(m.x + m.vx * dt, 40, W - 40); m.y = clamp(m.y + m.vy * dt, 60, H - 30);
    const tx = m.x - TOWN.x, ty = m.y - TOWN.y, td2 = Math.hypot(tx, ty) || 1;
    if (td2 < TOWN.r + 50) { m.x = TOWN.x + tx / td2 * (TOWN.r + 50); m.y = TOWN.y + ty / td2 * (TOWN.r + 50); }
    if (m.boss) { const lx = m.x - LAIR.x, ly = m.y - LAIR.y, ld = Math.hypot(lx, ly) || 1; if (ld > 110) { m.x = LAIR.x + lx / ld * 110; m.y = LAIR.y + ly / ld * 110; } }
    else if (nearLair(m.x, m.y, 170)) { const lx = m.x - LAIR.x, ly = m.y - LAIR.y, ld = Math.hypot(lx, ly) || 1; m.x = LAIR.x + lx / ld * 170; m.y = LAIR.y + ly / ld * 170; }
    if (inCove(m.x, m.y)) { m.x = Math.max(m.x, 150); }   // not into the sea
    m.rx = m.x; m.ry = m.y;
  }
  if (G.mons.filter(m => !m.boss).length < 10) { G.spT += dt; if (G.spT > 2.5) { G.spT = 0; spawn(hs); } }
  if (!G.mons.some(m => m.boss)) { G.bossT -= dt; if (G.bossT <= 0) spawnBoss(hs); }
}

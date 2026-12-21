// One game step (V1's update): effects, monsters, then the hero's walking and what it touches.
import { G, P, float, burst } from '../app/game-state.js';
import { ri, clamp } from '../app/util.js';
import { t } from '../i18n/index.js';
import { W, H, SPD, FIRE, SHOP, SMITH, LAIR, OBEL, solids, inTown, nearLair, inCove, FDOCK } from './map.js';
import { W2_ARRIVE } from './world2-map.js';
import { world2Unlocked } from './world2-mission.js';
import { world2Tick } from './world2-play.js';
import { w2Move } from './world2-terrain.js';
import { cancelWildTarget } from './world2-wildlife.js';
import { isolids, islandMove, IDOCK, inSky, onStone, walkable, dynSolids } from './island.js';
import { islandTick } from './island-play.js';
import { simIsland, touching } from './island-mons.js';
import { tickCompanions } from './companions.js';
const RAINBOW = ['#ff5a5a', '#ffa040', '#ffe040', '#60d060', '#40a8ff', '#a070ff'];
import { onIsland, boatOpen } from './areas.js';
import { openBoat, followTick } from '../ui/boat.js';
import { openSmith } from '../ui/smith.js';
import { stickToWorld } from '../render/renderer.js';
import { simMons } from './monster-ai.js';
import { maxHp, stageNeed } from '../combat/combat-rules.js';
import { save } from '../systems/save-manager.js';
import { beep } from '../systems/audio.js';
import { hud } from '../ui/hud.js';
import { startBattle } from '../ui/battle.js';
import { openTrial } from '../ui/stage-dialogs.js';
import { openShop } from '../ui/shop.js';
import { openChest } from '../ui/inventory.js';

export function update(dt) {
  G.T += dt;
  G.fx = G.fx.filter(f => (f.t += dt) < 1.4);
  for (const m of G.mons) { m.ph += dt; if (m.flash > 0) m.flash -= dt; }
  for (const q of G.parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= .97; q.vy *= .97; }
  G.parts = G.parts.filter(q => q.t < q.l);
  const isl = onIsland();
  if (!isl && G.area !== 'world2' && Math.random() < dt * 16) burst(FIRE.x + ri(-10, 10), FIRE.y - 24, 1, '#ffb040', 20, 1.3, 2, 70);
  if (!isl && G.area !== 'world2' && G.mons.some(m => m.boss) && Math.random() < dt * 8) burst(LAIR.x + ri(-90, 90), LAIR.y + ri(-60, 60), 1, '#ff4a1a', 10, 1.5, 2, 40);
  if (G.isHost) { if (G.area !== 'world2' || G.partner?.a === 'forest') simMons(dt); simIsland(dt); }
  else { const k = Math.min(1, dt * 10); for (const m of [...G.mons, ...G.imons]) { if (G.foe === m) continue; m.rx += (m.x - m.rx) * k; m.ry += (m.y - m.ry) * k; } for (const m of G.imons) { m.ph = (m.ph || 0) + dt; if (m.flash > 0) m.flash -= dt; } }
  if (G.mode !== 'play' || !G.playing) return;

  const p = P(), hero = G.hero, keys = G.keys;
  hero.inv = Math.max(0, hero.inv - dt);
  if (hero.vz || hero.jz) { hero.jz = Math.max(0, (hero.jz || 0) + (hero.vz || 0) * dt); hero.vz = hero.jz > 0 ? (hero.vz || 0) - 1800 * dt : 0; if (!hero.jz) hero.vz = 0; }   // jump: a hop, no effect on the game
  let dx = 0, dy = 0;
  if (keys.arrowleft || keys.a) dx--; if (keys.arrowright || keys.d) dx++; if (keys.arrowup || keys.w) dy--; if (keys.arrowdown || keys.s) dy++;
  if (G.stick) { const w = stickToWorld(G.stick.x, G.stick.y); dx += w.x; dy += w.y; }   // joystick (M3)
  if (dx || dy) {hero.tx = null; if(G.area==='world2')cancelWildTarget();}
  else if (hero.tx != null) { const ex = hero.tx - hero.x, ey = hero.ty - hero.y, d = Math.hypot(ex, ey); if (d < 6) hero.tx = null; else { dx = ex / d; dy = ey / d; } }
  if (dx || dy) {
    const l = Math.hypot(dx, dy), ax = Math.abs(dx), ay = Math.abs(dy), mx = dx / l * SPD * dt, my = dy / l * SPD * dt;
    if (isl) { const n = islandMove(hero.x, hero.y, mx, my, hero.jz > 0); if (n) { hero.x = n.x; hero.y = n.y; } else if (!inSky(hero.x + dx / l * 20, hero.y + dy / l * 20)) hero.tx = null; }   // at the sky gap the tapped spot is kept: press Jump to hop over   // water and cliff edges stop the hero; a jump can cross Sky Cliff's gap
    else if (G.area==='world2') { Object.assign(hero,w2Move(hero.x,hero.y,mx,my)); }
    else {
      const ox = hero.x, oy = hero.y; hero.x += mx; hero.y += my;
      if (inCove(hero.x, hero.y)) { if (!inCove(ox + mx, oy)) hero.y = oy; else if (!inCove(ox, oy + my)) hero.x = ox; else { hero.x = ox; hero.y = oy; hero.tx = null; } }   // the sea cove
    }
    if (ax > .2) hero.face = dx > 0 ? 1 : -1; hero.walk += dt;
    hero.dir = ay > ax * 1.6 ? (dy > 0 ? 'front' : 'back') : ax > ay * 1.6 ? 'side' : (dy > 0 ? 'front45' : 'back45');   // which sprite view to show
  } else hero.walk = 0;
  // Rainbow Bay's treasure: the hero's weapon leaves rainbow sparkles while walking
  if (hero.walk && p.isl && p.isl.claimed.includes('treasure') && Math.random() < dt * 12) burst(hero.x + (Math.random() - .5) * 26, hero.y - 30 - Math.random() * 30, 1, RAINBOW[Math.floor(Math.random() * 6)], 25, .7, 3);
  hero.x = clamp(hero.x, 30, W - 30); hero.y = clamp(hero.y, 50, H - 20);
  if (isl && !(hero.jz > 0)) {   // Sky Cliff: landing in the gap puts the hero back on the last stone or ledge, no harm done
    if (inSky(hero.x, hero.y) && !onStone(hero.x, hero.y)) { const s = hero.safe || { x: 450, y: 520 }; hero.x = s.x; hero.y = s.y; hero.tx = null; float(hero.x, hero.y - 100, t('isl.whoops'), '#bfeaff'); burst(hero.x, hero.y - 20, 20, '#ffffff', 90, .6, 3); beep(330, .12); }
    else if (walkable(hero.x, hero.y)) hero.safe = { x: hero.x, y: hero.y };
  }
  for (const o of G.area === 'world2' ? [] : isl ? [...isolids, ...dynSolids()] : solids) { const ex = hero.x - o.x, ey = hero.y - o.y, d = Math.hypot(ex, ey); if (d < o.r && d > 0) { hero.x = o.x + ex / d * o.r; hero.y = o.y + ey / d * o.r; } }
  tickCompanions(); followTick();

  // World 2 currently has a safe exploration loop; its entrance marker returns to the previous world hub.
  if (G.area === 'world2') {
    if (world2Tick(dt)) return;
    const d = Math.hypot(hero.x - W2_ARRIVE.x, hero.y - W2_ARRIVE.y);
    if (d < 62 && !hero.atDock) { hero.atDock = true; openBoat(); return; }
    if (d > 82) hero.atDock = false;
    pickDrops(p, 'world2');
    return;
  }

  // the boat: walk to the end of the pier
  const dock = isl ? IDOCK : FDOCK;
  if (Math.hypot(hero.x - dock.x, hero.y - dock.y) < 34) {
    if (!hero.atDock) {
      hero.atDock = true;
      if (isl || boatOpen(p) || world2Unlocked(p)) { openBoat(); return; }
      if (G.T - G.warnT > 2) { G.warnT = G.T; float(hero.x, hero.y - 90, t('float.boatLocked'), '#9fd0ff'); }
    }
  } else hero.atDock = false;
  if (isl) {   // Paradise Island: the mission, its enemies and their loot
    if (islandTick(dt)) return;
    const m = touching(); if (m) { startBattle(m); return; }
    pickDrops(p, 'island'); return;
  }
  if (!p.seal && nearLair(hero.x, hero.y, 175)) {
    const lx = hero.x - LAIR.x, ly = hero.y - LAIR.y, ld = Math.hypot(lx, ly) || 1;
    hero.x = LAIR.x + lx / ld * 175; hero.y = LAIR.y + ly / ld * 175; hero.tx = null;
    if (G.T - G.warnT > 3) { G.warnT = G.T; float(hero.x, hero.y - 90, t('float.barrier'), '#ff9a6a'); }
  }
  if (Math.hypot(hero.x - OBEL.x, hero.y - OBEL.y) < 46) {
    if (!hero.atObel) {
      hero.atObel = true;
      if (p.seal) float(hero.x, hero.y - 90, t('float.sealOpen'), '#9fd0ff');
      else if (p.skills < stageNeed(p)) float(hero.x, hero.y - 90, t('float.needKills', { n: stageNeed(p) - p.skills }), '#fff');
      else { openTrial(); return; }
    }
  } else hero.atObel = false;

  const town = inTown(hero.x, hero.y);
  if (town && p.hp < maxHp(p)) { G.healT += dt; if (G.healT > 1.5) { G.healT = 0; p.hp++; float(hero.x, hero.y - 70, t('float.heal1'), '#ff8a7a'); hud(); save(); } }
  if (Math.hypot(hero.x - SHOP.x, hero.y - (SHOP.y + 72)) < 34) { if (!hero.atShop) { hero.atShop = true; openShop(); return; } } else hero.atShop = false;
  if (Math.hypot(hero.x - SMITH.x, hero.y - (SMITH.y + 50)) < 30) { if (!hero.atSmith) { hero.atSmith = true; openSmith(); return; } } else hero.atSmith = false;
  if (!town && hero.inv <= 0) for (const m of G.mons) { if (m.boss && !p.seal) continue; if (Math.hypot(hero.x - m.rx, hero.y - m.ry) < (m.boss ? 70 : 38)) { startBattle(m); return; } }
  pickDrops(p, 'forest');
}

// Coins, gems, potions and chests on the ground in this area.
function pickDrops(p, area) {
  const hero = G.hero;
  for (const d of G.drops) {
    if ((d.a || 'forest') !== area) continue;
    const dd = Math.hypot(hero.x - d.x, hero.y - d.y);
    if (hero.ignore === d) { if (dd > 60) hero.ignore = null; continue; }
    if (dd < 34) {
      if (d.t === 'coin' || d.t === 'gem') { p.gold += d.amt; float(d.x, d.y - 30, t('float.gold', { n: d.amt }), '#ffd84a'); burst(d.x, d.y - 6, 10, d.t === 'gem' ? '#d8b8ff' : '#ffe070', 70, .5, 2); G.drops = G.drops.filter(x => x !== d); beep(990, .08); hud(); save(); }
      else if (d.t === 'potion') { p.potions++; float(d.x, d.y - 30, t('float.potion'), '#ff8a7a'); G.drops = G.drops.filter(x => x !== d); beep(880, .08); hud(); save(); }
      else { hero.ignore = d; openChest(d); }
      return;
    }
  }
}

// The frame loop (V1's loop). Stops while the page is hidden to save battery.
// Also runs the two-tablet connection every frame, and bedtime and the screen wake lock twice a second.
import { G } from './game-state.js';
import { update } from '../world/update.js';
import { draw, drawPortrait } from '../render/renderer.js';
import { tickTimer } from '../ui/quiz.js';
import { bossHud } from '../ui/hud.js';
import { bhud } from '../ui/battle.js';
import { netTick } from '../net/session.js';
import { bedTick, isSleeping } from '../systems/bedtime.js';
import { keepAwake } from '../systems/wake-lock.js';
import { musicTick } from '../systems/music.js';
import { tickParentControl } from '../parent-control/tablet.js';
import { inWorld3, closeWorld3 } from '../world3-door.js';
import { openMenu } from '../ui/hero-select.js';

let last = 0, slow = 0, running = false, raf = 0;
export function slowTick() {
  bossHud(); if (G.foe) bhud();
  tickParentControl(); bedTick(openMenu); if (isSleeping()) closeWorld3(); musicTick();
  keepAwake((G.playing || inWorld3()) && !G.menu && !isSleeping());   // the screen may sleep in menus
}
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  update(dt); netTick(dt);
  // The World Map, World 3 and the opaque full-screen Saga arena cover everything; the arena has its own animation loop. Do not also
  // draw the hidden forest canvas on every frame; keep networking and safety ticks.
  const covered = G.mode === 'modal' && (G.area === 'world2' && document.getElementById('sagaArena') || document.getElementById('worldMap') || inWorld3());
  if (!covered) draw();
  tickTimer(); if (!covered && G.foe) drawPortrait();
  slow += dt; if (slow > .5) { slow = 0; slowTick(); }
  raf = requestAnimationFrame(frame);
}
export function startLoop() { if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
export function stopLoop() { running = false; cancelAnimationFrame(raf); keepAwake(false); }

document.addEventListener('visibilitychange', () => { if (document.hidden) stopLoop(); else startLoop(); });

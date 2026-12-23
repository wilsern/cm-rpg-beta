// Tap or hold to walk, keyboard, and the bottom buttons (V1). Listeners are attached once.
import { toggleMusic, showMusic } from './music-button.js';
import { G, P, float, burst } from '../app/game-state.js';
import { $ } from '../app/util.js';
import { t } from '../i18n/index.js';
import { TOWN } from '../world/map.js';
import { VILLAGE } from '../world/island.js';
import { selectWildMob } from '../world/world2-wildlife.js';
import { maxHp } from '../combat/combat-rules.js';
import { save } from '../systems/save-manager.js';
import { audio, beep } from '../systems/audio.js';
import { screenToWorld, rotateCamera } from '../render/renderer.js';
import { hud } from './hud.js';
import { openBag } from './inventory.js';
import { openMenu } from './hero-select.js';
import { openParent } from './parent-panel.js';

let wired = false, down = false;
export function wireControls() {
  if (wired) return; wired = true;
  const cv = $('cv');
  const setTarget = e => { const w = screenToWorld(e.clientX, e.clientY); if(G.area==='world2')selectWildMob(w.x,w.y); G.hero.tx = w.x; G.hero.ty = w.y; };
  cv.addEventListener('pointerdown', e => { audio(); if (G.mode !== 'play') return; down = true; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ } setTarget(e); });
  cv.addEventListener('pointermove', e => { if (down && G.mode === 'play') setTarget(e); });
  addEventListener('pointerup', () => { down = false; }); addEventListener('pointercancel', () => { down = false; });
  addEventListener('keydown', e => {
    if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    if (G.mode === 'modal') { if (/^[1-4]$/.test(k)) document.querySelectorAll('.ans .a')[+k - 1]?.click(); return; }
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's'].includes(k)) { G.keys[k] = true; e.preventDefault(); audio(); }
  });
  addEventListener('keyup', e => { G.keys[e.key.toLowerCase()] = false; });
  addEventListener('blur', () => { G.keys = {}; });

  $('bbag').addEventListener('click', () => { audio(); if (G.mode === 'play') openBag(); });
  $('bpot').addEventListener('click', () => {
    audio(); const p = P(), hero = G.hero; if (G.mode !== 'play') return;
    if (p.potions <= 0) { float(hero.x, hero.y - 80, t('float.noPotion'), '#fff'); return; }
    if (p.hp >= maxHp(p)) { float(hero.x, hero.y - 80, t('float.fullHp'), '#fff'); return; }
    p.potions--; p.hp = Math.min(maxHp(p), p.hp + 3); float(hero.x, hero.y - 80, t('float.heal3'), '#ff8a7a');
    burst(hero.x, hero.y - 30, 24, '#ff4a3a', 80, .7, 3, 30); beep(600, .1); beep(900, .12, .1); hud(); save();
  });
  $('btown').addEventListener('click', () => {
    audio(); if (G.mode !== 'play') return; const hero = G.hero;
    burst(hero.x, hero.y - 30, 40, '#6aaaff', 120, .8, 3);
    const isl = G.area === 'island', home = isl ? VILLAGE : { x: TOWN.x + 40, y: TOWN.y + 120 };   // on the island: the village
    hero.x = home.x; hero.y = home.y + (isl ? 30 : 0); hero.tx = null; hero.inv = 1.5;
    burst(hero.x, hero.y - 30, 40, '#6aaaff', 120, .8, 3); float(hero.x, hero.y - 80, t(isl ? 'float.homeIsland' : 'float.home'), '#9fd0ff'); beep(500, .1); beep(750, .15, .1);
  });
  $('bswap').addEventListener('click', () => { audio(); if (G.mode === 'play') openMenu(); });
  $('bmus').addEventListener('click', toggleMusic); showMusic();
  $('bset').addEventListener('click', () => { audio(); if (G.mode === 'play') openParent(); });
  wirePad();
  addEventListener('keydown', e => {
    if (G.mode !== 'play' || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    if (k === ' ') { jump(); e.preventDefault(); } else if (k === 'q') rotateCamera(-45); else if (k === 'e') rotateCamera(45);
  });
}

// Controls: the jump button (and, in 3D, the camera buttons) are always there. The walking stick is optional
// (Parent Panel → Controls); tap-to-walk keeps working alongside. With tap-to-walk the stick is hidden.
export function jump() { if (G.mode === 'play' && G.playing && !(G.hero.jz > 0)) { G.hero.vz = 520; beep(520, .06); } }
export function showPad() { const on = G.store.settings.controls === 'stick'; $('pad').hidden = false; $('stick').hidden = !on; if (!on) G.stick = null; }
function wirePad() {
  const st = $('stick'), knob = $('knob'); let id = null;
  const move = e => {
    const r = st.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2;
    let x = (e.clientX - cx) / R, y = (e.clientY - cy) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
    G.stick = l < .15 ? null : { x, y }; knob.style.transform = `translate(${x * 35}px,${y * 35}px)`;
  };
  st.addEventListener('pointerdown', e => { audio(); id = e.pointerId; try { st.setPointerCapture(id); } catch (_) { /* ignore */ } G.hero.tx = null; move(e); });
  st.addEventListener('pointermove', e => { if (e.pointerId === id) move(e); });
  const end = e => { if (e.pointerId !== id) return; id = null; G.stick = null; knob.style.transform = ''; };
  st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
  $('bjump').addEventListener('click', () => { audio(); jump(); });
  $('brotL').addEventListener('click', () => rotateCamera(-45));
  $('brotR').addEventListener('click', () => rotateCamera(45));
  showPad();
}

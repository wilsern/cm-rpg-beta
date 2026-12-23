// Hero select: two hero slots per tablet. Each slot picks Luna (fighter), Mimi (archer) or Coco (magician)
// and a name. (The 3D hero select with 360° rotation replaces this in M3.)
import { musicButton } from './music-button.js';
import { BUILD } from '../app/build.js';
import { G, P } from '../app/game-state.js';
import { esc, ri } from '../app/util.js';
import { t } from '../i18n/index.js';
import { TOWN } from '../world/map.js';
import { setArea, boatOpen, arrival } from '../world/areas.js';
import { CHARACTERS, CHAR_IDS } from '../characters/character-data.js';
import { maxHp } from '../combat/combat-rules.js';
import { heroesList, spawn } from '../world/spawner.js';
import { save } from '../systems/save-manager.js';
import { drawHero } from '../render-2d/canvas-renderer.js';
import { spritesReady } from '../render-2d/sprites.js';
import { openModal, closeModal } from './dialogs.js';
import { onAct } from './actions.js';
import { questHud } from './hud.js';
import { net, startNet, familyCode, statusText, failedDialog } from '../net/session.js';
import { isSleeping } from '../systems/bedtime.js';
import { rendererKind, active } from '../render/renderer.js';
import { viewForYaw } from '../render-3d/quality.js';
import './world-map.js';   // registers the World Map button

// Two-tablet choice: play alone, host (tablet A) or join (tablet B). Needs the family code from the Parent Panel.
function netRow() {
  const code = familyCode(), role = net.role;
  const b = (r, key) => `<button type="button" class="${role === r ? 'on' : ''}" data-act="net" data-arg="${r}" aria-pressed="${role === r}" ${r !== 'solo' && !code ? 'disabled' : ''}>${esc(t(key))}</button>`;
  return `<div class="netrow"><b>${esc(t('net.title'))}</b><div class="seg" role="group" aria-label="${esc(t('net.title'))}">${b('solo', 'net.solo')}${b('host', 'net.host')}${b('guest', 'net.join')}</div><div class="netst" id="netSt">${esc(statusText())}</div><p class="tip">${esc(t(code ? 'net.tip' : 'net.needCode'))}</p></div>`;
}

const charLabel = id => `${t('char.' + id)} · ${t('cls.' + CHARACTERS[id].cls)}`;

export function openMenu() {
  G.playing = false; questHud();
  const cards = G.store.players.map((p, i) => `<div class="pc"><canvas class="pv" data-pv="${i}" width="200" height="200" aria-label="${esc(charLabel(p.char))}"></canvas><div class="chname">${esc(charLabel(p.char))}</div><div class="chars" role="group" aria-label="${esc(t('menu.pickHero'))}">${CHAR_IDS.map(id => `<button type="button" class="ch${p.char === id ? ' on' : ''}" data-act="char" data-arg="${i},${id}" aria-pressed="${p.char === id}"><img src="assets/characters/2d/${id}-front.webp" alt=""><span>${esc(t('char.' + id))}</span></button>`).join('')}</div><input id="pn${i}" data-input="name" data-arg="${i}" value="${esc(p.name)}" maxlength="10" aria-label="${esc(t('menu.name'))}"><div class="sm">${esc(t('menu.stats', { lvl: p.lvl, gold: p.gold }))}</div><div class="row tight"><button type="button" class="btn" data-act="play" data-arg="${i}">${esc(t('menu.start'))}</button><button type="button" class="btn wm-open" data-act="worldMap" data-arg="${i}">${esc(t('wm.open'))}</button></div>${BUILD.betaDirectWorld2 === true ? `<button type="button" class="btn2 small" data-act="play-world2" data-arg="${i}">${esc(t('menu.world2Beta'))}</button>` : ''}</div>`).join('');
  openModal(`<h2 class="big">${esc(t('app.title'))}</h2><p class="lead">${esc(t('menu.lead'))}</p><div class="pick">${cards}</div><div class="row tight">${musicButton()}</div>${netRow()}<p class="tip">${esc(t('menu.tip'))}</p>`);
  drawPreviews(); wireTurning();
}

// Each hero preview turns 360° with a finger (M3). 2D: the five sprite views; 3D: the hero's model
// (the GLB; if it cannot be read, the temporary model, which is labelled).
const yaw = [0, 0];
function drawPreview(cn) {
  const i = +cn.dataset.pv, c = cn.getContext('2d'), p = G.store.players[i], g = c.createRadialGradient(100, 110, 10, 100, 100, 140);
  c.setTransform(1, 0, 0, 1, 0, 0); g.addColorStop(0, '#5a4a6a'); g.addColorStop(1, '#0c0907'); c.fillStyle = g; c.fillRect(0, 0, 200, 200);
  if (rendererKind() === 'three' && active().renderPreview) {
    const temp = active().renderPreview(c, p.char, yaw[i]), loading = temp && active().status?.()[p.char] === 'loading';
    if (temp && !loading) { c.font = '800 12px system-ui,sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ffb0a0'; c.fillText(t('r3.temp'), 100, 194); }
    cn.dataset.view = 'model'; return !loading;   // draw again once the model has loaded
  }
  const v = viewForYaw(yaw[i]), dir = v.v === 'sideR' || v.v === 'sideL' ? 'side' : v.v, face = v.v === 'sideL' || v.mirror ? -1 : 1;
  drawHero(c, 100, 182, p, 0, face, 1.65, dir);
  cn.dataset.view = v.v + (v.mirror ? '-m' : '');
  return spritesReady(p.char) && !(G.store.settings.renderer === 'three' && rendererKind() !== 'three');   // 3D is still starting: draw again
}
function drawPreviews(tries = 0) {
  let missing = false;
  document.querySelectorAll('[data-pv]').forEach(cn => { if (!drawPreview(cn)) missing = true; });
  if (missing && tries < 40 && G.mode === 'modal') setTimeout(() => drawPreviews(tries + 1), 150);
}
function wireTurning() {
  document.querySelectorAll('[data-pv]').forEach(cn => {
    let x0 = null, id = null;
    cn.addEventListener('pointerdown', e => { id = e.pointerId; x0 = e.clientX; try { cn.setPointerCapture(id); } catch (_) { /* ignore */ } });
    cn.addEventListener('pointermove', e => { if (e.pointerId !== id || x0 == null) return; const i = +cn.dataset.pv; yaw[i] = (yaw[i] + (e.clientX - x0) * 1.4) % 360; x0 = e.clientX; drawPreview(cn); });
    const end = e => { if (e.pointerId === id) { x0 = null; id = null; } };
    cn.addEventListener('pointerup', end); cn.addEventListener('pointercancel', end);
  });
}
export const previewYaw = yaw;

export function play(i, targetArea = null) {
  if (isSleeping()) return;   // bedtime: the sleep screen stays
  G.store.cur = i === 1 ? 1 : 0; const p = P(); if (p.hp <= 0) p.hp = maxHp(p);
  G.imons = []; G.wave = { n: 0 }; G.lagoonUp = false;   // Paradise Island's enemies belong to the hero in play
  // A chosen place (World Map, beta button) or the saved one. setArea() and boatOpen() keep the unlock rules either way.
  const want = ['forest', 'island', 'world2'].includes(targetArea) ? targetArea : p.area;
  const area = setArea(want === 'world2' ? 'world2' : want === 'island' && boatOpen(p) ? 'island' : 'forest'); p.area = area;
  const start = area === 'island' || area === 'world2' ? arrival(area) : { x: TOWN.x + 40 + ri(-20, 20), y: TOWN.y + 120 };
  Object.assign(G.hero, { x: start.x, y: start.y, tx: null, ty: null, face: 1, dir: 'front', walk: 0, inv: 1, atShop: false, atObel: false, atDock: area === 'world2', place: null, tk: null, ignore: null });
  G.drops = []; G.playing = true;
  if (G.isHost && area === 'forest' && G.mons.filter(m => !m.boss).length < 6) { const hs = heroesList(); for (let k = 0; k < 10; k++) spawn(hs); }
  save(); closeModal();
  if (net.role === 'guest' && net.pm.status === 'failed') failedDialog();
}

onAct('play', i => play(+i));
onAct('play-world2', i => { if (BUILD.betaDirectWorld2 === true) play(+i, 'world2'); });
onAct('net', role => { startNet(role); openMenu(); });
onAct('char', arg => {
  const [i, id] = String(arg).split(',');
  if (CHARACTERS[id]) { const p = G.store.players[+i]; p.char = id; p.color = CHARACTERS[id].color; save(); }
  openMenu();
});
onAct('input:name', el => { const i = +el.dataset.arg; G.store.players[i].name = el.value.trim().slice(0, 10) || t('menu.defaultName', { n: i + 1 }); save(); });

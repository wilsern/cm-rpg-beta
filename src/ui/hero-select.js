// Hero select: two hero slots per tablet. Each slot picks Luna (fighter), Mimi (archer) or Coco (magician)
// and a name. (The 3D hero select with 360° rotation replaces this in M3.)
import { musicButton } from './music-button.js';
import { openParent } from './parent-panel.js';
import { pwa, updateNow } from '../systems/pwa.js';
import { BUILD } from '../app/build.js';
import { G, P } from '../app/game-state.js';
import { esc, ri } from '../app/util.js';
import { t, setLang, getLang } from '../i18n/index.js';
import { TOWN } from '../world/map.js';
import { setArea, boatOpen, arrival } from '../world/areas.js';
import { CHARACTERS, CHAR_IDS } from '../characters/character-data.js';
import { OUTFITS, cleanWear, mayWear, lookOf } from '../characters/outfits.js';
import { heroSays } from '../systems/hero-voice.js';
import { maxHp } from '../combat/combat-rules.js';
import { heroesList, spawn } from '../world/spawner.js';
import { save } from '../systems/save-manager.js';
import { drawHero } from '../render-2d/canvas-renderer.js';
import { spritesReady } from '../render-2d/sprites.js';
import { openModal, closeModal } from './dialogs.js';
import { onAct } from './actions.js';
import { hud, questHud } from './hud.js';
import { net, startNet, familyCode, statusText, failedDialog } from '../net/session.js';
import { isSleeping } from '../systems/bedtime.js';
import { rendererKind, active } from '../render/renderer.js';
import { viewForYaw } from '../render-3d/quality.js';
import { WORLDS, canEnter } from '../world/world-registry.js';
import { enterWorld3 } from '../world3-door.js';
import { LANG_NAMES } from '../i18n/index.js';
import './world-map.js';   // registers the World Map button

// Update button: always here with the number of the version. When a new version is already loaded it becomes a large sign at the top.
let upStep = null, upTimer = 0;
const upText = () => (upStep ? t('up.' + upStep) : pwa.waiting ? t('up.found') : t('up.button'));
const updateButton = () => `<button type="button" class="btn2 small upd" data-act="updateNow" ${['checking', 'loading', 'ready'].includes(upStep) ? 'aria-busy="true"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 9A8 8 0 0 0 5.3 7.200M4.5 15a8 8 0 0 0 14.2 1.800M5 3v4.500h4.500M19 21v-4.500h-4.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span role="status">${esc(upText())}</span><small>${esc(t('up.version', { v: BUILD.version.split('-')[0] }))}</small></button>`;
const updateSign = () => (pwa.waiting || upStep === 'loading' || upStep === 'ready' ? `<button type="button" class="go upsign" data-act="updateNow" ${upStep ? 'aria-busy="true"' : ''}>${esc(upText())}</button>` : '');
export function showUpdate() {
  const old = document.querySelector('.start .upd'); if (!old) return; old.outerHTML = updateButton(); document.querySelector('.upsign')?.remove(); document.querySelector('.start .stbar')?.insertAdjacentHTML('afterend', updateSign());
}

// The Parent Panel from the start screen (with the PIN, as always). When it is closed, the start screen is there again.
const parentButton = () => `<button type="button" class="btn2 small par" data-act="startParent"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/><rect x="4.500" y="10.500" width="15" height="10.500" rx="3" fill="currentColor"/></svg>${esc(t('btn.parent'))}</button>`;
onAct('startParent', () => {
  const box = document.getElementById('modal'); openParent();
  const back = new MutationObserver(() => { if (!box.hidden) return; back.disconnect(); if (!G.playing && !isSleeping()) openMenu(); });
  back.observe(box, { attributes: true, attributeFilter: ['hidden'] });
});

// Two-tablet choice: play alone, host (tablet A) or join (tablet B). Needs the family code from the Parent Panel.
function netRow() {
  const code = familyCode(), role = net.role;
  const b = (r, key) => `<button type="button" class="${role === r ? 'on' : ''}" data-act="net" data-arg="${r}" aria-pressed="${role === r}" ${r !== 'solo' && !code ? 'disabled' : ''}>${esc(t(key))}</button>`;
  return `<div class="netrow"><div class="nethead"><b>${esc(t('net.title'))}</b><div class="tools">${updateButton()}${musicButton()}${parentButton()}</div></div><div class="seg" role="group" aria-label="${esc(t('net.title'))}">${b('solo', 'net.solo')}${b('host', 'net.host')}${b('guest', 'net.join')}</div><div class="netst" id="netSt">${esc(statusText())}</div><p class="tip">${esc(t(code ? 'net.tip' : 'net.needCode'))}</p></div>`;
}

// The buttons of the start screen: big, one colour and one picture each, so a child who cannot read yet still finds the way.
const ICON = {
  start: '<path d="M20.5 3.5l-1 5.2-9 9-4.2-4.2 9-9z" fill="#fff"/><path d="M4.5 12.6l6.9 6.9M7.4 16.6l-3.6 3.6" fill="none" stroke="#ffe08a" stroke-width="2.6" stroke-linecap="round"/>',
  map: '<path d="M3 6.2l6-2.4 6 2.4 6-2.4v14l-6 2.4-6-2.4-6 2.4z" fill="#fff"/><path d="M9 3.8v14M15 6.2v14" stroke="#8fdcbb" stroke-width="1.6"/><path d="M12 5.6a3.4 3.4 0 0 1 3.4 3.4c0 2.5-3.4 5.6-3.4 5.6S8.6 11.5 8.6 9A3.4 3.4 0 0 1 12 5.600z" fill="#ff6b4a"/><circle cx="12" cy="8.9" r="1.2" fill="#fff"/>',
  learn: '<path d="M12 7.200C9.8 5.4 6.6 4.9 3 5.200v12.600c3.6-.3 6.8.2 9 2 2.2-1.8 5.4-2.3 9-2V5.200c-3.6-.3-6.8.2-9 2z" fill="#fff"/><path d="M12 7.200v12.6" stroke="#aebcff" stroke-width="1.6"/><path d="M17 1.500l.8 1.8 2 .2-1.5 1.3.5 1.9-1.8-1-1.8 1 .5-1.9-1.5-1.3 2-.2z" fill="#ffd34d"/>',
  read: '<path d="M12 13.500C9.600 11.800 6.400 11.300 3 11.500v8.600c3.500-.2 6.700.3 9 1.900 2.300-1.600 5.500-2.100 9-1.900v-8.600c-3.400-.2-6.600.3-9 2z" fill="#fff"/><path d="M12 13.500V22M12 13.500V8" stroke="#f3a35c" stroke-width="1.600" fill="none"/><path d="M12 9C11.500 5.200 8.800 3.400 5.600 3.600 5.900 7 8.600 9.200 12 9zM12 8.200C12.300 4.600 14.800 2.300 18.400 2.200 18.500 5.900 15.800 8.300 12 8.200z" fill="#d7ff9e"/>',
  world: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 12h18M12 3c3 2.6 4 5.6 4 9s-1 6.4-4 9c-3-2.6-4-5.6-4-9s1-6.4 4-9z" fill="none" stroke="currentColor" stroke-width="2"/>',
};
const pic = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
const big = (act, i, kind, text, cls = '') => `<button type="button" class="go ${kind}${cls}" data-act="${act}" data-arg="${i}">${pic(kind)}<span>${esc(text)}</span></button>`;
// 华文, Bahasa Melayu, English: always written in their own language, one tap, no parent PIN.
const langRow = () => `<div class="langs" role="group" aria-label="${esc(t('menu.lang'))}">${pic('world')}${Object.entries({ ...LANG_NAMES, zh: '华文' }).map(([k, n]) => `<button type="button" lang="${k}" class="${getLang() === k ? 'on' : ''}" data-act="lang" data-arg="${k}" aria-pressed="${getLang() === k}">${esc(n)}</button>`).join('')}</div>`;
const DESERT = WORLDS.find(w => w.id === 'desert') ?? WORLDS.find(w => w.places?.some(a => a.area === 'desert'));

const charLabel = (id, wear) => `${t('char.' + id)} · ${t(cleanWear(wear) ? 'wear.' + lookOf(id, wear) : 'cls.' + CHARACTERS[id].cls)}`;
// One tap on the shirt beside the hero: the next clothes. (The 3D model has only the usual ones, so there is no shirt in 3D.)
// As long as there are no other clothes the shirt is grey with a lock, and a tap says how to get them.
const wardrobe = p => ['', ...OUTFITS.filter(w => mayWear(p, w))];
const shirt = (p, i) => (rendererKind() !== 'three' ? `<button type="button" class="shirt${wardrobe(p).length > 1 ? '' : ' shut'}" data-act="wear" data-arg="${i}" aria-label="${esc(t('wear.change'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.3 3.2 3 6.2l1.900 4.600 2.300-.8v10.800h9.600V10l2.300.8L21 6.200l-5.300-3c-.6 1.600-1.900 2.500-3.700 2.500S8.900 4.800 8.300 3.200z" fill="#fff" stroke="#fff" stroke-width="1.200" stroke-linejoin="round"/><path d="m12 9.300.95 1.95 2.150.3-1.550 1.500.37 2.130L12 14.170l-1.920 1.010.37-2.130-1.550-1.500 2.150-.3z" fill="var(--me,#d8443c)"/></svg>${wardrobe(p).length > 1 ? '' : '<svg class="lk" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#4a3410" stroke-width="3"/><rect x="4" y="10.500" width="16" height="11" rx="3" fill="#f3bd3f" stroke="#4a3410" stroke-width="1.500"/></svg>'}</button>` : '');

export function openMenu() {
  G.playing = false; questHud();
  const cards = G.store.players.map((p, i) => `<div class="pc ${p.char}"><div class="pvbox"><canvas class="pv" data-pv="${i}" width="200" height="200" aria-label="${esc(charLabel(p.char, p.wear))}"></canvas>${shirt(p, i)}</div><div class="chname">${esc(charLabel(p.char, p.wear))}</div><div class="chars" role="group" aria-label="${esc(t('menu.pickHero'))}">${CHAR_IDS.map(id => `<button type="button" class="ch${p.char === id ? ' on' : ''}" data-act="char" data-arg="${i},${id}" aria-pressed="${p.char === id}"><img src="assets/characters/2d/${id}-front.webp" alt=""><span>${esc(t('char.' + id))}</span></button>`).join('')}</div><input id="pn${i}" data-input="name" data-arg="${i}" value="${esc(p.name)}" maxlength="10" aria-label="${esc(t('menu.name'))}"><div class="sm">${esc(t('menu.stats', { lvl: p.lvl, gold: p.gold }))}</div><div class="goes">${big('play', i, 'start', t('menu.start'))}${big('worldMap', i, 'map', t('wm.open'), ' wm-open')}${canEnter(DESERT, p, 'desert') ? big('academy', i, 'learn', t('menu.learn')) : ''}${big('reading', i, 'read', t('menu.read'))}</div>${BUILD.betaDirectWorld2 === true ? `<button type="button" class="btn2 small" data-act="play-world2" data-arg="${i}">${esc(t('menu.world2Beta'))}</button>` : ''}</div>`).join('');
  openModal(`<div class="stbar"><h2 class="big">${esc(t('app.title'))}</h2>${langRow()}</div>${updateSign()}<p class="lead">${esc(t('menu.lead'))}</p><div class="pick">${cards}</div>${netRow()}<p class="tip">${esc(t('menu.tip'))}</p>`);
  document.getElementById('modal').classList.add('start');
  drawPreviews(); wireTurning();
}

// Each hero preview turns 360° with a finger (M3). 2D: the five sprite views; 3D: the hero's model
// (the GLB; if it cannot be read, the temporary model, which is labelled).
const yaw = [0, 0];
function drawPreview(cn) {
  const i = +cn.dataset.pv, c = cn.getContext('2d'), p = G.store.players[i], g = c.createRadialGradient(100, 110, 10, 100, 100, 140);
  c.setTransform(1, 0, 0, 1, 0, 0); g.addColorStop(0, '#e9f7ff'); g.addColorStop(1, '#5fb0e6'); c.fillStyle = g; c.fillRect(0, 0, 200, 200);
  if (rendererKind() === 'three' && active().renderPreview) {
    const temp = active().renderPreview(c, p.char, yaw[i]), loading = temp && active().status?.()[p.char] === 'loading';
    if (temp && !loading) { c.font = '800 12px system-ui,sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ffb0a0'; c.fillText(t('r3.temp'), 100, 194); }
    cn.dataset.view = 'model'; return !loading;   // draw again once the model has loaded
  }
  const v = viewForYaw(yaw[i]), dir = v.v === 'sideR' || v.v === 'sideL' ? 'side' : v.v, face = v.v === 'sideL' || v.mirror ? -1 : 1;
  drawHero(c, 100, 182, p, 0, face, 1.65, dir);
  cn.dataset.view = v.v + (v.mirror ? '-m' : '');
  return spritesReady(lookOf(p.char, p.wear)) && !(G.store.settings.renderer === 'three' && rendererKind() !== 'three');   // 3D is still starting: draw again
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
onAct('updateNow', () => { if (['checking', 'loading', 'ready'].includes(upStep)) return; clearTimeout(upTimer); save(); updateNow(step => { upStep = step; showUpdate(); if (['latest', 'offline', 'failed'].includes(step)) upTimer = setTimeout(() => { upStep = null; showUpdate(); }, 5000); }); });
onAct('academy', i => { if (canEnter(DESERT, G.store.players[+i], 'desert')) enterWorld3(+i, openMenu); });
onAct('reading', i => enterWorld3(+i, openMenu, true));
onAct('lang', l => { if (!LANG_NAMES[l]) return; G.store.settings.lang = l; save(); setLang(l); hud(); openMenu(); });
onAct('play-world2', i => { if (BUILD.betaDirectWorld2 === true) play(+i, 'world2'); });
onAct('net', role => { startNet(role); openMenu(); });
onAct('char', arg => {
  const [i, id] = String(arg).split(',');
  if (CHARACTERS[id]) { const p = G.store.players[+i]; p.char = id; p.color = CHARACTERS[id].color; save(); heroSays(id, 'hello'); }
  openMenu();
});
onAct('wear', i => {
  const p = G.store.players[+i]; if (!p) return; const all = wardrobe(p);
  if (all.length < 2) { const n = document.querySelector(`[data-pv="${+i}"]`)?.closest('.pc')?.querySelector('.chname'); if (n) { n.setAttribute('role', 'status'); n.textContent = t('wear.locked'); } return; }
  p.wear = all[(all.indexOf(cleanWear(p.wear)) + 1) % all.length]; save(); heroSays(p.char, p.wear ? 'good2' : 'hello');
  openMenu(); document.querySelector(`.shirt[data-arg="${+i}"]`)?.focus({ preventScroll: true });
});
onAct('input:name', el => { const i = +el.dataset.arg; G.store.players[i].name = el.value.trim().slice(0, 10) || t('menu.defaultName', { n: i + 1 }); save(); });

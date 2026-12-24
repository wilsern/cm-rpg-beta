// Twin Adventures World Map: a full-screen picture with real buttons on it. It opens from the hero screen for one hero.
// Entering a world uses the same play() as "Start", so saves, unlock rules and two-tablet play stay as they are.
// Everything that moves is a small element animated by the browser itself (transform and opacity only). There is no
// drawing loop and no 3D, so the map costs almost nothing while a child looks at it.
import { G } from '../app/game-state.js';
import { esc } from '../app/util.js';
import { t } from '../i18n/index.js';
import { isSleeping } from '../systems/bedtime.js';
import { audio, beep } from '../systems/audio.js';
import { layout, worldStatus, canEnter, worldOf } from '../world/world-registry.js';
import { openModal } from './dialogs.js';
import { onAct } from './actions.js';
import { play, openMenu } from './hero-select.js';
import { enterWorld3 } from '../world3-door.js';

const LOCK = '<svg class="wm-lock" viewBox="0 0 32 36" aria-hidden="true"><path d="M8 16v-5a8 8 0 0 1 16 0v5" fill="none" stroke="#b9801f" stroke-width="5"/><path d="M8 16v-5a8 8 0 0 1 16 0v5" fill="none" stroke="#ffe08a" stroke-width="2.4"/><rect x="3" y="15" width="26" height="19" rx="4" fill="#f3b93f" stroke="#8a5a12" stroke-width="2"/><path d="M5 18h22" stroke="#ffe9a8" stroke-width="2"/><circle cx="16" cy="23" r="3" fill="#6b430c"/><path d="M16 24v6" stroke="#6b430c" stroke-width="3" stroke-linecap="round"/></svg>';
const CHECK = '<svg class="wm-check" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#ffd86b" stroke="#8a5a12" stroke-width="1.6"/><path d="M6.5 12.5l3.6 3.7L17.5 8.4" fill="none" stroke="#1f5a34" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SHIP = '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M8 42h44l-7 10H16z" fill="#8a5428" stroke="#4e2c12" stroke-width="2"/><path d="M29 6v36" stroke="#5f3a1a" stroke-width="3"/><path d="M27 9C14 18 10 28 11 38h16z" fill="#fff6e2" stroke="#cdb58c" stroke-width="1.6"/><path d="M32 12c10 7 14 16 14 26H32z" fill="#fdebc8" stroke="#cdb58c" stroke-width="1.6"/><path d="M29 6l9 3-9 3z" fill="#e8b33a"/></svg>';
const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const MAX_ZOOM = 2.4, FOCUS_ZOOM = 1.45;
let hero = 0, map = null, view = null, picked = null, stop = null;

const player = () => G.store.players[hero];
const alive = () => !!document.getElementById('worldMap') && G.mode === 'modal' && !isSleeping();

export function openWorldMap(i) {
  if (isSleeping() || !G.store.players[i]) return;
  stop?.abort(); hero = i === 1 ? 1 : 0; map = layout(); picked = null;
  const p = player(), here = worldOf(p), at = map.worlds.find(w => w.id === here.id);
  const plate = w => {
    const s = worldStatus(w, p), can = s === 'open' || s === 'done', note = s === 'soon' ? t('wm.soon') : s === 'locked' ? t('wm.locked') : s === 'done' ? t('wm.done') : t('wm.ready');
    return `<button type="button" class="wm-world ${s}" data-act="wmPick" data-arg="${esc(w.id)}" style="left:${w.x}px;top:${w.y}px" aria-label="${esc(`${t('wm.world', { n: w.n })}: ${t(w.name)}. ${note}`)}"><span class="wm-num">${w.n}</span><span class="wm-name">${esc(t(w.name))}<small>${esc(note)}</small></span>${can ? s === 'done' ? CHECK : '' : LOCK}</button>`;
  };
  const lit = id => { const w = map.worlds.find(a => a.id === id); return !!w && ['open', 'done'].includes(worldStatus(w, p)); };
  const stars = map.routes.flatMap((r, k) => r.points.map((a, j) => `<i class="wm-spark${lit(r.to) ? ' lit' : ''}" style="left:${a.x}px;top:${a.y}px;animation-delay:${-((k * 7 + j * 5) % 24) / 10}s"></i>`)).join('');
  const glows = map.worlds.filter(w => lit(w.id)).map(w => `<i class="wm-glow" style="left:${w.x}px;top:${w.y - 96}px"></i>`).join('');
  const clouds = [[.08, .07, 330, 95], [.42, .05, 270, 120], [.66, .14, 360, 105], [.3, .3, 230, 140]].map(([x, y, w, s], j) => `<i class="wm-cloud" style="left:${x * map.w}px;top:${y * map.h}px;width:${w}px;height:${w * .36}px;animation-duration:${s}s;animation-delay:${-j * 23}s"></i>`).join('');
  openModal(`<div id="worldMap" class="wm" aria-label="${esc(t('wm.title'))}"><div class="wm-view"><div class="wm-stage" style="width:${map.w}px;height:${map.h}px">${map.regions.map(r => `<img class="wm-art" src="${esc(r.art)}" alt="" draggable="false" style="left:${r.x}px;width:${r.width}px;height:${map.h}px">`).join('')}${clouds}<div class="wm-ship" data-ship="0">${SHIP}</div><div class="wm-ship" data-ship="1">${SHIP}</div>${glows}${stars}<i class="wm-star" hidden></i>${map.worlds.map(plate).join('')}<button type="button" class="wm-ahead" data-act="wmPick" data-arg="ahead" style="left:${map.ahead.x}px;top:${map.ahead.y}px">${esc(t('wm.more'))} ›</button><div class="wm-here" style="left:${at.x + 84}px;top:${at.y - 36}px"><img src="assets/characters/2d/${esc(p.char)}-front.webp" alt="${esc(t('wm.here'))}"></div></div></div>
<h2 class="wm-title">${esc(t('wm.title'))}</h2><button type="button" class="wm-btn wm-back" data-act="wmBack">${icon('M14 5l-7 7 7 7')}<span>${esc(t('wm.back'))}</span></button><button type="button" class="wm-btn wm-side left" data-act="wmStep" data-arg="-1" aria-label="${esc(t('wm.prev'))}">${icon('M15 4l-8 8 8 8')}</button><button type="button" class="wm-btn wm-side right" data-act="wmStep" data-arg="1" aria-label="${esc(t('wm.next'))}">${icon('M9 4l8 8-8 8')}</button><div class="wm-zoom"><button type="button" class="wm-btn" data-act="wmZoom" data-arg="1" aria-label="${esc(t('wm.zoomIn'))}">${icon('M12 5v14M5 12h14')}</button><button type="button" class="wm-btn" data-act="wmZoom" data-arg="-1" aria-label="${esc(t('wm.zoomOut'))}">${icon('M5 12h14')}</button></div><section id="wmInfo" class="wm-info" role="status" hidden></section></div>`);
  document.getElementById('modal').classList.add('world-map');
  wire(at);
}

// ---- moving the map: one finger drags, two fingers zoom ----
function wire(at) {
  const root = document.getElementById('worldMap'), box = root.querySelector('.wm-view'), stage = root.querySelector('.wm-stage');
  stop = new AbortController(); const opt = { signal: stop.signal }, fingers = new Map(); let moved = false, start = null, tapAt = -1e9;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  view = { k: 0, x: 0, y: 0, min: 1, set(k, x, y, smooth = false) {
    const W = box.clientWidth, H = box.clientHeight; this.min = Math.max(W / map.w, H / map.h);
    this.k = Math.max(this.min, Math.min(this.min * MAX_ZOOM, k)); this.x = Math.min(0, Math.max(W - map.w * this.k, x)); this.y = Math.min(0, Math.max(H - map.h * this.k, y));
    stage.classList.toggle('smooth', smooth && !calm); stage.style.transform = `translate3d(${this.x}px,${this.y}px,0) scale(${this.k})`; stage.style.setProperty('--inv', 1 / this.k);
  }, zoom(f, cx = box.clientWidth / 2, cy = box.clientHeight / 2, smooth = true) {
    const k = Math.max(this.min, Math.min(this.min * MAX_ZOOM, this.k * f)), r = k / this.k; this.set(k, cx - (cx - this.x) * r, cy - (cy - this.y) * r, smooth);
  }, look(px, py, f = null) { const k = f ? this.min * f : this.k; this.set(k, box.clientWidth / 2 - px * k, box.clientHeight * .44 - py * k, true); } };
  // Shows the whole height of the map, centred on the same spot as before (at first: the hero's world).
  const fit = () => { const W = box.clientWidth, c = view.k ? (W / 2 - view.x) / view.k : at.x; view.set(0, 0, 0); view.set(view.min, W / 2 - c * view.min, 0); };
  fit(); addEventListener('resize', () => { if (alive()) { if (picked) focus(picked); else fit(); } }, opt);
  const two = () => { const [a, b] = [...fingers.values()], r = box.getBoundingClientRect(); return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2 - r.left, y: (a.y + b.y) / 2 - r.top }; };
  const begin = () => { const [a] = fingers.values(); start = fingers.size === 1 ? { x: a.x - view.x, y: a.y - view.y, ax: a.x, ay: a.y } : fingers.size === 2 ? { ...two(), k: view.k, vx: view.x, vy: view.y } : null; };
  box.addEventListener('pointerdown', e => { if (e.button) return; if (!fingers.size) moved = false; fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); begin(); }, opt);
  // Window listeners, so a finger that slides off the map is not lost; the buttons keep their normal clicks.
  addEventListener('pointermove', e => {
    const f = fingers.get(e.pointerId); if (!f || !start) return; f.x = e.clientX; f.y = e.clientY;
    if (fingers.size === 2) { moved = true; const n = two(), k = Math.max(view.min, Math.min(view.min * MAX_ZOOM, start.k * n.d / Math.max(20, start.d))), r = k / start.k; view.set(k, n.x - (start.x - start.vx) * r, n.y - (start.y - start.vy) * r); }
    else if (fingers.size === 1) { if (!moved && Math.hypot(f.x - start.ax, f.y - start.ay) < 9) return; moved = true; view.set(view.k, f.x - start.x, f.y - start.y); }
  }, opt);
  // Taps on the signs are read here: right after a drag the browser may drop the click of a quick tap.
  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, e => {
    if (!fingers.delete(e.pointerId)) return; begin();
    const sign = ev === 'pointerup' && !moved && !fingers.size && e.target.closest?.('[data-act="wmPick"]'); if (sign) { tapAt = performance.now(); audio(); pick(sign.dataset.arg); }
  }, opt);
  // A drag that ends on a button is not a tap on it.
  root.addEventListener('click', e => { if (e.target.closest('.wm-view') && (moved || performance.now() - tapAt < 700)) { e.stopPropagation(); e.preventDefault(); } moved = false; }, { capture: true, ...opt });
  box.addEventListener('wheel', e => { e.preventDefault(); const r = box.getBoundingClientRect(); view.zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top, false); }, { passive: false, ...opt });
  addEventListener('keydown', e => { if (!alive()) return; const k = { ArrowLeft: () => step(-1), ArrowRight: () => step(1), '+': () => view.zoom(1.3), '=': () => view.zoom(1.3), '-': () => view.zoom(1 / 1.3), Escape: back }[e.key]; if (k) { e.preventDefault(); k(); } }, opt);
  if (!calm) sail(root, stage);
}
// Two ships cross open water (away from the painted ones), and one bright star travels each road that is already open.
function sail(root, stage) {
  const go = (el, points, ms, delay = 0) => el.animate(points.map(([x, y, s = 1, o = 1]) => ({ transform: `translate3d(${x}px,${y}px,0) scaleX(${s})`, opacity: o })), { duration: ms, iterations: Infinity, delay, easing: 'linear' });
  const [a, b] = stage.querySelectorAll('.wm-ship');
  go(a, [[690, 806, 1, 0], [715, 804], [840, 796], [960, 804], [1000, 806, 1, 1], [1025, 808, 1, 0]], 46000, -14000);
  go(b, [[566, 686, -1, 0], [560, 704, -1, 1], [524, 780, -1, 1], [470, 872, -1, 1], [456, 892, -1, 0]], 40000, -9000);
  const star = stage.querySelector('.wm-star');
  map.routes.forEach((r, i) => { const w = map.worlds.find(v => v.id === r.to); if (!w || !['open', 'done'].includes(worldStatus(w, player()))) return; const el = star.cloneNode(); el.hidden = false; star.after(el); go(el, [[r.points[0].x, r.points[0].y, 1, 0], ...r.points.map(q => [q.x, q.y]), [r.points.at(-1).x, r.points.at(-1).y, 1, 0]], 4200, i * 900); });
}

// ---- choosing ----
function focus(id) { const w = id === 'ahead' ? map.ahead : map.worlds.find(a => a.id === id); if (w) view.look(w.x, w.y - 30, Math.max(FOCUS_ZOOM, view.k / view.min)); }
function pick(id) {
  const w = map.worlds.find(a => a.id === id); if (!alive() || !w && id !== 'ahead') return;
  picked = id; const root = document.getElementById('worldMap'), info = document.getElementById('wmInfo'), p = player();
  root.querySelectorAll('.wm-world,.wm-ahead').forEach(b => { const on = b.dataset.arg === id; b.classList.toggle('picked', on); b.setAttribute('aria-pressed', on); });
  focus(id);
  if (!w) info.innerHTML = `<div><b>${esc(t('wm.more'))}</b><p>${esc(t('wm.moreLead'))}</p></div>`;
  else {
    const s = worldStatus(w, p), can = s === 'open' || s === 'done', st = can ? w.state(p) : null;
    const lead = s === 'soon' ? t('wm.soonLead') : s === 'locked' ? t(w.locked) : t(st.key, st.args);
    const shut = can ? w.places.filter(a => !a.open(p) && a.locked).map(a => `<small>${LOCK}${esc(t(a.locked))}</small>`).join('') : '';
    info.innerHTML = `${can ? s === 'done' ? CHECK : '' : LOCK}<div><b>${esc(t('wm.world', { n: w.n }))} · ${esc(t(w.name))}</b><p>${s === 'soon' ? `<strong>${esc(t('wm.soon'))}!</strong> ` : ''}${esc(lead)}</p>${shut}</div>${can ? `<div class="wm-go">${w.places.filter(a => a.open(p)).map((a, i) => `<button type="button" class="wm-btn wm-enter${i ? ' second' : ''}" data-act="wmEnter" data-arg="${esc(w.id)},${esc(a.area)}">${esc(w.places.length > 1 ? t(a.label) : t('wm.enter'))}</button>`).join('')}</div>` : ''}`;
  }
  info.classList.remove('pop'); void info.offsetWidth; info.classList.add('pop'); info.hidden = false;
  if (G.store.settings) beep(!w || worldStatus(w, p) === 'soon' || worldStatus(w, p) === 'locked' ? 260 : 620, .09, 0, 'triangle');
}
function step(d) {
  const ids = [...map.worlds.map(w => w.id), 'ahead'], i = picked ? ids.indexOf(picked) : ids.indexOf(worldOf(player()).id) - (d > 0 ? 1 : 0);
  pick(ids[Math.max(0, Math.min(ids.length - 1, i + d))]);
}
function leave() { stop?.abort(); stop = null; map = view = picked = null; document.getElementById('worldMap')?.remove(); }
function back() { if (!alive()) return; leave(); openMenu(); }

onAct('worldMap', i => openWorldMap(+i));
onAct('wmPick', id => pick(String(id)));
onAct('wmStep', d => { if (alive()) step(+d < 0 ? -1 : 1); });
onAct('wmZoom', d => { if (alive()) view.zoom(+d > 0 ? 1.35 : 1 / 1.35); });
onAct('wmBack', back);
onAct('wmEnter', arg => {
  const [id, area] = String(arg).split(','), w = map?.worlds.find(a => a.id === id);
  if (!alive() || !canEnter(w, player(), area)) return;   // checked again here: a button is never the only lock
  const i = hero; leave(); if (area === 'desert') enterWorld3(i, () => openWorldMap(i)); else play(i, area);
});

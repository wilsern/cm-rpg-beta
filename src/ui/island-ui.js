// Paradise Island screens (plan step I2): talking to people, the crystal trials, the completion screen and the
// interactive island map. All text goes through esc() or textContent; nothing from a save or the other tablet is
// put in as HTML. Listeners live on elements inside the dialog, so they disappear with it (no duplicates).
import { G, P, burst, float } from '../app/game-state.js';
import { $, esc, shuffle, pick, clamp } from '../app/util.js';
import { t, getLang } from '../i18n/index.js';
import { SUBJECTS, subjPool, makeQ } from '../learning/questions.js';
import { save } from '../systems/save-manager.js';
import { fanfare, beep } from '../systems/audio.js';
import { speak } from '../systems/voice.js';
import { notice } from '../systems/notices.js';
import { gainXp } from '../combat/rewards.js';
import { openModal, closeModal } from './dialogs.js';
import { onAct } from './actions.js';
import { showQ, setMsg, later } from './quiz.js';
import { hud, questHud, toast } from './hud.js';
import { hurt } from './battle.js';
import { drawHero } from '../render-2d/canvas-renderer.js';
import { drawNpc, drawGuardian, islandGround } from '../render-2d/island-2d.js';
import { IW, IH, PLACES } from '../world/island.js';
import { STEPS, SHELL_N, isl, objective, advance, done, fragCount, placeOpen, lockHint, placeTodo, bayOpen } from '../world/mission.js';

const VOICE = { zh: 'zh-CN', ms: 'ms-MY', en: 'en-US' };
export const say = text => { if (G.store.settings.read) speak({ say: text, lang: VOICE[getLang()] || 'en-US' }); };

// ---- rewards and objectives ----
export function payOut(pay) {
  if (!pay) return; const p = P(), [xp, g] = pay;
  p.gold += g; gainXp(xp); float(G.hero.x, G.hero.y - 130, t('isl.pay', { x: xp, g }), '#ffe066'); hud();
}
export function announce() {
  const o = objective(P()), txt = t('isl.newObj', { o: t('obj.' + (o || 'done')) });
  toast(txt, 7000); say(txt);
}
// Advance the mission (only from the step before), pay once, tell the parent panel, show the next goal.
export function progress(id) {
  const p = P(), pay = advance(p, id); if (!pay) return false;
  payOut(pay); notice(id === 'home' ? 'notice.islDone' : 'notice.isl', { name: p.name, o: t('obj.' + id) });
  burst(G.hero.x, G.hero.y - 40, 50, '#d8b8ff', 170, 1, 3); fanfare(); save(); questHud();
  if (id !== 'home') setTimeout(announce, 400);
  return true;
}

// ---- talking ----
let talk = null;
function portrait(id) {
  const cv = $('npcCv'); if (!cv) return; const c = cv.getContext('2d');
  const g = c.createRadialGradient(75, 110, 10, 75, 100, 110); g.addColorStop(0, '#fff6dc'); g.addColorStop(1, '#bfe6f2'); c.fillStyle = g; c.fillRect(0, 0, 150, 170);
  if (id === 'guardian') drawGuardian(c, 75, 162, 1.1, false); else drawNpc(c, id, 75, 158, id === 'crab' ? 2 : 1.6);
}
export function openTalk(id, keys, onEnd, vars) {
  let i = 0;
  const show = () => {
    const txt = t(keys[i], vars), last = i === keys.length - 1;
    openModal(`<div class="talk"><canvas id="npcCv" width="150" height="170" aria-hidden="true"></canvas><div class="talkb"><h2>${esc(t('npc.' + id))}</h2><p class="lead" id="talkTxt">${esc(txt)}</p><div class="row"><button type="button" class="btn2" data-act="talkSay">🔊 ${esc(t('q.read'))}</button><button type="button" class="btn" data-act="talkNext">${esc(t(last ? 'talk.ok' : 'talk.next'))}</button></div></div></div>`);
    portrait(id); say(txt);
  };
  talk = { txt: () => t(keys[i], vars), next: () => { i++; if (i < keys.length) return show(); const f = onEnd; talk = null; closeModal(); if (f) f(); } };
  show();
}
onAct('talkNext', () => talk && talk.next());
onAct('talkSay', () => { if (talk && !speak({ say: talk.txt(), lang: VOICE[getLang()] || 'en-US' })) toast(t('voice.none')); });

// ---- trials: questions in a row (the island's challenges until step I3 adds its battles and puzzles) ----
const critTime = () => G.store.settings.time ? Math.max(8, Math.round(G.store.settings.time * .75)) : 15;
export function openIslandTrial({ title, lead, n, crit = false, subjects = null, onWin }) {
  const pool = subjects || subjPool();
  const order = shuffle(SUBJECTS.filter(k => pool.includes(k))); while (order.length < n) order.push(pick(pool));
  let i = 0;
  openModal(`<h2>${esc(title)}</h2><p class="lead">${esc(lead)}</p><div id="qbox"></div><div class="row"><button type="button" class="btn2" data-act="close">${esc(t('trial.leave'))}</button></div>`);
  say(lead);
  const dots = () => `<div class="dots">${Array.from({ length: n }, (_, j) => `<span class="${j < i ? 'ok' : j === i ? 'now' : ''}">${j + 1}</span>`).join('')}</div>`;
  const go = () => {
    const q = makeQ(order[i % order.length]); q.top = dots();
    if (crit) { q.crit = true; q.critText = t('q.critOf', { a: i + 1, b: n }); }
    showQ(q, (ok, info = {}) => {
      if (ok) {
        i++;
        if (i >= n) { fanfare(); setMsg('✔', 'good'); later(() => { closeModal(); onWin(); }, 1100); }
        else { setMsg(t('trial.more', { n: n - i }), 'good'); later(go, 900); }
        return;
      }
      if (info.timeout) { i = 0; setMsg(t('trial.restart'), 'bad'); later(go, 2200); return; }
      if (crit) i = 0;   // the Guardian needs three in a row
      if (!hurt(q, t('battle.pre.wrong'))) later(go, 2000);
    }, crit ? critTime() : undefined);
  };
  go();
}

// ---- completion ----
export function openComplete() {
  const p = P();
  const pt = G.partner && G.partner.p ? { char: G.partner.ch, color: G.partner.c, name: G.partner.n } : null;
  const other = pt || (() => { const o = G.store.players[1 - G.store.cur]; return { char: o.char, color: o.color, name: o.name }; })();
  openModal(`<h2 class="big">${esc(t('done.title'))}</h2><canvas id="islWin" width="520" height="260" class="wincv" aria-hidden="true"></canvas><p class="lead">${esc(t('done.lead', { a: p.name, b: other.name }))}</p><p class="tip">💎 ${esc(t('done.charm'))}</p><div class="row"><button type="button" class="btn" data-act="close">${esc(t('done.go'))}</button></div>`);
  say(t('done.lead', { a: p.name, b: other.name }));
  fanfare(); setTimeout(fanfare, 700);
  const cn = $('islWin'); if (!cn) return;
  const c = cn.getContext('2d'), start = performance.now();
  const bits = Array.from({ length: 80 }, () => ({ x: Math.random() * 520, y: -Math.random() * 260, v: 40 + Math.random() * 80, c: ['#ff5a5a', '#ffa040', '#ffe040', '#60d060', '#40a8ff', '#a070ff'][Math.floor(Math.random() * 6)], r: Math.random() * 6 }));
  const tick = now => {
    if (!document.getElementById('islWin')) return;   // stops when the dialog closes
    const s = (now - start) / 1000, g = c.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, '#7ac8f0'); g.addColorStop(1, '#f2e2b0');
    c.fillStyle = g; c.fillRect(0, 0, 520, 260);
    c.save(); c.globalAlpha = .55; c.lineWidth = 10; ['#ff5a5a', '#ffa040', '#ffe040', '#60d060', '#40a8ff', '#a070ff'].forEach((col, k) => { c.strokeStyle = col; c.beginPath(); c.arc(260, 260, 220 - k * 11, Math.PI, 0); c.stroke(); }); c.restore();
    drawHero(c, 190, 240, { char: p.char, wear: p.wear, color: p.color }, 0, 1, 1.9, 'front');
    drawHero(c, 330, 240, { char: other.char || 'mimi', wear: other.wear, color: other.color }, 0, -1, 1.9, 'front');
    for (const b of bits) { const y = (b.y + b.v * s) % 300 - 20; c.save(); c.translate(b.x + Math.sin(s * 2 + b.r) * 10, y); c.rotate(s * 3 + b.r); c.fillStyle = b.c; c.fillRect(-4, -2, 8, 4); c.restore(); }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// ---- the interactive island map ----
const ICON = { beach: '🥥', village: '🏡', lagoon: '💧', cliff: '⛰️', ruins: '🏛️', cave: '💎', bay: '🌈' };
const view = { z: 1, x: 0, y: 0 };
let pick1 = null, dragged = 0;
const MAPW = 960, MAPH = 640;
function applyView() {
  const inner = $('mapIn'), wrap = $('mapWrap'); if (!inner || !wrap) return;
  const w = wrap.clientWidth, h = wrap.clientHeight;
  view.z = clamp(view.z, 1, 2.5); view.x = clamp(view.x, w - w * view.z, 0); view.y = clamp(view.y, h - h * view.z, 0);
  inner.style.transform = `translate(${view.x}px,${view.y}px) scale(${view.z})`;
  inner.style.setProperty('--iz', 1 / view.z);   // markers keep their size while zooming
}
function zoomAt(f, cx, cy) {
  const z0 = view.z, z1 = clamp(z0 * f, 1, 2.5); if (z1 === z0) return;
  view.x = cx - (cx - view.x) * z1 / z0; view.y = cy - (cy - view.y) * z1 / z0; view.z = z1; applyView();
}
function placeState(p, id) {
  if (!placeOpen(p, id)) return 'locked';
  return placeTodo(p, id) ? 'todo' : isl(p).seen.includes(id) ? 'seen' : 'new';
}
function info(id) {
  const box = $('mapInfo'); if (!box) return; const p = P(), st = placeState(p, id);
  box.textContent = '';
  const h = document.createElement('b'); h.textContent = `${ICON[id]} ${t('place.' + id)}`; box.append(h);
  const tip = document.createElement('span');
  if (st === 'locked') tip.textContent = '🔒 ' + t(lockHint(id));
  else if (!isl(p).seen.includes(id)) tip.textContent = t('map.visitFirst');
  box.append(tip);
  if (st !== 'locked' && isl(p).seen.includes(id)) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.dataset.act = 'mapGo'; b.dataset.arg = id; b.textContent = t('map.go'); box.append(b);
  }
}
export function openIslandMap() {
  if (G.area !== 'island' || G.foe) return;
  const p = P(), s = isl(p), o = objective(p);
  const markers = PLACES.map(pl => { const st = placeState(p, pl.id); return `<button type="button" class="mk ${st}" data-act="mapPick" data-arg="${pl.id}" style="left:${pl.x / IW * 100}%;top:${pl.y / IH * 100}%" aria-label="${esc(t('place.' + pl.id))}"><i>${st === 'locked' ? '🔒' : ICON[pl.id]}</i><span>${esc(t('place.' + pl.id))}</span>${st === 'todo' ? '<em>✨</em>' : ''}</button>`; }).join('');
  const dot = (x, y, cls, label) => `<div class="mdot ${cls}" style="left:${x / IW * 100}%;top:${y / IH * 100}%" title="${esc(label)}"></div>`;
  const pt = G.partner && G.partner.p && G.partner.a === 'island' ? G.partner : null;
  const steps = STEPS.map(id => {
    const ok = id === 'bay' ? done(p, 'shells') && done(p, 'treasure') : done(p, id);
    const now = id === o; return `<li class="${ok ? 'ok' : now ? 'now' : ''}">${ok ? '✔' : now ? '▶' : '•'} ${esc(t('obj.' + id))}</li>`;
  }).join('');
  const side = bayOpen(p) ? `<li class="${done(p, 'shells') ? 'ok' : ''}">🐚 ${esc(t('map.shells', { n: Math.min(SHELL_N, s.shells.length) }))}</li><li class="${done(p, 'treasure') ? 'ok' : ''}">🌈 ${esc(t('map.treasure'))}</li>` : `<li>🔒 ${esc(t('isl.lock.elder'))}</li>`;
  openModal(`<div class="imap"><h2>${esc(t('map.title'))}</h2><div class="mapbody"><div class="mapwrap" id="mapWrap"><div class="mapin" id="mapIn"><canvas id="mapCv" width="${MAPW}" height="${MAPH}" aria-hidden="true"></canvas>${markers}${pt ? dot(pt.rx, pt.ry, 'friend', t('map.friend')) : ''}${dot(G.hero.x, G.hero.y, 'me', t('map.here'))}</div><div class="mapzoom"><button type="button" data-act="mapZoom" data-arg="1" aria-label="${esc(t('map.zoomIn'))}">＋</button><button type="button" data-act="mapZoom" data-arg="-1" aria-label="${esc(t('map.zoomOut'))}">－</button></div></div><div class="mapside"><h3>${esc(t('map.mission'))} · 💎 ${esc(t('isl.crystals', { n: fragCount(p) }))}</h3><ol class="steps">${steps}</ol><h3>${esc(t('map.side'))}</h3><ul class="steps">${side}</ul></div></div><div class="mapinfo" id="mapInfo"></div><div class="row"><button type="button" class="btn" data-act="close">${esc(t('map.back'))}</button></div></div>`);
  $('mapCv').getContext('2d').drawImage(islandGround(), 0, 0, MAPW, MAPH);
  view.z = 1; view.x = 0; view.y = 0; applyView();
  // pinch to zoom, drag to move (listeners belong to this dialog's element)
  const wrap = $('mapWrap'), pts = new Map(); let last = null;
  wrap.addEventListener('pointerdown', e => { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); last = null; dragged = 0; });
  wrap.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; const prev = pts.get(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const r = wrap.getBoundingClientRect();
    if (pts.size === 1) { const dx = e.clientX - prev.x, dy = e.clientY - prev.y; dragged += Math.abs(dx) + Math.abs(dy); if (dragged > 8) { view.x += dx; view.y += dy; applyView(); } }
    else if (pts.size === 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); dragged = 99;
      if (last) zoomAt(d / last, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); last = d;
    }
  });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) last = null; };
  wrap.addEventListener('pointerup', up); wrap.addEventListener('pointercancel', up); wrap.addEventListener('pointerleave', up);
  wrap.addEventListener('wheel', e => { e.preventDefault(); const r = wrap.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.2 : 1 / 1.2, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  pick1 = null;
}
onAct('mapZoom', d => { const w = $('mapWrap'); if (w) zoomAt(+d > 0 ? 1.35 : 1 / 1.35, w.clientWidth / 2, w.clientHeight / 2); });
onAct('mapPick', id => { if (dragged > 8) { dragged = 0; return; } if (PLACES.some(pl => pl.id === id)) { pick1 = id; info(id); beep(660, .06); } });
onAct('mapGo', id => {
  const p = P(), pl = PLACES.find(x => x.id === id);
  if (!pl || G.area !== 'island' || G.foe || !placeOpen(p, id) || !isl(p).seen.includes(id)) return;
  closeModal();
  Object.assign(G.hero, { x: pl.x, y: pl.y, tx: null, ty: null, inv: 1.5, tk: null });
  burst(pl.x, pl.y - 30, 40, '#9fe8ff', 130, .9, 3); float(pl.x, pl.y - 100, t('place.' + id), '#ffe9a0');
});
// The Map button (shown only on the island).
$('bmap')?.addEventListener('click', () => { if (G.mode === 'play' && G.playing) openIslandMap(); });

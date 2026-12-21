// Bedtime: set in the Parent Panel. Play stops at bedtime and the game shows a sleep screen until the wake time.
// The night before a school day uses the school-night time; other nights use the weekend time.
// In two-tablet play the host's bedtime also ends the guest's session, and the guest cannot cancel it.
import { G } from '../app/game-state.js';
import { esc } from '../app/util.js';
import { t } from '../i18n/index.js';
import { save } from './save-manager.js';
import { notice } from './notices.js';
import { keepAwake } from './wake-lock.js';
import { openModal, closeModal } from '../ui/dialogs.js';
import { onAct } from '../ui/actions.js';
import { toast, questHud } from '../ui/hud.js';

export { BED_DEF, BED_TIMES, WAKE_TIMES, cleanBed, isSchoolDay, bedState } from './bedtime-rules.js';
import { bedState } from './bedtime-rules.js';
const WARN_MS = 5 * 60e3;

// What the host tells the guest (relative times, so the two tablets' clocks do not need to agree).
export function bedForWire() {
  const s = G.store.settings, st = bedState(s.bed, s.bedExtra);
  const lim = v => Math.max(-864e5, Math.min(864e5, Number.isFinite(v) ? v : 864e5));
  return { a: st.active, ms: lim(st.ms), end: st.endAt ? lim(st.endAt - Date.now()) : 0, wk: s.bed.wake };   // wk: the host's wake time, shown as is
}

let remote = null;   // { a, ms, end, at } from the host, or null
export function setRemoteBed(b) { remote = b ? { a: !!b.a, ms: +b.ms || 0, end: +b.end || 0, wk: b.wk || '', at: performance.now() } : null; }
function remoteState() {
  if (!remote) return null;
  const el = performance.now() - remote.at, ms = remote.ms - el, end = remote.end - el;
  return { active: end > 0 && (remote.a || ms <= 0), ms, endAt: Date.now() + Math.max(0, end), wk: remote.wk };
}

export function bedNow() {
  const s = G.store.settings, loc = bedState(s.bed, s.bedExtra), r = remoteState();
  if (r && r.active) return { active: true, remote: true, endAt: r.endAt, wk: r.wk, ms: 0 };
  if (loc.active) return { active: true, remote: false, endAt: loc.endAt, ms: 0 };
  return { active: false, remote: !!(r && r.ms < loc.ms), ms: Math.min(loc.ms, r && r.ms > 0 ? r.ms : Infinity) };
}

const hhmm = ms => new Date(ms).toTimeString().slice(0, 5);
let sleeping = false, sleepRemote = false, warnedKey = 0, noticedKey = 0, wakeLater = false;
export const isSleeping = () => sleeping;

function showSleep(st) {
  sleepRemote = st.remote; G.menu = false;
  const moon = '<svg class="moon" viewBox="0 0 64 64" aria-hidden="true"><path d="M40 6a26 26 0 1 0 18 40A22 22 0 0 1 40 6z" fill="#f2d98a"/></svg>';
  openModal(`<div id="sleepCard" class="sleep">${moon}<h2 class="big">${esc(t('sleep.title'))}</h2><p class="lead">${esc(t('sleep.lead', { t: st.wk || (st.endAt ? hhmm(st.endAt) : '') }))}</p>${st.remote ? `<p class="tip">${esc(t('sleep.remote'))}</p>` : `<div class="row"><button type="button" class="btn2" data-act="sleep-parent">${esc(t('btn.parent'))}</button></div>`}</div>`);
}

function enterSleep(st) {
  sleeping = true; G.playing = false; G.foe = null; G.hero.tx = null; keepAwake(false); questHud(); save();
  const key = Math.round((st.endAt || 0) / 60000);
  if (noticedKey !== key) { noticedKey = key; notice('notice.bedtime'); }
  showSleep(st);
}

// Called twice a second by the game loop (and once at start).
export function bedTick(onWake) {
  if (!G.store) return;
  const st = bedNow();
  if (st.active) {
    if (!sleeping) enterSleep(st);
    else if (!G.menu && (!document.getElementById('sleepCard') || sleepRemote !== st.remote)) showSleep(st);
    return;
  }
  // Bedtime is over (or the parent gave more time). If the Parent Panel is open, leave it open and show the
  // hero menu once it closes.
  if (sleeping) { sleeping = false; if (G.menu) wakeLater = true; else { closeModal(); onWake?.(); } return; }
  if (wakeLater && !G.menu && document.getElementById('modal')?.hidden) { wakeLater = false; onWake?.(); return; }
  if (G.store.settings.bed.warn && st.ms > 0 && st.ms <= WARN_MS) {
    const key = Math.round((Date.now() + st.ms) / 60000);
    if (warnedKey !== key) { warnedKey = key; toast(t('bed.warn'), 10000); notifyBed(t('bed.warn')); }
  }
}

// Parent Panel buttons: more time tonight, or no bedtime tonight. Both end by themselves the next night.
export function bedPlus(mins = 15) { const s = G.store.settings, st = bedState(s.bed, s.bedExtra); s.bedExtra = Math.max(Date.now(), st.start || Date.now()) + mins * 60e3; save(); }
export function bedSkip() { const s = G.store.settings, st = bedState(s.bed, s.bedExtra); if (st.endAt) { s.bedExtra = st.endAt; save(); } }
export function bedSummary() {
  const s = G.store.settings, st = bedState(s.bed, s.bedExtra);
  if (!s.bed.on) return t('pp.bedOff');
  if (st.active) return t('pp.bedActive', { t: hhmm(st.endAt) });
  return Number.isFinite(st.ms) ? t('pp.bedNext', { t: hhmm(st.start) }) : t('pp.bedOff');
}

// Phone notification for the 5-minute warning, only when the parent allowed notifications.
export async function askNotify() {
  try { return 'Notification' in window && (await Notification.requestPermission()) === 'granted'; } catch (e) { return false; }
}
async function notifyBed(body) {
  try {
    if (!G.store.settings.notify || !('Notification' in window) || Notification.permission !== 'granted') return;
    const reg = await navigator.serviceWorker?.getRegistration?.();
    if (reg?.showNotification) await reg.showNotification(t('app.title'), { body, icon: 'assets/icons/icon-192.png', tag: 'cm-bedtime' });
    else new Notification(t('app.title'), { body });
  } catch (e) { /* notifications are optional */ }
}

onAct('sleep-parent', () => { import('../ui/parent-panel.js').then(m => m.openParent()); });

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

// The parent's phone (src/parent-control), only when this tablet is connected with it. stop: { reason: 'bedtime', 'locked' or
// 'playtime', endAt } or null. bed: null, or { until, night }: until when bedtime is put off, and the night of the phone's own
// timetable. There is always one bedtime only: with a timetable on the phone the one of the tablet rests.
let phone = { stop: null, bed: null };
export function setPhone(stop, bed) { phone = { stop, bed }; }
export const phoneNight = () => !!phone.bed?.schedule;
function tonight() {
  const s = G.store.settings, b = phone.bed;
  if (!b?.schedule) return bedState(s.bed, Math.max(s.bedExtra || 0, b?.until || 0));
  const off = b.now - Date.now(), n = b.night;   // the phone's service has the right time, also when the clock of the tablet is wrong
  return n ? { active: n.active, ms: n.start - b.now, start: n.start - off, endAt: n.endAt - off } : { active: false, ms: Infinity, start: 0, endAt: 0 };
}

// What the host tells the guest (relative times, so the two tablets' clocks do not need to agree).
export function bedForWire() {
  const s = G.store.settings, far = phone.stop?.reason === 'bedtime' && phone.stop.endAt ? { active: true, ms: 0, endAt: phone.stop.endAt } : null, st = far ?? tonight();
  const lim = v => Math.max(-864e5, Math.min(864e5, Number.isFinite(v) ? v : 864e5));
  return { a: st.active, ms: lim(st.ms), end: st.endAt ? lim(st.endAt - Date.now()) : 0, wk: far || phoneNight() ? (st.endAt ? hhmm(st.endAt) : '') : s.bed.wake };   // wk: the host's wake time, shown as is
}

let remote = null;   // { a, ms, end, at } from the host, or null
export function setRemoteBed(b) { remote = b ? { a: !!b.a, ms: +b.ms || 0, end: +b.end || 0, wk: b.wk || '', at: performance.now() } : null; }
function remoteState() {
  if (!remote) return null;
  const el = performance.now() - remote.at, ms = remote.ms - el, end = remote.end - el;
  return { active: end > 0 && (remote.a || ms <= 0), ms, endAt: Date.now() + Math.max(0, end), wk: remote.wk };
}

export function bedNow() {
  if (phone.stop) return { active: true, remote: false, phone: phone.stop.reason, endAt: phone.stop.endAt, ms: 0 };
  const loc = tonight(), r = remoteState();
  if (r && r.active) return { active: true, remote: true, endAt: r.endAt, wk: r.wk, ms: 0 };
  if (loc.active) return { active: true, remote: false, endAt: loc.endAt, ms: 0 };
  return { active: false, remote: !!(r && r.ms < loc.ms), ms: Math.min(loc.ms, r && r.ms > 0 ? r.ms : Infinity) };
}

const hhmm = ms => new Date(ms).toTimeString().slice(0, 5);
let sleeping = false, shownFor = '', warnedKey = 0, noticedKey = 0, wakeLater = false;
export const isSleeping = () => sleeping;

const cause = st => `${st.remote ? 'host' : st.phone ?? 'here'}`;
function showSleep(st) {
  shownFor = cause(st); G.menu = false; const why = st.phone === 'locked' || st.phone === 'playtime' ? st.phone : null;
  const moon = '<svg class="moon" viewBox="0 0 64 64" aria-hidden="true"><path d="M40 6a26 26 0 1 0 18 40A22 22 0 0 1 40 6z" fill="#f2d98a"/></svg>';
  openModal(`<div id="sleepCard" class="sleep">${moon}<h2 class="big">${esc(t(why ? 'sleep.' + why : 'sleep.title'))}</h2><p class="lead">${esc(why ? t('sleep.' + why + 'Lead') : t('sleep.lead', { t: st.wk || (st.endAt ? hhmm(st.endAt) : '') }))}</p>${st.remote ? `<p class="tip">${esc(t('sleep.remote'))}</p>` : `<div class="row"><button type="button" class="btn2" data-act="sleep-parent">${esc(t('btn.parent'))}</button></div>`}</div>`);
}

function enterSleep(st) {
  sleeping = true; G.playing = false; G.foe = null; G.hero.tx = null; keepAwake(false); questHud(); save();
  const key = Math.round((st.endAt || 0) / 60000);
  if (noticedKey !== key && !['locked', 'playtime'].includes(st.phone)) { noticedKey = key; notice('notice.bedtime'); }
  showSleep(st);
}

// Called twice a second by the game loop (and once at start).
export function bedTick(onWake) {
  if (!G.store) return;
  const st = bedNow();
  if (st.active) {
    if (!sleeping) enterSleep(st);
    else if (!G.menu && (!document.getElementById('sleepCard') || shownFor !== cause(st))) showSleep(st);
    return;
  }
  // Bedtime is over (or the parent gave more time). If the Parent Panel is open, leave it open and show the
  // hero menu once it closes.
  if (sleeping) { sleeping = false; if (G.menu) wakeLater = true; else { closeModal(); onWake?.(); } return; }
  if (wakeLater && !G.menu && document.getElementById('modal')?.hidden) { wakeLater = false; onWake?.(); return; }
  if ((phoneNight() ? phone.bed.schedule.warn !== false : G.store.settings.bed.warn) && st.ms > 0 && st.ms <= WARN_MS) {
    const key = Math.round((Date.now() + st.ms) / 60000);
    if (warnedKey !== key) { warnedKey = key; toast(t('bed.warn'), 10000); notifyBed(t('bed.warn')); }
  }
}

// Parent Panel buttons: more time tonight, or no bedtime tonight. Both end by themselves the next night.
export function bedPlus(mins = 15) { const st = tonight(); G.store.settings.bedExtra = Math.max(Date.now(), st.start || Date.now()) + mins * 60e3; save(); }
export function bedSkip() { const st = tonight(); if (st.endAt) { G.store.settings.bedExtra = st.endAt; save(); } }
export function bedSummary() {
  const s = G.store.settings, st = tonight(), far = phoneNight() ? t('pp.bedPhone') + ' ' : '';
  if (!s.bed.on && !far) return t('pp.bedOff');
  if (st.active) return far + t('pp.bedActive', { t: hhmm(st.endAt) });
  return far + (Number.isFinite(st.ms) ? t('pp.bedNext', { t: hhmm(st.start) }) : t('pp.bedOff'));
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

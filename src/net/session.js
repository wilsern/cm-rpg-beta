import {sagaWire} from '../saga/wire.js';
import {w3Wire} from '../world3/net/wire.js';
// Two-tablet session: which role this tablet plays (solo, host or guest), the connection status shown on screen,
// and the partner's hero. The family code and role are kept in this tablet's settings.
import { islNet } from '../world/island-mons.js';
import { G, P } from '../app/game-state.js';
import { $, esc } from '../app/util.js';
import { t } from '../i18n/index.js';
import { save } from '../systems/save-manager.js';
import { notice } from '../systems/notices.js';
import { PeerManager } from './peer-manager.js';
import { validCode } from './protocol.js';
import { setTwinWear } from '../characters/outfits.js';
import { host, hostBegin, hostOnOpen, hostOnMsg, hostTick, hostWire } from './host-authority.js';
import { guest, guestOnOpen, guestOnMsg, guestTick, guestWire } from './guest-sync.js';
import { setRemoteBed } from '../systems/bedtime.js';
import { netLink } from '../combat/combat-rules.js';
import { partnerSrc, spawn, heroesList } from '../world/spawner.js';
import { openModal, closeModal } from '../ui/dialogs.js';
import { onAct } from '../ui/actions.js';

const PARTNER_STALE = 3000;
export const net = {
  role: 'solo', clash: null, onChange: () => {},
  get partner() { return G.partner; }, set partner(v) { G.partner = v; },
  pm: new PeerManager({
    onStatus: (st, n, reason) => statusChanged(st, n, reason),
    onOpen: () => { if (net.role === 'host') hostOnOpen(); else guestOnOpen(net); },
    onClose: () => { net.partner = null; if (net.role === 'guest') guest.ready = false; },
    onMsg: m => { if(m.t.startsWith('w3-')){if(!net.clash&&(net.role==='host'?host.ready:guest.ready))w3Wire.receive?.(m);return;} if(m.t.startsWith('saga-')){if(!net.clash&&(net.role==='host'?host.ready:guest.ready)){if(sagaWire.receive)sagaWire.receive(m,net.role);else if(net.role==='host'&&m.t==='saga-input')net.pm.send({t:'saga-closed',run:m.run});}return;} if (net.role === 'host') hostOnMsg(m, net); else if (net.role === 'guest') guestOnMsg(m, net); }
  }),
  setPartner(h) { if (!h) return; setTwinWear(h.wr); const o = net.partner; net.partner = Object.assign(o || { rx: h.x, ry: h.y, walk: 0 }, h, { at: performance.now() }); if (!o) render(); },
  myPose() {
    const p = P(), h = G.hero, rt=G.area==='world2'&&G.playing&&G.mode==='modal'&&!document.hidden?document.getElementById('roomTrialWire'):null;
    const roomTrial=rt?{id:rt.dataset.token,step:Number(rt.dataset.step),pick:rt.dataset.pick===''?null:Number(rt.dataset.pick),claimed:rt.dataset.claimed==='true'}:null;
    return { x: Math.round(h.x), y: Math.round(h.y), f: h.face, d: h.dir || 'front', w: !!(h.walk && G.mode === 'play'), b: G.foe ? G.foe.id : null, n: p.name.slice(0, 12), c: p.color, ch: p.char, wr: p.wear, l: p.lvl, s: p.stage, p: !!G.playing, pt: !!p.pet, r: p.round || 1, a: G.area || 'forest', roomTrial, guardianLife: G.mode==='modal'&&document.getElementById('twinGuardianProgress')?Number(document.getElementById('twinGuardianProgress').dataset.life):null, guardianShield: G.mode==='modal'&&document.getElementById('twinGuardianProgress')?Number(document.getElementById('twinGuardianProgress').dataset.shield):null, guardianId: G.mode==='modal'?document.getElementById('twinGuardianProgress')?.dataset.battle||null:null, guardianHP: net.role==='host'&&G.mode==='modal'&&document.getElementById('twinGuardianProgress')?Number(document.getElementById('twinGuardianProgress').dataset.hp):null, guardianPet: G.mode==='modal' ? document.getElementById('twinGuardianProgress')?.dataset.pet||null : null, guardian: G.mode==='modal' && document.getElementById('twinGuardianProgress') ? Number(document.getElementById('twinGuardianProgress').dataset.step) : null, comboPet: G.mode==='modal' ? document.getElementById('twinComboReady')?.dataset.pet||null : null, rescue: G.mode==='modal' && !!document.getElementById('twinRescueReady'), gate: G.mode==='modal' && !!document.getElementById('twinGateReady'), race: G.mode==='modal' && document.getElementById('petRaceProgress') ? Number(document.getElementById('petRaceProgress').dataset.step) : null };
  },
  versionClash
};

export const familyCode = () => (validCode(G.store.settings.family) ? G.store.settings.family : null);
export const partnerHere = () => !!(net.partner && net.partner.p && performance.now() - net.partner.at < PARTNER_STALE);

export function startNet(role) {
  const code = familyCode();
  if (role !== 'host' && role !== 'guest') role = 'solo';
  if (role !== 'solo' && !code) role = 'solo';
  G.store.settings.netRole = role; save();
  net.pm.stop(true); net.partner = null; net.clash = null; net.role = role;
  guest.ready = false; G.isHost = role !== 'guest';
  netLink.killed = netLink.hit = netLink.heal = netLink.combo = null; islNet.send = null;
  setRemoteBed(null);
  if (G.isHost && G.playing && G.mons.filter(m => !m.boss).length < 6) { const hs = heroesList(); for (let k = 0; k < 10; k++) spawn(hs); }
  if (role === 'solo') { statusChanged('off'); return; }
  if (role === 'host') { hostBegin(code); hostWire(net); } else guestWire(net);
  net.pm.start(role, code, G.store.settings.peer);
}

// Leaving two-tablet play: this tablet runs its own monsters again (the guest keeps the ones it last saw).
export const stopNet = () => startNet('solo');

let lastSt = '';
function statusChanged(st, n, reason) {
  if (st === 'failed' && lastSt !== 'failed' && net.role !== 'solo') {
    notice('notice.netFail');
    if (net.role === 'guest') G.isHost = false;   // stays frozen until the child picks "try again" or "play alone"
    if (G.playing && G.mode === 'play') failedDialog();
  }
  lastSt = st; render();
}

function versionClash(other) {
  net.clash = String(other || '?').slice(0, 40);
  net.pm.alive = false;                          // no reconnecting; close after the "bye" has had time to arrive
  setTimeout(() => { if (net.clash) net.pm.stop(true); }, 800);
  statusChanged('version');
  notice('notice.version', { v: net.clash });
  openModal(`<h2>${esc(t('net.verTitle'))}</h2><p class="lead">${esc(t('net.verLead', { a: (self.CM_BUILD || {}).version || '?', b: net.clash }))}</p><div class="row"><button type="button" class="btn" data-act="net-solo">${esc(t('net.playAlone'))}</button></div>`);
}

export function failedDialog() {
  openModal(`<h2>${esc(t('net.failTitle'))}</h2><p class="lead">${esc(t('net.failLead'))}</p><div class="row"><button type="button" class="btn" data-act="net-retry">${esc(t('net.tryAgain'))}</button><button type="button" class="btn2" data-act="net-solo">${esc(t('net.playAlone'))}</button></div>`);
}

// The text in the header and on the hero-select screen.
export function statusText() {
  const st = net.role === 'solo' ? 'off' : net.clash ? 'version' : net.pm.status;
  if (st === 'off') return t('online.solo');
  if (st === 'version') return t('net.version');
  if (st === 'retry') return t('net.retry', { n: net.pm.n });
  if (st === 'failed') return t('net.failed');
  if (st === 'connected') return net.partner ? t('net.with', { name: net.partner.n, n: net.partner.l }) : t('net.connected');
  if (st === 'waiting') return t('net.waiting');
  return t(net.role === 'host' ? 'net.starting' : 'net.connecting');
}
export function render() {
  const el = $('online'); if (el) { el.textContent = statusText(); el.dataset.st = net.role === 'solo' ? 'off' : net.pm.status; }
  const row = $('netSt'); if (row) row.textContent = statusText();
  net.onChange();
}

let acc = 0;
export function netTick(dt) {
  if (net.role === 'host') hostTick(dt, net); else if (net.role === 'guest') guestTick(dt, net);
  const pt = net.partner;
  if (pt) {   // smooth the partner's drawn position, as V1 did for its ghost heroes
    const k = Math.min(1, dt * 10), mv = Math.hypot(pt.x - pt.rx, pt.y - pt.ry);
    pt.rx += (pt.x - pt.rx) * k; pt.ry += (pt.y - pt.ry) * k; pt.walk = mv > 3 || pt.w ? pt.walk + dt : 0;
  }
  // The connection gave up while another window was open: ask as soon as the child is back on the map.
  if (net.role === 'guest' && net.pm.status === 'failed' && G.playing && G.mode === 'play') failedDialog();
  acc += dt; if (acc > 1) { acc = 0; if (pt && performance.now() - pt.at > PARTNER_STALE * 3) { net.partner = null; render(); } }
}

partnerSrc.get = () => (net.role !== 'solo' && partnerHere() ? net.partner : null);

export function resumeNet() { const r = G.store.settings.netRole; if ((r === 'host' || r === 'guest') && familyCode()) startNet(r); else render(); }

onAct('net-retry', () => { closeModal(); startNet(G.store.settings.netRole === 'host' ? 'host' : 'guest'); });
onAct('net-solo', () => { closeModal(); stopNet(); });

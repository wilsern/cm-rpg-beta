// Host side (tablet A). The host alone decides monsters, damage, kills, rewards, boss state and bedtime.
// Rewards for the guest are numbered and retained across same-family network restarts.
import {sagaWire} from '../saga/wire.js';
import { G } from '../app/game-state.js';
import { BUILD } from '../app/build.js';
import { PROTO, versionsMatch } from './protocol.js';
import { applyHit, netLink, findMon, refillBoss } from '../combat/combat-rules.js';
import { islRequest } from '../world/island-mons.js';
import { bedForWire } from '../systems/bedtime.js';
import { showCombo } from '../ui/battle.js';

const LOG_MAX = 500, EIDS_MAX = 5000, SEND_EVERY = .1;   // snapshots and poses 10 times a second
export const host = { sid: null, family: null, n: 0, log: [], eids: [], eidSet: new Set(), ready: false, q: 0, acc: 0, bedKey: '', bedAt: 0, sagaPoseAt: 0 };

// Retain the logical session and idempotency ledger across a retry on the same family code.
// A different family starts a clean session.
export function hostBegin(family = null) {
  if (!host.sid || host.family !== family) Object.assign(host, { sid: 's' + Math.random().toString(36).slice(2, 10), family, n: 0, log: [], eids: [], eidSet: new Set() });
  Object.assign(host, { ready: false, q: 0, acc: 0 });
}

// Each guest event id is applied once, even if it arrives again after a reconnect.
function firstTime(e) {
  if (host.eidSet.has(e)) return false;
  host.eidSet.add(e); host.eids.push(e);
  if (host.eids.length > EIDS_MAX) host.eidSet.delete(host.eids.shift());
  return true;
}

export function hostOnOpen() { host.ready = false; }   // wait for the guest's hello before sending anything

export function hostOnMsg(m, s) {
  switch (m.t) {
    case 'hello':
      if (!versionsMatch(m, BUILD.version)) { s.pm.send({ t: 'bye', why: 'version', v: BUILD.version }); s.versionClash(m.v); return; }
      if (m.h) s.setPartner(m.h);
      s.pm.send({ t: 'welcome', p: PROTO, v: BUILD.version, sid: host.sid, bed: bedForWire() });
      if (m.sid === host.sid) for (const r of host.log) if (r.n > m.n) s.pm.send(r);   // replay what the guest missed
      host.ready = true; sendWorld(s); sendBed(s, true);
      return;
    case 'pose': s.setPartner(m.h); return;
    case 'hit':
      if (firstTime(m.e)) applyHit(m.id, m.d, 'guest', m.c);
      s.pm.send({ t: 'hitok', e: m.e, id: m.id });
      return;
    case 'heal':   // the guest ran out of time on the critical question: the boss gets all its life back
      if (firstTime(m.e)) { const b = findMon(m.id); if (b && b.boss) refillBoss(b); }
      s.pm.send({ t: 'hitok', e: m.e, id: m.id });
      return;
    case 'isl': islRequest(m.a, m.x, m.y); return;
    case 'bye': if (m.why === 'version') s.versionClash(m.v); return;
  }
}

// Called by kill() on the host. The guest is paid when it hit the monster or was fighting it.
export function hostKilled(info, s) {
  const p = s.partner;
  if (!(info.by || []).includes('guest') && !(p && p.b === info.id)) return;
  const n = ++host.n, msg = { t: 'reward', r: `${host.sid}-${n}`, n, i: { id: info.id, l: info.l, x: info.x, y: info.y, b: info.b, k: info.k, ...(info.a ? { a: info.a, g: info.g } : {}) } };
  host.log.push(msg); if (host.log.length > LOG_MAX) host.log.shift();
  if (host.ready) s.pm.send(msg);
}

// Bedtime goes to the guest on connect, at once when it changes (including the parent's extra time), and every 5 s.
function sendBed(s, force) {
  const b = bedForWire(), key = `${b.a}|${Math.round(b.ms / 30000)}|${Math.round(b.end / 30000)}`, now = performance.now();
  if (!force && key === host.bedKey && now - host.bedAt < 5000) return;
  host.bedKey = key; host.bedAt = now; s.pm.send({ t: 'bed', ...b });
}

function sendWorld(s) {
  s.pm.send({ t: 'snap', q: ++host.q, m: G.mons.slice(0, 40).map(m => [m.id, m.k, Math.round(m.x), Math.round(m.y), m.lvl, m.hp, m.max, m.boss ? 1 : 0, m.cr ?? 0]),
    im: (G.imons || []).slice(0, 40).map(m => [m.id, m.k, Math.round(m.x), Math.round(m.y), m.lvl, m.hp, m.max, m.boss ? 1 : 0, m.cr ?? 0, m.grp || '']) });
  s.pm.send({ t: 'pose', h: s.myPose() });
}

export function hostTick(dt, s) {
  if (!host.ready || !s.pm.connected) return;
  host.acc += dt; if (host.acc < SEND_EVERY) return; host.acc = 0;
  if(sagaWire.paired?.()){const now=performance.now();if(now-host.sagaPoseAt>=1000){host.sagaPoseAt=now;s.pm.sendRealtime({t:'pose',h:s.myPose()});}}else sendWorld(s); sendBed(s);
}

// Two-tablet combo (M4): both tablets answer right on the same monster within 5 seconds → that hit does 3× damage.
// The host times both hits; one combo per monster every 5 seconds.
export const COMBO_MS = 5000;
export function comboExtra(m, by, dmg, now = performance.now(), partnerOn = true) {
  if (!partnerOn || (by !== 'me' && by !== 'guest')) return 0;
  const last = m.lastHit || (m.lastHit = {}), other = by === 'me' ? 'guest' : 'me';
  last[by] = now;
  if (last[other] == null || now - last[other] > COMBO_MS || (m.comboAt && now - m.comboAt < COMBO_MS)) return 0;
  m.comboAt = now; return dmg * 2;
}

export function hostWire(s) {
  netLink.killed = info => hostKilled(info, s); netLink.hit = null; netLink.heal = null;
  netLink.combo = (m, by, dmg) => {
    const extra = comboExtra(m, by, dmg, performance.now(), s.pm.connected && host.ready);
    if (extra) { s.pm.send({ t: 'combo', id: m.id }); showCombo(m.id); }
    return extra;
  };
}

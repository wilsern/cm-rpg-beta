// Guest side (tablet B). It sends requests and draws what the host reports.
// A reward is paid only from the host's reward message (never from a local timer), each reward id at most once:
// the last 200 ids are kept in the save, so a reconnect or a replay cannot pay twice.
import {sagaWire} from '../saga/wire.js';
import { G } from '../app/game-state.js';
import { findMon, killHooks } from '../combat/combat-rules.js';
import { IKINDS, islNet } from '../world/island-mons.js';
import { BUILD } from '../app/build.js';
import { clamp } from '../app/util.js';
import { FW as W, FH as H } from '../world/map.js';   // monsters live in the forest
import { PROTO, versionsMatch } from './protocol.js';
import { netLink } from '../combat/combat-rules.js';
import { rewardKill } from '../combat/rewards.js';
import { save } from '../systems/save-manager.js';
import { setRemoteBed } from '../systems/bedtime.js';
import { bhud, showCombo } from '../ui/battle.js';

const SEND_EVERY = .1, RESEND_AFTER = 2000, SEEN_MAX = 200;
export const guest = { sid: null, ready: false, outbox: new Map(), k: 0, tag: Math.random().toString(36).slice(2, 7), acc: 0, foeGone: 0, sagaPoseAt: 0 };

export function guestOnOpen(s) {
  guest.ready = false; guest.helloT = 0;
  const ns = G.store.netSeen || {};
  s.pm.send({ t: 'hello', p: PROTO, v: BUILD.version, sid: ns.sid || null, n: ns.n || 0, h: s.myPose() });
}

function queue(msg) { guest.outbox.set(msg.e, { msg, at: 0 }); flush(); }
function flush(force) {
  if (!guest.ready || !guest.s?.pm.connected) return;
  const now = performance.now();
  for (const o of guest.outbox.values()) if (force || now - o.at > RESEND_AFTER) { o.at = now; guest.s.pm.send(o.msg); }
}
const eid = () => `${guest.tag}-${++guest.k}`;

export function guestWire(s) {
  guest.s = s;
  netLink.killed = null; netLink.combo = null;
  netLink.hit = (id, d, c) => queue({ t: 'hit', e: eid(), id, d, c: !!c });
  netLink.heal = id => queue({ t: 'heal', e: eid(), id });
  islNet.send = (a, x = 0, y = 0) => { if (guest.ready && s.pm.connected) s.pm.send({ t: 'isl', a, x: Math.round(x), y: Math.round(y) }); };
}

export function guestOnMsg(m, s) {
  switch (m.t) {
    case 'welcome': {
      if (!versionsMatch(m, BUILD.version)) { s.versionClash(m.v); return; }
      const st = G.store;
      if (!st.netSeen || st.netSeen.sid !== m.sid) { st.netSeen = { sid: m.sid, n: 0 }; save(); }
      if (guest.sid !== m.sid) { G.mons = []; G.imons = []; }     // a new host session: its world replaces ours
      guest.sid = m.sid; guest.ready = true; G.isHost = false;
      setRemoteBed(m.bed);
      flush(true);                               // resend unconfirmed hits with their original ids
      return;
    }
    case 'snap': if(!sagaWire.paired?.()){applySnap(m.m); applyISnap(m.im);} return;
    case 'pose': s.setPartner(m.h); return;
    case 'hitok': {
      guest.outbox.delete(m.e);
      const mon = findMon(m.id); if (mon) { mon.pending = null; mon.pendingCr = null; }
      return;
    }
    case 'reward': onReward(m); return;
    case 'bed': setRemoteBed(m); return;
    case 'combo': showCombo(m.id); return;
    case 'bye': if (m.why === 'version') s.versionClash(m.v); return;
  }
}

function onReward(m) {
  const st = G.store, seen = st.seen || (st.seen = []);
  if (st.netSeen && st.netSeen.sid === guest.sid) st.netSeen.n = Math.max(st.netSeen.n | 0, m.n);
  if (seen.includes(m.r)) { save(); return; }
  seen.push(m.r); if (seen.length > SEEN_MAX) seen.splice(0, seen.length - SEEN_MAX);
  G.mons = G.mons.filter(x => x.id !== m.i.id); G.imons = G.imons.filter(x => x.id !== m.i.id);
  save();
  rewardKill(m.i, !!(G.foe && G.foe.id === m.i.id));
  for (const f of killHooks) f(m.i);   // the island mission on this tablet (gates, the Guardian)
}

// V1's onWorld: take the host's monster list, keep drawn positions for smooth movement,
// and keep this tablet's not-yet-confirmed damage on the monster it is fighting.
function applySnap(list) {
  if (!guest.ready) return;
  const old = new Map(G.mons.map(m => [m.id, m]));
  G.mons = list.filter(a => !G.rewarded.has(a.id)).map(a => {
    const o = old.get(a.id) || { id: a.id, rx: a.x, ry: a.y, ph: Math.random() * 6, vx: 0, vy: 0, ct: 0 };
    Object.assign(o, { k: a.k, x: clamp(a.x, 0, W), y: clamp(a.y, 0, H), lvl: a.lvl, hp: a.hp, max: a.max, boss: a.boss });
    if (a.cr !== undefined && (o.pendingCr == null || a.cr <= o.pendingCr)) { o.cr = a.cr; o.pendingCr = null; }
    if (o.pending != null) o.hp = Math.min(o.hp, o.pending);
    return o;
  });
  if (G.foe) { const f = G.mons.find(m => m.id === G.foe.id); if (f) { G.foe = f; bhud(); } }
}

// Paradise Island's enemies from the host (same smoothing and pending damage as the forest's).
function applyISnap(list) {
  if (!guest.ready) return;
  const old = new Map(G.imons.map(m => [m.id, m]));
  G.imons = (list || []).filter(a => !G.rewarded.has(a.id)).map(a => {
    const o = old.get(a.id) || { id: a.id, rx: a.x, ry: a.y, ph: Math.random() * 6, vx: 0, vy: 0, ct: 0 };
    const K = IKINDS[a.k];
    Object.assign(o, { k: a.k, a: 'island', grp: a.grp, x: a.x, y: a.y, lvl: a.lvl, hp: a.hp, max: a.max, boss: a.boss, def: K.def, ub: !!K.ub });
    if (a.cr !== undefined && (o.pendingCr == null || a.cr <= o.pendingCr)) { o.cr = a.cr; o.pendingCr = null; }
    if (o.pending != null) o.hp = Math.min(o.hp, o.pending);
    return o;
  });
  if (G.foe && G.foe.a === 'island') { const f = G.imons.find(m => m.id === G.foe.id); if (f) { G.foe = f; bhud(); } }
}

export function guestTick(dt, s) {
  if (!s.pm.connected) return;
  if (!guest.ready) {   // no welcome yet: say hello again every 2 seconds (the first one may have been lost)
    guest.helloT = (guest.helloT || 0) + dt; if (guest.helloT > 2) { guest.helloT = 0; guestOnOpen(s); }
    return;
  }
  guest.acc += dt; if (guest.acc < SEND_EVERY) return; guest.acc = 0;
  if(!sagaWire.paired?.())s.pm.send({ t: 'pose', h: s.myPose() });else if(performance.now()-guest.sagaPoseAt>=1000){guest.sagaPoseAt=performance.now();s.pm.sendRealtime({t:'pose',h:s.myPose()});}
  flush();
}

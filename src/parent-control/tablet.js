// The tablet's side of the parent's phone. From the branch hybrid-parent-control (21 December 2026); new here: nothing happens and
// nobody is asked until a parent connects the tablet (pairTablet), and disconnect() ends it and takes every order of the phone away.
import { parentConfigured, tabletRequest } from './api.js';
import { boundedNumber, policyStatus, dayKey, nextBedtime } from './policy.js';
import { parentConfig } from './config.js';

const key = parentConfig.store;
let record = {};
try { record = JSON.parse(localStorage.getItem(key)) || {}; } catch { /* unavailable storage */ }
let snapshot = record.snapshot ?? null;
let wallAtSync = Number(record.wallAtSync) || 0;
let serverAtSync = Number(record.serverAtSync) || 0;
let monoAtSync = performance.now();
let elapsedAtStart = Math.max(0, Date.now() - wallAtSync);
let lastNow = Math.max(serverAtSync, record.lastNow ?? 0);
let lastPoll = -Infinity;
let polling = false;
let pairedState = snapshot ? 'offline' : 'unpaired';
let ledger = record.ledger ?? {};
let lastTick = performance.now();
let checkpoint = lastTick;
let running = false;
let current = null;
let modeKey = null;
let warned = null;
let handlers;
let durable = false;
let applied = false;

function estimatedNow() {
  const estimate = serverAtSync ? serverAtSync + elapsedAtStart + performance.now() - monoAtSync : Date.now();
  lastNow = Math.max(lastNow, estimate);
  return lastNow;
}

function persistRecord() {
  if (!record.secret && !record.pending) return true;   // not connected: nothing is kept
  try {
    localStorage.setItem(key, JSON.stringify({
      ...record, snapshot, wallAtSync, serverAtSync, lastNow, ledger
    }));
    return true;
  } catch { return false; }
}

function randomSecret() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), n => n.toString(16).padStart(2,'0')).join('');
}

// state: 'unpaired' (off), 'waiting' (the code is shown), 'expired' (nobody typed it), 'paired', 'offline' or 'revoked' (removed on
// the phone; then it is off as well)
export function tabletConnection() {
  return { configured: parentConfigured, state: pairedState, name: record.name ?? '', active: !!snapshot, seen: wallAtSync || null };
}
export const tabletSecret = () => record.secret ?? null;
export const isConnected = () => !!record.secret;

// Everything the phone has set is gone at once, also a lock. What the children have stays.
export const disconnect = () => disconnectAs('unpaired');
function disconnectAs(state) {
  record = {}; snapshot = null; ledger = {}; current = null; modeKey = null; warned = null; serverAtSync = 0; wallAtSync = 0; pairedState = state; running = false;
  try { localStorage.removeItem(key); } catch { /* unavailable storage */ }
  handlers?.release();
}

export async function pairTablet() {
  const secret = randomSecret();
  const result = await tabletRequest('pair', { secret });
  if (!result?.code || !result.expiresAt) throw new Error('Pairing did not return a code.');
  record = { ...record, pending: secret };
  if (!persistRecord()) {
    delete record.pending;
    throw new Error('Tablet storage is unavailable. Pairing was not saved.');
  }
  pairedState = 'waiting';
  lastPoll = -Infinity;
  return result;
}

function number(value, max) {
  return Math.floor(boundedNumber(value, 0, max));
}

function statusForServer() {
  const view = handlers?.summary() ?? {};
  return {
    world: view.world, hero: view.hero, playing: !!view.playing, restriction: current?.reason ?? view.restriction,
    level: number(view.level,9999), xp: number(view.xp,1000000), missions: number(view.missions,100),
    pets: number(view.pets,30), used: number(ledger[current?.key],86400), day: current?.key,
    nextBed: Math.floor(current?.nextBed ?? view.nextBed ?? 0) || null,
    learning: Object.fromEntries(['math','zh','ms','en'].map(id => {
      const values = view.learning?.[id] ?? [];
      return [id, [number(values[0],1000000), number(values[1],1000000)]];
    }))
  };
}

async function poll(force = false) {
  const secret = record.pending || record.secret;
  if (!parentConfigured || !secret || polling || (!force && performance.now() - lastPoll < (record.pending ? 3500 : 12000))) return;
  if (document.hidden || navigator.onLine === false) return;
  polling = true;
  lastPoll = performance.now();
  try {
    const sendingAck = !record.pending && snapshot && modeKey === snapshot.revision;
    const response = await tabletRequest('sync', {
      secret,
      ack: sendingAck ? snapshot.revision : null,
      outcome: sendingAck ? (applied ? 'applied' : 'failed') : null,
      status: statusForServer()
    });
    if (secret !== (record.pending || record.secret)) return;
    if (response?.state === 'busy') return;
    if (response?.state !== 'paired') {
      const answer = response?.state ?? 'offline';
      if (record.pending && answer === 'unknown') {   // nobody typed the code within five minutes
        delete record.pending; pairedState = record.secret ? 'paired' : 'expired'; if (record.secret) persistRecord(); else disconnectAs('expired');
      } else if (['revoked', 'unknown'].includes(answer) && !record.pending) disconnectAs('revoked');   // removed on the phone: the tablet is on its own again
      else pairedState = answer;
      return;
    }
    const received = response.snapshot;
    if (!Number.isSafeInteger(received?.revision) || received.revision < 0 || !Number.isFinite(response.now)) return;
    const newPair = !record.secret || record.pending === secret;
    if (!newPair && (record.id !== response.id || received.revision < (snapshot?.revision ?? 0))) return;
    serverAtSync = response.now;
    wallAtSync = Date.now();
    monoAtSync = performance.now();
    elapsedAtStart = 0;
    lastNow = serverAtSync;
    snapshot = received;
    record = { ...record, secret, id: response.id, name: response.name };
    delete record.pending;
    pairedState = 'paired';
    durable = persistRecord();
    tickParentControl();
  } catch {
    pairedState = 'offline';
  } finally { polling = false; }
}

// What the phone says about the evening: its own timetable (or null: then the one of the tablet counts), and until when bedtime is
// put off. `extra`: put off on the tablet itself.
export function phoneBed(extra = 0) {
  if (!snapshot) return null;
  const until = Math.max(snapshot.family?.bedUntil ?? 0, snapshot.device?.bedUntil ?? 0, extra), schedule = snapshot.family?.bed ?? null, now = estimatedNow();
  return { schedule, until, night: schedule ? nextBedtime(schedule, now, until) : null, now };
}
// The learning and World 2 settings of the phone, when they have changed since the tablet took them over last time.
function takeSettings() {
  const f = snapshot.family ?? {}, d = snapshot.device ?? {}, want = JSON.stringify([f.learning ?? d.learning ?? null, f.world2RunAway ?? d.world2RunAway ?? null]);
  if (want === (record.settings ?? '[null,null]')) return true;
  if (!handlers.settings(...JSON.parse(want))) return false;
  record = { ...record, settings: want }; return true;
}

// When a stop of the phone is over, as far as it is known: the morning, or the next day for the playing time. A lock has no end.
function endOf(now) {
  if (current.reason === 'bedtime') { const bed = nextBedtime(snapshot.family?.bed, now, Math.max(snapshot.family?.bedUntil ?? 0, snapshot.device?.bedUntil ?? 0)), sleep = Math.max(snapshot.family?.sleepUntil ?? 0, snapshot.device?.sleepUntil ?? 0); return Math.max(sleep > now ? sleep : 0, bed?.active ? bed.endAt : 0); }
  return 0;
}

export function tickParentControl() {
  if (!handlers) return false;
  const mono = performance.now();
  const elapsed = mono - lastTick;
  lastTick = mono;
  if (!snapshot) return false;
  const now = estimatedNow();
  const today = dayKey(now, snapshot.family?.play?.reset ?? 0);
  const isActive = !document.hidden && handlers.active();
  // Paused tabs, bedtime, menus and suspended/reopened sessions contribute no time.
  if (running && isActive && elapsed <= 2500 && current?.key === today) {
    ledger[today] = Math.min(86400, (ledger[today] ?? 0) + elapsed / 1000);
  }
  current = policyStatus({ ...snapshot, device: { ...snapshot.device, bedUntil: Math.max(snapshot.device?.bedUntil ?? 0, handlers.extra?.() ?? 0) } }, now, ledger[today] ?? 0);
  running = isActive && !current.reason;
  const newlyApplied = modeKey !== snapshot.revision; const taken = takeSettings();
  if (newlyApplied || mono - checkpoint >= 7000) {
    const retainedDates = Object.keys(ledger).sort().slice(-4);
    ledger = Object.fromEntries(retainedDates.map(date => [date, ledger[date]]));
    durable = persistRecord();
    checkpoint = mono;
  }
  applied = durable && taken;
  if (current.reason) {
    applied = handlers.restrict(current.reason, endOf(now)) && applied;
  } else {
    handlers.release();
    const warning = current.remaining !== null && current.remaining <= 300 ? 'playtime'
      : current.bedWarning && current.nextBed && current.nextBed - now <= 300000 ? 'bedtime' : null;
    const warningKey = warning ? today + ':' + warning : null;
    if (warningKey && warned !== warningKey) handlers.warn(warning);
    warned = warningKey;
  }
  modeKey = snapshot.revision;
  return !!current.reason;
}

export function startParentControl(callbacks) {
  handlers = callbacks;
  if (!parentConfigured) return;
  tickParentControl();
  const sync = () => { if (!document.hidden) { tickParentControl(); void poll(true); } };
  addEventListener('online', sync);
  addEventListener('pagehide', () => { running = false; persistRecord(); });
  document.addEventListener('visibilitychange', () => {
    running = false;
    lastTick = performance.now();
    if (document.hidden) persistRecord(); else sync();
  });
  void poll();
  setInterval(() => void poll(), 3000);
}

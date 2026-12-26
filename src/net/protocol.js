import {cleanSagaMessage} from '../saga/wire.js';
import {cleanW3Message} from '../world3/net/wire.js';
// Two-tablet protocol (plan section 4). Tablet A hosts and owns the world; tablet B joins and controls only its hero.
// Every message from the other tablet goes through clean() before use: unknown types and bad fields are dropped.
import { clamp } from '../app/util.js';
import { FW, FH } from '../world/map.js';
import { cleanWear } from '../characters/outfits.js';
const W = 2400, H = 1600;   // big enough for both areas (heroes); monsters use the forest size

export const PROTO = 3;   // 2 = M4: demon king's critical count, pet and round in poses, combo message
                          // 3 = Paradise Island: area in poses, island enemies in snapshots, island requests, area in rewards

// Family code: 8 characters without look-alikes (no 0/O, 1/I/L), set once in the Parent Panel on both tablets.
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const validCode = c => typeof c === 'string' && /^[ABCDEFGHJKMNPQRSTUVWXYZ2-9]{8}$/.test(c);
export const normCode = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
export function newFamilyCode(rand = Math.random) {
  let s = ''; for (let i = 0; i < 8; i++) s += CODE_CHARS[Math.floor(rand() * CODE_CHARS.length)]; return s;
}
export const PEER_APP = 'cmrpg-beta';
export const guestPrefix = code => `${PEER_APP}-${code.toLowerCase()}-guest-`;
export const hostId = code => `${PEER_APP}-${code.toLowerCase()}-host`;
// Guests get a fresh id on every try, so a half-closed earlier connection can never block a reconnect.
export const guestId = code => `${guestPrefix(code)}${Math.random().toString(36).slice(2, 8)}`;

const MON_KINDS = ['slime', 'mush', 'bat', 'ghost', 'demon'];
const ISL_KINDS = ['bslime', 'ccrab', 'goblin', 'rockg', 'cbat', 'cguard'];
const ISL_GRPS = ['', 'lagoon', 'rock', 'wave', 'boss', 'tutor'];
const DIRS = ['front', 'front45', 'back', 'side', 'back45'];
const CHARS = ['luna', 'mimi', 'coco'];
const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
const id = v => (typeof v === 'string' && /^[A-Za-z0-9:_-]{1,40}$/.test(v) ? v : null);
const num = (v, lo, hi) => clamp(Number.isFinite(+v) ? +v : 0, lo, hi);
const int = (v, lo, hi) => clamp(Math.round(num(v, lo, hi)), lo, hi);

// The shared room only accepts a bounded session token, turn and pick.
// No rewards, player data or executable content are carried over this channel.
export function cleanRoomTrial(a){
 if(!a||typeof a!=='object'||!id(a.id)||!Number.isInteger(a.step)||a.step<0||a.step>10)return null;
 return {id:a.id,step:a.step,pick:Number.isInteger(a.pick)&&a.pick>=0&&a.pick<=2?a.pick:null,claimed:a.claimed===true};
}
export function cleanPose(h) {
  if (!h || typeof h !== 'object' || !Number.isFinite(+h.x) || !Number.isFinite(+h.y)) return null;
  return {
    x: num(h.x, 0, h.a==='world2'?2600:W), y: num(h.y, 0, h.a==='world2'?1800:H), f: h.f < 0 ? -1 : 1, d: DIRS.includes(h.d) ? h.d : 'front', w: !!h.w,
    b: id(h.b), n: str(h.n, 12) || '?', c: /^#[0-9a-f]{6}$/i.test(h.c) ? h.c : '#888888',
    ch: CHARS.includes(h.ch) ? h.ch : 'luna', wr: cleanWear(h.wr), l: int(h.l, 1, 99), s: int(h.s, 1, 99), p: !!h.p, pt: !!h.pt, r: int(h.r, 1, 99),
    a: ['island','world2'].includes(h.a) ? h.a : 'forest', roomTrial: h.a==='world2'&&h.p===true?cleanRoomTrial(h.roomTrial):null, guardianLife: Number.isInteger(h.guardianLife)&&h.guardianLife>=1&&h.guardianLife<=5?h.guardianLife:null, guardianShield: Number.isInteger(h.guardianShield)&&h.guardianShield>=0&&h.guardianShield<=2?h.guardianShield:null, guardianId: id(h.guardianId), guardianHP: Number.isInteger(h.guardianHP)&&h.guardianHP>=0&&h.guardianHP<=100?h.guardianHP:null, guardianPet: ['leaf','aqua','flame','frost','griffin','unicorn'].includes(h.guardianPet)?h.guardianPet:null, guardian: Number.isInteger(h.guardian)&&h.guardian>=0&&h.guardian<=5?h.guardian:null, comboPet: ['leaf','aqua','flame','frost','griffin','unicorn'].includes(h.comboPet)?h.comboPet:null, rescue: h.rescue===true, gate: h.gate===true, race: Number.isInteger(h.race)&&h.race>=0&&h.race<=5?h.race:null   // island step I1: which area the hero is in
  };
}
function cleanMon(a) {
  if (!Array.isArray(a)) return null;
  const [mid, k, x, y, l, hp, mx, b, cr] = a;
  if (!id(mid) || !MON_KINDS.includes(k)) return null;
  const o = { id: mid, k, x: num(x, 0, FW), y: num(y, 0, FH), lvl: int(l, 1, 99), hp: int(hp, 0, 999), max: int(mx, 1, 999), boss: !!b };
  if (k === 'demon') o.cr = int(cr, 0, 3);
  return o;
}
// Paradise Island's enemies: [id, kind, x, y, level, life, max, boss, crits left, group]
function cleanIMon(a) {
  if (!Array.isArray(a)) return null;
  const [mid, k, x, y, l, hp, mx, b, cr, g] = a;
  if (!id(mid) || !ISL_KINDS.includes(k)) return null;
  const o = { id: mid, k, a: 'island', x: num(x, 0, W), y: num(y, 0, H), lvl: int(l, 1, 99), hp: int(hp, 0, 999), max: int(mx, 1, 999), boss: !!b, grp: ISL_GRPS.includes(g) ? g : '' };
  if (k === 'cguard') o.cr = int(cr, 0, 3);
  return o;
}
function cleanInfo(i) {
  if (!i || typeof i !== 'object' || !id(i.id)) return null;
  const isl = i.a === 'island';
  return { id: i.id, l: int(i.l, 1, 99), x: num(i.x, 0, isl ? W : FW), y: num(i.y, 0, isl ? H : FH), b: i.b ? 1 : 0,
    k: (isl ? ISL_KINDS : MON_KINDS).includes(i.k) ? i.k : (isl ? 'bslime' : 'slime'), ...(isl ? { a: 'island', g: ISL_GRPS.includes(i.g) ? i.g : '' } : {}) };
}
const cleanBed = b => (b && typeof b === 'object' ? { a: !!b.a, ms: num(b.ms, -864e5, 864e5), end: num(b.end, 0, 864e5), wk: /^([01]\d|2[0-3]):[0-5]\d$/.test(b.wk) ? b.wk : '' } : null);

// Returns a safe copy of the message, or null to drop it.
export function clean(m) {
  if (!m || typeof m !== 'object' || typeof m.t !== 'string') return null;
  if(m.t.startsWith('saga-'))return cleanSagaMessage(m);
  if(m.t.startsWith('w3-'))return cleanW3Message(m);
  switch (m.t) {
    case 'hello': return { t: 'hello', p: int(m.p, 0, 999), v: str(m.v, 40), sid: id(m.sid), n: int(m.n, 0, 1e9), h: cleanPose(m.h) };
    case 'welcome': return { t: 'welcome', p: int(m.p, 0, 999), v: str(m.v, 40), sid: id(m.sid), bed: cleanBed(m.bed) };
    case 'bye': return { t: 'bye', why: ['version', 'replaced', 'leave'].includes(m.why) ? m.why : 'leave', v: str(m.v, 40) };
    case 'pose': { const h = cleanPose(m.h); return h ? { t: 'pose', h } : null; }
    case 'snap': return Array.isArray(m.m) ? { t: 'snap', q: int(m.q, 0, 1e9), m: m.m.slice(0, 40).map(cleanMon).filter(Boolean), im: Array.isArray(m.im) ? m.im.slice(0, 40).map(cleanIMon).filter(Boolean) : [] } : null;
    // the guest asks the host for island enemies its own mission needs: Captain Crab's Beach Slime, the lagoon crabs, the cave waves
    case 'isl': return ['tutor', 'lagoon', 'waves', 'rock-clear'].includes(m.a) ? { t: 'isl', a: m.a, x: num(m.x, 0, W), y: num(m.y, 0, H) } : null;
    case 'hit': return id(m.e) && id(m.id) ? { t: 'hit', e: m.e, id: m.id, d: int(m.d, 1, 72), c: !!m.c } : null;
    case 'combo': return id(m.id) ? { t: 'combo', id: m.id } : null;
    case 'hitok': return id(m.e) ? { t: 'hitok', e: m.e, id: id(m.id) } : null;
    case 'heal': return id(m.e) && id(m.id) ? { t: 'heal', e: m.e, id: m.id } : null;
    case 'reward': { const i = cleanInfo(m.i); return i && id(m.r) ? { t: 'reward', r: m.r, n: int(m.n, 0, 1e9), i } : null; }
    case 'bed': { const b = cleanBed(m); return b ? { t: 'bed', ...b } : null; }
    case 'ping': case 'pong': return { t: m.t, k: int(m.k, 0, 1e9) };
    default: return null;
  }
}

// Same protocol number and same game version, or the tablets refuse to play together.
export const versionsMatch = (m, build) => m.p === PROTO && m.v === build;

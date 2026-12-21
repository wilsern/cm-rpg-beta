// Combat numbers and the host-side hit/kill rules from V1.
// The host applies every hit. A guest's hits travel to the host over PeerJS (netLink, set by the net modules).
// M4: class life bonus, weapon level in attack, the demon king's three critical questions, the two-tablet combo.
import { G, burst } from '../app/game-state.js';
import { clamp } from '../app/util.js';
import { rewardKill } from './rewards.js';
import { clsOf } from '../characters/classes.js';
import { wBonus } from './weapons.js';
import { DEMON_CRITS } from '../world/stages.js';
import { charm } from '../world/mission.js';

export const maxHp = p => 4 + p.lvl + clsOf(p).hp;
export const atk = p => 1 + (p.eq.weapon ? p.eq.weapon.p + wBonus(p.eq.weapon) : 0);
export const def = p => ['helm', 'armor', 'shield'].reduce((s, k) => s + (p.eq[k] ? p.eq[k].p : 0), 0) + charm(p);   // + the island's Crystal Charm
export const block = p => Math.min(.6, def(p) * .07);
export const need = p => 5 * p.lvl;                       // XP to next level
export const stageNeed = p => Math.min(9, 3 + p.stage * 2); // monsters before the trial opens

// hit: the guest's hits to the host; heal: critical time-out; killed: host pays the guest;
// combo(m, by, dmg) on the host returns extra damage when both tablets hit the same monster within 5 s.
export const netLink = { hit: null, heal: null, killed: null, combo: null };

// What a hit does to a monster (used by the host, and by the guest to show its hit at once).
// A boss cannot drop below 1 life except from a critical question; the demon king needs three of those.
export function hitResult(m, dmg, crit) {
  if (crit) {
    if ((m.k === 'demon' || m.k === 'cguard') && (m.cr ?? DEMON_CRITS) > 1) { m.cr = (m.cr ?? DEMON_CRITS) - 1; m.hp = 1; return 'crit-more'; }   // the demon king and the Crystal Guardian need three
    m.cr = 0; m.hp = 0; return 'dead';
  }
  m.hp = m.boss ? Math.max(1, m.hp - dmg) : Math.max(0, m.hp - dmg);
  return m.hp <= 0 ? 'dead' : 'hit';
}

// This tablet's hero hits monster m. Host: applied now. Guest: shown at once, then the host decides.
export function strike(m, d, crit) {
  if (G.isHost || !netLink.hit) return applyHit(m.id, d, 'me', crit);
  const dmg = clamp(d | 0, 1, 72);
  hitResult(m, crit ? dmg : armour(m, dmg), crit); m.pending = m.hp; m.flash = .3; if (m.k === 'demon') m.pendingCr = m.cr;
  netLink.hit(m.id, dmg, crit);
}
// Critical-question time-out: the boss gets all its life back (on the host too), and the demon king its three questions.
export function refillBoss(m) { m.hp = m.max; m.pending = null; if (m.k === 'demon' || m.k === 'cguard') m.cr = DEMON_CRITS; if (!G.isHost) netLink.heal?.(m.id); }
// Island step I3: some enemies have defence (each hit does that much less, never below 1).
export const armour = (m, dmg) => Math.max(1, dmg - (m.def | 0));
// Monsters of both areas: the forest's (G.mons) and Paradise Island's (G.imons).
export const findMon = id => G.mons.find(x => x.id === id) || (G.imons || []).find(x => x.id === id);
const dropMon = id => { G.mons = G.mons.filter(x => x.id !== id); if (G.imons) G.imons = G.imons.filter(x => x.id !== id); };
// Called after any monster is beaten (the island mission listens here).
export const killHooks = [];

export function applyHit(id, d, by, crit) {
  const m = findMon(id); if (!m) return;
  let dmg = clamp(d | 0, 1, 72); if (!crit) dmg = armour(m, dmg);
  if (!crit && netLink.combo) dmg += netLink.combo(m, by, dmg);
  (m.hitters || (m.hitters = new Set())).add(by); m.flash = .3;
  if (hitResult(m, dmg, crit) === 'dead') kill(m);
}

export function kill(m) {
  dropMon(m.id);
  if (m.boss && m.a !== 'island') G.bossT = 40;
  const info = { id: m.id, l: m.lvl, x: Math.round(m.x), y: Math.round(m.y), b: m.boss ? 1 : 0, k: m.k, by: [...(m.hitters || [])], ...(m.a ? { a: m.a, g: m.grp || '' } : {}) };
  netLink.killed?.(info);
  onDead(info);
}

export function onDead(info) {
  if (!info || typeof info.id !== 'string') return;
  dropMon(info.id);
  for (const f of killHooks) f(info);
  burst(+info.x || 0, (+info.y || 0) - 20, info.b ? 60 : 24, info.b ? '#ff8a3a' : '#c8a0ff', info.b ? 180 : 90, .9, 3);
  if (G.foe && G.foe.id === info.id) rewardKill(info, true);
  else if (Array.isArray(info.by) && info.by.includes('me')) rewardKill(info, false);
}

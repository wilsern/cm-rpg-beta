import { cleanSaga } from '../saga/chapters.js';
// Repairs and upgrades any save shape we know: V1 (小勇士大冒险 artifact, localStorage key xiaoyongshi-rpg-v1)
// and V2. Based on V1's fix(): missing fields get defaults, unknown colours reset, only two hero slots kept.
import { COLORS, newPlayer, CHARACTERS, defaultChar } from '../characters/character-data.js';
import zh from '../i18n/zh.js';
import { cleanBed, BED_DEF } from './bedtime-rules.js';
import { cleanNotices } from './notices.js';
import { validCode } from '../net/protocol.js';
import { cleanCards, petReady, PET_ID, cleanSanctuary } from './cards.js';
import { STAGE_COUNT } from '../world/stages.js';
import { POWER_MAX } from '../characters/classes.js';
import { cleanWear } from '../characters/outfits.js';
import { WEAPON_MAX } from '../combat/weapons.js';

import { cleanIsl } from '../world/mission.js';
import { cleanWorld2, world2Unlocked } from '../world/world2-mission.js';
export const SAVE_VERSION = 2;
export const DEFSET = { music: true, musicVol: 'mid', musicHost: true, world2RunAway: false, openChapters: false, max: 20, subj: { math: true, zh: true, ms: true, en: true }, rotate: false, read: true, bright: 'mid', time: 20, lang: 'zh', pin: null, renderer: 'canvas',
  family: null, peer: null, netRole: 'solo', bed: { ...BED_DEF }, bedExtra: 0, notify: false,   // M2: two tablets, bedtime, notifications
  gfx: 'auto', gfxRec: null, controls: 'tap',   // M3: 3D quality profile (and the measured recommendation), joystick
  comp: true };   // island step I3: companions in single-player
const BASES = { weapon: zh['item.weapon'], helm: zh['item.helm'], armor: zh['item.armor'], shield: zh['item.shield'] };
const PRE = zh['rar.pre'];

// V1 items only stored a Chinese name ("闪亮铁剑"); find its base so it can be shown in any language.
function fixItem(it) {
  if (!it || typeof it !== 'object' || !BASES[it.s]) return null;
  const r = Math.max(0, Math.min(3, it.r | 0)), p = Math.max(1, it.p | 0);
  let b = Number.isInteger(it.b) ? it.b : -1;
  if (b < 0 || b >= BASES[it.s].length) {
    const name = String(it.name || '');
    b = BASES[it.s].map((w, i) => [w, i]).sort((x, y) => y[0].length - x[0].length).find(([w]) => name.endsWith(w))?.[1] ?? 0;
  }
  const out = { id: String(it.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 7)), s: it.s, r, p, b,
    name: String(it.name || PRE[r] + BASES[it.s][b]), price: Math.max(1, it.price | 0 || 2 + p * 2 + r * 2) };
  if(it.s==='weapon'&&r===3&&['luna','mimi','coco'].includes(it.legend))out.legend=it.legend;
  if (it.s === 'weapon' && (it.lv | 0) > 1) out.lv = Math.min(WEAPON_MAX, it.lv | 0);   // M4 weapon level
  return out;
}

export function fix(d) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.players) || d.players.length < 2) return null;
  const s = Object.assign(structuredClone(DEFSET), d.settings || {});
  s.subj = Object.assign({ math: true, zh: true, ms: true, en: true }, s.subj || {});
  if (!['zh', 'ms', 'en'].includes(s.lang)) s.lang = 'zh';
  s.world2RunAway = s.world2RunAway === true;
  s.openChapters = s.openChapters === true;   // beta test switch; the live game ignores it (saga/test-play.js)
  s.comp = s.comp !== false;
  s.music = s.music !== false; s.musicHost = s.musicHost !== false; if (!['low', 'mid', 'high'].includes(s.musicVol)) s.musicVol = 'mid';
  if (![10, 20, 50, 100].includes(+s.max)) s.max = 20;
  if (![0, 10, 15, 20, 30].includes(+s.time)) s.time = 20;
  if (!['dark', 'mid', 'bright'].includes(s.bright)) s.bright = 'mid';
  if (!validCode(s.family)) s.family = null;
  s.peer = typeof s.peer === 'string' && /^[\w.:/-]{3,80}$/.test(s.peer) ? s.peer : null;
  if (!['solo', 'host', 'guest'].includes(s.netRole)) s.netRole = 'solo';
  s.bed = cleanBed(s.bed); s.bedExtra = Math.max(0, +s.bedExtra || 0); s.notify = !!s.notify;
  if (!['canvas', 'three'].includes(s.renderer)) s.renderer = 'canvas';
  if (!['auto', 'low', 'medium', 'high'].includes(s.gfx)) s.gfx = 'auto';
  if (!['low', 'medium', 'high'].includes(s.gfxRec)) s.gfxRec = null;
  if (!['tap', 'stick'].includes(s.controls)) s.controls = 'tap';
  const players = d.players.slice(0, 2).map((p, i) => {
    const hadChar = !!(p && CHARACTERS[p.char]);
    const n = Object.assign(newPlayer('小勇士 ' + (i + 1), COLORS[i], defaultChar(i)), p && typeof p === 'object' ? p : {});
    n.name = String(n.name || '小勇士 ' + (i + 1)).slice(0, 10);
    n.eq = Object.assign({ weapon: null, helm: null, armor: null, shield: null }, n.eq || {});
    for (const k of Object.keys(n.eq)) { n.eq[k] = n.eq[k] ? fixItem(n.eq[k]) : null; if (n.eq[k] && n.eq[k].s !== k) n.eq[k] = null; }
    n.stats = Object.assign({ math: [0, 0], zh: [0, 0], ms: [0, 0], en: [0, 0] }, n.stats || {});
    n.bag = Array.isArray(n.bag) ? n.bag.map(fixItem).filter(Boolean).slice(0, 12) : [];
    if (!COLORS.includes(n.color)) n.color = COLORS[i];
    if (!hadChar) { n.char = defaultChar(i); n.color = CHARACTERS[n.char].color; }   // V1 heroes get Luna / Mimi
    n.wear = cleanWear(n.wear);   // the clothes; older saves have none
    for (const k of ['lvl', 'stage']) n[k] = Math.max(1, n[k] | 0);
    for (const k of ['xp', 'gold', 'potions', 'kills', 'bosses', 'skills', 'streak']) n[k] = Math.max(0, n[k] | 0);
    n.hp = Math.max(0, n.hp | 0); n.seal = !!n.seal;
    // M4: five stages (anyone past stage 5 from the endless V1/M1 stages continues at stage 5), rounds, power, cards, pet
    if (n.stage > STAGE_COUNT) { n.stage = STAGE_COUNT; n.skills = Math.min(n.skills, 9); }
    n.round = Math.max(1, n.round | 0); n.power = Math.min(POWER_MAX, Math.max(0, n.power | 0));
    n.cards = cleanCards(n.cards); n.pet = n.pet === PET_ID && petReady(n) ? PET_ID : null;
    n.isl = cleanIsl(n.isl);   // island mission progress (step I2); old saves start the island at step 1
    n.sanctuary = cleanSanctuary(n.sanctuary);
    n.saga = cleanSaga(n.saga);
    n.w2 = cleanWorld2(n.w2); // World 2 progress is independent per child and migrates safely from older saves
    n.area = n.area === 'world2' && world2Unlocked(n) ? 'world2' : n.area === 'island' && (n.round > 1 || n.stage >= 2) ? 'island' : 'forest';   // preserve World 2 when the build permits access
    return n;
  });
  const seen = Array.isArray(d.seen) ? d.seen.filter(x => typeof x === 'string' && x.length < 40).slice(-200) : [];
  const ns = d.netSeen && typeof d.netSeen.sid === 'string' ? { sid: d.netSeen.sid.slice(0, 40), n: Math.max(0, d.netSeen.n | 0) } : null;
  return { ver: SAVE_VERSION, players, settings: s, cur: d.cur === 1 ? 1 : 0, from: d.ver === SAVE_VERSION ? (d.from || 'v2') : 'v1',
    notices: cleanNotices(d.notices), seen, netSeen: ns };
}

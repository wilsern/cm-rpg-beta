// What happens as a hero walks about Paradise Island (plan step I2): place names and locks, talking to people,
// the crystal shrines, the cave door and the Guardian, Pip's shells and treasure, the healing well and the shop.
// Called once per frame by world/update.js while the hero is on the island; no listeners, no loops of its own.
import { G, P, burst, float } from '../app/game-state.js';
import { t } from '../i18n/index.js';
import { maxHp } from '../combat/combat-rules.js';
import { save } from '../systems/save-manager.js';
import { beep } from '../systems/audio.js';
import { hud } from '../ui/hud.js';
import { openShop } from '../ui/shop.js';
import { openTalk, openIslandTrial, progress, payOut, openComplete } from '../ui/island-ui.js';
import { NPCS, SHRINES, CAVEDOOR, WELL, ISHOP, SHELLS, DIG, TABLET, TILES, TILE_R, gate, placeOf, inSky } from './island.js';
import { killHooks } from '../combat/combat-rules.js';
import { tutorialSlime, startWaves, resetWaves, groupLeft, islNet } from './island-mons.js';
import { puzzle, newRound, step } from './ruins-puzzle.js';
import { speak } from '../systems/voice.js';
import { SHELL_N, isl, objective, done, fragCount, visit, placeOpen, lockHint, ladderOpen, bayOpen, pickShell, claimSide } from './mission.js';

let hintT = -9;
export const syncGates = (p = P()) => { gate.ladder = ladderOpen(p); gate.ruins = isl(p).gates.includes('ruins'); };
const addGate = (p, g) => { const s = isl(p); if (s.gates.includes(g)) return false; s.gates.push(g); save(); return true; };

// What beating an island enemy means for the mission (both kinds of battle end here).
killHooks.push(info => {
  // Saved objectives must settle even when the guest is in a menu or reconnecting.
  if (info.a !== 'island') return;
  const p = P(), o = objective(p);
  if (o === 'arrive' && info.k === 'bslime' && isl(p).gates.includes('crab')) setTimeout(() => progress('arrive'), 1600);
  if (info.g === 'lagoon' && !groupLeft('lagoon') && addGate(p, 'lagoon')) float(G.hero.x, G.hero.y - 140, t('isl.lagoonClear'), '#bfeaff');
  if (info.g === 'rock' && !groupLeft('rock')) {
    if (G.isHost) G.islandRockCleared = true;
    else if (islNet.send) islNet.send('rock-clear');
    if (addGate(p, 'rockg') && G.playing) float(G.hero.x, G.hero.y - 140, t('isl.tabletWake'), '#e8c8ff');
  }
  if (info.k === 'cguard' && o === 'guardian') setTimeout(() => { if (progress('guardian')) { resetWaves(); say(t('guard.calm'), '#ffb0d8'); } }, 1800);
});
const near = (o, r) => Math.hypot(G.hero.x - o.x, G.hero.y - o.y) < r;
const say = (txt, col = '#ffe9a0') => float(G.hero.x, G.hero.y - 110, txt, col);

function talkTo(id) {
  const p = P(), o = objective(p), s = isl(p);
  if (id === 'crab') {
    if (o !== 'arrive') return openTalk('crab', ['crab.idle']);
    if (s.gates.includes('crab')) { tutorialSlime(); return openTalk('crab', ['crab.slime']); }
    return openTalk('crab', ['crab.1', 'crab.2', 'crab.3', 'crab.slime'], () => { addGate(p, 'crab'); tutorialSlime(); });   // then a first easy battle
  }
  if (id === 'elder') {
    if (o === 'arrive') return openTalk('elder', ['elder.early']);
    if (o === 'elder') return openTalk('elder', ['elder.1', 'elder.2', 'elder.3', 'elder.4'], () => progress('elder'));
    if (o === 'home') return openTalk('elder', ['elder.end.1', 'elder.end.2'], () => { if (progress('home')) setTimeout(openComplete, 300); });
    if (o === 'frag1' || o === 'frag2' || o === 'frag3') return openTalk('elder', ['elder.hint.' + o]);
    if (o === 'cave' || o === 'guardian') return openTalk('elder', ['elder.hint.cave']);
    return openTalk('elder', ['elder.after']);
  }
  if (id === 'pip') {
    if (!bayOpen(p)) return openTalk('pip', ['pip.early']);
    if (!s.talked.includes('pip')) return openTalk('pip', ['pip.ask'], () => { if (!s.talked.includes('pip')) s.talked.push('pip'); save(); });
    if (s.shells.length < SHELL_N) return openTalk('pip', ['pip.more'], null, { n: s.shells.length });
    if (!done(p, 'shells')) return openTalk('pip', ['pip.thanks'], () => { payOut(claimSide(p, 'shells')); save(); });
    return openTalk('pip', [done(p, 'treasure') ? 'pip.after' : 'pip.dig']);
  }
}
// The fragments (step I3): behind the waterfall once the three crabs are beaten; on Sky Cliff across the floating
// stones; in the ruins' courtyard once the tile puzzle opens the door. Reaching it is the challenge.
function shrine(sh) {
  const p = P();
  if (done(p, sh.id)) return say(t('shrine.got'));
  if (objective(p) !== sh.id) return say(t(lockHint(sh.place) || 'isl.lock.elder'), '#ffd0a0');
  if (sh.id === 'frag1' && !isl(p).gates.includes('lagoon')) return say(t('isl.crabsFirst'), '#ffd0a0');
  if (progress(sh.id)) { burst(sh.x, sh.y - 60, 70, '#e8c8ff', 200, 1.1, 3); say(t('shrine.done', { n: sh.id.slice(-1), c: fragCount(p) }), '#e8c8ff'); syncGates(p); }
}
// The ruins: the tablet wakes once the Rock Guardians are beaten; three rounds of word tiles open the door.
function ruins(p) {
  const s = isl(p);
  if (!s.gates.includes('rockg') || s.gates.includes('ruins') || !done(p, 'frag2')) return;
  const z = puzzle(p), h = G.hero;
  if (!z.round && near(TABLET, 260)) { newRound(p); sayWord(z); }
  const i = TILES.findIndex(tl => Math.hypot(h.x - tl.x, h.y - tl.y) < TILE_R);
  const k = i >= 0 ? 'tile' + i : null;
  if (k === h.tileK) return; h.tileK = k; if (i < 0) return;
  const r = step(p, i);
  if (r === 'wrong') { beep(220, .15); say(t('isl.tileWrong'), '#ffb0a0'); }
  else if (r === 'right') { beep(784, .1); beep(988, .12, .1); say(t('isl.tileRight', { n: z.round - 1 }), '#9fe38a'); sayWord(z); }
  else if (r === 'solved') { addGate(p, 'ruins'); syncGates(p); beep(784, .1); beep(1046, .2, .12); burst(1900, 230, 90, '#e8c8ff', 220, 1.2, 4); say(t('isl.doorOpen'), '#e8c8ff'); }
}
const VOICE = { zh: 'zh-CN', ms: 'ms-MY', en: 'en-US' };
function sayWord(z) { if (G.store.settings.read && z.word) speak({ say: z.word, lang: VOICE[z.from] }); }
function door() {
  const p = P(), o = objective(p);
  if (!done(p, 'cave')) {
    if (o !== 'cave') return say(t('door.locked'), '#e8c8ff');
    if (progress('cave')) { burst(CAVEDOOR.x + 60, CAVEDOOR.y - 40, 90, '#d8b8ff', 220, 1.2, 4); openTalk('guardian', ['door.lead']); }
    return;
  }
  if (o === 'guardian') { if (startWaves()) openTalk('guardian', ['guard.lead']); return; }   // three waves, then the Crystal Guardian himself
  say(t('guard.wait'));
}
function dig() {
  const p = P();
  openIslandTrial({ title: t('dig.title'), lead: t('dig.lead'), n: 1, onWin: () => { const pay = claimSide(p, 'treasure'); if (pay) { payOut(pay); say(t('dig.got'), '#ffe066'); burst(DIG.x, DIG.y - 20, 80, '#ffd040', 200, 1.2, 4); save(); } } });
}

// Returns true when it opened a dialog (the caller then stops for this frame).
export function islandTick(dt) {
  const p = P(), hero = G.hero; syncGates(p);
  // places: a name banner, a visit, or the reason it is still locked
  const pl = placeOf(hero.x, hero.y);
  if (pl && pl.id !== hero.place) {
    if (placeOpen(p, pl.id)) { if (visit(p, pl.id)) save(); if (G.T - (hero.placeT || -9) > 1.5) { hero.placeT = G.T; float(hero.x, hero.y - 110, t('place.' + pl.id), '#ffe9a0'); } }
    else if (G.T - hintT > 2.5) { hintT = G.T; float(hero.x, hero.y - 110, `${t('place.' + pl.id)} · ${t(lockHint(pl.id))}`, '#ffd0a0'); }
  }
  hero.place = pl ? pl.id : null;
  // touching things opens them once per approach
  let k = null;
  for (const n of NPCS) if (near({ x: n.x, y: n.y + 22 }, 56)) k = 'npc:' + n.id;
  for (const sh of SHRINES) if (near(sh, 46)) k = 'sh:' + sh.id;
  if (near(CAVEDOOR, 46)) k = 'door';
  if (near(ISHOP, 32)) k = 'shop';
  if (done(p, 'shells') && !done(p, 'treasure') && near(DIG, 40)) k = 'dig';
  if (k !== hero.tk) {
    hero.tk = k;
    if (k) {
      if (k.startsWith('npc:')) talkTo(k.slice(4));
      else if (k.startsWith('sh:')) shrine(SHRINES.find(s => 'sh:' + s.id === k));
      else if (k === 'door') door();
      else if (k === 'shop') openShop();
      else if (k === 'dig') dig();
      if (G.mode !== 'play') return true;
    }
  }
  ruins(p);
  // guest tablet: ask the host for the lagoon crabs this hero still has to beat
  if (!G.isHost && islNet.send && objective(p) === 'frag1' && !isl(p).gates.includes('lagoon') && !groupLeft('lagoon') && G.T - (G.lagoonAsk || -9) > 5) { G.lagoonAsk = G.T; islNet.send('lagoon'); }
  if (!G.isHost && islNet.send && isl(p).gates.includes('rockg') && G.T - (G.rockClearAsk || -9) > 5) { G.rockClearAsk = G.T; islNet.send('rock-clear'); }
  // Sky Cliff: a hint at the edge of the gap
  if (inSky(hero.x, hero.y - 40) && !inSky(hero.x, hero.y) && G.T - (hero.jumpT || -99) > 20) { hero.jumpT = G.T; float(hero.x, hero.y - 120, t('isl.jumpHint'), '#bfeaff'); }
  // Pip's rainbow shells: walk over them
  if (bayOpen(p) && isl(p).talked.includes('pip')) for (const sh of SHELLS) if (near(sh, 30) && pickShell(p, sh.id)) {
    beep(990, .08); beep(1320, .1, .08); burst(sh.x, sh.y - 6, 20, '#ffb0d8', 90, .7, 2.5);
    say(t('shell.got', { n: isl(p).shells.length }), '#ffb0d8'); save();
  }
  // the healing well (like the camp fire)
  if (near(WELL, 75) && p.hp < maxHp(p)) { G.healT += dt; if (G.healT > 1.5) { G.healT = 0; p.hp++; float(hero.x, hero.y - 70, t('float.heal1'), '#ff8a7a'); hud(); save(); } }
  return false;
}

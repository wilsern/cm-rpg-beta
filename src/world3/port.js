// The one door between World 3 and the game. World 3 imports nothing from the game: it only gets an object with this shape.
// Until World 2 is finished World 3 is built with `standIn()`; later the game hands over `fromGame(...)` instead.
//
// commit() is the only way to change anything about a child. One change = one save: gold, stars, lessons and rewards are
// written together or not at all, and a change that is refused or cannot be saved leaves the child exactly as before.
export const SHAPE = Object.freeze({
  player: 'the save record of the child who is playing now (read only; use commit to change it)',
  commit: '(change) => true or false; change gets the record, and may return false to refuse',
  lang: "() => 'zh', 'ms' or 'en'",
  asleep: '() => true while a bedtime or a parent lock is active; World 3 must stop at once',
  speak: '(text, voice language) => reads aloud',
  hush: '() => stops reading',
  talking: '(on) => a recorded voice begins or has ended, so that the music gets softer. May be missing',
  tap: '() => the short button sound',
  cheer: '() => the success tune',
  beep: '(frequency, seconds, delay) => one short tone; silent while the game is muted',
  fx: '(name, delay) => plays one of the real sounds swing, hit or block; false if the game has none (then World 3 beeps). May be missing',
  hero: '(canvas, { char, wear, dir, face, hp, move, motion }, x, y, height, time) => draws Luna, Mimi or Coco with the pictures and clothes of the game; false while they load',
  wear: "(mine) => the clothes of the own hero or of the hero on the other tablet: '' for the usual ones, 'desert'. May be missing",
  prize: "(chapter) => something of the game that this chapter unlocks for the child, as the number of an item, or ''. May be missing",
  heroes: '() => the save records of both children, in the order of the save',
  write: '(slot, player) => saves the record of one child in one commit; false if it was not saved',
  role: "() => 'solo', 'host' or 'guest'",
  send: '(message, fast) => sends a w3- message to the other tablet; false if it was not sent. fast: a picture that may get lost',
  listen: '(function or null) => gets every checked w3- message of the other tablet'
});
export const missing = port => Object.keys(SHAPE).filter(k => !['fx', 'wear', 'talking', 'prize'].includes(k) && typeof port?.[k] !== 'function');

const copy = v => JSON.parse(JSON.stringify(v));
// The game keeps references to the player object, so it is changed in place and put back in place.
function putBack(p, old) { for (const k of Object.keys(p)) if (!(k in old)) delete p[k]; Object.assign(p, copy(old)); }
export function commitOn(player, save, change) {
  const old = copy(player); let ok = false;
  try { ok = change(player) !== false && Number.isInteger(player.gold) && player.gold >= 0 && save() !== false; } catch (e) { ok = false; }
  if (!ok) putBack(player, old);
  return ok;
}
const isOwn = m => !!m && typeof m.t === 'string' && m.t.startsWith('w3-');

// m: the game's own modules. This function is the whole adapter.
export function fromGame({ state, saves, hud, audio, voice, i18n, bedtime, session, art, clothes = null, wire = {} }) {
  const VOICES = { zh: 'zh-CN', ms: 'ms-MY', en: 'en-GB' };
  return {
    player: () => state.P(),
    commit: change => { const ok = commitOn(state.P(), saves.save, change); if (ok) hud.hud(); return ok; },
    lang: () => i18n.getLang(),
    asleep: () => bedtime.isSleeping() || bedtime.bedNow().active,
    speak: (text, l = i18n.getLang()) => voice.speak({ say: text, lang: VOICES[l] ?? l }),
    hush: () => voice.hush(),
    talking: on => voice.recorded?.(on),
    tap: () => audio.beep(660, .06),
    cheer: () => audio.fanfare(),
    beep: (f, s = .08, wait = 0) => audio.beep(f, s, wait, 'triangle'),
    fx: (name, wait = 0) => audio.sample?.(name, wait) === true,
    hero: (c, h, x, y, height, time) => art.drawHeroFrame(c, h, x, y, height, time),
    wear: mine => (mine ? clothes?.cleanWear(state.P().wear) : clothes?.twinWear()) || '',
    prize: id => clothes?.prizeOf?.(state.P(), id) || '',
    heroes: () => state.G.store.players,
    write: (slot, next) => commitOn(state.G.store.players[slot], saves.save, p => { putBack(p, next); }),
    role: () => session.net.role,
    send: (m, fast) => isOwn(m) && session.net.role !== 'solo' && (fast ? session.net.pm.sendRealtime(m) : session.net.pm.send(m)) === true,
    listen: f => { wire.receive = f; }
  };
}

// A game made of nothing, for building and testing World 3 on its own. `keep` is told every saved state.
export function standIn({ player = { name: 'Test', char: 'luna', gold: 50 }, players = [player], lang = 'zh', asleep = false, role = 'solo', full = false, hero = () => false, beep = () => {}, speak = () => true, keep = () => {} } = {}) {
  const log = [], all = copy(players), store = { saved: copy(all) }, me = () => all[sim.who];
  const save = () => { if (sim.full) return false; store.saved = copy(all); keep(store.saved); return true; };
  const sim = { who: 0, lang, asleep, role, full, log, get saved() { return store.saved[sim.who]; }, get store() { return store.saved; } };
  return { sim, player: me, commit: change => commitOn(me(), save, change), heroes: () => all, write: (slot, next) => commitOn(all[slot], save, p => { putBack(p, next); }), lang: () => sim.lang, asleep: () => sim.asleep, speak: (text, l = sim.lang) => { log.push(['speak', text, l]); return speak(text, l); }, hush: () => speak(null), tap: () => beep(660, .06), cheer: () => { log.push(['cheer']); [523, 659, 784, 1046].forEach((f, i) => beep(f, .15, i * .12)); }, beep, hero, role: () => sim.role, listen: f => { sim.receive = f; },
    send: (m, fast) => { if (!isOwn(m) || sim.role === 'solo') return false; if (sim.out) return sim.out(copy(m), fast) !== false; log.push(['send', copy(m)]); return true; } };
}

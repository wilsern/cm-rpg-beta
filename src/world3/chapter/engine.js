// A chapter as pure rules: heroes walk, talk, find, help and calm the big one at the end. No drawing, no sound, no clock of its own.
// One tablet runs step() (alone, or as the host for both); the state is plain data and can be sent or saved at any moment.
// Inputs per hero: { x, y } where to walk (-1..1), act: the big button was pressed. Everything a hero does is also possible
// alone; bells and targets stay done, nothing runs against the clock, and resting costs nothing.
// The map of a chapter (c01.js, c02.js) names its story rules: ch.rules.
import { TUNE, dist, walkHero, stand, free, gone, inside, place } from './core.js';
export { TUNE, free, gone, inside, walkHero, place };
// treasures that help inside World 3: fast (Wind Boots, Chapter 2), heal (Healing Amulet, Chapter 3), find (Treasure Detector,
// Chapter 5: shows the way to an open extra mission), veil (Desert Gear, Chapter 6: a ring on the ground hurts less),
// glow (Lantern, Chapter 7: a warm light walks with the hero; only to look at)
export const GEAR = ['fast', 'heal', 'find', 'veil', 'glow'];

export function createRun(ch, heroes, saved = null) {
  const s = saved?.id === ch.id ? JSON.parse(JSON.stringify(saved)) : { id: ch.id, t: 0, ...ch.rules.begin(ch), heroes: {}, guard: null, warn: [], done: [], open: false };
  heroes.forEach((h, i) => { s.heroes[h.id] ??= { id: h.id, char: h.char, x: ch.start[0] + i * 60 - (heroes.length - 1) * 30, y: ch.start[1], dir: 'back', hp: 100, cool: 0, inv: 0, move: false, hit: 0 }; s.heroes[h.id].char = h.char; for (const g of GEAR) if (h[g]) s.heroes[h.id][g] = true; else delete s.heroes[h.id][g]; }); return s;
}
// Somebody joins or leaves at any time; the chapter goes on for the one who stays.
export function leave(s, id, pal = s.camel ?? s.fox) { if (Object.keys(s.heroes).length > 1) { delete s.heroes[id]; if (pal?.by === id) pal.by = Object.keys(s.heroes)[0]; } }

// What the big button does for this hero right now: { what, id, at } or null (then it is the attack).
// slack: the hero of the other tablet may stand a hair farther away here than there; what its button showed must still work.
export function chance(ch, s, h, slack = 0) { if (h.fly > 0) return null; const list = []; ch.rules.chance(ch, s, h, (what, id, p, r = TUNE.near) => { const d = dist(h, p); if (d < r + slack) list.push({ what, id, d, x: p.x, y: p.y }); }); return list.sort((a, b) => a.d - b.d)[0] ?? null; }

export function step(ch, s, inputs, dt) {
  const ev = [], heroes = Object.values(s.heroes); dt = Math.min(.05, Math.max(0, dt)); s.t += dt;
  for (const h of heroes) {
    const i = inputs[h.id] ?? {}; h.cool = Math.max(0, h.cool - dt); h.inv = Math.max(0, h.inv - dt); h.hit = Math.max(0, h.hit - dt); if (h.fly > 0) h.fly = Math.max(0, h.fly - dt); if (i.busy) h.inv = Math.max(h.inv, .3);   // whoever reads or counts is safe
    if (i.at) stand(ch, s, h, i.at); else walkHero(ch, s, h, i, dt);
    if (!s.guard || s.guard.calm >= 100) h.hp = Math.min(100, h.hp + TUNE.heal * dt); else if (h.heal) h.hp = Math.min(100, h.hp + TUNE.amulet * dt);
    if (i.act && !(h.fly > 0)) { const c = chance(ch, s, h, i.at ? 4 : 0); if (c) ch.rules.use(ch, s, h, c, ev); else if (h.cool <= 0) { h.cool = TUNE.hit.every; h.hit = .3; ev.push({ t: 'strike', hero: h.id }); ch.rules.strike(ch, s, h, ev); } }
  }
  ch.rules.tick(ch, s, heroes, dt, ev); return ev;
}
export const answerPuzzle = (ch, s, choice) => ch.rules.answer(ch, s, choice);
// Where to go next: for the tests and, unless the chapter hides the answer, for the arrow at the edge of the screen.
// h: for whom, in chapters where a hero carries something.
export const goal = (ch, s, h = Object.values(s.heroes)[0]) => ch.rules.goal(ch, s, h);
// for the Treasure Detector: where the extra mission of this chapter goes on, or null.
// While a guardian needs help it stays quiet: the mark would lie on the guardian.
export const treasure = (ch, s, h) => (h?.find && ch.rules.stages.indexOf(s.stage) > 0 && !(s.guard && s.stage !== 'clear') && !ch.rules.extraDone(s) ? ch.rules.extraAt?.(ch, s, h) ?? null : null);
export const arrowTo = (ch, s, h = Object.values(s.heroes)[0]) => { const a = ch.rules.arrow?.(ch, s, h); return a === false ? null : a ?? goal(ch, s, h); };   // false: no arrow, because it would show the answer

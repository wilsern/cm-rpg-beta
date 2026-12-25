// The story of Chapter 1, Sunrise Gate: training, date boxes, the baby camel, the Stone Guardian.
import { TUNE, at, dist, finish, follow, fight, touch, ring, asleep } from './core.js';
const sum = a => a.reduce((n, v) => n + v, 0), TALK = { meet: 'teacher', supplies: 'merchant', bring: 'merchant', camel: 'keeper' };
export const RULES = Object.freeze({
  stages: ['meet', 'train', 'supplies', 'find', 'bring', 'camel', 'lead', 'guardian', 'clear'], fields: ['targets', 'boxes', 'key', 'chest', 'camel'], pal: 'camel',
  begin: ch => ({ stage: 'meet', targets: ch.targets.map(() => 0), boxes: ch.boxes.map(() => 0), key: false, chest: false, camel: { x: ch.camel[0], y: ch.camel[1], mode: 'lost', by: null } }),
  rank: s => sum(s.targets) * 20 + sum(s.boxes) * 20 + (s.camel.mode === 'lost' ? 0 : 30) + Math.round(s.guard?.calm ?? 0),
  extraDone: s => s.chest, extraAt: (ch, s) => at(s.key ? ch.chest : ch.key),
  chance(ch, s, h, add) {
    const talk = TALK[s.stage]; for (const f of ch.folk) add('talk', f.id, at(f.at), f.id === talk ? 110 : 80);
    if (s.stage === 'find') ch.boxes.forEach((b, i) => { if (!s.boxes[i]) add('take', i, at(b), 80); }); if (!s.key) add('key', 0, at(ch.key), 80); if (!s.chest) add('chest', 0, at(ch.chest), 95); if (s.stage === 'lead' && s.camel.mode === 'lost') add('camel', 0, s.camel, 100);
    if (s.guard?.shield) ch.arena.bells.forEach((b, i) => { if (!s.guard.bells[i]) add('bell', i, at(b), 90); });
  },
  // helps now, or only polite? (for the automatic player)
  useful: (s, c) => !(c.what === 'talk' && TALK[s.stage] !== c.id) && !(c.what === 'chest' && !s.key),
  hitting: s => s.stage === 'train' || (s.stage === 'guardian' && !s.guard.shield),
  use(ch, s, h, c, ev) {
    if (c.what === 'talk') { const key = s.stage === 'meet' && c.id === 'teacher' ? 'teacher1' : s.stage === 'supplies' && c.id === 'merchant' ? 'merchant1' : s.stage === 'bring' && c.id === 'merchant' ? 'puzzle' : s.stage === 'camel' && c.id === 'keeper' ? 'keeper1' : c.id + 'Idle'; ev.push({ t: key === 'puzzle' ? 'puzzle' : 'talk', who: c.id, key, hero: h.id }); if (key === 'teacher1') s.stage = 'train'; if (key === 'merchant1') s.stage = 'find'; if (key === 'keeper1') s.stage = 'lead'; }
    if (c.what === 'take') { s.boxes[c.id] = 1; ev.push({ t: 'take', n: s.boxes.filter(Boolean).length, x: c.x, y: c.y }); if (s.boxes.every(Boolean)) { s.stage = 'bring'; ev.push({ t: 'hint', key: 'bring' }); } }
    if (c.what === 'key') { s.key = true; ev.push({ t: 'key', x: c.x, y: c.y }); }
    if (c.what === 'chest') { if (s.key) { s.chest = true; ev.push({ t: 'chest', x: c.x, y: c.y }); finish(s, ev, ch.id + '.m04'); } else ev.push({ t: 'hint', key: 'needKey' }); }
    if (c.what === 'camel') { s.camel.mode = 'follow'; s.camel.by = h.id; ev.push({ t: 'camel', x: c.x, y: c.y }); }
    if (c.what === 'bell') ring(s, c, ev);
  },
  // The puzzle is asked by the screen; a wrong answer costs nothing and can be tried again.
  answer(ch, s, choice) { if (s.stage !== 'bring' || choice !== ch.puzzle.answer) return { right: false, ev: [] }; const ev = []; s.stage = 'camel'; finish(s, ev, ch.id + '.m02'); return { right: true, ev }; },
  strike(ch, s, h, ev) {
    if (s.stage === 'train') { ch.targets.forEach((p, i) => { if (s.targets[i] < 2 && dist(h, at(p)) < TUNE.hit.range) { s.targets[i]++; ev.push({ t: 'target', i, n: s.targets[i], x: p[0], y: p[1] }); } }); if (s.targets.every(n => n >= 2)) { s.stage = 'supplies'; finish(s, ev, ch.id + '.m01'); } }
    touch(ch, s, h, ev, calmed);
  },
  tick(ch, s, heroes, dt, ev) {
    const c = s.camel; if (c.mode === 'follow') { follow(s, c, dt); if (dist(c, at(ch.yard)) < 150) { c.mode = 'home'; c.walk = false; ev.push({ t: 'home', x: c.x, y: c.y }); s.stage = 'guardian'; s.guard = asleep(ch); ev.push({ t: 'hint', key: 'guardian' }); } }
    fight(ch, s, heroes, dt, ev, 'guardian1');
  },
  counts: s => (s.stage === 'train' ? { a: s.targets.filter(n => n >= 2).length, b: s.targets.length } : { a: s.boxes.filter(Boolean).length, b: s.boxes.length }),
  goal(ch, s) { switch (s.stage) { case 'meet': return at(ch.places.teacher); case 'train': { const i = s.targets.findIndex(n => n < 2); return i < 0 ? null : at(ch.targets[i]); } case 'supplies': case 'bring': return at(ch.places.merchant); case 'find': { const i = s.boxes.findIndex(b => !b); return i < 0 ? null : at(ch.boxes[i]); } case 'camel': return at(ch.places.keeper); case 'lead': return s.camel.mode === 'lost' ? { x: s.camel.x, y: s.camel.y } : at(ch.yard); case 'guardian': { const g = s.guard; if (g.shield) { const i = g.bells.findIndex(b => !b); return at(ch.arena.bells[i]); } return { x: g.x, y: g.y }; } default: return at(ch.places.north); } },
  // what another tablet or an old save says about this story: only known fields, only sensible values
  clean(ch, v, s, { n, spot, who }) { s.targets = s.targets.map((_, i) => Math.round(n(v.targets?.[i], 0, 2))); s.boxes = s.boxes.map((_, i) => (v.boxes?.[i] ? 1 : 0)); s.key = v.key === true; s.chest = v.chest === true; s.camel = { ...s.camel, ...spot(v.camel), mode: ['lost', 'follow', 'home'].includes(v.camel?.mode) ? v.camel.mode : 'lost', by: who(v.camel?.by), walk: v.camel?.walk === true, left: v.camel?.left === true }; return !(['guardian', 'clear'].includes(s.stage) && !v.guard); }
});
function calmed(ch, s, ev) { s.warn = []; s.stage = 'clear'; s.open = true; s.guard.shield = false; ev.push({ t: 'calmed', x: s.guard.x, y: s.guard.y }); finish(s, ev, ch.id + '.m03'); finish(s, ev, ch.id); }

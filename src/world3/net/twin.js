// Two tablets in one chapter. Whoever is in the same chapter at the same time plays together; nobody has to press anything.
// The first tablet (host) runs the rules for both. The second walks its own hero itself, so walking never waits for the
// Wi-Fi, and shows everything else as the first tablet sees it. If one stops, the other goes on alone where they were.
// Each child still learns alone: this file cannot open a gate, and rewards are paid by each tablet to its own child.
import { createRun, step, walkHero, chance, leave as leaveRun, answerPuzzle, TUNE, GEAR } from '../chapter/engine.js'; import { finish } from '../chapter/core.js';   // finish: a mission that was heard counts, even if the Wi-Fi breaks before the next picture
export const EVERY = .066, GONE = 3.5;
const copy = v => JSON.parse(JSON.stringify(v)), CHARS = ['luna', 'mimi', 'coco'], FACE = ['front', 'back', 'sideL', 'sideR', 'frontL', 'frontR', 'backL', 'backR'];
// How far a run is. The pair starts with the one that is less far, so nobody misses a mission.
export const rank = (ch, s) => (s ? ch.rules.stages.indexOf(s.stage) * 1000 + ch.rules.rank(s) : -1);
const gearOf = h => Object.fromEntries(GEAR.filter(g => h?.[g] === true).map(g => [g, true]));
export function cleanRun(ch, v) {
  if (!v || typeof v !== 'object' || v.id !== ch.id || !ch.rules.stages.includes(v.stage)) return null; const n = (x, lo, hi, d = lo) => (Number.isFinite(x) ? Math.max(lo, Math.min(hi, x)) : d), [W, H] = ch.size, s = createRun(ch, []), spot = o => ({ x: n(o?.x, 0, W), y: n(o?.y, 0, H) }), who = o => (['me', 'twin'].includes(o) ? o : null);
  s.stage = v.stage; s.t = n(v.t, 0, 1e7); s.open = v.open === true; s.done = (Array.isArray(v.done) ? v.done : []).filter(r => r === ch.id || [...ch.missions, ...ch.extra].some(k => r === `${ch.id}.m0${k}`)).filter((r, i, a) => a.indexOf(r) === i); if (ch.rules.clean(ch, v, s, { n, spot, who }) === false) return null;
  const g = v.guard; s.guard = g && typeof g === 'object' ? { ...spot(g), calm: n(g.calm, 0, 100), shield: g.shield === true, broken: g.broken === true, bells: ch.arena.bells.slice(0, g.shield || g.broken ? undefined : 0).map((_, i) => (g.bells?.[i] ? 1 : 0)), next: n(g.next, 0, 10, 3), hit: n(g.hit, 0, 1), awake: g.awake === true, left: g.left === true, act: Number.isFinite(g.act) ? n(g.act, 0, 5) : null } : null;
  s.warn = (Array.isArray(v.warn) ? v.warn : []).slice(0, 8).map(w => ({ ...spot(w), r: n(w?.r, 0, 300), t: n(w?.t, 0, 5) }));
  for (const id of ['me', 'twin']) { const h = v.heroes?.[id]; if (h && CHARS.includes(h.char)) s.heroes[id] = { id, char: h.char, ...spot(h), dir: FACE.includes(h.dir) ? h.dir : 'front', hp: n(h.hp, 0, 100), cool: 0, inv: n(h.inv, 0, 5), move: h.move === true, hit: n(h.hit, 0, 1), warp: Math.round(n(h.warp, 0, 1e6)), ...gearOf(h), ...(h.carry > 0 ? { carry: Math.round(n(h.carry, 0, 99)) } : {}), ...(h.fly > 0 ? { fly: n(h.fly, 0, TUNE.fly), fx: n(h.fx, 0, W), fy: n(h.fy, 0, H) } : {}) }; }
  return s;
}
// What is kept in the save: always as if this child had played alone.
export function ownRun(ch, s, mine) { const o = copy(s), pal = o[ch.rules.pal]; o.heroes = { me: { ...o.heroes[mine], id: 'me' } }; pal.by = pal.by ? 'me' : null; ch.rules.ids?.(o, id => (id === mine ? 'me' : null)); o.warn = []; return o; }

export function createTwin({ ch, s, port, char, onJoin = () => {}, onLeave = () => {}, ...own_ }) {
  let role = null, seen = 0, clock = 0, sendAt = 0, hereAt = 0, q = 0, n = 0, heardN = 0, off = false, press = 0, used = 0, pose = null, busy = false, target = null, sums = [], early = []; const pal = ch.rules.pal, far_ = (a, b) => rank(ch, a) < rank(ch, b); const say = (t, more = {}, fast = false) => port.send({ t, ch: ch.id, ...more }, fast), mine = () => (role === 'guest' ? 'twin' : 'me');
  const take = o => { for (const k of ['t', 'stage', 'open', 'done', 'guard', 'warn', ...ch.rules.fields]) s[k] = o[k]; };
  const packed = () => { const o = copy(s), r = v => Math.round(v * 10) / 10; for (const p of [...Object.values(o.heroes), o[pal], o.guard, ...o.warn]) if (p) { p.x = r(p.x); p.y = r(p.y); } return o; }, picture = fast => say('w3-snap', { q: ++q, s: packed() }, fast);
  function join(m) {
    const other = cleanRun(ch, m.run); if (!other) return; if (role !== 'host') { ch.rules.ids?.(other, id => (id === 'me' ? 'twin' : null)); if (far_(other, s)) take({ ...other, warn: [], [pal]: { ...other[pal], by: other[pal].by ? 'twin' : null } }); const h = other.heroes.me; s.heroes.twin = { id: 'twin', char: m.char, x: h?.x ?? ch.start[0], y: h?.y ?? ch.start[1], dir: 'front', hp: 100, cool: 0, inv: 1, move: false, hit: 0, warp: 0, ...gearOf(h), ...(h?.carry ? { carry: h.carry } : {}) }; role = 'host'; pose = null; press = used = 0; onJoin(role); }
    seen = clock; picture(false);
  }
  function follow(m) {
    const o = cleanRun(ch, m.s); if (!o || !o.heroes.me || !o.heroes.twin) return; seen = clock;
    if (role !== 'guest') { const own = s.heroes.me; role = 'guest'; q = 0; heardN = 0; press = 0; s.heroes = { me: { ...o.heroes.me }, twin: { ...own, id: 'twin', char, warp: o.heroes.twin.warp, fly: 0, ...gearOf(own_) } }; take(o); target = o; onJoin(role); return; }
    if (m.q <= q) return; q = m.q; const h = s.heroes.twin, t = o.heroes.twin; if (t.warp !== h.warp) Object.assign(h, { x: t.x, y: t.y, dir: t.dir, warp: t.warp, fly: t.fly ?? 0, fx: t.fx ?? t.x, fy: t.fy ?? t.y }); h.hp = t.hp; h.inv = t.inv; h.carry = t.carry ?? 0; if (t.hit > h.hit) h.hit = t.hit;
    const keep = { pal: { x: s[pal].x, y: s[pal].y }, guard: s.guard && { x: s.guard.x, y: s.guard.y }, me: { x: s.heroes.me.x, y: s.heroes.me.y } }, time = s.t; target = copy(o); take(o); s.t = Math.max(time, o.t); const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) > 260;
    if (!far(keep.pal, target[pal])) Object.assign(s[pal], keep.pal); if (s.guard && keep.guard && !far(keep.guard, target.guard)) Object.assign(s.guard, keep.guard); s.heroes.me = { ...o.heroes.me, ...(far(keep.me, o.heroes.me) || o.heroes.me.fly > 0 ? {} : keep.me) };
  }
  function apart(why) { if (!role) return; const was = role; if (was === 'host') leaveRun(s, 'twin', s[pal]); else { const o = ownRun(ch, s, 'twin'); s.heroes = o.heroes; s[pal].by = o[pal].by; s.warn = []; } role = null; target = null; early = []; onLeave(was, why); }
  // what the other tablet says; the game has already checked its form (wire.js)
  function receive(m) {
    if (off || m.ch !== ch.id) return; const net = port.role(); if (m.t === 'w3-bye') return apart('bye');
    if (net === 'host') { if (m.t === 'w3-here') join(m); else if (role === 'host') { seen = clock; if (m.t === 'w3-me') { pose = m; if (m.a > press) press = Math.min(m.a, used + 3); busy = m.b; } else if (m.t === 'w3-sum') sums.push(m.c); } }
    else if (net === 'guest') { if (m.t === 'w3-snap') follow(m); else if (m.t === 'w3-ev' && role === 'guest' && m.n > heardN) { heardN = m.n; seen = clock; for (const e of m.list) if (e.t === 'mission' && [ch.id, ...[...ch.missions, ...ch.extra].map(k => `${ch.id}.m0${k}`)].includes(e.ref)) finish(s, [], e.ref); early.push(...m.list.filter(e => !(e.t === 'strike' && e.hero === 'twin'))); } }
  }
  const tell = list => { if (role === 'host' && list.length) say('w3-ev', { n: ++n, list }); };
  // One moment of play. input: { x, y, act, busy }. Returns what happened, for the screen of this tablet.
  function advance(dt, input) {
    clock += dt; if (port.role() === 'solo' && role) apart('solo'); if (role && clock - seen > GONE) apart('gone');
    if (!role) { if (!off && port.role() !== 'solo' && clock > hereAt) { hereAt = clock + 1; say('w3-here', { char, run: ownRun(ch, s, 'me') }); } return input.busy ? [] : step(ch, s, { me: input }, dt); }
    if (role === 'host') {
      const p = pose, act = press > used; if (act) used++; const ev = step(ch, s, { me: input.busy ? { busy: true } : input, twin: { ...(p ? { at: p } : {}), act: act && !busy, busy } }, dt); for (const c of sums.splice(0)) ev.push(...answerPuzzle(ch, s, c).ev); if (ev.length) tell(ev); if (clock > sendAt) { sendAt = clock + EVERY; picture(true); } return ev;
    }
    const h = s.heroes.twin, ev = early.splice(0); s.t += dt; h.cool = Math.max(0, h.cool - dt); h.hit = Math.max(0, h.hit - dt); h.inv = Math.max(0, h.inv - dt); ch.rules.glide?.(s, dt); for (const o of [h, s.heroes.me]) if (o.fly > 0) o.fly = Math.max(0, o.fly - dt); walkHero(ch, s, h, input.busy ? {} : input, dt); for (const w of s.warn) w.t = Math.max(0, w.t - dt); if (s.guard) s.guard.hit = Math.max(0, s.guard.hit - dt); s.heroes.me.hit = Math.max(0, s.heroes.me.hit - dt);
    if (input.act && !input.busy && !(h.fly > 0)) { if (chance(ch, s, h)) press++; else if (h.cool <= 0) { h.cool = TUNE.hit.every; h.hit = .3; press++; ev.push({ t: 'strike', hero: 'twin' }); } }
    if (target) { const k = Math.min(1, dt * 14); for (const [a, b] of [[s.heroes.me, target.heroes.me], [s[pal], target[pal]], [s.guard, target.guard]]) if (a && b) { a.x += (b.x - a.x) * k; a.y += (b.y - a.y) * k; } }
    if (clock > sendAt) { sendAt = clock + EVERY; say('w3-me', { x: Math.round(h.x * 10) / 10, y: Math.round(h.y * 10) / 10, d: h.dir, m: h.move, w: h.warp | 0, a: press, b: !!input.busy }, true); }
    return ev;
  }
  return { advance, receive, tell, answer: c => say('w3-sum', { c }), end() { if (off) return; off = true; if (port.role() !== 'solo') say('w3-bye'); apart('end'); }, pause(on) { if (on === off) return; if (on) { if (port.role() !== 'solo') say('w3-bye'); off = true; apart('end'); } else off = false; }, get role() { return role; }, get mine() { return mine(); } };
}

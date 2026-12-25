// What World 3 may say from tablet to tablet. The game passes every message that starts with "w3-" through cleanW3Message:
// unknown messages, wrong fields and anything too big are dropped before World 3 sees them. No names, no rewards, no saves.
const CHAPTER = /^w03\.c\d\d$/, CHARS = ['luna', 'mimi', 'coco'], DIRS = ['front', 'back', 'sideL', 'sideR', 'frontL', 'frontR', 'backL', 'backR'], EVENTS = ['talk', 'puzzle', 'mission', 'hint', 'take', 'key', 'chest', 'camel', 'home', 'bell', 'shield', 'strike', 'target', 'calm', 'blocked', 'windup', 'slam', 'hurt', 'rest', 'calmed', 'ask', 'sign', 'dig', 'found', 'plate', 'hum', 'awake', 'ride', 'jug', 'pour', 'tool', 'read', 'tend', 'turn', 'set', 'lead', 'nest', 'plank', 'laid', 'track', 'back', 'lamp', 'shape', 'beam', 'stroke', 'jar', 'pair', 'lift', 'shelf', 'bug', 'word', 'pick', 'stone', 'room', 'good', 'gave', 'coin', 'pay', 'lantern', 'hang', 'wheel', 'toll', 'day', 'mirror', 'light', 'gem', 'bed', 'sigil', 'thing', 'put', 'warm', 'way', 'cool', 'grip', 'count', 'heave', 'hall', 'bring', 'give', 'lid', 'lock', 'num', 'char', 'syl', 'piece', 'heart'];
const num = v => (Number.isFinite(v) && Math.abs(v) < 1e6 ? v : 0), count = v => (Number.isInteger(v) && v >= 0 && v < 1e9 ? v : 0), WORD = /^[A-Za-z0-9.]{1,24}$/;
// plain data only, small, no way to reach an object's prototype
function plain(v) { let left = 900; const ok = (a, deep) => { if (--left < 0 || deep > 6) return false; if (a === null || typeof a === 'boolean') return true; if (typeof a === 'number') return Number.isFinite(a) && Math.abs(a) < 1e7; if (typeof a === 'string') return a.length < 40; if (Array.isArray(a)) return a.length <= 40 && a.every(x => ok(x, deep + 1)); return typeof a === 'object' && Object.entries(a).length <= 24 && Object.entries(a).every(([k, x]) => !['__proto__', 'constructor', 'prototype'].includes(k) && ok(x, deep + 1)); }; return !!v && typeof v === 'object' && !Array.isArray(v) && ok(v, 0); }
const event = e => { if (!e || !EVENTS.includes(e.t)) return null; const o = { t: e.t }; for (const k of ['x', 'y', 'r', 'n', 'i', 'calm']) if (Number.isFinite(e[k])) o[k] = num(e[k]); for (const k of ['who', 'key', 'ref', 'hero']) if (typeof e[k] === 'string' && WORD.test(e[k])) o[k] = e[k]; if (typeof e.on === 'boolean') o.on = e.on; return o; };
export function cleanW3Message(m) {
  if (!m || typeof m.t !== 'string' || !CHAPTER.test(m.ch)) return null; const o = { t: m.t, ch: m.ch };
  switch (m.t) {
    case 'w3-here': return CHARS.includes(m.char) && plain(m.run) ? { ...o, char: m.char, run: m.run } : null;                      // "I am in this chapter, and this far"
    case 'w3-snap': return plain(m.s) ? { ...o, q: count(m.q), s: m.s } : null;                                                     // the first tablet's picture of the chapter
    case 'w3-ev': return Array.isArray(m.list) ? { ...o, n: count(m.n), list: m.list.slice(0, 40).map(event).filter(Boolean) } : null;
    case 'w3-me': return { ...o, x: num(m.x), y: num(m.y), d: DIRS.includes(m.d) ? m.d : 'front', m: m.m === true, w: count(m.w), a: count(m.a), b: m.b === true };   // where my hero stands, and how often I pressed
    case 'w3-sum': return { ...o, c: count(m.c) };
    case 'w3-bye': return o;
    default: return null;
  }
}
// The game puts a function here while World 3 is open (see src/port.js, listen).
export const w3Wire = { receive: null };

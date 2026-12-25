// What is heard and said in Chapter 6 when something happens. The rules are in c06-rules.js; here nothing is decided.
// English words and sentences are always read in English, also when the game speaks Chinese or Malay.
export function hear({ x, map, t, s, add, tipText, keep, mine }) {
  const { beep, cheer } = x.port, good = e => { add('stars', { x: e.x, y: e.y - 40 }); beep(784, .1); beep(1047, .14, .1); }, bad = () => beep(262, .12), say = (key, v, en) => tipText(t('maze.' + key, v), en ?? null, 'en');
  const first = map.words[0].word.length, wordOf = i => map.words[i < first ? 0 : 1].word, read = r => { const o = map.rooms[r]; if (s.room[r] < o.asks.length) x.read(map.sentence(o, s.room[r]), 'en'); };
  return {
    bug: e => { const l = map.bugs[e.n][0], w = wordOf(e.i), from = e.i < first ? 0 : first, n = e.i - from + (e.on ? 1 : 0), d = [...w].map((c, k) => (k < n ? c : '＿')).join(' '); if (e.on) { good(e); if (n < w.length) say('bugYes', { d }, `${w}.`); keep(); } else if (mine(e)) { bad(); say('bugNo', { l, w }, `${w}.`); } },
    word: e => { const w = map.words[e.i].word; add('big', e, { time: 1.2 }); cheer(); say('word', { w }, `${w[0].toUpperCase() + w.slice(1)}! Well done!`); keep(); },
    room: e => { if (mine(e)) read(e.i); },
    pick: e => { if (e.on) { good(e); if (mine(e)) say('pickYes', {}); } else if (mine(e)) { bad(); const [kind, where] = map.rooms[e.i].things[e.n], p = `${where} the ${kind}`; say('pickNo', { e: p }, `This one is ${p}. ${map.sentence(map.rooms[e.i], s.room[e.i])}`); } },
    stone: e => { add('big', { x: e.x, y: e.y - 40 }, { time: 1.1 }); for (const [f, d] of [[523, 0], [659, .1], [784, .2], [1047, .3]]) beep(f, .18, d); const o = map.rooms[e.i], more = e.n < o.asks.length; say('stone', { a: e.n, b: o.asks.length }, more ? map.sentence(o, e.n) : 'Well done!'); keep(); }
  };
}

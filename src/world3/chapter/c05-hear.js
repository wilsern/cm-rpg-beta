// What is heard and said in Chapter 5 when something happens. The rules are in c05-rules.js; here nothing is decided.
// The Chinese words are always read in Mandarin, also when the game speaks Malay or English.
export function hear({ x, map, t, s, add, tipText, keep, mine }) {
  const { beep, cheer } = x.port, good = e => { add('stars', { x: e.x, y: e.y - 40 }); beep(784, .1); beep(1047, .14, .1); }, bad = () => beep(262, .12), zh = x.lang() === 'zh';
  const say = (key, v, word) => { const text = t('ruins.' + key, v); tipText(text, word === undefined ? null : word, 'zh'); }, next = () => map.digs[s.dug];
  return {
    dig: e => { const [, py, char] = map.heaps[e.n]; add('dust', e, { r: 66 }); beep(190, .1); if (e.on) { good(e); const n = next(); say(n ? 'digYes' : 'digLast', { p: py, w: char, n: n?.py ?? '' }, n ? `对了，${char}。下一个：${n.char}。` : `对了，${char}。`); keep(); } else if (mine(e)) { bad(); const n = next(); say('digNo', { p: py, w: char, n: n?.py ?? '' }, `这是${char}。我们要找：${n?.char ?? ''}。`); } },
    stroke: e => { const o = map.slabs[e.i]; if (e.on) { for (let k = 0; k < 4; k++) beep(520 + e.n * 90 + k * 40, .06, k * .05); if (e.n < o.strokes.length - 1) say('strokeYes', { s: o.strokes[e.n] }, `${o.strokes[e.n]}。`); keep(); } else if (mine(e)) { bad(); say('strokeNo', { w: o.char, r: t('ruins.rule')[e.i] }, zh ? undefined : `${o.char}。${o.strokes.join('，')}。`); } },
    beam: e => { const o = map.slabs[e.i]; add('big', { x: e.x, y: e.y - 40 }, { time: 1.2 }); cheer(); say('slab', { w: o.char }, `${o.char}。写好了！`); keep(); },
    jar: e => { const [, , p, kind] = map.jars[e.n]; beep(600, .08); if (kind) x.read(map.pairs[p][1] + '。', 'zh'); },
    pair: e => { if (e.on) { const w = map.pairs[e.i][1]; add('big', { x: e.x, y: e.y - 70 }, { time: 1.1 }); for (const [f, d] of [[523, 0], [659, .1], [784, .2]]) beep(f, .18, d); say('pairYes', { w }, `${w}。找到了一对！`); keep(); } else { bad(); if (mine(e)) say('pairNo', {}); } }, back: () => beep(300, .06),
    found: e => { add('dust', e, { r: 120 }); add('big', e, { time: 1.3 }); cheer(); keep(); },
    lift: e => { beep(560, .08); if (mine(e)) say('lift', {}); },
    shelf: e => { const o = map.shelves[e.n], w = map.figs[e.i].word; if (e.on) { good(e); say('shelfYes', { l: `${o.says}${w}` }, `${o.says}${w}。`); keep(); } else { bad(); if (mine(e)) say('shelfNo', { l: `${o.says}${w}` }, `${o.says}${w}？再想一想。`); } }
  };
}

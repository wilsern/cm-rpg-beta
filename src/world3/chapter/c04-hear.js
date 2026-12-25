// What is heard and said in Chapter 4 when something happens. The rules are in c04-rules.js; here nothing is decided.
export function hear({ x, map, t, s, add, tipText, keep, mine }) {
  const say = (key, v) => tipText(t('canyon.' + key, v)), shape = id => t('canyon.s.' + id), { beep, cheer } = x.port, bad = () => beep(262, .12);
  return {
    plank: e => { beep(560, .08); if (mine(e)) say('plank', { n: e.n }); },
    laid: e => { const g = map.gaps[e.i], v = { a: g.a, n: e.n, w: g.whole, m: g.a + e.n }; if (e.on) { add('dust', { x: 685 + e.i * 47, y: 1250 }, { r: 46 }); beep(180, .1); beep(784, .12, .1); beep(1047, .16, .2); say('laidYes', v); keep(); } else { bad(); if (mine(e)) say('laidNo', v); } },
    track: e => { for (let k = 0; k < 5; k++) beep(150 + (k % 2) * 40, .05, k * .16); }, lamp: e => { const c = map.carts.find(o => o.lamps.indexOf(o.n - o.take) === e.i); add('big', { x: e.x, y: e.y - 110 }, { time: 1.2 }); cheer(); say('trackYes', { a: c.n, b: c.take, n: c.n - c.take }); keep(); },
    shape: e => { const id = map.platforms[e.i].plates[e.n][2]; if (e.on) { add('stars', { x: e.x, y: e.y - 20 }); beep(784, .1); beep(1047, .14, .1); say('shapeYes', { w: shape(id) }); keep(); } else { bad(); if (mine(e)) say('shapeNo', { w: shape(id), d: t('canyon.d.' + id) }); } },
    beam: e => { add('big', { x: e.x, y: e.y - 100 }, { time: 1.2 }); for (const [f, d] of [[523, 0], [659, .1], [784, .2], [1047, .3]]) beep(f, .2, d); keep(); },
    back: e => { const c = map.carts[s.cart]; if (c) say('trackNo', { a: c.n, b: c.take, n: c.lamps[e.i] }); }
  };
}

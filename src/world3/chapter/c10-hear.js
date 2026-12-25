// What is heard and said in Chapter 10 when something happens. The rules are in c10-rules.js; here nothing is decided.
export function hear({ x, map, t, s, add, tipText, keep, mine }) {
  const { beep, cheer } = x.port, good = e => { add('stars', { x: e.x, y: e.y - 40 }); beep(784, .1); beep(1047, .14, .1); }, bad = () => beep(262, .12), say = (key, v) => tipText(t('temple.' + key, v)), of = (key, i, v = {}) => Object.entries(v).reduce((a, [k, q]) => a.replace(`{${k}}`, q), t('temple.' + key)[i]), name = n => (Array.isArray(n) ? n[Math.max(0, ['zh', 'ms', 'en'].indexOf(x.lang()))] : n);
  return {
    wheel: e => { beep(420 + e.n * 30, .06); beep(560 + e.n * 30, .05, .06); if (mine(e)) tipText(of('wheel', e.i, { n: e.n })); },
    lock: e => { if (!e.i) { good(e); beep(1319, .2, .2); say('key', {}); keep(); } else if (e.on) { cheer(); say('lockYes', {}); } else { bad(); if (mine(e)) say('lockNo', { n: e.n, a: Math.floor(e.n / 10), b: e.n % 10 }); } },
    hall: e => { add('big', { x: e.x, y: e.y - 60 }, { time: 1.5 }); if (e.i < 3) { cheer(); tipText(of('halls', e.i)); } keep(); },
    num: e => { beep(880, .08); if (mine(e)) say('num', { n: name(map.nums[e.n].n) }); },
    put: e => { const n = name(map.nums[e.n].n); if (e.on) { good(e); say('putYes', { n }); keep(); } else { bad(); if (mine(e)) say('putNo', { n }); } },
    char: e => { const w = map.plates[e.n].char, tell = key => (x.lang() === 'zh' ? say(key, { w }) : tipText(t('temple.' + key, { w }), w, 'zh')); if (e.on) { good(e); tell('charYes'); keep(); } else { bad(); if (mine(e)) tell('charNo'); } },
    syl: e => { const o = map.words[e.i]; if (e.on) { good(e); tipText(t('temple.sylYes', { w: o.word }), `${o.word}.`, o.lang); keep(); } else { bad(); if (mine(e)) tipText(t('temple.sylNo', { w: o.word }), `${o.word}.`, o.lang); } },
    piece: e => { beep(980, .1); beep(1240, .12, .08); if (mine(e)) say('piece', {}); },
    heart: e => { add('big', { x: e.x, y: e.y - 70 }, { time: 1.3 }); [523, 659, 784, 1047].slice(0, e.i + 1).forEach((f, i) => beep(f, .18, i * .1)); tipText(of('heart', e.i - 1)); keep(); },
    found: e => { add('big', e, { time: 1.4 }); cheer(); say('treasure', {}); keep(); }
  };
}

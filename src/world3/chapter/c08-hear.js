// What is heard and said in Chapter 8 when something happens. The rules are in c08-rules.js; here nothing is decided.
export function hear({ x, map, t, s, add, tipText, keep, mine }) {
  const { beep, cheer } = x.port, good = e => { add('stars', { x: e.x, y: e.y - 40 }); beep(784, .1); beep(1047, .14, .1); }, bad = () => beep(262, .12), say = (key, v) => tipText(t('sky.' + key, v)), hours = n => t('sky.hours')[n - 1], part = n => t('sky.parts')[n], strike = n => { for (let k = 0; k < n; k++) beep(659, .5, k * .34); };
  return {
    wheel: e => { beep(420, .05); beep(560, .05, .06); if (mine(e)) say('wheel', { h: hours(e.n) }); },
    toll: e => { const want = map.clocks[e.i].hour; if (e.on) { strike(Math.min(4, e.n)); add('big', { x: map.clocks[e.i].at[0], y: map.clocks[e.i].at[1] - 100 }, { time: 1.2 }); say('tollYes', { h: hours(e.n) }); keep(); } else { bad(); if (mine(e)) say('tollNo', { h: hours(e.n), w: hours(want) }); } },
    day: e => { const c = map.calendar, w = t('sky.week')[(c.first + e.n - 1) % 7]; if (e.on) { good(e); beep(1319, .2, .2); say(e.i < map.find.length - 1 ? 'dayYes' : 'dayLast', { n: e.n, w }); keep(); } else { bad(); if (mine(e)) say('dayNo', { n: e.n, w, d: t('sky.find')[e.i] }); } },
    mirror: e => { beep(620, .06); if (mine(e)) tipText(`${t('sky.jobs')[e.i]}… ${part(e.n)}`); keep(); },
    light: () => { for (let k = 0; k < 8; k++) beep(520 + k * 70, .09, k * .16); },
    back: e => { bad(); say('lightNo', { j: t('sky.jobs')[e.i] }); add('dust', e, { r: 60 }); },
    beam: e => { add('big', { x: e.x, y: e.y - 120 }, { time: 1.4 }); cheer(); say('lightYes', {}); keep(); },
    gem: e => { beep(980, .1); beep(1240, .12, .08); if (mine(e)) say('gem', {}); },
    bed: e => { const n = map.rods[e.n].cm; if (e.on) { good(e); say('bedYes', { n }); keep(); } else { bad(); if (mine(e)) say('bedNo', { n: map.beds[e.i].cm }); } },
    found: e => { add('big', e, { time: 1.4 }); cheer(); keep(); }
  };
}

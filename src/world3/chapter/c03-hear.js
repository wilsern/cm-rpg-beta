// What is heard and said in Chapter 3 when something happens. The rules are in c03-rules.js; here nothing is decided.
export function hear({ x, map, t, s, add, tipText, keep, mine }) {
  const no = { zh: 0, ms: 1, en: 2 }, name = id => map.names[id][no[x.lang()] ?? 0], big = w => w[0].toUpperCase() + w.slice(1), say = (key, v) => tipText(big(t('oasis.' + key, v))), { beep, cheer } = x.port, good = e => { add('stars', { x: e.x, y: e.y - 40 }); beep(784, .1); beep(1047, .14, .1); keep(); }, bad = () => beep(262, .12);
  return {
    jug: e => { beep(560, .08); if (mine(e)) say('jug'); }, tool: e => { beep(620, .08); if (mine(e)) say('tool', { w: name(map.tools[e.n].word) }); }, read: e => { beep(520, .06); if (mine(e)) say('clue' + e.i); },
    pour: e => { const w = name(map.spots[e.i].things[e.n][0]); if (e.on) { good(e); say('pourYes', { w }); } else { bad(); if (mine(e)) say('pourNo', { w }); } },
    tend: e => { if (e.on) { add('big', { x: e.x, y: e.y - 40 }, { time: 1.1 }); cheer(); say('tendYes', { w: name(map.tools[e.n].word) }); keep(); } else { bad(); if (mine(e)) say('clue' + e.i); } },
    turn: e => { beep(420 + e.n * 90, .08); if (mine(e)) say('turn', { w: name(map.gates[e.i].way[e.n]) }); keep(); },
    set: e => { const w = name(map.gates[e.i].way[e.n]); if (e.on) { add('big', { x: e.x, y: e.y - 60 }, { time: 1.2 }); for (const [f, d] of [[523, 0], [659, .1], [784, .2], [1047, .3]]) beep(f, .18, d); say('setYes', { w }); keep(); } else { bad(); if (mine(e)) say('setNo', { w }); } },
    lead: e => { beep(700, .08); if (mine(e)) say('lead', { a: name(map.animals[e.n].id) }); }, nest: e => { const a = name(map.animals[e.i].id), w = name(map.homes[e.n].id); if (e.on) { good(e); say('nestYes', { a, w }); } else { bad(); if (mine(e)) say('nestNo', { a, w }); } }
  };
}

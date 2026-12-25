// What is heard and said in Chapter 9 when something happens. The rules are in c09-rules.js; here nothing is decided.
export function hear({ x, map, t, s, add, tipText, keep, mine }) {
  const { beep, cheer } = x.port, good = e => { add('stars', { x: e.x, y: e.y - 40 }); beep(784, .1); beep(1047, .14, .1); }, bad = () => beep(262, .12), say = (key, v) => tipText(t('sun.' + key, v)), of = (key, i) => t('sun.' + key)[i];
  return {
    sigil: e => { add('big', { x: e.x, y: e.y - 70 }, { time: 1.1 }); [523, 659, 784].slice(0, 3).forEach((f, i) => beep(f, .16, i * .1)); tipText(`${of('sigils', e.i)}!`); keep(); },
    hall: e => { add('big', { x: e.x, y: e.y - 60 }, { time: 1.5 }); cheer(); say(['light', 'courage', 'wisdom', 'open'][e.i], {}); keep(); },
    thing: e => { beep(880, .08); if (mine(e)) say('thing', { w: of('things', e.n) }); },
    put: e => { const v = { w: of('things', e.n), p: of('homes', e.i) }; if (e.on) { good(e); say('putYes', v); keep(); } else { bad(); if (mine(e)) say('putNo', v); } },
    warm: e => { beep(494 + e.n * 110, .12); add('stars', { x: e.x, y: e.y - 60 }); if (mine(e)) tipText(e.n < 3 ? of('moves', e.n - 1) : `${of('moves', 2)} ${of('warm', Object.keys(s.heroes).length > 1 && !e.on ? 1 : 0)}`); keep(); },
    way: e => { if (e.on) { good(e); tipText(of('wayYes', e.i)); keep(); } else { bad(); if (mine(e)) tipText(of('wayNo', e.i)[e.n]); } },
    cool: e => { beep(660 - e.n * 90, .3); add('sing', { x: e.x, y: e.y + 40 }, { time: 1.2 }); if (e.n < 3) tipText(of('cool', e.n - 1)); keep(); },
    grip: e => { beep(392, .1); if (mine(e) && Object.keys(s.heroes).length > 1 && !s.hold.every(Boolean)) say('grip', {}); },
    count: e => { beep([523, 587, 784][e.n - 1], .22); x.read(of('count', e.n - 1)); add('text', { x: e.x, y: e.y - 60 }, { text: of('count', e.n - 1), time: .8 }); },
    heave: e => { if (e.on) { beep(988, .1); } else { bad(); if (mine(e)) say('early', {}); } },
    bring: e => { beep(980, .1); if (mine(e)) say('bring', { w: of('gifts', e.n) }); }, give: e => { good({ x: e.x, y: e.y - 90 }); tipText(of('give', e.n)); keep(); },
    word: e => { beep(880, .08); const w = map.stones[e.n].word; if (mine(e)) x.read(w, /^[a-z]/i.test(w) ? (['ikan', 'bola'].includes(w) ? 'ms' : 'en') : 'zh'); },
    lid: e => { const c = map.chests[e.i]; if (e.on) { good(e); tipText([...c.shown, c.word].join(' · '), c.word, ['en', 'zh', 'ms'][e.i]); keep(); } else { bad(); if (mine(e)) say('lidNo', { w: map.stones[e.n].word, a: c.shown.join(' · ') }); } },
    found: e => { add('big', e, { time: 1.4 }); cheer(); say('treasure', {}); keep(); }
  };
}

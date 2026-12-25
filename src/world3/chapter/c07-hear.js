// What is heard and said in Chapter 7 when something happens. The rules are in c07-rules.js; here nothing is decided.
// Money is written the way the book writes it (RM8, 60 仙) and read the way people say it (八令吉).
import { worth } from './c07-rules.js';
export function hear({ x, map, t, s, add, tipText, keep, mine }) {
  const { beep, cheer } = x.port, good = e => { add('stars', { x: e.x, y: e.y - 40 }); beep(784, .1); beep(1047, .14, .1); }, bad = () => beep(262, .12), coin = v => { beep(1200 + (100 - Math.min(100, v)) * 6, .07); beep(1500 + (100 - Math.min(100, v)) * 6, .12, .06); };
  const zh = x.lang() === 'zh', sen = t('bazaar.unit'), show = v => (/^RM/.test(v) ? v : `${v} ${sen}`), loud = v => (/^RM/.test(v) ? `${v.slice(2)}${zh ? '令吉' : ' ringgit'}` : `${v}${zh ? sen : ' ' + sen}`), total = o => { const n = o.money.reduce((a, v) => a + worth(v), 0); return /^RM/.test(o.money[0]) ? 'RM' + n / 100 : String(n); };
  // v: money in the text; it is shown in one way and read in the other
  const say = (key, money, v = {}) => { const fill = f => ({ ...v, ...Object.fromEntries(Object.entries(money).map(([k, m]) => [k, Array.isArray(m) ? m.map(f).join(zh ? '、' : ', ') : f(m)])) }); tipText(t('bazaar.' + key, fill(show)), t('bazaar.' + key, fill(loud)), x.lang()); };
  return {
    good: e => { beep(560, .08); if (mine(e)) say('good', { p: map.parcels[e.n].price }); },
    gave: e => { const p = map.parcels[e.n].price, o = map.stalls[e.i]; if (e.on) { good(e); beep(1319, .2, .2); say('gaveYes', { p }); keep(); } else { bad(); if (mine(e)) say('gaveNo', { n: total(o), p }); } },
    coin: e => { const v = String(map.coins[e.n][2]); coin(Number(v)); if (e.on) add('stars', { x: e.x, y: e.y - 20 }); if (mine(e)) say(e.on ? 'coinIn' : 'coinOut', { p: v }); },
    pay: e => { const want = map.shop[e.i], w = t('bazaar.things')[e.i]; if (e.on) { add('big', { x: e.x, y: e.y - 60 }, { time: 1.1 }); for (const [f, d] of [[784, 0], [988, .1], [1175, .2], [1568, .3]]) beep(f, .16, d); if (want.price === 100) say('payRinggit', { n: '100', p: 'RM1' }, { w }); else say('payYes', { n: String(e.n) }, { w }); keep(); } else { bad(); if (!mine(e)) return; if (!e.n) say('payEmpty', {}); else say(e.n < want.price ? 'payLess' : 'payMore', { n: String(e.n), d: String(Math.abs(want.price - e.n)) }); } },
    lantern: e => { const p = map.lamps[e.n][2]; if (e.on) { add('big', { x: e.x, y: e.y - 120 }, { time: 1 }); const k = [523, 587, 659, 784, 1047][e.i]; beep(k, .2); beep(k * 1.5, .24, .12); say(e.i < map.lamps.length - 1 ? 'lampYes' : 'lampLast', { p }); keep(); } else { bad(); if (mine(e)) say('lampNo', { p }); } },
    hang: e => { beep(500 + e.n * 70, .1); if (e.on) { good(e); if (mine(e)) say('hangYes', {}, { n: e.n }); } keep(); },
    found: e => { add('big', e, { time: 1.4 }); cheer(); say('fest', {}); keep(); }
  };
}

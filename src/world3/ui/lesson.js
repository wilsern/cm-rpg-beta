// Lessons and revision: look at the pages, answer, and after a mistake see why, then a worked example, then a new question.
// The same screen serves both: `learn` (a lesson until it is mastered) and `revise` (Learn & Earn, mastered lessons only).
import { cleanRecord, nextQuestion, lessonDone } from '../learn/mastery.js'; import { nextRevision, dayOf, REVISION } from '../earn/rewards.js'; import { answer, revise } from '../progress.js'; import { picture } from './pictures.js'; import { star, coin, back } from './icons.js';
export const pips = (l, id, rec) => `<span class="pips">${[1, 2].map(n => `<i class="${rec.ideas[id].done || rec.ideas[id].run >= n ? 'on' : ''}"></i>`).join('')}</span>`;
export const ideaName = (x, l, id) => x.data.names[l.id]?.ideas[id]?.[x.lang()] ?? l.names[id];
export const lessonName = (x, l) => x.data.names[l.id]?.title[x.lang()] ?? l.title;

const whole = s => s.replace(/(\p{L})-(?=\p{L})/gu, '$1\u2011');   // syllables stay on one line: pa-yung
export function lessonScreen(x, { lesson: only = null, home }) {
  const { esc, t } = x, learning = !!only && !lessonDone(only, cleanRecord(only, x.w3().learn[only.id])), pool = only ? [only] : x.data.required.concat(x.data.extra).map(id => x.data.lessons[id]).filter(l => lessonDone(l, cleanRecord(l, x.w3().learn[l.id])));
  let view = 'ask', page = 0, L = only ?? pool[0], q = null, order = [], picked = [], locked = false, timer = 0, last = null, html = '', helpGo = 'ask';
  const rec = () => cleanRecord(L, x.w3().learn[L.id]), rounds = () => x.w3().rounds, today = () => { const o = x.w3().today; return o?.day === dayOf(x.now()) ? o : { right: [], paid: 0 }; };
  const left = () => Math.max(0, rounds() - today().paid), full = () => Math.min(REVISION.answers, Math.max(0, today().right.length - today().paid * REVISION.answers));
  const head = () => `<header class="bar"><button class="tool" data-do="leave" aria-label="${esc(t('leave'))}">${back()}</button><h1>${esc(learning ? lessonTitle() : t('earn'))}</h1>${learning ? `<div class="ideas">${L.concepts.map(c => `<span>${pips(L, c, rec())}${esc(ideaName(x, L, c))}</span>`).join('')}</div>` : left() ? `<div class="slots">${[1, 2, 3, 4, 5].map(n => star(full() >= n)).join('')}</div>` : ''}</header>`;
  const lessonTitle = () => (x.lang() === L.lang ? L.title : `${L.title} · ${lessonName(x, L)}`);
  const pal = (who, anim, words, more = '') => `<div class="pal">${x.figure(who, anim)}<div><p class="bubble" id="w3bubble">${esc(words)}</p>${more ? `<p class="more">${more}</p>` : ''}</div></div>`, frame = desk => { html = `${head()}<div class="main room"><div class="desk" aria-live="polite">${desk}</div></div>`; x.draw(); };
  function teach() { view = 'teach'; const p = L.teach[page], end = page === L.teach.length - 1; frame(`<div class="sheet"><div class="pic">${picture(p.visual)}</div><p class="ask">${x.speaker(p.say ?? p.text, L.lang)}<span>${esc(whole(p.text))}</span></p></div>${pal('teacher', 'talk', t('first'), `<button class="go" data-do="${end ? 'ask' : 'page'}">${esc(t(end ? 'go' : 'next'))}</button>`)}`); x.read(p.say ?? p.text, L.lang); }
  function ask() {
    clearTimeout(timer); view = 'ask'; let n; if (learning) { n = nextQuestion(L, rec(), x.rand); if (!n) return party(); } else { n = nextRevision(pool, x.w3(), x.now(), x.rand, last); if (!n) return done(); L = n.lesson; }
    q = n.question; last = q.id; picked = []; locked = false; order = q.type === 'order' ? q.choices.map((_, i) => i) : shuffle(q.choices.map((_, i) => i), x.rand);   // answers change places, so nobody learns a position
    const long = q.choices.some(c => c.length > 6) ? ' long' : '', shown = i => (q.faces ? `<span class="face">${picture(q.faces[i])}</span>${q.labels ? `<small>${esc(q.choices[i])}</small>` : ''}` : esc(q.choices[i])), body = q.type === 'order' ? `<div class="row" id="w3slots">${slots()}</div><div class="row">${q.choices.map((c, i) => `<button class="a" style="min-width:clamp(66px,8vw,100px)" data-do="put" data-arg="${i}">${esc(c)}</button>`).join('')}</div>` : `<div class="answers${q.faces ? ` faces n${q.choices.length}` : q.choices.length === 3 ? ' three' : ''}">${order.map(i => `<button class="a${q.faces ? '' : long}" data-do="pick" data-arg="${i}"${q.faces ? ` aria-label="${esc(q.choices[i])}"` : ''}>${shown(i)}</button>`).join('')}</div>`;
    const heard = x.read(q.say, L.lang);   // a listening question on a device without a voice shows its words, so a parent can read them out
    frame(`<div class="sheet" data-q="${esc(q.id)}"><p class="ask">${x.speaker(q.say, L.lang)}<span>${esc(q.listen && !heard ? q.say : q.prompt)}</span></p>${q.visual ? `<div class="pic">${picture(q.visual)}</div>` : ''}${body}</div>${pal('hero', 'idle', t(q.type === 'order' ? 'order' : 'pick'), q.type === 'order' ? `<button class="quiet" data-do="redo">${esc(t('redo'))}</button>` : '')}`);
  }
  const slots = () => q.choices.map((_, i) => `${i ? '<span class="arrow">›</span>' : ''}<span class="slot${i < picked.length ? ' full' : ''}">${i < picked.length ? esc(q.choices[picked[i]]) : ''}</span>`).join('');
  const refill = () => { x.root.querySelector('#w3slots').innerHTML = slots(); for (const b of x.root.querySelectorAll('[data-do=put]')) { const u = picked.includes(+b.dataset.arg); b.classList.toggle('used', u); b.disabled = u; } };
  function judge(given) {
    if (locked) return; locked = true; let r = null; const ok = x.save(p => { r = (learning ? answer : revise)(p, L, q.id, given, x.now(), x.newId); if (r.error) return false; Object.assign(p, r.player); }); if (!ok) { locked = false; picked = []; if (q.type === 'order') refill(); return; }
    const all = s => x.root.querySelectorAll(s); all('.a').forEach(b => { b.disabled = true; }); const redo = x.root.querySelector('[data-do=redo]'); if (redo) redo.disabled = true;
    if (q.type === 'order') all('.slot').forEach((s, i) => { const good = given[i] === q.answer[i]; s.classList.add(good ? 'right' : 'again'); if (!good) s.textContent = q.choices[q.answer[i]]; }); else { x.root.querySelector(`.a[data-arg="${q.answer}"]`).classList.add('right'); if (!r.right) x.root.querySelector(`.a[data-arg="${given}"]`).classList.add('again'); }
    x.root.querySelector('header.bar').outerHTML = head(); x.sync?.soon?.();
    if (r.right) { x.port.beep(740, .1); x.port.beep(988, .14, .1); const words = r.ideaNow && learning ? t('ideaNow') : t('good')[Math.floor(x.rand() * 3)]; x.root.querySelector('#w3bubble').textContent = words; const f = x.root.querySelector('.pal .fig'); if (f) f.dataset.anim = 'cheer'; timer = setTimeout(() => { if (x.screen !== me) return; if (r.mastered) party(x.trial ? null : r.reward); else if (!learning && r.reward?.stars) round(r.reward); else ask(); }, 1300); return; }
    x.port.beep(330, .12); const ex = L.examples[q.concept]; helpGo = r.help && learning ? 'again' : 'ask';
    x.root.querySelector('.pal').outerHTML = `<div class="pal"><div class="help"><h2>${x.figure('teacher', 'idle')}${esc(t(r.help ? 'help' : 'wrong'))}</h2>${r.help ? `<p>${esc(t('easy'))}</p>` : ''}<div><b>${esc(t('why'))}</b><p>${esc(whole(q.why))}</p></div><div><b>${esc(t('example'))}</b><p>${esc(whole(ex.text))}</p><div class="pic">${picture(ex.visual)}</div></div><button class="go" data-do="${helpGo}">${esc(t(helpGo === 'again' ? 'next' : 'fresh'))}</button></div></div>`;
    x.root.querySelector('.help').scrollIntoView({ block: 'nearest' }); x.read(q.why, L.lang);
  }
  const prize = r => `<div class="prize"><span>${star()}${esc(t('stars', { n: r.stars }))}</span><span>${coin()}${esc(t('gold', { n: r.gold }))}</span></div>`, end = (title, inner) => { view = 'party'; frame(`<div class="party">${x.figure('hero', 'cheer')}<h2>${esc(title)}</h2>${inner}</div>`); x.port.cheer(); };
  const party = r => { end(t('learned'), `${r ? prize(r) : ''}<button class="go" data-do="leave">${esc(t('back'))}</button>`); x.read(t('learned')); };
  const round = r => end(t('earnRound'), `${prize(r)}<p>${esc(left() ? t('earnLeft', { n: left() }) : t('earnDone'))}</p><div class="prize">${left() ? `<button class="go" data-do="ask">${esc(t('earnMore'))}</button>` : `<button class="quiet" data-do="ask">${esc(t('practice'))}</button>`}<button class="quiet" data-do="leave">${esc(t('earnStop'))}</button></div>`);
  const done = () => end(t('earnDone'), `<button class="go" data-do="leave">${esc(t('back'))}</button>`);
  function hello() { view = 'hello'; frame(`<div class="party">${x.figure('teacher', 'talk')}<h2>${esc(t('earn'))}</h2><p>${esc(!pool.length ? t('earnNone') : rounds() === 0 ? t('earnOff') : left() ? t('earnHow', { n: rounds() }) : t('earnDone'))}</p>${pool.length && left() ? `<p><b>${esc(t('earnLeft', { n: left() }))}</b></p>` : ''}<div class="prize">${pool.length ? `<button class="go" data-do="ask">${esc(t(left() ? 'earnGo' : 'practice'))}</button>` : ''}<button class="quiet" data-do="leave">${esc(t('back'))}</button></div></div>`); }
  const me = {
    html: () => html, open() { if (learning) { if (rec().seen.length) ask(); else teach(); } else if (only) teach(); else hello(); }, close() { clearTimeout(timer); x.port.hush(); },
    get state() { return { view, question: q?.id, lesson: L?.id, learning }; },
    on: { leave: () => home(), page: () => { page++; teach(); }, ask, again: () => { page = 0; teach(); }, pick: i => judge(+i), put: i => { if (locked || picked.includes(+i)) return; picked.push(+i); refill(); if (picked.length === q.choices.length) judge([...picked]); }, redo: () => { if (!locked) { picked = []; refill(); } } }
  };
  return me;
}
export function shuffle(list, rand) { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

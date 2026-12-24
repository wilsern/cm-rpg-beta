// The ten chapters of World 3. A chapter that is not finished yet is locked and says "Coming soon"; it has no button at all.
import { back, star, lock } from './icons.js'; import { cleared } from './academy.js';
export function chaptersScreen(x, { home, go }) {
  const { esc, t, data } = x, done = x.w3().story.done, open = cleared(x.data, x.w3()), ready = new Map(data.chapters.map(c => [c.id, c]));
  const tile = (place, i) => { const id = `w03.c${String(i + 1).padStart(2, '0')}`, c = ready.get(id), got = c ? c.missions.map(k => done.includes(`${id}.m0${k}`)) : [], shut = !!c && i > open; return `<article class="tile ${c ? (shut ? 'soon wait' : '') : 'soon'}"><h3>${esc(t('chapterNo', { n: i + 1 }))}<br>${esc(place[x.lang()])}</h3>${shut ? `${lock()}<p><b>${esc(t('first1', { n: i }))}</b></p>` : c ? `<div class="slots">${got.map(g => star(g)).join('')}</div><button class="go" data-do="go" data-arg="${i}">${esc(t(done.includes(id) ? 'again' : 'toChapter'))}</button>` : `${lock()}<p><b>${esc(t('coming'))}</b></p>`}</article>`; };
  return { html: () => `<header class="bar"><button class="tool" data-do="home" aria-label="${esc(t('back'))}">${back()}</button><h1>${esc(t('chapters'))}</h1></header><div class="main"><div class="hall"><div class="grid ten">${data.places.map(tile).join('')}</div></div></div>`, on: { home: () => home(), go: i => go(+i) } };
}

// The ten chapters of World 3. A chapter that is not finished yet is locked and says "Coming soon"; it has no button at all.
import { back, star, lock } from './icons.js';
export function chaptersScreen(x, { home }) {
  const { esc, t, data } = x, done = x.w3().story.done, ready = new Map(data.chapters.map(c => [c.id, c]));
  const tile = (place, i) => { const id = `w03.c${String(i + 1).padStart(2, '0')}`, c = ready.get(id), got = c ? c.missions.map(k => done.includes(`${id}.m0${k}`)) : []; return `<article class="tile ${c ? '' : 'soon'}"><h3>${esc(t('chapterNo', { n: i + 1 }))}<br>${esc(place[x.lang()])}</h3>${c ? `<div class="slots">${got.map(g => star(g)).join('')}</div><button class="go" data-do="home">${esc(t(done.includes(id) ? 'again' : 'toChapter'))}</button>` : `${lock()}<p><b>${esc(t('coming'))}</b></p>`}</article>`; };
  return { html: () => `<header class="bar"><button class="tool" data-do="home" aria-label="${esc(t('back'))}">${back()}</button><h1>${esc(t('chapters'))}</h1></header><div class="main"><div class="hall"><div class="grid ten">${data.places.map(tile).join('')}</div></div></div>`, on: { home } };
}

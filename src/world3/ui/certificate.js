// The certificate for finishing the ten chapters of a world: the hero and the chapters, never a real name.
import { star, sun } from './icons.js';
export function certificate(x) {
  const { esc, t, data } = x, l = x.lang(), done = new Set(x.w3().story.done), c = x.port.player().char, name = { luna: 'Luna', mimi: 'Mimi', coco: 'Coco' }[c] ?? 'Luna';
  return `<div class="cert"><div class="ray">${sun()}</div><h2>${esc(t('certTitle'))}</h2>${x.figure('hero', 'cheer')}<h3>${esc(name)}</h3><p>${esc(t('certText'))}</p><ol>${data.places.map((p, i) => `<li>${star(done.has(`w03.c${String(i + 1).padStart(2, '0')}`))}<span>${i + 1}. ${esc(p[l])}</span></li>`).join('')}</ol></div>`;
}

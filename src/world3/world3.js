// World 3 from the outside: one function. The game (or the preview page) hands over its port, the pictures and the lessons.
//   openWorld3({ mount, port, data, art, sync }) => { close() }
// data: see content/pack.mjs · art: where a picture sheet lies · sync: optional, the parent cloud (src/cloud/sync.js)
import { createFrame } from './ui/frame.js'; import { createArt } from './ui/art.js'; import { academy } from './ui/academy.js'; import { C01 } from './chapter/c01.js'; import { LOOK } from './chapter/c01-look.js'; import { missing } from './port.js'; import { supply } from './ui/pictures.js';
const MAPS = { 'w03.c01': { map: C01, look: LOOK } };
export function openWorld3({ mount, port, data, where, sync = null, now, newId, rand, shield = false, onClose }) {
  const lack = missing(port); if (lack.length) throw new Error('World 3 needs: ' + lack.join(', '));
  const chapters = data.chapters.filter(c => MAPS[c.id]).map(c => ({ ...c, ...MAPS[c.id] })), first = chapters[0];
  const x = createFrame({ mount, port, data: { ...data, chapters, required: first.required, extra: data.order.filter(id => id.startsWith(first.id + '.') && !first.required.includes(id)) }, art: createArt(where), sync, shield, ...(now ? { now } : {}), ...(newId ? { newId } : {}), ...(rand ? { rand } : {}), onClose });
  if (data.drafts?.length) { const s = where('w3-things'); supply({ things: { ...s.meta, src: s.src }, strokeData: data.strokes }); }   // the pictures of the lessons
  x.root.style.setProperty('--hall', `url("${new URL(where('w3-c01-hall').src, document.baseURI).href}")`); x.show(academy(x)); return x;
}

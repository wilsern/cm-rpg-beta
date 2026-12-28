// World 3 from the outside: one function. The game (or the preview page) hands over its port, the pictures and the lessons.
//   openWorld3({ mount, port, data, art, sync }) => { close() }
// data: see content/pack.mjs · where: where a picture sheet lies · sounds: { list, base } the approved recordings (src/voice.js) · sync: optional, the parent cloud (src/cloud/sync.js) · shop: the Star Shop is open in this game
import { createFrame } from './ui/frame.js'; import { createArt } from './ui/art.js'; import { academy } from './ui/academy.js'; import { C01 } from './chapter/c01.js'; import { LOOK } from './chapter/c01-look.js'; import { scene } from './chapter/c01-scene.js'; import { C02 } from './chapter/c02.js'; import { LOOK as LOOK2 } from './chapter/c02-look.js'; import { scene as scene2 } from './chapter/c02-scene.js'; import { hear as hear3 } from './chapter/c03-hear.js'; import { C03 } from './chapter/c03.js'; import { LOOK as LOOK3 } from './chapter/c03-look.js'; import { scene as scene3 } from './chapter/c03-scene.js';
import { hear as hear4 } from './chapter/c04-hear.js'; import { C04 } from './chapter/c04.js'; import { LOOK as LOOK4 } from './chapter/c04-look.js'; import { scene as scene4 } from './chapter/c04-scene.js'; import { missing } from './port.js'; import { supply } from './ui/pictures.js';
import { hear as hear5 } from './chapter/c05-hear.js'; import { C05 } from './chapter/c05.js'; import { LOOK as LOOK5 } from './chapter/c05-look.js'; import { scene as scene5 } from './chapter/c05-scene.js';
import { hear as hear6 } from './chapter/c06-hear.js'; import { C06 } from './chapter/c06.js'; import { LOOK as LOOK6 } from './chapter/c06-look.js'; import { scene as scene6 } from './chapter/c06-scene.js';
import { hear as hear7 } from './chapter/c07-hear.js'; import { C07 } from './chapter/c07.js'; import { LOOK as LOOK7 } from './chapter/c07-look.js'; import { scene as scene7 } from './chapter/c07-scene.js';
import { hear as hear9 } from './chapter/c09-hear.js'; import { C09 } from './chapter/c09.js'; import { LOOK as LOOK9 } from './chapter/c09-look.js'; import { scene as scene9 } from './chapter/c09-scene.js';
import { hear as hear10 } from './chapter/c10-hear.js'; import { C10 } from './chapter/c10.js'; import { LOOK as LOOK10 } from './chapter/c10-look.js'; import { scene as scene10 } from './chapter/c10-scene.js';
import { hear as hear8 } from './chapter/c08-hear.js'; import { C08 } from './chapter/c08.js'; import { LOOK as LOOK8 } from './chapter/c08-look.js'; import { scene as scene8 } from './chapter/c08-scene.js';
const MAPS = { 'w03.c01': { map: C01, look: LOOK, scene }, 'w03.c02': { map: C02, look: LOOK2, scene: scene2 }, 'w03.c03': { map: C03, look: LOOK3, scene: scene3, hear: hear3 }, 'w03.c04': { map: C04, look: LOOK4, scene: scene4, hear: hear4 },
  'w03.c05': { map: C05, look: LOOK5, scene: scene5, hear: hear5 }, 'w03.c06': { map: C06, look: LOOK6, scene: scene6, hear: hear6 },
  'w03.c07': { map: C07, look: LOOK7, scene: scene7, hear: hear7 }, 'w03.c08': { map: C08, look: LOOK8, scene: scene8, hear: hear8 },
  'w03.c09': { map: C09, look: LOOK9, scene: scene9, hear: hear9 }, 'w03.c10': { map: C10, look: LOOK10, scene: scene10, hear: hear10 } };
export function openWorld3({ mount, port, data, where, sounds = {}, sync = null, shop = false, now, newId, rand, shield = false, onClose }) {
  const lack = missing(port); if (lack.length) throw new Error('World 3 needs: ' + lack.join(', '));
  const chapters = data.chapters.filter(c => MAPS[c.id]).map(c => ({ ...c, ...MAPS[c.id], cards: data.order.filter(id => id.startsWith(c.id + '.')) }));
  const x = createFrame({ mount, port, data: { ...data, chapters }, art: createArt(where), sounds, sync, shop, shield, ...(now ? { now } : {}), ...(newId ? { newId } : {}), ...(rand ? { rand } : {}), onClose });
  { const s = where(data.drafts?.length ? 'w3-things' : 'w3-words'); if (s?.meta) supply({ things: { ...s.meta, src: s.src }, strokeData: data.strokes }); const m = where('w3-money'); supply({ money: m?.meta ? { ...m.meta, src: m.src } : null }); }   // the pictures of the lessons; w3-words: only those of the approved chapters
  x.root.style.setProperty('--hall', `url("${new URL(where('w3-c01-hall').src, document.baseURI).href}")`); x.show(academy(x)); return x;
}

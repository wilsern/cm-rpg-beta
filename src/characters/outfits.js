// The clothes a hero wears. The hero stays the same (Luna, Mimi or Coco); only the pictures change. p.wear is '' for the
// clothes they always had. The other tablet tells its clothes with its pose (net/protocol.js), nothing else depends on them.
export const OUTFITS = ['desert'];   // Solar Knight, Desert Ranger, Sun Sorceress: approved by the owner on 26 Dec 2026
export const cleanWear = v => (OUTFITS.includes(v) ? v : '');
// How a child gets them (owner, 26 Dec 2026): by finishing Chapter 1 of World 3. In the beta they are free (build-info.js).
const EARN = { desert: 'w03.c01' }, free = () => globalThis.CM_BUILD?.clothesFree === true, done = (p, chapter) => Array.isArray(p?.w3?.story?.done) && p.w3.story.done.includes(chapter);
export const mayWear = (p, wear) => cleanWear(wear) === wear && (!wear || free() || done(p, EARN[wear]));
export const allowedWear = p => (mayWear(p, cleanWear(p?.wear)) ? cleanWear(p?.wear) : '');   // what a save may keep
// World 3 shows it among the rewards of that chapter, as one of its items.
export const prizeOf = (p, chapter) => (!free() && chapter === EARN.desert ? { luna: 'solar-knight', mimi: 'desert-ranger', coco: 'sun-sorceress' }[p?.char] ?? '' : '');
// The name of the set of pictures: 'luna' or 'luna-desert'.
export const lookOf = (char, wear) => (cleanWear(wear) ? `${char}-${wear}` : char);
let twin = '';   // the last clothes heard of from the other tablet; they stay when the line is slow for a moment
export const setTwinWear = v => { twin = cleanWear(v); };
export const twinWear = () => twin;

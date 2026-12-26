// The clothes a hero wears. The hero stays the same (Luna, Mimi or Coco); only the pictures change. p.wear is '' for the
// clothes they always had. The other tablet tells its clothes with its pose (net/protocol.js), nothing else depends on them.
export const OUTFITS = ['desert'];   // Solar Knight, Desert Ranger, Sun Sorceress: approved by the owner on 26 Dec 2026
export const cleanWear = v => (OUTFITS.includes(v) ? v : '');
// Which clothes this child may put on. In the beta all of them, so that they can be tried; the owner decides how they are earned.
export const mayWear = (p, wear) => cleanWear(wear) === wear;
// The name of the set of pictures: 'luna' or 'luna-desert'.
export const lookOf = (char, wear) => (cleanWear(wear) ? `${char}-${wear}` : char);
let twin = '';   // the last clothes heard of from the other tablet; they stay when the line is slow for a moment
export const setTwinWear = v => { twin = cleanWear(v); };
export const twinWear = () => twin;

// Hero save data and the three heroes.
// In the 2D renderer, Luna, Mimi and Coco are sprites cut from the character turnaround sheet
// (docs/reference/luna-mimi-coco-turnaround.png). Real rigged GLB models are still to come (M3).
// Combat is the same for all three until the class abilities arrive (M4).
export const COLORS = ['#c8301e', '#2f6fd6', '#d8901a', '#7a44c8', '#1f9a6a', '#d04a8a'];
export const SLOTK = ['weapon', 'helm', 'armor', 'shield'];

export const CHARACTERS = {
  luna: { cls: 'fighter', color: '#c8301e' },   // white bunny, sword and shield
  mimi: { cls: 'archer', color: '#1f9a6a' },    // lavender cat, bow
  coco: { cls: 'magician', color: '#7a44c8' }   // cream lop-eared bunny, staff and spellbook
};
export const CHAR_IDS = Object.keys(CHARACTERS);
export const defaultChar = slot => (slot === 1 ? 'mimi' : 'luna');

export function newPlayer(name, color, char = 'luna') {
  return {
    name, color, char, wear: '', lvl: 1, xp: 0, gold: 5, hp: 5, potions: 1, bag: [],
    eq: { weapon: null, helm: null, armor: null, shield: null },
    stats: { math: [0, 0], zh: [0, 0], ms: [0, 0], en: [0, 0] },
    streak: 0, kills: 0, bosses: 0, stage: 1, skills: 0, seal: false,
    round: 1, power: 0, cards: [], pet: null,   // M4: round after the demon king, special power bar, monster cards, pet
    area: 'forest',                              // island step I1: 'forest' or 'island', where this hero last was
    isl: { step: 0, claimed: [], seen: [], shells: [], talked: [], gates: [], last: null }   // island step I2: mission progress (see world/mission.js)
  };
}

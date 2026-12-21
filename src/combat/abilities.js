// Hero abilities and companions (Paradise Island plan, step I3). Battles stay quiz battles: a right answer is the
// only way to attack. Each hero has three abilities; the chosen one fires on the next right answer, paid from the
// M4 power bar (0, 1 or 2 power). The full-bar specials (Sword Storm, Triple Arrow, Meteor Spell) are unchanged.
// Speed of answering never changes damage.
import { CHARACTERS, CHAR_IDS } from '../characters/character-data.js';

export const ABILITIES = {
  luna: [{ id: 'slash', cost: 0, mul: 1 }, { id: 'shield', cost: 1, mul: .5, shield: true }, { id: 'heavy', cost: 2, mul: 2 }],
  mimi: [{ id: 'arrow', cost: 0, mul: 1 }, { id: 'multi', cost: 1, mul: 1, splash: .5, max: 2 }, { id: 'critshot', cost: 2, mul: 2.5 }],
  coco: [{ id: 'bolt', cost: 0, mul: 1 }, { id: 'heal', cost: 1, mul: .5, heal: 2 }, { id: 'boom', cost: 2, mul: 1.5, splash: 1.5, max: 9 }]
};
export const SPLASH_R = 220;   // "nearby" for area attacks and healing, in map units
export const abilitiesOf = p => ABILITIES[p?.char] || ABILITIES.luna;
// The ability that will actually fire: the chosen one if the power bar can pay for it, else the free one.
export function usable(p, i) { const a = abilitiesOf(p)[i | 0] || abilitiesOf(p)[0]; return (p.power | 0) >= a.cost ? a : abilitiesOf(p)[0]; }
// Damage after the ability (at least 1).
export const abilityDamage = (d, a) => Math.max(1, Math.round(d * a.mul));
export const splashDamage = (d, a) => Math.max(1, Math.round(d * (a.splash || 0)));

// Companions: in single-player the two heroes not chosen follow the leader. They can't be hurt and never fight
// on their own. After each right answer: Luna or Mimi adds +1 damage (taking turns if both follow), and Coco gives
// back 1 heart every third right answer.
export const companionsOf = p => CHAR_IDS.filter(c => c !== p?.char);
export function companionHelp(p, rights) {
  const cs = companionsOf(p), hitters = cs.filter(c => c !== 'coco');
  const by = hitters.length ? hitters[(rights - 1) % hitters.length] : null;
  const heal = cs.includes('coco') && rights > 0 && rights % 3 === 0;
  return { by, plus: by ? 1 : 0, heal: heal ? 1 : 0 };
}
export const compColor = c => CHARACTERS[c]?.color || '#888';

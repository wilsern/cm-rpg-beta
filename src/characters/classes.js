// Class abilities (M4). Every bonus still needs a right answer: no answer, no attack.
//  Luna, fighter: +2 life.          Special: Sword Storm.
//  Mimi, archer: first hit of each battle +1.   Special: Triple Arrow.
//  Coco, magician: one hint per battle (two wrong answers removed).   Special: Meteor Spell.
// Specials use a power bar: each right answer in battle adds 1; when full, the Special button arms it and the
// next right answer hits for 3 times the attack. A wrong answer does not cancel an armed special.
import { CHARACTERS } from './character-data.js';

export const POWER_MAX = 5, SPECIAL_MUL = 3;
export const CLASSES = {
  fighter: { hp: 2, first: 0, hints: 0, special: 'storm' },
  archer: { hp: 0, first: 1, hints: 0, special: 'arrows' },
  magician: { hp: 0, first: 0, hints: 1, special: 'meteor' }
};
export const clsOf = p => CLASSES[CHARACTERS[p?.char]?.cls] || CLASSES.fighter;
export const specialOf = p => clsOf(p).special;
export const legendaryEquipped = p => ['luna','mimi','coco'].includes(p?.char)&&p.eq?.weapon?.s==='weapon'&&p.eq.weapon.r===3&&p.eq.weapon.legend===p.char;
export const legendarySpecialDamage = (p,base,state) => answerDamage(p,base,state)+(state.armed&&legendaryEquipped(p)?Math.ceil(base/2):0);

// Damage of a right answer in battle. state: { armed, firstDone } for this battle.
export function answerDamage(p, base, state) {
  const c = clsOf(p);
  let d = base + (!state.firstDone ? c.first : 0);
  if (state.armed) d = d * SPECIAL_MUL;
  return d;
}
export const addPower = (p, n = 1) => { p.power = Math.min(POWER_MAX, (p.power | 0) + n); return p.power; };
export const powerFull = p => (p.power | 0) >= POWER_MAX;

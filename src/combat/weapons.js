// Weapon level-up at the camp blacksmith (M4): +1 to +5. Each level adds 1 attack and makes the weapon glow brighter.
// Upgrading costs gold and one right maths answer; a wrong answer costs nothing and can be tried again.
export const WEAPON_MAX = 5;
export const SMITH_COST = [0, 15, 25, 40, 60];   // index = current level → gold to reach the next level
export const wLevel = it => Math.min(WEAPON_MAX, Math.max(1, (it && it.lv) | 0 || 1));
export const wBonus = it => (it && it.s === 'weapon' ? wLevel(it) - 1 : 0);
export const smithCost = it => (wLevel(it) >= WEAPON_MAX ? 0 : SMITH_COST[wLevel(it)]);

// 'none' (no weapon), 'max', 'gold' (not enough), or 'ok'
export function canUpgrade(p) {
  const w = p.eq.weapon;
  if (!w) return 'none';
  if (wLevel(w) >= WEAPON_MAX) return 'max';
  return p.gold >= smithCost(w) ? 'ok' : 'gold';
}
export function upgrade(p) {
  if (canUpgrade(p) !== 'ok') return false;
  const w = p.eq.weapon; p.gold -= smithCost(w); w.lv = wLevel(w) + 1; w.price = (w.price | 0) + 4;
  return true;
}

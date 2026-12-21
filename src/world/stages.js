// Five stages, each with its own boss; stage 5 ends with the demon king (M4, replaces V1's endless stages).
// After the demon king the heroes start a new round: stage 1 again, stronger monsters, levels and gear kept.
export const STAGE_COUNT = 5;
export const STAGE_BOSS = ['slime', 'mush', 'bat', 'ghost', 'demon'];
export const DEMON_CRITS = 3;   // the demon king needs three critical questions instead of one

export const bossKind = stage => STAGE_BOSS[Math.min(STAGE_COUNT, Math.max(1, stage | 0)) - 1];
// Extra monster levels: +1 per stage after the first, +3 per round after the first.
export const monBonus = (stage = 1, round = 1) => (Math.min(STAGE_COUNT, Math.max(1, stage | 0)) - 1) + 3 * (Math.max(1, round | 0) - 1);
export const isFinalStage = stage => (stage | 0) >= STAGE_COUNT;

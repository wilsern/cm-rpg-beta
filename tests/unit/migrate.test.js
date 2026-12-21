import { test, ok, eq } from '../harness.js';
import { fix } from '../../src/systems/migrate-v1.js';

// Shape of a real V1 save (小勇士大冒险 artifact, key xiaoyongshi-rpg-v1); values are an example.
export const V1_SAMPLE = {
  players: [
    { name: '哥哥', color: '#2f6fd6', lvl: 4, xp: 7, gold: 23, hp: 6, potions: 2,
      bag: [{ id: 'a1', s: 'weapon', r: 1, p: 3, name: '闪亮铁剑', price: 10 }, { id: 'a2', s: 'shield', r: 0, p: 2, name: '龙鳞盾', price: 6 }],
      eq: { weapon: { id: 'e1', s: 'weapon', r: 2, p: 4, name: '神奇战斧', price: 14 }, helm: null, armor: null, shield: null },
      stats: { math: [12, 15], zh: [3, 4], ms: [5, 8], en: [6, 6] }, streak: 2, kills: 14, bosses: 1, stage: 2, skills: 3, seal: false },
    { name: '弟弟', color: '#c8301e', lvl: 2, xp: 1, gold: 5, hp: 3, potions: 1, bag: [], eq: {}, stats: {}, streak: 0, kills: 3, bosses: 0, stage: 1, skills: 3, seal: true }
  ],
  settings: { max: 50, subj: { math: true, zh: false, ms: true, en: true }, rotate: true, read: false, bright: 'dark', time: 15 },
  cur: 1
};

test('migrate: V1 save keeps heroes, progress and settings', () => {
  const s = fix(structuredClone(V1_SAMPLE));
  ok(s, 'fix returned null');
  eq(s.ver, 2); eq(s.from, 'v1'); eq(s.cur, 1);
  eq(s.players[0].name, '哥哥'); eq(s.players[0].lvl, 4); eq(s.players[0].gold, 23); eq(s.players[0].stage, 2);
  eq(s.players[0].stats.zh, [3, 4]); eq(s.players[1].seal, true); eq(s.players[1].stats.math, [0, 0]);
  eq(s.settings.max, 50); eq(s.settings.subj.zh, false); eq(s.settings.rotate, true); eq(s.settings.time, 15); eq(s.settings.lang, 'zh');
});
test('migrate: V1 heroes become Luna (slot 1) and Mimi (slot 2); a saved choice is kept', () => {
  const s = fix(structuredClone(V1_SAMPLE)); eq(s.players.map(p => p.char), ['luna', 'mimi']); eq(s.players[0].color, '#c8301e');
  const v2 = structuredClone(V1_SAMPLE); v2.players[0].char = 'coco'; v2.players[0].color = '#7a44c8'; eq(fix(v2).players[0].char, 'coco');
});
test('migrate: V1 Chinese item names get their base index', () => {
  const s = fix(structuredClone(V1_SAMPLE));
  eq(s.players[0].bag[0].b, 1, '闪亮铁剑 → 铁剑');
  eq(s.players[0].bag[1].b, 2, '龙鳞盾');
  eq(s.players[0].eq.weapon.b, 4, '神奇战斧 → 战斧');
  eq(s.players[0].bag[0].name, '闪亮铁剑');
});
test('migrate: bad input is rejected or repaired', () => {
  eq(fix(null), null); eq(fix({}), null); eq(fix({ players: [{}] }), null);
  const s = fix({ players: [{ color: '#123456', bag: new Array(20).fill({ s: 'helm', r: 9, p: -3 }) }, null], settings: { max: 7, time: 99, lang: 'xx' } });
  eq(s.players[0].color, '#c8301e', 'unknown colour reset'); eq(s.players[0].bag.length, 12); eq(s.players[0].bag[0].r, 3); eq(s.players[0].bag[0].p, 1);
  eq(s.settings.max, 20); eq(s.settings.time, 20); eq(s.settings.lang, 'zh'); eq(s.players[1].name, '小勇士 2');
});

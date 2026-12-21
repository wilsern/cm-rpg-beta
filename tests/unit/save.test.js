import { test, ok, eq } from '../harness.js';
import { G } from '../../src/app/game-state.js';
import { freshStore, exportCode, parseCode, importCode, load, KEY_V1, KEY_V2 } from '../../src/systems/save-manager.js';
import { V1_SAMPLE } from './migrate.test.js';

test('save: export code round-trips', () => {
  G.store = freshStore(); G.store.players[0].gold = 77; G.store.players[1].name = '测试';
  const code = exportCode(); ok(code.startsWith('CMRPG2:'));
  const back = parseCode(code); eq(back.players[0].gold, 77); eq(back.players[1].name, '测试');
});
test('save: raw V1 JSON can be imported', () => {
  G.store = freshStore(); G.store.settings.lang = 'ms'; G.store.settings.pin = 'abc';
  ok(importCode(JSON.stringify(V1_SAMPLE)));
  eq(G.store.players[0].name, '哥哥'); eq(G.store.settings.lang, 'ms', 'language kept'); eq(G.store.settings.pin, 'abc', 'PIN kept');
});
test('save: garbage is rejected and nothing changes', () => {
  G.store = freshStore(); const before = JSON.stringify(G.store);
  ok(!importCode('hello')); ok(!importCode('CMRPG2:!!!')); ok(!importCode('{"players":[]}'));
  eq(JSON.stringify(G.store), before);
});
test('save: V1 localStorage key is read when no V2 save exists, and left in place', () => {
  const k1 = localStorage.getItem(KEY_V1), k2 = localStorage.getItem(KEY_V2);
  try {
    localStorage.removeItem(KEY_V2); localStorage.setItem(KEY_V1, JSON.stringify(V1_SAMPLE));
    load(); eq(G.store.players[1].name, '弟弟'); eq(G.store.from, 'v1-local');
    ok(localStorage.getItem(KEY_V1), 'V1 copy kept'); ok(localStorage.getItem(KEY_V2), 'V2 written');
  } finally {
    k1 === null ? localStorage.removeItem(KEY_V1) : localStorage.setItem(KEY_V1, k1);
    k2 === null ? localStorage.removeItem(KEY_V2) : localStorage.setItem(KEY_V2, k2);
  }
});

test('beta: live save and V1 keys are not read or changed', () => {
  const keys = ['cm-rpg-save-v2','xiaoyongshi-rpg-v1', KEY_V1, KEY_V2];
  const before = keys.map(k => localStorage.getItem(k));
  try {
    localStorage.setItem(keys[0], JSON.stringify(V1_SAMPLE));
    localStorage.setItem(keys[1], JSON.stringify(V1_SAMPLE));
    localStorage.removeItem(KEY_V1); localStorage.removeItem(KEY_V2);
    load(); eq(G.store.from, 'new'); eq(G.store.players[0].gold, 5);
    eq(localStorage.getItem(keys[0]), JSON.stringify(V1_SAMPLE));
    eq(localStorage.getItem(keys[1]), JSON.stringify(V1_SAMPLE));
    ok(localStorage.getItem(KEY_V2));
  } finally { keys.forEach((k, i) => before[i] === null ? localStorage.removeItem(k) : localStorage.setItem(k, before[i])); }
});

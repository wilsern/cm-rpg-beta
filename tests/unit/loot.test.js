import { test, ok, eq } from '../harness.js';
import { makeItem, itemName } from '../../src/combat/loot.js';
import { setLang } from '../../src/i18n/index.js';

test('loot: item names in each language', () => {
  const it = { id: 'x', s: 'weapon', r: 1, p: 3, b: 1, price: 10 };
  setLang('zh'); eq(itemName(it), '闪亮铁剑');
  setLang('en'); eq(itemName(it), 'Shiny Iron Sword');
  setLang('ms'); eq(itemName(it), 'Pedang Besi Berkilat');
  const plain = { ...it, r: 0 };
  setLang('en'); eq(itemName(plain), 'Iron Sword'); setLang('ms'); eq(itemName(plain), 'Pedang Besi');
  setLang('zh');
});
test('loot: new items keep V1\u2019s price formula and a Chinese name', () => {
  for (let i = 0; i < 200; i++) {
    const it = makeItem(6, 1);
    ok(it.r >= 1); eq(it.p, 1 + it.r + 2); eq(it.price, 2 + it.p * 2 + it.r * 2); ok(/[\u4e00-\u9fff]/.test(it.name)); ok(Number.isInteger(it.b));
  }
});

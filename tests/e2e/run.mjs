// End-to-end checks in desktop Chrome (headless). Run: npm test   (set CHROME_PATH if Chrome is elsewhere)
// These cover what a desktop browser can prove. Items marked (tablets) in the plan still need the real tablets.
import { chromium } from 'playwright-core';
import { startServer } from '../../tools/serve.mjs';
import { readFileSync } from 'node:fs';
import { netChecks } from './net.mjs';
import { m4Checks } from './m4.mjs';
import { m3Checks } from './m3.mjs';
import { islandChecks } from './island.mjs';
import { missionChecks } from './mission.mjs';
import { island3Checks } from './island3.mjs';

const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const PORT = 8790, BASE = `http://localhost:${PORT}/`;
const results = [];
export const DAYTIME = new Date(2026, 11, 16, 15, 0);   // Wed 16 Dec 2026, 15:00 local
const check = (name, pass, detail = '') => { results.push({ name, pass: !!pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`); };
const V1_SAMPLE = JSON.parse(readFileSync(new URL('./v1-sample.json', import.meta.url)));
const KEYLIKE = /\b(pp|net|sleep|notice|bed|battle|menu|shop|quest|hud|float|trial|clear|chest|loot|bag|goods|subj|q|map|boss|mon|stat|item|rar)\.[a-zA-Z]/;

const srv = await startServer(PORT);
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--allow-loopback-in-peer-connection', '--disable-features=WebRtcHideLocalIpsWithMdns'] });
const newPage = async (opts = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1100, height: 860 }, ...opts });
  // Bedtime depends on the clock, so every test page starts on a Wednesday afternoon (only Date is fixed; timers run normally).
  await ctx.clock.setFixedTime(DAYTIME);
  const page = await ctx.newPage(); page.errors = [];
  page.on('pageerror', e => page.errors.push(String(e)));
  return { ctx, page };
};
const hook = page => page.waitForFunction(() => !!window.__cmrpg);
const answerRight = page => page.evaluate(() => { const q = window.__cmrpg.quiz.currentQ(); [...document.querySelectorAll('.ans .a')].find(b => q.choices[+b.dataset.i] === q.ans).click(); });
const answerWrong = page => page.evaluate(() => { const q = window.__cmrpg.quiz.currentQ(); [...document.querySelectorAll('.ans .a')].find(b => q.choices[+b.dataset.i] !== q.ans).click(); });
// Waits for a fresh question: answer buttons present and none marked right or wrong yet.
const waitQ = page => page.waitForFunction(() => document.querySelector('.ans .a:not([disabled])') && !document.querySelector('.ans .a.right, .ans .a.wrong'), null, { timeout: 15000 });

try {
  // 1. Unit tests
  {
    const { ctx, page } = await newPage();
    await page.goto(BASE + 'tests/index.html'); await page.waitForFunction(() => window.__results, null, { timeout: 30000 });
    const r = await page.evaluate(() => window.__results);
    const failed = r.filter(x => !x.pass);
    check(`Unit tests (${r.length})`, !failed.length && !page.errors.length, failed.map(f => f.name + ': ' + f.error).join(' | ') + page.errors.join(' | '));
    await ctx.close();
  }

  // 2. Single-player battle rules
  {
    const { ctx, page } = await newPage();
    await page.goto(BASE + '?test=1'); await hook(page);
    await page.evaluate(() => { const s = window.__cmrpg.G.store.settings; s.read = false; s.time = 20; s.comp = false; });   // companions are checked in island3.mjs
    await page.click('[data-act="play"][data-arg="0"]');
    const startBattle = () => page.evaluate(() => { const { G, battle } = window.__cmrpg; const m = G.mons.find(x => !x.boss); m.hp = m.max = 6; battle.startBattle(m); return m.id; });
    await startBattle(); await waitQ(page);
    const hp0 = await page.evaluate(() => window.__cmrpg.G.foe.hp);
    await answerRight(page); await page.waitForTimeout(200);
    const hp1 = await page.evaluate(() => window.__cmrpg.G.foe?.hp);
    check('A correct answer hits for exactly the attack value (no fast-answer double damage)', hp0 - hp1 === 1, `${hp0} → ${hp1}`);
    await waitQ(page);
    const life0 = await page.evaluate(() => window.__cmrpg.G.store.players[0].hp);
    await answerWrong(page); await page.waitForTimeout(200);
    const life1 = await page.evaluate(() => window.__cmrpg.G.store.players[0].hp);
    check('A wrong answer costs one heart', life0 - life1 === 1, `${life0} → ${life1}`);
    // time-out counts as wrong
    await page.evaluate(() => { window.__cmrpg.G.store.settings.time = 10; });
    await page.waitForTimeout(2200); await waitQ(page);
    const life2 = await page.evaluate(() => window.__cmrpg.G.store.players[0].hp);
    // wait (up to 20 s, as the test computer can be slow) for the countdown to run out, and read the message at that moment
    await page.waitForFunction(h => window.__cmrpg.G.store.players[0].hp < h || /时间到/.test(document.getElementById('msg')?.textContent || ''), life2, { timeout: 20000, polling: 50 }).catch(() => {});
    await page.waitForTimeout(150);
    const after = await page.evaluate(() => ({ hp: window.__cmrpg.G.store.players[0].hp, msg: document.getElementById('msg')?.textContent }));
    check('Running out of time counts as wrong', after.hp === life2 - 1 && /时间到/.test(after.msg), JSON.stringify(after));
    // finish the monster: answers until it dies, then the battle closes and a reward drops
    await page.evaluate(() => { const { G } = window.__cmrpg; G.store.settings.time = 20; G.store.players[0].hp = 9; });
    for (let i = 0; i < 12 && await page.evaluate(() => !!window.__cmrpg.G.foe); i++) { await waitQ(page).catch(() => {}); if (await page.evaluate(() => !!window.__cmrpg.G.foe)) { await answerRight(page); await page.waitForTimeout(1100); } }
    await page.waitForTimeout(1700);
    const st = await page.evaluate(() => ({ foe: !!window.__cmrpg.G.foe, kills: window.__cmrpg.G.store.players[0].kills, drops: window.__cmrpg.G.drops.map(d => d.t), mode: window.__cmrpg.G.mode }));
    check('Beating a monster closes the battle and drops coins', !st.foe && st.kills === 1 && st.drops.includes('coin') && st.mode === 'play', JSON.stringify(st));
    check('No page errors during battle', !page.errors.length, page.errors.join(' | '));
    await ctx.close();
  }

  // 2b. Heroes: Luna, Mimi and Coco sprites load, can be chosen, and turn with the walking direction
  {
    const { ctx, page } = await newPage();
    await page.goto(BASE + '?test=1'); await hook(page);
    await page.click('[data-act="char"][data-arg="0,coco"]');
    const chosen = await page.evaluate(() => window.__cmrpg.G.store.players[0].char);
    const imgs = await page.$$eval('.ch img', l => l.map(i => i.complete && i.naturalWidth > 0));
    check('Hero select offers Luna, Mimi and Coco and saves the choice', chosen === 'coco' && imgs.length === 6 && imgs.every(Boolean), JSON.stringify(imgs));
    await page.click('[data-act="play"][data-arg="0"]');
    const dirs = [];
    for (const k of ['ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowDown']) { await page.keyboard.down(k); await page.waitForTimeout(250); dirs.push(await page.evaluate(() => [window.__cmrpg.G.hero.dir, window.__cmrpg.G.hero.face])); await page.keyboard.up(k); }
    check('The hero turns to face the walking direction', JSON.stringify(dirs) === JSON.stringify([['side', 1], ['back', 1], ['side', -1], ['front', -1]]), JSON.stringify(dirs));
    const diag = [];
    for (const ks of [['ArrowUp', 'ArrowRight'], ['ArrowUp', 'ArrowLeft']]) {
      for (const k of ks) await page.keyboard.down(k);
      await page.waitForTimeout(250); diag.push(await page.evaluate(() => [window.__cmrpg.G.hero.dir, window.__cmrpg.G.hero.face]));
      for (const k of ks) await page.keyboard.up(k);
    }
    check('Walking up on a diagonal shows the back-diagonal view from the sheet', JSON.stringify(diag) === JSON.stringify([['back45', 1], ['back45', -1]]), JSON.stringify(diag));
    check('No page errors with the hero sprites', !page.errors.length, page.errors.join(' | '));
    await ctx.close();
  }

  // 3. Chest, shop sell and buy
  {
    const { ctx, page } = await newPage();
    await page.goto(BASE + '?test=1'); await hook(page);
    await page.evaluate(() => { window.__cmrpg.G.store.settings.read = false; });
    await page.click('[data-act="play"][data-arg="0"]');
    await page.evaluate(() => { const { G, inv } = window.__cmrpg; const d = { t: 'chest', x: 900, y: 900, lvl: 3 }; G.drops.push(d); inv.openChest(d); });
    await waitQ(page); await answerRight(page); await page.waitForSelector('[data-act="equip"]', { timeout: 4000 });
    const bag = await page.evaluate(() => window.__cmrpg.G.store.players[0].bag.length);
    check('Answering opens the chest and adds the item to the bag', bag === 1);
    await page.click('[data-act="close"]');
    await page.evaluate(() => { window.__cmrpg.G.store.players[0].gold = 30; window.__cmrpg.shop.openShop(); });
    const price = await page.evaluate(() => window.__cmrpg.G.store.players[0].bag[0].price);
    await page.click('[data-act="sell"]'); await waitQ(page); await answerRight(page); await page.waitForTimeout(400);
    let s = await page.evaluate(() => ({ gold: window.__cmrpg.G.store.players[0].gold, bag: window.__cmrpg.G.store.players[0].bag.length }));
    check('Selling asks the money sum, then pays the price', s.gold === 30 + price && s.bag === 0, JSON.stringify(s));
    // the shop is drawn anew 1.2 s after a sale: a question opened before that must stay
    await page.click('[data-act="buy"][data-arg="potion"]'); await waitQ(page); await page.waitForTimeout(1500); await waitQ(page); await answerRight(page); await page.waitForTimeout(400);
    s = await page.evaluate(() => ({ gold: window.__cmrpg.G.store.players[0].gold, pot: window.__cmrpg.G.store.players[0].potions }));
    check('Buying a potion asks the change, then charges 7 gold', s.gold === 30 + price - 7 && s.pot === 2, JSON.stringify(s));
    await ctx.close();
  }

  // 4. Stage flow: trial (time-out restarts), boss, critical question, stage clear
  {
    const { ctx, page } = await newPage();
    await page.goto(BASE + '?test=1'); await hook(page);
    await page.evaluate(() => { const s = window.__cmrpg.G.store.settings; s.read = false; s.time = 10; });
    await page.click('[data-act="play"][data-arg="0"]');
    await page.evaluate(() => { const { G, stage } = window.__cmrpg; const p = G.store.players[0]; p.skills = 5; p.hp = 9; stage.openTrial(); });
    await waitQ(page); await answerRight(page); await page.waitForTimeout(1000); await waitQ(page);
    const dots1 = await page.$$eval('.dots .ok', e => e.length);
    await page.waitForTimeout(12500); await waitQ(page);
    const dots2 = await page.$$eval('.dots .ok', e => e.length);
    check('Trial time-out restarts from the first question', dots1 === 1 && dots2 === 0, `${dots1} → ${dots2}`);
    for (let i = 0; i < 4; i++) { await waitQ(page); await answerRight(page); await page.waitForTimeout(1000); }
    await page.waitForTimeout(1200);
    check('Passing all four trial questions breaks the seal', await page.evaluate(() => window.__cmrpg.G.store.players[0].seal));
    await page.evaluate(() => { window.__cmrpg.G.store.settings.time = 20; });
    await page.waitForFunction(() => window.__cmrpg.G.mons.some(m => m.boss), null, { timeout: 8000 });
    await page.evaluate(() => { const { G, battle } = window.__cmrpg; const b = G.mons.find(m => m.boss); b.hp = 2; battle.startBattle(b); });
    await waitQ(page);
    const crit = await page.$('.crit');
    check('A low boss asks the critical question', !!crit);
    await answerRight(page); await page.waitForSelector('h2.big', { timeout: 5000 });
    const after = await page.evaluate(() => ({ stage: window.__cmrpg.G.store.players[0].stage, seal: window.__cmrpg.G.store.players[0].seal, bosses: window.__cmrpg.G.store.players[0].bosses, title: document.querySelector('h2.big').textContent }));
    check('Answering it beats the boss and clears the stage', after.stage === 2 && !after.seal && after.bosses === 1 && /通关/.test(after.title), JSON.stringify(after));
    check('No page errors during the stage flow', !page.errors.length, page.errors.join(' | '));
    await ctx.close();
  }

  // 5. Boss critical-question time-out refills the boss and resets the seal
  {
    const { ctx, page } = await newPage();
    await page.goto(BASE + '?test=1'); await hook(page);
    await page.evaluate(() => { const s = window.__cmrpg.G.store.settings; s.read = false; s.time = 10; });
    await page.click('[data-act="play"][data-arg="0"]');
    await page.waitForFunction(() => window.__cmrpg.G.mons.some(m => m.boss), null, { timeout: 8000 });
    await page.evaluate(() => { const { G, battle } = window.__cmrpg; G.store.players[0].seal = true; const b = G.mons.find(m => m.boss); b.hp = 1; battle.startBattle(b); });
    await waitQ(page); await page.waitForTimeout(9500);
    const r = await page.evaluate(() => { const b = window.__cmrpg.G.mons.find(m => m.boss); return { hp: b.hp, max: b.max, seal: window.__cmrpg.G.store.players[0].seal }; });
    check('Critical-question time-out refills the boss and resets the seal', r.hp === r.max && !r.seal, JSON.stringify(r));
    await ctx.close();
  }

  // 6. Parent Panel: PIN, language switch with no untranslated text
  {
    const { ctx, page } = await newPage();
    await page.goto(BASE + '?test=1'); await hook(page);
    await page.click('[data-act="play"][data-arg="0"]');
    await page.click('#bset'); await page.fill('#pinIn', '1234'); await page.click('[data-act="pin-set1"]');
    await page.fill('#pinIn', '1234'); await page.click('[data-act="pin-set2"]');
    check('Parent Panel opens after setting a PIN', await page.isVisible('.pp'));
    await page.click('[data-act="close"]'); await page.click('#bset'); await page.fill('#pinIn', '9999'); await page.click('[data-act="pin-enter"]');
    check('A wrong PIN keeps the panel locked', !(await page.isVisible('.pp')) && /不对/.test(await page.textContent('#pinMsg')));
    await page.fill('#pinIn', '1234'); await page.click('[data-act="pin-enter"]');
    for (const lang of ['ms', 'en', 'zh']) {
      await page.selectOption('[data-change="lang"]', lang);
      const texts = [await page.innerText('body')];
      await page.click('[data-act="close"]');
      await page.evaluate(() => { const { G, battle } = window.__cmrpg; G.store.settings.read = false; battle.startBattle(G.mons.find(m => !m.boss)); });
      await waitQ(page); texts.push(await page.innerText('body'));
      await page.click('[data-act="run"]'); await page.evaluate(() => window.__cmrpg.shop.openShop()); texts.push(await page.innerText('body'));
      await page.click('[data-act="close"]'); await page.click('#bswap'); texts.push(await page.innerText('body'));
      await page.click('[data-act="play"][data-arg="0"]');
      const raw = texts.join('\n').match(KEYLIKE);
      check(`Interface in ${lang}: no untranslated text in panel, battle, shop and menu`, !raw, raw ? raw[0] : '');
      await page.click('#bset'); await page.fill('#pinIn', '1234'); await page.click('[data-act="pin-enter"]');
    }
    const enTitle = await page.evaluate(() => { window.__cmrpg.i18n.setLang('en'); return document.title; });
    check('Page title follows the language', /Little Heroes/.test(enTitle));
    await ctx.close();
  }

  // 7. A V1 save in localStorage is converted, and an exported code imports on another tablet
  {
    const { ctx, page } = await newPage();
    await ctx.addInitScript(s => { if (!localStorage.getItem('cm-beta-rpg-save-v2')) localStorage.setItem('xiaoyongshi-rpg-beta-v1', s); }, JSON.stringify(V1_SAMPLE));
    await page.goto(BASE + '?test=1'); await hook(page);
    const p = await page.evaluate(() => window.__cmrpg.G.store.players.map(x => [x.name, x.lvl, x.gold, x.stage]));
    check('A V1 save is read and converted on first launch', JSON.stringify(p) === JSON.stringify([['哥哥', 4, 23, 2], ['弟弟', 2, 5, 1]]), JSON.stringify(p));
    const code = await page.evaluate(() => window.__cmrpg.saveMgr.exportCode());
    const other = await newPage();
    await other.page.goto(BASE + '?test=1'); await hook(other.page);
    const imp = await other.page.evaluate(c => { const ok = window.__cmrpg.saveMgr.importCode(c); return [ok, window.__cmrpg.G.store.players[0].name, window.__cmrpg.G.store.players[0].bag.length]; }, code);
    check('An exported save imports on another device', imp[0] && imp[1] === '哥哥' && imp[2] === 2, JSON.stringify(imp));
    await other.ctx.close(); await ctx.close();
  }

  // 8. PWA: manifest, icons, offline reload
  {
    const { ctx, page } = await newPage();
    const man = await (await page.request.get(BASE + 'manifest.webmanifest')).json();
    const icons = await Promise.all(man.icons.map(async i => (await page.request.get(BASE + i.src)).status()));
    check('Manifest is valid with 192, 512 and maskable icons', man.display === 'fullscreen' && icons.every(s => s === 200) && man.icons.some(i => i.purpose === 'maskable'), JSON.stringify(icons));
    await page.goto(BASE); await page.waitForFunction(async () => (await navigator.serviceWorker.ready).active?.state === 'activated', null, { timeout: 60000 });
    await page.reload(); await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 10000 });
    const cached = await page.evaluate(async () => { const n = 'cm-beta-rpg-' + self.CM_BUILD.version; const c = await caches.open(n); return [(await caches.has(n)), (await c.keys()).length, self.CM_BUILD.version]; });
    const listed = (readFileSync(new URL('../../precache-list.js', import.meta.url), 'utf8').match(/"/g).length) / 2;
    check('Service worker caches every listed file under the build version', cached[0] && cached[1] === listed, `${cached[1]}/${listed} in ${cached[2]}`);
    await ctx.setOffline(true);
    await page.reload(); await page.waitForSelector('[data-act="play"]', { timeout: 10000 });
    await page.click('[data-act="play"][data-arg="0"]'); await page.waitForTimeout(500);
    const playing = await page.evaluate(() => document.getElementById('modal').hidden);
    check('Offline: the game reloads and starts with no network', playing && !page.errors.length, page.errors.join(' | '));
    await ctx.close();
  }
  // 9. M4 gameplay on one tablet
  await m4Checks({ newPage, BASE, check, waitQ, answerRight, answerWrong, hook });
  // 10. 3D renderer (M3)
  await m3Checks({ browser, newPage, BASE, check, waitQ, hook });
  // 11. Paradise Island, step I1
  await islandChecks({ newPage, BASE, check, hook });
  await missionChecks({ newPage, BASE, check, hook });
  await island3Checks({ newPage, BASE, check, hook });
  // 12. Two tablets (M2, plus the M4 combo)
  await netChecks({ newPage, BASE, check, waitQ, answerRight, hook, DAYTIME });
} catch (e) {
  check('Test run crashed', false, e.stack);
} finally {
  await browser.close(); srv.close();
  const failed = results.filter(r => !r.pass);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  process.exit(failed.length ? 1 : 0);
}

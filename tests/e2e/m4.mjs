// M4 end-to-end checks on one tablet: classes and specials, Coco's hint, blacksmith, cards and pet,
// five stages with the demon king and the victory screen.
export async function m4Checks({ newPage, BASE, check, waitQ, answerRight, answerWrong, hook }) {
  const { ctx, page } = await newPage();
  try {
    await page.goto(BASE + '?test=1'); await hook(page);
    const ev = (fn, a) => page.evaluate(fn, a);
    await ev(() => { const { G, saveMgr } = window.__cmrpg; Object.assign(G.store.settings, { read: false, time: 20, comp: false }); G.store.players[0].char = 'luna'; saveMgr.save(); });
    await page.click('[data-act="play"][data-arg="0"]');
    const fight = (hp = 40, o = {}) => ev(([hp, o]) => { const { G, battle } = window.__cmrpg; const m = G.mons.find(x => !x.boss); Object.assign(m, { hp, max: hp }, o); battle.startBattle(m); return m.id; }, [hp, o]);
    const foeHp = () => ev(() => window.__cmrpg.G.foe?.hp);

    // 1. Luna's extra life
    const life = await ev(() => { const { G } = window.__cmrpg; const p = G.store.players[0]; return [p.lvl, window.__cmrpg.G.store.players[0].char]; });
    const lunaMax = await ev(() => document.getElementById('lifeT').textContent);
    check('Luna (fighter) has 2 extra life', lunaMax.endsWith('/' + (4 + life[0] + 2)), lunaMax);

    // 2. Power bar and special: fill, arm, unleash for 3× attack
    await fight(40); await waitQ(page);
    await ev(() => { window.__cmrpg.G.store.players[0].power = 5; window.__cmrpg.battle.bhud(); });
    const btnShown = await page.isVisible('#spBtn');
    await page.click('#spBtn'); const h0 = await foeHp(); await answerRight(page); await page.waitForTimeout(250);
    const sp = await ev(() => ({ hp: window.__cmrpg.G.foe?.hp, power: window.__cmrpg.G.store.players[0].power, fx: window.__cmrpg.G.spFx?.k, msg: document.getElementById('msg').textContent }));
    check('A full power bar shows the special; the next right answer hits 3× and empties the bar', btnShown && h0 - sp.hp === 3 && sp.power === 0 && sp.fx === 'storm', JSON.stringify({ btnShown, dmg: h0 - sp.hp, ...sp }));
    await waitQ(page); await answerRight(page); await page.waitForTimeout(200);
    check('Each right answer fills the power bar', await ev(() => window.__cmrpg.G.store.players[0].power) === 1);
    await page.click('[data-act="run"]'); await page.waitForTimeout(300);

    // 3. Mimi's first shot, Coco's hint
    await ev(() => { const { G } = window.__cmrpg; G.store.players[0].char = 'mimi'; G.store.players[0].power = 0; G.store.players[0].streak = 0; });
    await page.waitForTimeout(2700);
    await fight(40); await waitQ(page); const m0 = await foeHp(); await answerRight(page); await page.waitForTimeout(200); const m1 = await foeHp();
    await waitQ(page); await answerRight(page); await page.waitForTimeout(200); const m2 = await foeHp();
    check('Mimi (archer) hits +1 with her first shot of each battle', m0 - m1 === 2 && m1 - m2 === 1, `${m0}→${m1}→${m2}`);
    await page.click('[data-act="run"]'); await page.waitForTimeout(2700);
    await ev(() => { window.__cmrpg.G.store.players[0].char = 'coco'; window.__cmrpg.G.store.players[0].streak = 0; });
    await fight(40); await waitQ(page);
    await page.click('#hintBtn'); await page.waitForTimeout(150);
    const hint = await ev(() => { const q = window.__cmrpg.quiz.currentQ(); const bs = [...document.querySelectorAll('.ans .a')]; return { gone: bs.filter(b => b.disabled).length, rightLeft: bs.some(b => !b.disabled && q.choices[+b.dataset.i] === q.ans), total: bs.length, btnOff: document.getElementById('hintBtn').disabled }; });
    check('Coco (magician) hint removes 2 wrong answers, once per battle', hint.gone === Math.min(2, hint.total - 2) && hint.rightLeft && hint.btnOff, JSON.stringify(hint));
    await page.click('[data-act="run"]'); await page.waitForTimeout(2700);

    // 4. Blacksmith: walk in, pay gold, answer, weapon +2
    await ev(() => { const { G, saveMgr } = window.__cmrpg; const p = G.store.players[0]; p.char = 'luna'; p.gold = 100; p.eq.weapon = { id: 'tw', s: 'weapon', r: 1, p: 3, b: 0, price: 10, name: 'x' }; saveMgr.save(); });
    // Running away can end on the shop's or the smith's doorstep, or a monster may have walked up: close that window first.
    for (let i = 0; i < 6 && await ev(() => window.__cmrpg.G.mode !== 'play'); i++) { await ev(() => document.querySelector('#modal [data-act="run"], #modal [data-act="close"]')?.click()); await page.waitForTimeout(300); }
    await ev(() => { const { G } = window.__cmrpg; G.hero.inv = 5; G.hero.tx = null; G.hero.x = 432; G.hero.y = 298; G.hero.atSmith = false; });
    await page.waitForSelector('[data-act="smith-go"]', { timeout: 6000 });
    const a0 = await ev(() => document.querySelector('.bag, .stats') ? null : window.__cmrpg.G.store.players[0].gold);
    await page.click('[data-act="smith-go"]'); await waitQ(page); await answerWrong(page); await page.waitForTimeout(300);
    const afterWrong = await ev(() => [window.__cmrpg.G.store.players[0].gold, window.__cmrpg.G.store.players[0].eq.weapon.lv || 1]);
    await waitQ(page); await answerRight(page); await page.waitForTimeout(400);
    const afterRight = await ev(() => [window.__cmrpg.G.store.players[0].gold, window.__cmrpg.G.store.players[0].eq.weapon.lv]);
    check('Blacksmith: a wrong answer costs nothing; a right one pays 15 gold for +2', afterWrong[0] === 100 && afterWrong[1] === 1 && afterRight[0] === 85 && afterRight[1] === 2, JSON.stringify({ a0, afterWrong, afterRight }));
    await page.waitForTimeout(1300); await page.click('[data-act="close"]'); await page.waitForTimeout(200);
    await ev(() => { const { G } = window.__cmrpg; G.hero.x = 360; G.hero.y = 450; });

    // 5. Cards and the pet
    await ev(() => { const p = window.__cmrpg.G.store.players[0]; p.cards = ['slime', 'mush', 'bat']; p.pet = null; });
    await fight(1, { k: 'ghost' }); await waitQ(page);
    // Force the 30% card drop for this one answer only (a constant random would stall the question generator).
    await ev(() => { const r = Math.random; Math.random = () => 0.05; try { const q = window.__cmrpg.quiz.currentQ(); [...document.querySelectorAll('.ans .a')].find(b => q.choices[+b.dataset.i] === q.ans).click(); } finally { Math.random = r; } });
    await page.waitForSelector('#petCv', { timeout: 6000 }).catch(() => {});
    const pet = await ev(() => ({ cards: window.__cmrpg.G.store.players[0].cards, pet: window.__cmrpg.G.store.players[0].pet, screen: !!document.getElementById('petCv') }));
    check('The fourth monster card unlocks the pet, with its own screen', pet.pet === 'star' && pet.cards.includes('ghost') && pet.screen, JSON.stringify(pet));
    await page.click('[data-act="close"]'); await page.waitForTimeout(300);
    await ev(() => { const p = window.__cmrpg.G.store.players[0]; p.hp = 2; p.xp = 0; window.__cmrpg.G.healT = 0; });   // no level-up, which would refill life anyway; and the town's own healing (1 heart every 1.5 s) starts to count now, not in the middle of this check
    await fight(1, { lvl: 1 }); await waitQ(page); await answerRight(page); await page.waitForTimeout(400);
    const healed = await ev(() => ({ hp: window.__cmrpg.G.store.players[0].hp, msg: document.getElementById('msg')?.textContent || '' }));
    check('The pet gives back 1 heart after a battle won, and says so', healed.hp === 3 && /小星|Little Star|Bintang/.test(healed.msg), JSON.stringify(healed));
    await page.waitForTimeout(1800);
    await ev(() => window.__cmrpg.inv.openBag()); await page.click('[data-act="cards"]'); await page.waitForTimeout(300);
    const album = await ev(() => ({ cards: document.querySelectorAll('.mcard:not(.none)').length, names: [...document.querySelectorAll('.mcard:not(.none)')][0]?.querySelectorAll('.nm').length, txt: document.querySelector('.mcard .nm')?.textContent }));
    check('The card album shows each card’s name in 中文, Malay and English', album.cards === 4 && album.names === 3, JSON.stringify(album));
    await page.click('[data-act="close"]');

    // 6. Stage 5: the demon king needs three critical questions, then the victory screen and round 2
    await ev(() => { const { G } = window.__cmrpg; const p = G.store.players[0]; Object.assign(p, { stage: 5, seal: true, skills: 9 }); G.mons = G.mons.filter(m => !m.boss); G.bossT = 0; });
    await page.waitForFunction(() => window.__cmrpg.G.mons.some(m => m.boss), null, { timeout: 4000 });
    const boss = await ev(() => { const b = window.__cmrpg.G.mons.find(m => m.boss); return { k: b.k, cr: b.cr }; });
    await ev(() => { const { G, battle } = window.__cmrpg; const b = G.mons.find(m => m.boss); b.hp = 1; battle.startBattle(b); });
    const crits = [];
    for (let i = 0; i < 3; i++) {
      await waitQ(page);
      crits.push(await ev(() => document.querySelector('#qbox .crit')?.textContent || ''));
      await answerRight(page); await page.waitForTimeout(300);
    }
    await page.waitForSelector('#winCv', { timeout: 6000 }).catch(() => {});
    const win = await ev(() => { const p = window.__cmrpg.G.store.players[0]; return { screen: !!document.getElementById('winCv'), stage: p.stage, round: p.round, quest: document.getElementById('quest').textContent }; });
    check('Stage 5 ends with the demon king, who needs three critical questions', boss.k === 'demon' && boss.cr === 3 && crits.length === 3 && crits.every((c, i) => c.includes(`${i + 1}/3`)), JSON.stringify({ boss, crits }));
    check('Beating the demon king shows the victory screen and starts round 2 at stage 1', win.screen && win.stage === 1 && win.round === 2, JSON.stringify(win));
    check('No page errors in the M4 flows', !page.errors.length, page.errors.join(' | '));
  } finally { await ctx.close(); }
}

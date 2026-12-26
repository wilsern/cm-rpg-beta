// Paradise Island, step I3, end to end: the nine abilities in real battles, enemy defence and unblockable hits,
// and the companions' help (and the Parent Panel switch).
export async function island3Checks({ newPage, BASE, check, hook }) {
  const { page, ctx } = await newPage();
  const ev = (fn, a) => page.evaluate(fn, a);
  const waitQ = () => page.waitForFunction(() => document.querySelector('.ans .a') && !document.querySelector('.ans .a.right, .ans .a.wrong'), null, { timeout: 15000 });
  const right = () => ev(() => { const q = window.__cmrpg.quiz.currentQ(); [...document.querySelectorAll('.ans .a')].find(b => q.choices[+b.dataset.i] === q.ans).click(); });
  const wrong = () => ev(() => { const q = window.__cmrpg.quiz.currentQ(); [...document.querySelectorAll('.ans .a')].find(b => q.choices[+b.dataset.i] !== q.ans).click(); });
  // A fresh battle on the island against kind k (with optional neighbours), as hero char with weapon power w.
  const battle = async ({ char, k = 'bslime', hp = 30, power = 0, comp = false, near = 0, w = 3, def = 0 }) => {
    await ev(async ({ char, k, hp, power, comp, near, w, def }) => {
      const { G } = window.__cmrpg, m = await import('/src/world/island-mons.js'), b = await import('/src/ui/battle.js'), dg = await import('/src/ui/dialogs.js');
      dg.closeModal();
      const p = G.store.players[G.store.cur]; Object.assign(p, { char, power, hp: 8, lvl: 4, streak: 0 }); /* no three-in-a-row bonus carried over */ p.eq.weapon = { s: 'weapon', p: w, lv: 1, r: 0, n: 't' }; p.eq.shield = def ? { s: 'shield', p: def, r: 0, n: 't' } : null;
      G.store.settings.comp = comp; G.imons = [];
      const foe = m.makeMon(k, 1300, 1190); foe.hp = foe.max = hp;
      for (let i = 0; i < near; i++) { const o = m.makeMon('bslime', 1300 + 60 * (i + 1), 1190); o.hp = o.max = 20; }
      for (let i = 0; i < 2; i++) { const o = m.makeMon('bslime', 1900, 1190 + 30 * i); o.hp = o.max = 20; }   // far away: never splashed
      G.hero.x = 1240; G.hero.y = 1190; b.startBattle(foe);
    }, { char, k, hp, power, comp, near, w, def });
    await waitQ();
  };
  const st = () => ev(() => { const { G } = window.__cmrpg, p = G.store.players[G.store.cur]; return { foe: G.foe?.hp, hp: p.hp, power: p.power, others: G.imons.filter(m => m !== G.foe).map(m => m.hp), msg: document.getElementById('msg')?.textContent || '' }; });
  const pick = i => page.click(`.abil [data-arg="${i}"]`);
  try {
    await page.goto(BASE + '?test=1'); await hook(page);
    await ev(() => { const { G, saveMgr } = window.__cmrpg; Object.assign(G.store.settings, { read: false, time: 0 }); G.store.players[0].stage = 2; saveMgr.save(); });
    await page.click('[data-act="play"][data-arg="0"]'); await page.waitForTimeout(300);
    await ev(() => { window.__cmrpg.areas.sail('island'); });

    // Luna: Sword Slash, Heavy Strike (2 power: double), Shield Defence (1 power: half, next hit blocked)
    await battle({ char: 'luna' });
    const btn = await ev(() => [...document.querySelectorAll('.abil .ab')].map(b => [b.dataset.arg, b.disabled]));
    let s0 = await st(); await right(); await page.waitForTimeout(300); let s1 = await st();
    await ev(() => { window.__cmrpg.G.store.players[window.__cmrpg.G.store.cur].power = 2; }); await waitQ(); await pick(2); await right(); await page.waitForTimeout(300); const s2 = await st();
    check('Abilities: Luna has 3 buttons (2 locked without power); Sword Slash hits 4, Heavy Strike hits 8 and spends 2 power', btn.length === 3 && btn[1][1] && btn[2][1] && s0.foe - s1.foe === 4 && s1.foe - s2.foe === 8 && s2.power === 1, JSON.stringify({ btn, hits: [s0.foe - s1.foe, s1.foe - s2.foe], power: s2.power }));
    await waitQ(); await pick(1); await right(); await page.waitForTimeout(300); const s3 = await st();
    await waitQ(); await wrong(); await page.waitForTimeout(300); const s4 = await st();
    await waitQ(); await wrong(); await page.waitForTimeout(300); const s5 = await st();
    check('Abilities: Shield Defence hits half (2, +1 for three in a row) and blocks the next monster hit; the hit after that lands', s2.foe - s3.foe === 3 && s4.hp === s3.hp && s5.hp === s4.hp - 1, JSON.stringify({ hit: s2.foe - s3.foe, hp: [s3.hp, s4.hp, s5.hp], msg: s4.msg }));

    // Enemy defence and unblockable hits
    await battle({ char: 'luna', k: 'ccrab' }); s0 = await st(); await right(); await page.waitForTimeout(300); s1 = await st();
    await battle({ char: 'luna', k: 'rockg', power: 1, def: 30 }); await pick(1); await right(); await page.waitForTimeout(300); const r0 = await st();
    await waitQ(); await wrong(); await page.waitForTimeout(300); const r1 = await st();
    check('Enemies: a Coconut Crab takes 1 less per hit; a Rock Guardian hits through Shield Defence and a big shield', s0.foe - s1.foe === 3 && r1.hp === r0.hp - 1, JSON.stringify({ crab: s0.foe - s1.foe, rock: [r0.hp, r1.hp] }));

    // Mimi: Multi Arrow (1 power: also half to up to 2 nearby), Critical Shot (2 power: 2.5×)
    await battle({ char: 'mimi', power: 1, near: 3, w: 3 }); await pick(1); s0 = await st(); await right(); await page.waitForTimeout(300); s1 = await st();
    const splashed = s1.others.filter((h, i) => h < s0.others[i]).length, farOk = s1.others.slice(3, 5).length === 2 && s1.others.slice(3, 5).every(h => h === 20);   // three near ones, then the two far ones; the island may have added new monsters behind them
    await ev(() => { window.__cmrpg.G.store.players[window.__cmrpg.G.store.cur].power = 2; }); await waitQ(); await pick(2); const c0 = await st(); await right(); await page.waitForTimeout(300); const c1 = await st();
    check('Abilities: Multi Arrow also hits 2 nearby monsters for half; Critical Shot hits 2.5×', s0.foe - s1.foe === 5 && splashed === 2 && farOk && c0.foe - c1.foe === 10, JSON.stringify({ first: s0.foe - s1.foe, splashed, farOk, crit: c0.foe - c1.foe }));

    // Coco: Healing Magic (1 power: half, +2 hearts), Crystal Explosion (2 power: 1.5× to the monster and everything near)
    await battle({ char: 'coco', power: 1, w: 3 });
    await ev(() => { window.__cmrpg.G.store.players[window.__cmrpg.G.store.cur].hp = 3; }); await pick(1); s0 = await st(); await right(); await page.waitForTimeout(300); s1 = await st();
    await battle({ char: 'coco', power: 2, near: 2, w: 3 }); await pick(2); const e0 = await st(); await right(); await page.waitForTimeout(300); const e1 = await st();
    check('Abilities: Healing Magic hits half and gives 2 hearts back; Crystal Explosion hits 1.5× the monster and those nearby', s0.foe - s1.foe === 2 && s1.hp === s0.hp + 2 && e0.foe - e1.foe === 6 && e1.others.slice(0, 2).every(h => h === 14), JSON.stringify({ heal: [s0.foe - s1.foe, s0.hp, s1.hp], boom: e0.foe - e1.foe, others: e1.others }));

    // Companions: Luna leads, Mimi +1 each right answer, Coco +1 heart every third
    await battle({ char: 'luna', comp: true, w: 3 }); await ev(() => { window.__cmrpg.G.store.players[window.__cmrpg.G.store.cur].hp = 3; });
    const hits = []; let h0 = await st(); const hp0 = h0.hp, msgs = [];
    for (let i = 0; i < 3; i++) { await waitQ(); await right(); await page.waitForTimeout(300); const h1 = await st(); hits.push(h0.foe - h1.foe); msgs.push(h1.msg); h0 = h1; }
    const followers = await ev(async () => (await import('/src/world/companions.js')).followers.map(f => f.c));
    check('Companions: Mimi and Coco follow Luna; Mimi adds +1 to each right answer (the third also has the three-in-a-row +1), Coco gives a heart on the third', hits.join() === '5,5,6' && h0.hp === hp0 + 1 && /Mimi/.test(msgs[0]) && followers.join() === 'mimi,coco', JSON.stringify({ hits, hp: [hp0, h0.hp], msgs, followers }));
    await ev(async () => { (await import('/src/ui/dialogs.js')).closeModal(); const { G, pp } = window.__cmrpg; G.store.settings.pin = pp.pinHash('1357'); pp.openParent(); });
    await page.fill('#pinIn', '1357'); await page.click('[data-act="pin-enter"]'); await page.waitForTimeout(300);
    const sw = await ev(() => !!document.querySelector('[data-change="comp"]'));
    check('Companions: the Parent Panel has the switch to turn them off', sw, String(sw));
    const hostMode = await ev(async () => { const { G } = window.__cmrpg, c = await import('/src/world/companions.js'), b = await import('/src/ui/battle.js'); G.store.settings.comp = true; G.store.settings.netRole = 'host'; const on = b.compOn(); c.tickCompanions(); const n = c.followers.length; G.store.settings.netRole = 'solo'; return { on, n }; });
    check('Companions: none in Host mode, even before the other tablet joins', !hostMode.on && hostMode.n === 0, JSON.stringify(hostMode));
    await ev(() => { const { G, mission } = window.__cmrpg, p = G.store.players[0]; mission.advance(p, 'arrive'); });
    const rows0 = await ev(() => [...document.querySelectorAll('#ppIsland .islrow span')].map(x => x.textContent));
    await page.click('[data-act="isl-reset"][data-arg="0"]'); const sure = await ev(() => document.querySelector('[data-act="isl-reset"][data-arg="0"]').textContent);
    const mid = await ev(() => window.__cmrpg.G.store.players[0].isl.step);
    await page.click('[data-act="isl-reset"][data-arg="0"]'); const end = await ev(() => window.__cmrpg.G.store.players[0].isl.step);
    check('Parent Panel: island progress for each child, and a restart that asks twice', rows0.length === 2 && mid === 1 && end === 0 && sure !== rows0[0], JSON.stringify({ rows0, sure, mid, end }));
    // Tap-to-walk and the Jump button (fix of 20 Dec): with tap controls the stick is hidden but Jump is there;
    // tapping a floating stone walks the hero to the edge of the sky gap and keeps the stone as the target, Jump hops on.
    await ev(async () => { (await import('/src/ui/dialogs.js')).closeModal(); const { G } = window.__cmrpg; G.store.settings.controls = 'tap'; (await import('/src/ui/mobile-controls.js')).showPad(); G.imons = []; const p = G.store.players[G.store.cur]; p.isl.claimed = ['arrive', 'elder', 'frag1']; p.isl.step = 3; window.__cmrpg.island.gate.ladder = true; const s0 = window.__cmrpg.island.STONES[0]; G.hero.x = s0.x; G.hero.y = s0.y; G.hero.tx = null; });   // on the first stone
    await page.waitForTimeout(300);
    const ctl = { jump: await page.isVisible('#bjump'), stick: await page.isVisible('#stick') };
    const st1 = await ev(() => window.__cmrpg.island.STONES[1]);
    await ev(st1 => { const h = window.__cmrpg.G.hero; h.tx = st1.x; h.ty = st1.y; }, st1);
    await page.waitForTimeout(900);
    const atEdge = await ev(() => { const { G, island } = window.__cmrpg; return { kept: G.hero.tx != null, safe: island.walkable(G.hero.x, G.hero.y) }; });
    await page.click('#bjump'); await page.waitForTimeout(800);
    const landed = await ev(st1 => { const h = window.__cmrpg.G.hero; return Math.round(Math.hypot(h.x - st1.x, h.y - st1.y)); }, st1);
    check('Tap-to-walk: the Jump button shows (stick hidden); tap the next stone, the hero waits at the gap, Jump hops onto it', ctl.jump && !ctl.stick && atEdge.kept && atEdge.safe && landed < 24, JSON.stringify({ ctl, atEdge, landed }));
    check('Island battles: no page errors', !page.errors.length, page.errors.join(' | '));
  } catch (e) {
    check('Island battle checks crashed', false, e.stack);
  } finally { await ctx.close(); }
}

// Paradise Island, step I2, end to end: the whole mission played through, in order.
// Steps advance only in order; each reward is paid once, also after a reload; locks, the ladder, the map
// (markers, locks, zoom, travel), Pip's shells and treasure, the Guardian's three critical questions in a row,
// the completion screen with the Crystal Charm, and Parent Panel notices.
export async function missionChecks({ newPage, BASE, check, hook }) {
  const { page, ctx } = await newPage();
  const ev = (fn, a) => page.evaluate(fn, a);
  const waitQ = () => page.waitForFunction(() => document.querySelector('.ans .a') && !document.querySelector('.ans .a.right, .ans .a.wrong'), null, { timeout: 15000 });
  const right = () => ev(() => { const q = window.__cmrpg.quiz.currentQ(); [...document.querySelectorAll('.ans .a')].find(b => q.choices[+b.dataset.i] === q.ans).click(); });
  const wrong = () => ev(() => { const q = window.__cmrpg.quiz.currentQ(); [...document.querySelectorAll('.ans .a')].find(b => q.choices[+b.dataset.i] !== q.ans).click(); });
  const modalOpen = () => ev(() => !document.getElementById('modal').hidden);
  const closed = () => page.waitForFunction(() => document.getElementById('modal').hidden, null, { timeout: 8000 });
  // Step onto a spot (from a little way off, so the touch counts as a new approach).
  const go = async (x, y) => { await calm(); await ev(([x, y]) => { const h = window.__cmrpg.G.hero; h.tk = null; h.x = x; h.y = y; h.tx = null; }, [x, y]); await page.waitForTimeout(250); };
  // Click through a conversation. Roaming enemies are sent away first so none walks up mid-talk.
  const calm = () => ev(() => { const { G } = window.__cmrpg; G.imons = G.imons.filter(m => !m.zone); G.drops = []; });
  const talkThrough = async () => { for (let i = 0; i < 8 && await modalOpen(); i++) { if (!(await ev(() => !!document.querySelector('[data-act="talkNext"]')))) break; await page.click('[data-act="talkNext"]'); await page.waitForTimeout(120); } };
  const trial = async n => { for (let i = 0; i < n; i++) { await waitQ(); await right(); await page.waitForTimeout(i < n - 1 ? 1000 : 1300); } await closed(); };
  const st = () => ev(() => { const { G, mission } = window.__cmrpg, p = G.store.players[G.store.cur]; return { obj: mission.objective(p), step: p.isl.step, claimed: [...p.isl.claimed], gold: p.gold, xp: p.xp, lvl: p.lvl, frags: mission.fragCount(p), ladder: window.__cmrpg.island.gate.ladder }; });
  // Battles: walk into an enemy and answer right until it is beaten (the test hero hits hard so each battle is short).
  const fight = async id => {
    for (let n = 0; n < 40; n++) {
      const st = await ev(id => { const { G } = window.__cmrpg; return { alive: G.imons.some(x => x.id === id), foe: G.foe && !G.rewarded.has(G.foe.id) ? G.foe.id : null, mode: G.mode, q: !!document.querySelector('.ans .a') && !document.querySelector('.ans .a.right, .ans .a.wrong') }; }, id);
      if (!st.alive && st.mode === 'play') return;
      if (st.foe && st.q) { await right(); await page.waitForTimeout(500); continue; }   // any battle that is open (another enemy may have walked up)
      if (st.mode !== 'play') { await ev(() => { if (document.querySelector('[data-act="chest-later"], .card [data-act="close"]') && !window.__cmrpg.G.foe) document.querySelector('[data-act="chest-later"], .card [data-act="close"]').click(); }); await page.waitForTimeout(250); continue; }
      await ev(id => { const { G } = window.__cmrpg, m = G.imons.find(x => x.id === id); if (m) { G.drops = []; /* loot chests would open their own dialog */ G.hero.x = m.rx; G.hero.y = m.ry; G.hero.inv = 0; G.hero.tk = 'fight'; } }, id);
      await page.waitForTimeout(300);
    }
    throw new Error('fight did not finish: ' + id + ' ' + JSON.stringify(await ev(id => { const { G } = window.__cmrpg, m = G.imons.find(x => x.id === id); return { m: m && [m.k, Math.round(m.rx), Math.round(m.ry), m.hp], h: [Math.round(G.hero.x), Math.round(G.hero.y), G.hero.inv], mode: G.mode, foe: G.foe?.id, card: document.querySelector('.card')?.textContent.slice(0, 120) }; }, id)));
  };
  const ids = (q) => ev(q => window.__cmrpg.G.imons.filter(m => m.grp === q).map(m => m.id), q);
  const spot = id => ev(id => { const I = window.__cmrpg.island; const o = [...I.NPCS, ...I.SHRINES].find(n => n.id === id); return { x: o.x, y: o.y + (I.NPCS.includes(o) ? 22 : 0) }; }, id);
  try {
    await page.goto(BASE + '?test=1'); await hook(page);
    await ev(() => { const { G, saveMgr } = window.__cmrpg, p = G.store.players[0]; p.stage = 2; p.eq.weapon = { s: 'weapon', p: 40, lv: 1, r: 0, n: 'test' }; G.store.settings.time = 0; G.store.settings.comp = false; saveMgr.save(); });
    await page.click('[data-act="play"][data-arg="0"]'); await page.waitForTimeout(300);
    await ev(async () => { window.__cmrpg.areas.sail('island'); window.__cmrpg.saveMgr.save(); (await import('/src/ui/hud.js')).questHud(); });
    await page.waitForTimeout(300);
    const s0 = await st();
    const q0 = await ev(() => document.getElementById('quest').textContent);
    const crabObj = await ev(() => window.__cmrpg.i18n.t('obj.arrive'));
    check('Mission: it starts at step 1 with the goal in the quest line and Crystals 0/3', s0.obj === 'arrive' && s0.step === 0 && q0.includes(crabObj) && /0\/3/.test(q0), q0);

    // order is enforced: the Elder only redirects, a shrine stays shut, and advancing out of order is refused
    let e = await spot('elder'); await go(e.x, e.y);
    const early = await ev(() => document.getElementById('talkTxt')?.textContent || '');
    await talkThrough(); await page.waitForTimeout(150);
    let f1 = await spot('frag1'); await go(f1.x, f1.y);
    const shut = await modalOpen();
    const outOfOrder = await ev(() => { const { G, mission } = window.__cmrpg; return mission.advance(G.store.players[0], 'frag1'); });
    const s1 = await st();
    const earlyTxt = await ev(() => window.__cmrpg.i18n.t('elder.early'));
    check('Mission: steps only advance in order (Elder redirects, shrine shut, out-of-order advance refused)', early === earlyTxt && !shut && outOfOrder === null && s1.obj === 'arrive', JSON.stringify({ early, shut, outOfOrder, obj: s1.obj }));

    // 1. Captain Crab
    const c = await spot('crab'); await go(c.x, c.y);
    const crabName = await ev(() => document.querySelector('.talk h2')?.textContent);
    await talkThrough(); await page.waitForTimeout(300);
    const tut = await ids('tutor'); const sMid = await st();
    await fight(tut[0]); await page.waitForTimeout(2000);
    const s2 = await st();
    check('Mission: Captain Crab sends a Beach Slime; beating it completes step 1 and pays once (+10 gold)', crabName && tut.length === 1 && sMid.obj === 'arrive' && s2.obj === 'elder' && s2.gold >= s1.gold + 10, JSON.stringify({ crabName, tut, mid: sMid.obj, obj: s2.obj, gold: [s1.gold, s2.gold] }));
    await ev(() => { window.__cmrpg.G.drops = []; });
    const s2a = await st(); await go(c.x + 200, c.y - 80); await go(c.x, c.y); await talkThrough(); await page.waitForTimeout(300);
    const s2b = await st();
    check('Mission: talking to the crab again pays nothing more', s2b.gold === s2a.gold && s2b.obj === 'elder', JSON.stringify([s2a.gold, s2b.gold]));

    // 2. The Island Elder (story, 4 pages, with read-aloud button)
    await go(e.x + 200, e.y); await go(e.x, e.y);
    const pages = []; for (let i = 0; i < 6 && await modalOpen(); i++) { pages.push(await ev(() => document.getElementById('talkTxt')?.textContent)); await page.click('[data-act="talkNext"]'); await page.waitForTimeout(120); }
    await page.waitForTimeout(500);
    const s3 = await st();
    check('Mission: the Elder tells the story (4 pages) and opens the lagoon', pages.length === 4 && s3.obj === 'frag1' && !s3.ladder, JSON.stringify({ n: pages.length, obj: s3.obj }));

    // the map: markers, locks, zoom, travel
    await go(830, 1120); await page.waitForTimeout(200);
    const mapBtn = await ev(() => !document.getElementById('bmap').hidden);
    await page.click('#bmap'); await page.waitForTimeout(300);
    const m = await ev(() => ({ marks: document.querySelectorAll('.mk').length, locked: [...document.querySelectorAll('.mk.locked')].map(b => b.dataset.arg), todo: [...document.querySelectorAll('.mk.todo')].map(b => b.dataset.arg), me: !!document.querySelector('.mdot.me'), small: Math.min(...[...document.querySelectorAll('.mk')].map(b => Math.min(b.getBoundingClientRect().width, b.getBoundingClientRect().height))) }));
    const tf0 = await ev(() => document.getElementById('mapIn').style.transform);
    await page.click('[data-act="mapZoom"][data-arg="1"]'); await page.waitForTimeout(100);
    const tf1 = await ev(() => document.getElementById('mapIn').style.transform);
    await page.click('.mk[data-arg="cliff"]'); await page.waitForTimeout(100);
    const lockedInfo = await ev(() => ({ txt: document.getElementById('mapInfo').textContent, go: !!document.querySelector('[data-act="mapGo"]') }));
    check('Map: 7 markers at least 56 px; cliff, ruins and cave locked with a hint; lagoon has something to do; zoom works',
      mapBtn && m.marks === 7 && m.small >= 56 && ['cliff', 'ruins', 'cave'].every(k => m.locked.includes(k)) && !m.locked.includes('lagoon') && m.todo.includes('lagoon') && m.me && tf0 !== tf1 && /🔒/.test(lockedInfo.txt) && !lockedInfo.go,
      JSON.stringify({ m, tf0, tf1, lockedInfo }));
    await page.click('.mk[data-arg="beach"]'); await page.waitForTimeout(100);
    await page.click('[data-act="mapGo"]'); await page.waitForTimeout(300);
    const trav = await ev(() => { const { G, island } = window.__cmrpg, b = island.PLACES.find(p => p.id === 'beach'); return { x: G.hero.x, y: G.hero.y, bx: b.x, by: b.y, modal: !document.getElementById('modal').hidden }; });
    check('Map: “Go there” travels to a visited, open place', trav.x === trav.bx && trav.y === trav.by && !trav.modal, JSON.stringify(trav));

    // 3. Fragment 1 behind the waterfall
    f1 = await spot('frag1'); await go(f1.x + 150, f1.y + 80); await page.waitForTimeout(300);
    const crabs = await ids('lagoon');
    await go(f1.x, f1.y); const blocked = !(await st()).frags;
    for (const id of crabs) await fight(id);
    // A beaten crab may drop a chest, or another enemy may walk up: finish that first, as a child would.
    await page.waitForTimeout(300); await calm(); await fight('nobody'); const dbg1 = await ev(() => ({ gates: [...window.__cmrpg.G.store.players[0].isl.gates], left: window.__cmrpg.G.imons.filter(m => m.grp === 'lagoon').length, mode: window.__cmrpg.G.mode }));
    await go(f1.x + 150, f1.y + 80); await go(f1.x, f1.y); await page.waitForTimeout(600); const dbg2 = await ev(() => ({ tk: window.__cmrpg.G.hero.tk, mode: window.__cmrpg.G.mode, fx: window.__cmrpg.G.fx.map(f => f.txt) }));
    const s4 = await st();
    check('Mission: three Coconut Crabs guard fragment 1; after beating them it is found; the vine ladder grows', crabs.length === 3 && blocked && s4.frags === 1 && s4.obj === 'frag2' && s4.ladder, JSON.stringify({ crabs: crabs.length, blocked, ...s4, dbg1, dbg2 }));

    // reload: progress kept, nothing paid twice
    await page.reload(); await hook(page); await page.click('[data-act="play"][data-arg="0"]'); await page.waitForTimeout(400);
    const s5 = await st();
    await go(f1.x, f1.y); await page.waitForTimeout(200);
    const again = await modalOpen(); const s5b = await st();
    check('Mission: after a reload the progress is kept and the fragment is not paid again', s5.obj === 'frag2' && s5.frags === 1 && s5.ladder && !again && s5b.gold === s5.gold && s5b.xp === s5.xp, JSON.stringify({ s5, again, gold: [s5.gold, s5b.gold] }));

    // 4–5. Fragments 2 and 3 (the ruins ask word questions)
    // Sky Cliff: up the ladder, then jump from stone to stone across the sky gap
    const jumpTo = async (x, y) => { await ev(async ([x, y]) => { const { G } = window.__cmrpg; G.hero.tx = x; G.hero.ty = y; (await import('/src/ui/mobile-controls.js')).jump(); }, [x, y]); await page.waitForTimeout(800); };
    const stones = await ev(() => window.__cmrpg.island.STONES);
    await go(450, 520); await page.waitForTimeout(150);
    const path = [];
    for (const sn of stones) { await jumpTo(sn.x, sn.y); path.push(await ev(() => [Math.round(window.__cmrpg.G.hero.x), Math.round(window.__cmrpg.G.hero.y)])); }
    await jumpTo(590, 290); await page.waitForTimeout(300);
    const top = await ev(() => { const { G, island } = window.__cmrpg; return { x: Math.round(G.hero.x), y: Math.round(G.hero.y), north: island.skyU(G.hero.x, G.hero.y) < island.SKY.u0 }; });
    const f2 = await spot('frag2'); await go(f2.x + 40, f2.y + 30); await go(f2.x, f2.y); await page.waitForTimeout(500);
    const s5c = await st();
    check('Mission: Sky Cliff is crossed by jumping on the four floating stones; fragment 2 at the peak', top.north && s5c.frags === 2 && s5c.obj === 'frag3', JSON.stringify({ path, top, frags: s5c.frags }));
    // Ancient Ruins: the two Rock Guardians, then the word tiles open the stone door
    const rocks = await ids('rock'); for (const id of rocks) await fight(id);
    await go(1900, 470); await page.waitForTimeout(400);
    const tiles = await ev(() => window.__cmrpg.island.TILES);
    const tileState = () => ev(async () => { const m = await import('/src/world/ruins-puzzle.js'); const z = m.puzzle(window.__cmrpg.G.store.players[0]); return { round: z.round, ans: z.ans, word: z.word, tiles: z.tiles, done: z.done }; });
    let z = await tileState(); const firstWord = z.word;
    const wrongI = [0, 1, 2].find(i => i !== z.ans);
    await go(tiles[wrongI].x, tiles[wrongI].y); await page.waitForTimeout(200); const afterWrong = await tileState(); await go(1900, 480); await page.waitForTimeout(150);
    for (let r = 0; r < 3; r++) { z = await tileState(); await go(tiles[z.ans].x, tiles[z.ans].y); await page.waitForTimeout(250); await go(1900, 480); await page.waitForTimeout(150); }
    const opened = await ev(() => ({ gate: window.__cmrpg.island.gate.ruins, gates: window.__cmrpg.G.store.players[0].isl.gates }));
    const f3 = await spot('frag3'); await go(1900, 300); await go(f3.x, f3.y); await page.waitForTimeout(500);
    const s6 = await st();
    check('Mission: Rock Guardians, then 3 rounds of word tiles (a wrong tile costs nothing) open the stone door; fragment 3 inside', rocks.length === 2 && !!firstWord && afterWrong.round === 1 && opened.gate && s6.frags === 3 && s6.obj === 'cave', JSON.stringify({ rocks: rocks.length, firstWord, afterWrong: afterWrong.round, opened, frags: s6.frags, obj: s6.obj }));

    // Rainbow Bay: Pip, five shells, the treasure
    const pip = await spot('pip'); await go(pip.x, pip.y); await talkThrough(); await page.waitForTimeout(200);
    const shells = await ev(() => window.__cmrpg.island.SHELLS.map(s => [s.x, s.y]));
    for (const [x, y] of shells) await go(x, y);
    await go(pip.x + 120, pip.y); await go(pip.x, pip.y); await talkThrough(); await page.waitForTimeout(300);
    const dig = await ev(() => window.__cmrpg.island.DIG); await go(dig.x, dig.y); await trial(1); await page.waitForTimeout(400);
    const s7 = await st();
    check('Rainbow Bay: 5 shells for Pip, then the buried treasure (each paid once)', s7.claimed.includes('shells') && s7.claimed.includes('treasure') && s7.obj === 'cave', JSON.stringify(s7.claimed));

    // 6. the crystal door, 7. the Guardian: three critical questions in a row
    const door = await ev(() => window.__cmrpg.island.CAVEDOOR);
    await go(door.x, door.y); await page.waitForTimeout(300); await talkThrough(); await page.waitForTimeout(300);
    await go(door.x - 120, door.y); await go(door.x, door.y); await page.waitForTimeout(300); await talkThrough();
    const waveSizes = [];
    for (let w = 0; w < 3; w++) {
      await page.waitForFunction(() => window.__cmrpg.G.imons.some(m => m.grp === 'wave'), null, { timeout: 5000 });
      const wv = await ids('wave'); waveSizes.push(wv.length);
      for (const id of wv) await fight(id);
      await page.waitForTimeout(200);
    }
    await page.waitForFunction(() => window.__cmrpg.G.imons.some(m => m.k === 'cguard'), null, { timeout: 5000 });
    const gid = (await ids('boss'))[0];
    await ev(id => { const { G } = window.__cmrpg, m = G.imons.find(x => x.id === id); G.hero.x = m.rx - 30; G.hero.y = m.ry + 10; G.hero.inv = 0; }, gid);
    await page.waitForFunction(() => window.__cmrpg.G.foe?.k === 'cguard', null, { timeout: 5000 });
    const crits = [];
    for (let i = 0; i < 6 && await ev(() => !!window.__cmrpg.G.foe && window.__cmrpg.G.foe.k === 'cguard' && !window.__cmrpg.G.rewarded.has(window.__cmrpg.G.foe.id)); i++) {
      await waitQ(); crits.push(await ev(() => ({ c: !!window.__cmrpg.quiz.currentQ()?.crit, cr: window.__cmrpg.G.foe.cr, hp: window.__cmrpg.G.foe.hp }))); await right(); await page.waitForTimeout(1800);
    }
    await closed(); await page.waitForTimeout(2200);
    const s8 = await st();
    check('Mission: the crystal door opens; three cave waves; the Crystal Guardian needs 3 critical answers; then he is calm', JSON.stringify(waveSizes) === '[3,4,5]' && crits.filter(c => c.c).length === 3 && crits[crits.length - 1].c && s8.obj === 'home', JSON.stringify({ waveSizes, crits, obj: s8.obj }));

    // 8. back to the Elder: completion, Crystal Charm, notices
    const def0 = await ev(() => { const { G } = window.__cmrpg; return import('/src/combat/combat-rules.js').then(m => m.def(G.store.players[0])); });
    await go(e.x + 200, e.y); await go(e.x, e.y); await talkThrough(); await page.waitForTimeout(800);
    const fin = await ev(async () => { const { G, mission } = window.__cmrpg, p = G.store.players[0], cr = await import('/src/combat/combat-rules.js'); return { title: document.querySelector('.card h2')?.textContent, win: !!document.getElementById('islWin'), done: mission.complete(p), def: cr.def(p), notes: G.store.notices.map(n => n.k), q: document.getElementById('quest').textContent }; });
    const doneTitle = await ev(() => window.__cmrpg.i18n.t('done.title'));
    check('Mission: completion screen, Crystal Charm (+1 defence) and a Parent Panel notice', fin.title === doneTitle && fin.win && fin.done && fin.def === def0 + 1 && fin.notes.includes('notice.islDone') && fin.notes.includes('notice.isl'), JSON.stringify({ ...fin, def0 }));
    await page.click('[data-act="close"]'); await page.waitForTimeout(200);
    const s9 = await st(); await go(e.x + 200, e.y); await go(e.x, e.y); await talkThrough(); await page.waitForTimeout(300); const s9b = await st();
    check('Mission: once complete, the Elder thanks the hero and pays nothing more', s9b.gold === s9.gold && s9b.xp === s9.xp && s9b.obj === null, JSON.stringify([s9.gold, s9b.gold]));

    // dialogue in all three languages
    const langs = await ev(() => { const { i18n } = window.__cmrpg; const out = {}; for (const l of ['zh', 'ms', 'en']) { i18n.setLang(l); out[l] = ['crab.1', 'elder.2', 'pip.ask', 'guard.lead', 'obj.frag3'].map(k => i18n.t(k)); } i18n.setLang('zh'); return out; });
    check('Mission: the dialogue exists in Chinese, Malay and English', ['zh', 'ms', 'en'].every(l => langs[l].every(s => s && !/^[a-z]+\.[a-z0-9.]+$/.test(s))) && langs.zh[0] !== langs.en[0] && langs.ms[0] !== langs.en[0], JSON.stringify(langs).slice(0, 200));
    check('Mission: no page errors', !page.errors.length, page.errors.join(' | '));
  } catch (err) {
    check('Mission checks crashed', false, err.stack);
  } finally { await ctx.close(); }
}

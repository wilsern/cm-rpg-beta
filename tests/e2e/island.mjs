// Paradise Island, step I1, end to end: the boat is locked before the stage 1 boss, sails both ways after it,
// the island has no monsters yet and its water stops the hero, the area survives a reload, the camp button goes to
// the island village, and the 3D view shows the island within Low's draw-call budget.
export async function islandChecks({ newPage, BASE, check, hook }) {
  const A = await newPage(); const { page, ctx } = A;
  try {
    const ev = (fn, a) => page.evaluate(fn, a);
    await page.goto(BASE + '?test=1'); await hook(page);
    await ev(() => { const { G, saveMgr } = window.__cmrpg; G.store.players[0].char = 'coco'; saveMgr.save(); });
    await page.click('[data-act="play"][data-arg="0"]'); await page.waitForTimeout(400);
    const toDock = () => ev(() => { const { G } = window.__cmrpg, isl = G.area === 'island'; const d = isl ? window.__cmrpg.island.IDOCK : { x: 92, y: 756 }; G.hero.x = d.x + (isl ? 40 : 60); G.hero.y = d.y - (isl ? 40 : 0); /* a step back along the pier */ G.hero.inv = 5; /* no roaming monster starts a fight here */ G.hero.atDock = false; G.hero.tx = d.x; G.hero.ty = d.y; });

    // 1. locked at stage 1
    await toDock(); await page.waitForTimeout(900);
    // In the beta (betaDirectWorld2) the pier already offers World 2, so there the island button must be missing.
    const locked = await ev(() => ({ beta: self.CM_BUILD.betaDirectWorld2 === true, island: !!document.querySelector('[data-act="sail"][data-arg="island"]'), modal: !document.getElementById('modal').hidden, fx: window.__cmrpg.G.fx.map(f => f.txt), area: window.__cmrpg.G.area }));
    const lockTxt = await ev(() => window.__cmrpg.i18n.t('float.boatLocked'));
    check('Island: the boat stays locked until the stage 1 boss is beaten', locked.area === 'forest' && !locked.island && (locked.beta ? locked.modal : !locked.modal && locked.fx.includes(lockTxt)), JSON.stringify(locked));
    if (locked.modal) { await page.click('#card [data-act="close"]'); await page.waitForTimeout(200); }

    // 2. open after stage 1: sail
    await ev(() => { window.__cmrpg.G.store.players[0].stage = 2; window.__cmrpg.G.hero.atDock = false; });
    await page.waitForTimeout(100); await toDock();
    await page.waitForFunction(() => !document.getElementById('modal').hidden && document.querySelector('[data-act="sail"]'), null, { timeout: 5000 });
    await page.click('[data-act="sail"][data-arg="island"]'); await page.waitForTimeout(400);
    const there = await ev(() => { const { G, island } = window.__cmrpg; const s = JSON.parse(localStorage.getItem('cm-beta-rpg-save-v2')); return { area: G.area, x: G.hero.x, y: G.hero.y, saved: s.players[0].area, ax: island.IARRIVE.x, ay: island.IARRIVE.y, mode: G.mode }; });
    check('Island: after stage 1 the boat sails to Paradise Island and the save remembers it', there.area === 'island' && there.saved === 'island' && there.x === there.ax && there.y === there.ay && there.mode === 'play', JSON.stringify(there));

    // 3. no monsters on the island (a forest monster at the same coordinates is ignored)
    await ev(() => { const { G } = window.__cmrpg; G.hero.x = 1300; G.hero.y = 1190; G.imons = []; /* on the path east of the river, away from the island's people and enemies */ G.mons.push({ id: 'mT1', k: 'slime', x: G.hero.x + 300, y: G.hero.y, rx: G.hero.x + 300, ry: G.hero.y, lvl: 1, hp: 3, max: 3, vx: 0, vy: 0, ct: 9, ph: 0 }); G.hero.tx = G.hero.x + 300; G.hero.ty = G.hero.y; });
    await page.waitForTimeout(2600);
    const calm = await ev(() => ({ mode: window.__cmrpg.G.mode, foe: !!window.__cmrpg.G.foe, x: Math.round(window.__cmrpg.G.hero.x) }));
    check('Island: forest monsters cannot start a battle on the island', calm.mode === 'play' && !calm.foe && calm.x > 1550, JSON.stringify(calm));

    // 4. the sea stops the hero (walk south from the beach for 3 s)
    await ev(() => { const { G } = window.__cmrpg; G.hero.x = 620; G.hero.y = 1300; G.hero.tx = null; G.keys = {}; G.mons = G.mons.filter(m => m.id !== 'mT1'); });
    await page.keyboard.down('ArrowDown'); await page.waitForTimeout(3000); await page.keyboard.up('ArrowDown');
    const shore = await ev(() => { const { G, island } = window.__cmrpg; return { x: Math.round(G.hero.x), y: Math.round(G.hero.y), ok: island.walkable(G.hero.x, G.hero.y), moved: G.hero.y > 1360, modal: !document.getElementById('modal').hidden }; });
    check('Island: the sea stops the hero at the shore', shore.ok && shore.moved && !shore.modal, JSON.stringify(shore));

    // 5. the camp button goes to the island village
    await page.click('#btown'); await page.waitForTimeout(200);
    const home = await ev(() => { const { G, island } = window.__cmrpg; return { area: G.area, d: Math.hypot(G.hero.x - island.VILLAGE.x, G.hero.y - island.VILLAGE.y) }; });
    check('Island: the camp button brings the hero to Island Village', home.area === 'island' && home.d < 60, JSON.stringify(home));

    // 6. reload resumes on the island
    await page.reload(); await hook(page);
    await page.click('[data-act="play"][data-arg="0"]'); await page.waitForTimeout(500);
    const resumed = await ev(() => { const { G, island } = window.__cmrpg; return { area: G.area, d: Math.hypot(G.hero.x - island.IARRIVE.x, G.hero.y - island.IARRIVE.y), q: document.getElementById('quest').textContent }; });
    const islName = await ev(() => window.__cmrpg.i18n.t('place.island'));
    check('Island: after a reload the hero is still on the island, by the boat', resumed.area === 'island' && resumed.d < 1 && resumed.q.includes(islName), JSON.stringify(resumed));

    // 7. 3D on the island
    await ev(() => { window.__cmrpg.G.store.settings.gfx = 'low'; window.__cmrpg.render.useRenderer('three'); });
    await page.waitForFunction(() => window.__cmrpg.render.rendererKind() === 'three', null, { timeout: 15000 });
    await page.waitForTimeout(2500);
    const d3 = await ev(() => ({ st: window.__cmrpg.render.stats(), seen: window.__cmrpg.render.active().seen(), imons: window.__cmrpg.G.imons.length }));
    check('Island 3D: the island shows (not the forest), with only island enemies, within 60 draw calls on Low', d3.seen.island && !d3.seen.forest && d3.seen.monsters === d3.imons && d3.st.calls <= 60 && d3.st.fps >= 10, JSON.stringify({ calls: d3.st.calls, tris: d3.st.triangles, fps: d3.st.fps, seen: [d3.seen.island, d3.seen.forest, d3.seen.monsters, d3.imons] }));

    // 8. sail back to the forest (in 3D)
    await toDock();
    await page.waitForFunction(() => !document.getElementById('modal').hidden && document.querySelector('[data-act="sail"]'), null, { timeout: 5000 });
    await page.click('[data-act="sail"][data-arg="forest"]'); await page.waitForTimeout(1200);
    const back = await ev(() => { const { G } = window.__cmrpg; const s = window.__cmrpg.render.active().seen(); return { area: G.area, saved: JSON.parse(localStorage.getItem('cm-beta-rpg-save-v2')).players[0].area, x: G.hero.x, y: G.hero.y, forest: s.forest, island: s.island, mons: s.monsters }; });
    check('Island: the boat sails back to the forest pier, where the monsters are again', back.area === 'forest' && back.saved === 'forest' && back.forest && !back.island && back.mons > 0 && Math.hypot(back.x - 200, back.y - 740) < 1, JSON.stringify(back));
    await ev(() => window.__cmrpg.render.useRenderer('canvas'));
    check('Island: no page errors while travelling', !page.errors.length, page.errors.join(' | '));
  } catch (e) {
    check('Island checks crashed', false, e.stack);
  } finally { await ctx.close(); }
}

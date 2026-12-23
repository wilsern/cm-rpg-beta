// M3 end-to-end checks: the 3D renderer in headless Chrome (software WebGL), switching 2D ⇄ 3D with the same save,
// the 30 FPS cap and Low draw-call budget, tap-to-walk, battle, quality profiles, joystick/jump/camera, hero turning,
// the no-WebGL fallback, and the GLB heroes (the real files, a small TEST model made here, and missing files).
// Real-tablet items (FPS on the realme Pad X, heat, battery) cannot be accepted from these runs.
export async function m3Checks({ browser, newPage, BASE, check, waitQ, hook }) {
  const tabs = [];
  try {
    // ---- A: one tablet, 2D → 3D → 2D ----
    const A = await newPage(); tabs.push(A); const { page } = A;
    const ev = (fn, a) => page.evaluate(fn, a);
    await page.goto(BASE + '?test=1'); await hook(page);
    await ev(() => { const { G, saveMgr, pp } = window.__cmrpg; Object.assign(G.store.settings, { read: false, pin: pp.pinHash('1357') }); G.store.players[0].char = 'luna'; saveMgr.save(); window.__sameRun = 'yes'; });
    await page.click('[data-act="play"][data-arg="0"]'); await page.waitForTimeout(500);
    const snap = () => ev(() => { const p = window.__cmrpg.G.store.players[0]; return JSON.stringify([p.name, p.lvl, p.gold, p.xp, p.stage, p.kills, p.char]); });
    const before = await snap();
    const openPanel = async () => { await ev(() => window.__cmrpg.pp.openParent()); await page.fill('#pinIn', '1357'); await page.click('[data-act="pin-enter"]'); await page.waitForSelector('[data-change="renderer"]'); };
    await openPanel();
    await page.selectOption('[data-change="renderer"]', 'three');
    await page.waitForFunction(() => window.__cmrpg.render.rendererKind() === 'three', null, { timeout: 15000 });
    await page.click('[data-act="close"]'); await page.waitForTimeout(2600);
    const s3 = await ev(() => ({ kind: window.__cmrpg.render.rendererKind(), gl: !!document.querySelector('canvas.gl3d'), same: window.__sameRun, playing: window.__cmrpg.G.playing, st: window.__cmrpg.render.stats(), seen: window.__cmrpg.render.active().seen(), mons: window.__cmrpg.G.mons.length }));
    check('Parent Panel switches to 3D without restarting; same save, still playing', s3.kind === 'three' && s3.gl && s3.same === 'yes' && s3.playing && (await snap()) === before, JSON.stringify({ kind: s3.kind, gl: s3.gl, playing: s3.playing }));
    check('3D shows every monster and the hero', s3.seen.monsters === s3.mons && s3.mons >= 6 && s3.seen.hero?.visible, JSON.stringify({ monsters: s3.seen.monsters, of: s3.mons }));
    check('3D runs at most 30 frames a second, within Low’s budget of 60 draw calls', s3.st.fps <= 31 && s3.st.fps >= 10 && s3.st.calls <= 60 && s3.st.triangles <= 80000, JSON.stringify({ fps: s3.st.fps, calls: s3.st.calls, triangles: s3.st.triangles, scale: s3.st.scale }));
    check('Luna, Mimi and Coco load as real models with all 8 clips', !s3.seen.hero.temporary && s3.seen.hero.clips.length === 8 && Object.values(s3.st.heroes).every(v => v === 'glb'), JSON.stringify([s3.st.heroes, s3.seen.hero]));

    // tap-to-walk on the 3D ground
    const box = await page.locator('#cv').boundingBox();
    const h0 = await ev(() => [window.__cmrpg.G.hero.x, window.__cmrpg.G.hero.y]);
    await page.mouse.click(box.x + box.width / 2 + 160, box.y + box.height / 2 + 10);
    await page.waitForTimeout(150);
    const tgt = await ev(() => [window.__cmrpg.G.hero.tx, window.__cmrpg.G.hero.ty]);
    const clip1 = await page.waitForFunction(() => window.__cmrpg.render.active().seen().hero.clip === 'run', null, { timeout: 900 }).then(() => 'run', () => 'never ran');
    await page.waitForTimeout(900);
    const h1 = await ev(() => [window.__cmrpg.G.hero.x, window.__cmrpg.G.hero.y]);
    check('Tap-to-walk works in 3D (the tapped ground point becomes the target)', tgt[0] > h0[0] + 40 && h1[0] > h0[0] + 40, JSON.stringify({ from: h0.map(Math.round), target: tgt.map(Math.round), now: h1.map(Math.round) }));

    await page.waitForFunction(() => window.__cmrpg.G.hero.tx == null, null, { timeout: 5000 }).catch(() => {}); await page.waitForTimeout(400);
    const clip2 = await ev(() => window.__cmrpg.render.active().seen().hero.clip);
    check('The hero runs while moving and stands still after arriving', clip1 === 'run' && clip2 === 'idle', JSON.stringify([clip1, clip2]));

    // battle from walking into a monster
    await ev(() => { const { G } = window.__cmrpg; G.hero.x = 900; G.hero.y = 700; G.hero.tx = null; G.hero.inv = 0; const m = G.mons.find(x => !x.boss); Object.assign(m, { x: 915, y: 705, rx: 915, ry: 705, hp: 30, max: 30 }); });
    await page.waitForSelector('#fcv', { timeout: 4000 }).catch(() => {});
    const bat = await ev(() => { const c = document.getElementById('fcv'); if (!c) return null; const d = c.getContext('2d').getImageData(125, 120, 1, 1).data; return { foe: !!window.__cmrpg.G.foe, px: d[3] }; });
    check('Walking into a monster in 3D starts the quiz battle', bat && bat.foe && bat.px > 0, JSON.stringify(bat));
    // the hero stands beside the monster in the battle picture and acts out the answers
    if (bat) {
      await waitQ(page); await ev(() => { window.__heroBefore = JSON.stringify(window.__cmrpg.G.store.players[0]); });   // put back after the test battle, so the later save checks still compare
      const clipNow = () => ev(() => window.__cmrpg.render.active().seen().battle?.clip);
      const seesClip = c => page.waitForFunction(c => window.__cmrpg.render.active().seen().battle?.clip === c, c, { timeout: 3000 }).then(() => true, () => false);
      const reply = right => ev(right => { const q = window.__cmrpg.quiz.currentQ(); [...document.querySelectorAll('.ans .a')].find(b => (q.choices[+b.dataset.i] === q.ans) === right).click(); }, right);
      const st = await seesClip('idle'), hp0 = await ev(() => window.__cmrpg.G.foe.hp);
      await reply(true); const at = await seesClip('attack'), hp1 = await ev(() => window.__cmrpg.G.foe.hp), back = await seesClip('idle');
      check('3D battle: the hero stands by, attacks on a right answer and returns; the damage counts at once', st && at && back && hp1 < hp0, JSON.stringify({ st, at, back, hp: [hp0, hp1] }));
      await waitQ(page); const life0 = await ev(() => { const p = window.__cmrpg.G.store.players[0]; p.hp = 5; for (const k of ['helm', 'armor', 'shield']) p.eq[k] = null; return p.hp; });
      await reply(false); const hurt = await seesClip('hit'), life1 = await ev(() => window.__cmrpg.G.store.players[0].hp);
      check('3D battle: a wrong answer shows the hero being hit, one heart less', hurt && life1 === life0 - 1, JSON.stringify({ hurt, life: [life0, life1] }));
      await page.waitForTimeout(2300); await waitQ(page); await ev(() => { window.__cmrpg.G.store.players[0].power = 5; window.__cmrpg.battle.bhud(); document.getElementById('spBtn').click(); });
      await reply(true); const spec = await seesClip('special'); await page.waitForTimeout(1800); await waitQ(page);
      await ev(() => { window.__cmrpg.G.foe.hp = 1; }); await reply(true); const won = await seesClip('victory'); await page.waitForFunction(() => window.__cmrpg.G.mode === 'play' || document.querySelector('[data-act="close"],[data-act="equip"]'), null, { timeout: 5000 }).catch(() => {});
      check('3D battle: the armed special plays its own move, and winning shows the hero celebrating', spec && won, JSON.stringify({ spec, won, clip: await clipNow() }));
      await ev(() => { if (!document.getElementById('modal').hidden) document.querySelector('[data-act="close"]')?.click(); const { G, saveMgr } = window.__cmrpg; G.drops = []; Object.assign(G.store.players[0], JSON.parse(window.__heroBefore)); saveMgr.save(); }); await page.waitForTimeout(300);
    }

    // quality profiles
    await openPanel();
    // Sample the immediate effect of the real change handler in the same browser task.
    // Slow CI graphics legitimately adapt the scale on the next rendered frame.
    const applyAndRead = quality => ev(value => {
      const select=document.querySelector('[data-change="gfx"]');
      select.value=value;select.dispatchEvent(new Event('change',{bubbles:true}));
      return window.__cmrpg.render.active().seen();
    }, quality);
    const hi=await applyAndRead('high'),lo=await applyAndRead('low');
    const meterTxt = await page.textContent('#ppMeter');
    check('Quality profiles apply at once: High = full resolution + shadows, Low = 0.6 and blob shadows', hi.scale === 1 && hi.shadows && lo.scale === .6 && !lo.shadows, JSON.stringify({ hi: [hi.scale, hi.shadows], lo: [lo.scale, lo.shadows] }));
    check('The Parent Panel shows the 3D meter (fps, draw calls, triangles, models)', /fps|帧/.test(meterTxt) && /luna/.test(meterTxt), meterTxt.slice(0, 120));

    // joystick, jump, camera
    await page.selectOption('[data-change="controls"]', 'stick');
    await page.click('[data-act="close"]'); await page.waitForTimeout(300);
    const padOn = await page.isVisible('#stick');
    await ev(() => { const { G } = window.__cmrpg; G.hero.x = 700; G.hero.y = 700; G.hero.tx = null; G.mons = G.mons.filter(m => Math.hypot(m.x - 700, m.y - 600) > 300); });
    const sb = await page.locator('#stick').boundingBox(), cx = sb.x + sb.width / 2, cy = sb.y + sb.height / 2;
    const y0 = await ev(() => window.__cmrpg.G.hero.y);
    await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx, cy - 50, { steps: 4 }); await page.waitForTimeout(600);
    const y1 = await ev(() => window.__cmrpg.G.hero.y); await page.mouse.up();
    const yaw0 = await ev(() => window.__cmrpg.render.active().seen().yaw);
    await page.click('#brotR'); const yaw1 = await ev(() => window.__cmrpg.render.active().seen().yaw);
    await page.click('#bjump'); await page.waitForTimeout(120); const jz = await ev(() => window.__cmrpg.G.hero.jz);
    check('Joystick walks (up = away from the camera), jump hops, the camera turns 45°', padOn && y0 - y1 > 30 && Math.abs(yaw1 - yaw0 - Math.PI / 4) < 1e-6 && jz > 0, JSON.stringify({ padOn, walked: Math.round(y0 - y1), turned: +(yaw1 - yaw0).toFixed(3), jz: Math.round(jz) }));

    // hero select turning in 3D
    await ev(() => window.__cmrpg.menu.openMenu()); await page.waitForTimeout(300);
    const pv = await page.locator('[data-pv="0"]').boundingBox();
    await page.mouse.move(pv.x + 60, pv.y + 100); await page.mouse.down(); await page.mouse.move(pv.x + 140, pv.y + 100, { steps: 4 }); await page.mouse.up();
    const turn3 = await ev(() => ({ view: document.querySelector('[data-pv="0"]').dataset.view, yaw: window.__cmrpg.menu.previewYaw[0] }));
    check('Hero select: a finger turns the hero 360° (3D model)', turn3.view === 'model' && Math.abs(turn3.yaw) > 60, JSON.stringify(turn3));

    // back to 2D
    await page.click('[data-act="play"][data-arg="0"]'); await page.waitForTimeout(300);
    await openPanel(); await page.selectOption('[data-change="renderer"]', 'canvas');
    await page.waitForFunction(() => window.__cmrpg.render.rendererKind() === 'canvas');
    await page.click('[data-act="close"]'); await page.waitForTimeout(800);
    const s2 = await ev(() => ({ gl: !!document.querySelector('canvas.gl3d'), same: window.__sameRun, playing: window.__cmrpg.G.playing }));
    check('Switching back to 2D removes the 3D view and keeps playing with the same save', !s2.gl && s2.same === 'yes' && s2.playing && (await snap()) === before, JSON.stringify(s2));
    await ev(() => window.__cmrpg.menu.openMenu()); await page.waitForTimeout(300);
    const v0 = await ev(() => document.querySelector('[data-pv="0"]').dataset.view);
    await page.mouse.move(pv.x + 60, pv.y + 100); await page.mouse.down(); await page.mouse.move(pv.x + 130, pv.y + 100, { steps: 4 }); await page.mouse.up();
    const v1 = await ev(() => document.querySelector('[data-pv="0"]').dataset.view);
    check('Hero select: a finger turns the hero in 2D too (sprite views)', v0 !== v1 && v1 !== 'model', `${v0} → ${v1}`);
    check('No page errors in 3D play and switching', !page.errors.length, page.errors.join(' | '));

    // ---- B: no WebGL → stays 2D and says so ----
    const B = await newPage(); tabs.push(B);
    await B.page.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, o) { return /webgl/.test(k) ? null : g.call(this, k, o); }; });
    await B.page.goto(BASE + '?test=1&renderer=three'); await hook(B.page); await B.page.waitForTimeout(800);
    const nb = await B.page.evaluate(() => { window.__cmrpg.pp.openParent(); return window.__cmrpg.render.rendererKind(); });
    await B.page.fill('#pinIn', '2468'); await B.page.click('[data-act="pin-set1"]'); await B.page.fill('#pinIn', '2468'); await B.page.click('[data-act="pin-set2"]');
    const noGl = await B.page.evaluate(() => [...document.querySelectorAll('.pp .badmsg')].some(e => /WebGL/.test(e.textContent)));
    check('Without WebGL the game stays in 2D and the Parent Panel says why', nb === 'canvas' && noGl && !B.page.errors.length, JSON.stringify({ nb, noGl }));

    // ---- C0: hero files that cannot be read → labelled temporary models, the game keeps working ----
    const M = await newPage({ serviceWorkers: 'block' }); tabs.push(M);
    await M.page.route('**/assets/characters/3d/*.glb', r => r.fulfill({ status: 404, body: '' }));
    await M.page.goto(BASE + '?test=1&renderer=three'); await hook(M.page);
    await M.page.waitForFunction(() => { const s = window.__cmrpg.render.stats?.(); return s && Object.values(s.heroes).every(v => v === 'temporary'); }, null, { timeout: 15000 }).catch(() => {});
    await M.page.click('[data-act="play"][data-arg="0"]'); await M.page.waitForTimeout(800);
    const shown = await M.page.waitForFunction(() => window.__cmrpg.render.active().seen().hero?.visible, null, { timeout: 4000 }).then(() => true, () => false);   // the hero blinks just after starting
    const miss = await M.page.evaluate(() => ({ st: window.__cmrpg.render.stats().heroes, hero: window.__cmrpg.render.active().seen().hero }));
    check('If the hero files cannot be read, temporary models are used and the game goes on', miss.hero.temporary && shown && !M.page.errors.length, JSON.stringify(miss));

    // ---- C: a GLB placed in assets/characters/3d/ is loaded with its 8 clips (TEST model, not Mimi's real one) ----
    const glbB64 = await page.evaluate(async () => {
      const THREE = await import('three'); const { GLTFExporter } = await import('/node_modules/three/examples/jsm/exporters/GLTFExporter.js');
      const body = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 1), new THREE.MeshStandardMaterial({ color: '#c9b6e8' })); body.name = 'body'; body.position.y = 1;
      const scene = new THREE.Scene(); scene.add(body);
      const clips = ['Idle', 'Walk', 'Run', 'Attack', 'Special', 'Hit', 'Victory', 'Defeat'].map((n, i) => new THREE.AnimationClip(n, 1, [new THREE.VectorKeyframeTrack('body.position', [0, 1], [0, 1, 0, 0, 1 + .05 * i, 0])]));
      const buf = await new GLTFExporter().parseAsync(scene, { binary: true, animations: clips });
      let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s);
    });
    const C = await newPage({ serviceWorkers: 'block' }); tabs.push(C);   // so the test model is served by the test, not the offline cache
    await C.page.route('**/assets/characters/3d/mimi.glb', r => r.fulfill({ status: 200, contentType: 'model/gltf-binary', body: Buffer.from(glbB64, 'base64') }));
    await C.page.goto(BASE + '?test=1&renderer=three'); await hook(C.page);
    await C.page.evaluate(() => { const { G, saveMgr } = window.__cmrpg; G.store.players[0].char = 'mimi'; G.store.settings.read = false; saveMgr.save(); });
    await C.page.waitForFunction(() => window.__cmrpg.render.rendererKind() === 'three' && window.__cmrpg.render.stats()?.heroes.mimi === 'glb', null, { timeout: 15000 }).catch(() => {});
    await C.page.click('[data-act="play"][data-arg="0"]'); await C.page.waitForTimeout(1200);
    const gl = await C.page.evaluate(() => ({ st: window.__cmrpg.render.stats().heroes, hero: window.__cmrpg.render.active().seen().hero }));
    check('A GLB added to assets/characters/3d/ is used for its hero with its 8 clips (test model)', gl.st.mimi === 'glb' && gl.hero.char === 'mimi' && !gl.hero.temporary && gl.hero.clips.length === 8 && gl.st.luna === 'glb', JSON.stringify(gl));
    check('No page errors with a GLB hero', !C.page.errors.length, C.page.errors.join(' | '));
  } finally { for (const t of tabs) await t.ctx.close().catch(() => {}); }
}

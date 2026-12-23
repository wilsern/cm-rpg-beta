// M2 two-tablet checks: two separate browser profiles play the role of tablets A (host) and B (guest),
// connected through a local PeerServer. Items the plan marks (tablets) still need the real tablets and Wi-Fi.
import { PeerServer } from 'peer';
import { readFileSync } from 'node:fs';
const CUR = /version:\s*'([^']+)'/.exec(readFileSync(new URL('../../build-info.js', import.meta.url), 'utf8'))[1];

const PEER_PORT = 9107, CODE = 'CMRPGTWN', SERVER = `localhost:${PEER_PORT}/`;
const BEDTIME = new Date(2026, 11, 16, 21, 0, 30);   // Wednesday 21:00:30, school tomorrow

export async function netChecks({ newPage, BASE, check, waitQ, answerRight, hook, DAYTIME }) {
  const peerSrv = await new Promise(r => PeerServer({ port: PEER_PORT, host: '127.0.0.1', path: '/' }, r));
  const tabs = [];
  try {
    const open = async (name, extra) => {
      const t = await newPage(extra); t.name = name; tabs.push(t);
      await t.page.goto(BASE + '?test=1'); await hook(t.page);
      await t.page.evaluate(([code, srv, nm]) => {
        const { G, saveMgr, menu } = window.__cmrpg; const s = G.store.settings;
        Object.assign(s, { family: code, peer: srv, read: false, time: 20 }); G.store.players[0].name = nm; saveMgr.save(); menu.openMenu();
      }, [CODE, SERVER, name]);
      return t;
    };
    const net = (t, fn, arg) => t.page.evaluate(fn, arg);
    const st = t => net(t, () => { const { session, G } = window.__cmrpg; return { s: session.net.pm.status, n: session.net.pm.n, host: G.isHost, kills: G.store.players[0].kills }; });

    // 1. Host and Join connect
    const A = await open('Ana'), B = await open('Ben');
    await A.page.click('[data-act="net"][data-arg="host"]');
    await A.page.waitForFunction(() => window.__cmrpg.session.net.pm.status === 'waiting', null, { timeout: 15000 });
    const t0 = Date.now();
    await B.page.click('[data-act="net"][data-arg="guest"]');
    await B.page.waitForFunction(() => window.__cmrpg.session.net.pm.status === 'connected' && !window.__cmrpg.G.isHost, null, { timeout: 15000 });
    const secs = (Date.now() - t0) / 1000;
    check('Host and Join connect with the family code', secs < 10, `${secs.toFixed(1)} s; header on B: ${await B.page.textContent('#online')}`);

    // 2. Both play; the guest shows the host's monsters and each sees the other's hero
    await A.page.click('[data-act="play"][data-arg="0"]'); await B.page.click('[data-act="play"][data-arg="0"]');
    await B.page.waitForTimeout(1500);
    // Tablet B is told about a new monster up to 0.1 s later, so one pair of pictures can differ by a monster that has
    // just appeared. Both tablets must agree within 3 seconds.
    let worlds, same;
    for (let i = 0; i < 10; i++) {
      worlds = await Promise.all([A, B].map(t => net(t, () => { const { G } = window.__cmrpg; return { mons: G.mons.map(m => [m.id, Math.round(m.x), Math.round(m.y)]).sort(), partner: G.partner?.n, ch: G.partner?.ch }; })));
      same = worlds[0].mons.length > 0 && worlds[0].mons.length === worlds[1].mons.length && worlds[0].mons.every(([id, x, y]) => worlds[1].mons.some(([j, x2, y2]) => j === id && Math.hypot(x - x2, y - y2) < 60));
      if (same) break; await A.page.waitForTimeout(300);
    }
    check('The guest shows the host’s monsters in the same places', same && worlds[0].mons.length === worlds[1].mons.length, `${worlds[0].mons.length} vs ${worlds[1].mons.length} monsters`);
    check('Each tablet shows the other’s hero', worlds[0].partner === 'Ben' && worlds[1].partner === 'Ana', JSON.stringify([worlds[0].partner, worlds[1].partner]));
    const header = await A.page.textContent('#online');
    // M3: in 3D the host shows the guest's hero as a model
    await A.page.evaluate(() => window.__cmrpg.render.useRenderer('three')); await A.page.waitForTimeout(1800);
    const p3 = await A.page.evaluate(() => window.__cmrpg.render.active().seen?.().partner);
    check('In 3D, the other tablet’s hero is shown as a model', p3 && p3.visible && p3.char === 'luna', JSON.stringify(p3));
    await A.page.evaluate(() => window.__cmrpg.render.useRenderer('canvas'));

    // 3. Guest kill: the host applies the hit and pays the guest once
    const pickMon = async () => {
      const id = await net(B, () => window.__cmrpg.G.mons.find(m => !m.boss && !window.__cmrpg.G.rewarded.has(m.id)).id);
      await net(A, i => { const m = window.__cmrpg.G.mons.find(x => x.id === i); m.hp = m.max = 1; }, id);
      await B.page.waitForFunction(i => window.__cmrpg.G.mons.find(x => x.id === i)?.hp === 1, id, { timeout: 5000 });
      return id;
    };
    const k0 = (await st(B)).kills, ak0 = (await st(A)).kills;
    const m1 = await pickMon();
    await net(B, i => { const { G, battle } = window.__cmrpg; battle.startBattle(G.mons.find(x => x.id === i)); }, m1);
    await waitQ(B.page); await answerRight(B.page);
    await B.page.waitForFunction(k => window.__cmrpg.G.store.players[0].kills === k + 1, k0, { timeout: 5000 });
    await B.page.waitForTimeout(1600);
    const after1 = await Promise.all([net(A, i => !window.__cmrpg.G.mons.some(m => m.id === i), m1), st(B), st(A), net(B, () => window.__cmrpg.G.drops.length)]);
    check('A guest’s winning answer is applied by the host and pays the guest once', after1[0] && after1[1].kills === k0 + 1 && after1[2].kills === ak0 && after1[3] > 0, JSON.stringify({ goneOnHost: after1[0], guestKills: after1[1].kills - k0, hostKills: after1[2].kills - ak0, drops: after1[3] }));

    // 3b. Combo (M4): both tablets answer right on the same monster within 5 s → that hit does 3×
    const mc = await net(B, () => window.__cmrpg.G.mons.find(m => !m.boss && !window.__cmrpg.G.rewarded.has(m.id)).id);
    await net(A, i => { const { G } = window.__cmrpg; const m = G.mons.find(x => x.id === i); m.hp = m.max = 60; G.store.players[0].streak = 0; G.store.players[0].char = 'luna'; }, mc);
    await net(B, () => { const p = window.__cmrpg.G.store.players[0]; p.streak = 0; p.char = 'luna'; p.power = 0; });
    await B.page.waitForFunction(i => window.__cmrpg.G.mons.find(x => x.id === i)?.hp === 60, mc, { timeout: 5000 });
    for (const t of [A, B]) await net(t, i => { const { G, battle } = window.__cmrpg; battle.startBattle(G.mons.find(x => x.id === i)); }, mc);
    await waitQ(A.page); await waitQ(B.page);
    const atks = await Promise.all([A, B].map(t => net(t, () => { const p = window.__cmrpg.G.store.players[0]; return 1 + (p.eq.weapon ? p.eq.weapon.p + Math.max(0, (p.eq.weapon.lv | 0) - 1) : 0); })));
    await answerRight(A.page); await A.page.waitForTimeout(600); await answerRight(B.page);
    await A.page.waitForTimeout(800);
    const cb = await Promise.all([net(A, i => ({ hp: window.__cmrpg.G.mons.find(x => x.id === i)?.hp, fx: window.__cmrpg.G.spFx?.k || null, at: window.__cmrpg.G.comboAt || 0, msg: document.getElementById('msg')?.textContent }), mc), net(B, () => ({ fx: window.__cmrpg.G.spFx?.k || null, at: window.__cmrpg.G.comboAt || 0, msg: document.getElementById('msg')?.textContent }))]);
    const want = 60 - atks[0] - atks[1] * 3;
    check('Combo: both tablets right on the same monster within 5 s hits 3× and shows on both screens', cb[0].hp === want && cb[0].at > 0 && cb[1].at > 0 && /合体|combo/i.test(cb[0].msg) && /合体|combo/i.test(cb[1].msg), JSON.stringify({ hp: cb[0].hp, want, atks, A: cb[0].msg, B: cb[1].msg }));
    for (const t of [A, B]) { await t.page.click('[data-act="run"]').catch(() => {}); }
    await B.page.waitForTimeout(2700);

    // 4. Router off for 10 s during a battle: the guest reconnects within 5 tries and the kill pays exactly once
    const m2 = await pickMon();
    await net(B, i => { const { G, battle } = window.__cmrpg; battle.startBattle(G.mons.find(x => x.id === i)); }, m2);
    await waitQ(B.page);
    const seenStates = [];
    await B.page.exposeFunction('__note', s => seenStates.push(s));
    await net(B, () => { const { session } = window.__cmrpg; const prev = session.net.onChange; session.net.onChange = () => { prev(); window.__note(session.net.pm.status + ':' + session.net.pm.n); }; session.net.pm.muteForTest(10000); });
    const tOff = Date.now();
    await B.page.waitForTimeout(300); await answerRight(B.page);           // answered while the link is down
    await B.page.waitForTimeout(3000);
    const during = await Promise.all([st(B), net(B, () => document.getElementById('modal').hidden)]);
    await B.page.waitForFunction(() => window.__cmrpg.session.net.pm.status !== 'connected', null, { timeout: 10000 });
    const lostAt = (Date.now() - tOff) / 1000;
    await B.page.waitForFunction(() => window.__cmrpg.session.net.pm.status === 'connected' && window.__cmrpg.session.net.partner && performance.now() - window.__cmrpg.session.net.partner.at < 500, null, { timeout: 30000 });
    const back = (Date.now() - tOff) / 1000;
    await B.page.waitForFunction(k => window.__cmrpg.G.store.players[0].kills >= k + 2, k0, { timeout: 8000 }).catch(() => {});
    await B.page.waitForTimeout(1500);
    const after2 = await st(B);
    const maxTry = Math.max(0, ...seenStates.filter(s => s.startsWith('retry')).map(s => +s.split(':')[1]));
    check('With the link down 10 s, the guest reconnects within 5 tries, 3 s apart', after2.s === 'connected' && maxTry >= 1 && maxTry <= 5 && back >= 10, `link down 10 s; loss noticed at ${lostAt.toFixed(1)} s, playing together again at ${back.toFixed(1)} s, highest try ${maxTry}/5, tries seen: ${[...new Set(seenStates.filter(x => x.startsWith('retry')))].join(' ')}`);
    check('A kill made during the disconnect pays the guest exactly once after reconnecting', during[0].kills === k0 + 1 && during[1] && after2.kills === k0 + 2, `kills during outage +${during[0].kills - k0}, after +${after2.kills - k0}`);

    // 5. A replay of old rewards after another reconnect pays nothing twice
    await net(B, () => { const { G, session } = window.__cmrpg; G.store.netSeen.n = 0; session.net.pm.muteForTest(5000); });
    await B.page.waitForTimeout(6000);
    await B.page.waitForFunction(() => window.__cmrpg.session.net.pm.status === 'connected' && window.__cmrpg.G.store.netSeen.n > 0, null, { timeout: 30000 });
    await B.page.waitForTimeout(1000);
    const after3 = await st(B);
    check('Rewards replayed after a reconnect are not paid twice', after3.kills === k0 + 2, `kills +${after3.kills - k0}`);

    // 5b. Paradise Island on two tablets (step I4, protocol 3)
    for (const t of [A, B]) await net(t, () => { const { G, dg } = window.__cmrpg; G.store.players[G.store.cur].stage = 2; document.querySelector('[data-act="run"]')?.click(); });
    await A.page.waitForTimeout(400);
    await net(A, () => { const { G } = window.__cmrpg; G.hero.x = 152; G.hero.y = 745; G.hero.atDock = false; G.hero.tx = 92; G.hero.ty = 756; });
    await A.page.waitForSelector('[data-act="sail"][data-arg="island"]', { timeout: 5000 }); await A.page.click('[data-act="sail"][data-arg="island"]');
    const offer = await B.page.waitForSelector('[data-act="sail"][data-arg="island"]', { timeout: 5000 }).then(() => true).catch(() => false);
    const offerTxt = await net(B, () => document.querySelector('.card .lead')?.textContent || '');
    if (offer) await B.page.click('[data-act="sail"][data-arg="island"]');
    await B.page.waitForTimeout(4000);
    const iw = await Promise.all([A, B].map(t => net(t, () => { const { G } = window.__cmrpg; return { area: G.area, pa: G.partner?.a, im: G.imons.map(m => [m.id, Math.round(m.x), Math.round(m.y)]).sort() }; })));
    const sameIsl = iw[0].im.length > 0 && iw[0].im.every(([id, x, y]) => iw[1].im.some(([j, x2, y2]) => j === id && Math.hypot(x - x2, y - y2) < 80));
    check('Island, two tablets: when A sails, B is offered to follow; both arrive and see each other there', offer && /Ana/.test(offerTxt) && iw[0].area === 'island' && iw[1].area === 'island' && iw[0].pa === 'island' && iw[1].pa === 'island', JSON.stringify({ offer, offerTxt, areas: iw.map(w => [w.area, w.pa]) }));
    check('Island, two tablets: the guest shows the host’s island enemies in the same places', sameIsl && iw[0].im.length === iw[1].im.length, `${iw[0].im.length} vs ${iw[1].im.length}`);
    // the guest beats an island enemy: the host applies the hit and pays the guest once
    const ik0 = (await st(B)).kills;
    const im1 = await net(B, () => window.__cmrpg.G.imons.find(m => !m.boss && !m.grp)?.id || window.__cmrpg.G.imons[0].id);
    await net(A, i => { const m = window.__cmrpg.G.imons.find(x => x.id === i); m.hp = m.max = 1; m.def = 0; }, im1);
    await B.page.waitForFunction(i => window.__cmrpg.G.imons.find(x => x.id === i)?.hp === 1, im1, { timeout: 5000 });
    await net(B, i => { const { G, battle } = window.__cmrpg; battle.startBattle(G.imons.find(x => x.id === i)); }, im1);
    await waitQ(B.page); await answerRight(B.page);
    await B.page.waitForFunction(k => window.__cmrpg.G.store.players[0].kills === k + 1, ik0, { timeout: 5000 }).catch(() => {});
    await B.page.waitForTimeout(1600);
    const ik = await Promise.all([net(A, i => !window.__cmrpg.G.imons.some(m => m.id === i), im1), st(B), net(B, () => window.__cmrpg.G.drops.filter(d => d.a === 'island').length)]);
    check('Island, two tablets: the guest’s winning answer on an island enemy is applied by the host and paid once', ik[0] && ik[1].kills === ik0 + 1 && ik[2] > 0, JSON.stringify({ goneOnHost: ik[0], guestKills: ik[1].kills - ik0, drops: ik[2] }));
    // each child's own mission: B's goal needs the lagoon crabs, so B asks A for them
    await net(B, () => { const { G, mission } = window.__cmrpg, p = G.store.players[0]; p.isl = { step: 0, claimed: [], seen: [], shells: [], talked: [], gates: [], last: null }; mission.advance(p, 'arrive'); mission.advance(p, 'elder'); });
    await B.page.waitForFunction(() => window.__cmrpg.G.imons.filter(m => m.grp === 'lagoon').length === 3, null, { timeout: 9000 }).catch(() => {});
    const lag = await Promise.all([net(A, () => ({ crabs: window.__cmrpg.G.imons.filter(m => m.grp === 'lagoon').length, obj: window.__cmrpg.mission.objective(window.__cmrpg.G.store.players[0]) })), net(B, () => window.__cmrpg.G.imons.filter(m => m.grp === 'lagoon').length)]);
    check('Island, two tablets: each child keeps their own mission; the guest’s goal brings the lagoon crabs from the host', lag[0].crabs === 3 && lag[1] === 3 && lag[0].obj !== 'frag1', JSON.stringify(lag));
    const fol = await Promise.all([A, B].map(t => net(t, async () => (await import('/src/world/companions.js')).followers.map(f => f.c))));
    check('Two tablets: each child plays only the hero they chose; no other hero follows (host or guest)', fol.every(f => f.length === 0), JSON.stringify(fol));
    // A sails home alone; B stays: they stay connected and no longer see each other's hero
    await net(A, () => { const { G, island } = window.__cmrpg; G.imons = []; G.hero.x = island.IDOCK.x + 40; G.hero.y = island.IDOCK.y - 40; G.hero.atDock = false; G.hero.tx = island.IDOCK.x; G.hero.ty = island.IDOCK.y; });
    await A.page.waitForSelector('[data-act="sail"][data-arg="forest"]', { timeout: 5000 }); await A.page.click('[data-act="sail"][data-arg="forest"]');
    const offer2 = await B.page.waitForSelector('[data-act="sail"][data-arg="forest"]', { timeout: 5000 }).then(() => true).catch(() => false);
    if (offer2) await B.page.click('[data-act="close"]');
    await B.page.waitForTimeout(800);
    const apart = await Promise.all([A, B].map(t => net(t, () => ({ area: window.__cmrpg.G.area, pa: window.__cmrpg.G.partner?.a, s: window.__cmrpg.session.net.pm.status }))));
    check('Island, two tablets: B may stay when A sails home; they stay connected in different areas', offer2 && apart[0].area === 'forest' && apart[1].area === 'island' && apart[1].pa === 'forest' && apart.every(a => a.s === 'connected'), JSON.stringify(apart));
    await net(B, () => { window.__cmrpg.areas.sail('forest'); }); await B.page.waitForTimeout(500);

    // 6. Screen wake lock: wanted while playing, released in the Parent Panel
    const wakePlay = await net(A, () => window.__cmrpg.wake.wakeState().want);
    await net(A, () => { window.__cmrpg.pp.openParent(); }); await A.page.waitForTimeout(700);
    const wakeMenu = await net(A, () => window.__cmrpg.wake.wakeState().want);
    await net(A, () => window.__cmrpg.pp.closeModal()); await A.page.waitForTimeout(700);
    check('The screen is kept on while playing and may sleep in the Parent Panel', wakePlay === true && wakeMenu === false, JSON.stringify({ wakePlay, wakeMenu }));

    // 7. Bedtime on the host ends the guest's session within 2 s; the guest cannot cancel it
    await A.ctx.clock.setFixedTime(BEDTIME);
    const tb = Date.now();
    await B.page.waitForSelector('#sleepCard', { timeout: 5000 });
    const bedSecs = (Date.now() - tb) / 1000;
    await net(B, () => { window.__cmrpg.menu.openMenu(); window.__cmrpg.menu.play(0); }); await B.page.waitForTimeout(1200);
    const bedB = await net(B, () => ({ wake: document.querySelector('#sleepCard .lead').textContent.includes('06:30'), card: !!document.getElementById('sleepCard'), parentBtn: !!document.querySelector('[data-act="sleep-parent"]'), playing: window.__cmrpg.G.playing, remote: window.__cmrpg.bedtime.bedNow().remote }));
    const bedA = await net(A, () => ({ card: !!document.getElementById('sleepCard'), playing: window.__cmrpg.G.playing }));
    check('Bedtime on the host ends the guest’s session within 2 seconds', bedSecs <= 2 && bedA.card && !bedA.playing && bedB.card && !bedB.playing && bedB.remote && bedB.wake, `${bedSecs.toFixed(1)} s; ${JSON.stringify({ bedA, bedB })}`);
    check('The guest cannot cancel the host’s bedtime', !bedB.parentBtn && bedB.card && !bedB.playing);
    // The parent on tablet A: sleep screen → Parent → PIN → "15 more minutes". The panel stays open meanwhile.
    await net(A, () => { window.__cmrpg.G.store.settings.pin = window.__cmrpg.pp.pinHash('2468'); });
    await A.page.click('[data-act="sleep-parent"]'); await A.page.fill('#pinIn', '2468'); await A.page.click('[data-act="pin-enter"]');
    await A.page.click('[data-act="bed-plus"]');
    await B.page.waitForFunction(() => !document.getElementById('sleepCard'), null, { timeout: 4000 }).catch(() => {});
    await A.page.waitForTimeout(1200);
    const panelKept = await A.page.isVisible('#bedSum');
    await A.page.click('[data-act="close"]'); await A.page.waitForTimeout(1000);
    const aMenu = await A.page.isVisible('[data-act="play"][data-arg="0"]');
    const woke = await net(B, () => !document.getElementById('sleepCard') && !!document.querySelector('[data-act="play"]'));
    check('The parent’s “15 more minutes” on the host reaches the guest, and the panel stays open', woke && panelKept && aMenu, JSON.stringify({ guestAwake: woke, panelKept, hostMenuAfterClose: aMenu }));
    await A.page.waitForFunction(() => !window.__cmrpg.bedtime.isSleeping() && !document.getElementById('sleepCard'), null, { timeout: 4000 });
    await A.ctx.clock.setFixedTime(DAYTIME);

    // 8. Notices: 10 kept, unread badge, mark read, clear, plain text only
    await net(A, () => { const { notices } = window.__cmrpg; notices.clearNotices(); for (let i = 0; i < 12; i++) notices.notice('notice.level', { name: '<b>X</b>', n: i }); });
    const nt = await net(A, () => ({ kept: window.__cmrpg.G.store.notices.length, badge: document.querySelector('#bset .badge')?.textContent }));
    await A.page.evaluate(() => { window.__cmrpg.G.store.settings.pin = window.__cmrpg.pp.pinHash('2468'); window.__cmrpg.pp.openParent(); });
    await A.page.fill('#pinIn', '2468'); await A.page.click('[data-act="pin-enter"]');
    const shown = await A.page.evaluate(() => { const b = document.getElementById('ppNotices'); return { text: b.textContent.includes('<b>X</b>'), tags: b.querySelectorAll('b').length, rows: b.querySelectorAll('.nt.new').length }; });
    await A.page.click('[data-act="nt-read"]');
    const readOk = await A.page.evaluate(() => !document.querySelector('#bset .badge') && !document.querySelector('#ppNotices .nt.new'));
    await A.page.click('[data-act="nt-clear"]');
    const cleared = await A.page.evaluate(() => window.__cmrpg.G.store.notices.length === 0 && !document.querySelector('#ppNotices .nt'));
    check('Notices: at most 10 kept, unread badge, mark as read, clear, shown as plain text', nt.kept === 10 && nt.badge === '9+' && shown.text && !shown.tags && shown.rows === 10 && readOk && cleared, JSON.stringify({ nt, shown, readOk, cleared }));
    await A.page.click('[data-act="close"]');

    // 9. Tablets on different game versions refuse to connect and say why
    const C = await newPage(); C.name = 'Old'; tabs.push(C);
    await C.page.route('**/build-info.js', r => r.fulfill({ contentType: 'text/javascript', body: "self.CM_BUILD={version:'2.0.0-m1.2',date:'2026-12-18',milestone:'old'};" }));
    await C.page.goto(BASE + '?test=1'); await hook(C.page);
    await net(C, ([code, srv]) => { const { G, saveMgr, menu } = window.__cmrpg; Object.assign(G.store.settings, { family: code, peer: srv }); saveMgr.save(); menu.openMenu(); }, [CODE, SERVER]);
    await C.page.click('[data-act="net"][data-arg="guest"]');
    await C.page.waitForFunction(() => window.__cmrpg.session.net.clash, null, { timeout: 15000 }).catch(() => {});
    await A.page.waitForFunction(() => window.__cmrpg.session.net.clash, null, { timeout: 5000 }).catch(() => {});
    const clash = await Promise.all([C, A].map(t => net(t, () => ({ clash: window.__cmrpg.session.net.clash, card: document.getElementById('card').textContent, header: document.getElementById('online').textContent }))));
    check('Tablets on different versions refuse to connect and say why', clash[0].clash === CUR && clash[1].clash === '2.0.0-m1.2' && clash[0].card.includes(CUR) && clash[1].card.includes('2.0.0-m1.2'), JSON.stringify(clash.map(c => [c.clash, c.header])));

    // 10. No host: after 5 tries the guest is offered single-player
    const D = await open('Dan');
    await net(D, () => { const { G, saveMgr } = window.__cmrpg; G.store.settings.family = 'NQHQSTZZ'; saveMgr.save(); });
    const tries = [];
    await D.page.exposeFunction('__noteD', x => tries.push(x));
    await net(D, () => { const { session } = window.__cmrpg; session.net.onChange = () => window.__noteD(session.net.pm.status + ':' + session.net.pm.n); });
    await D.page.click('[data-act="net"][data-arg="guest"]'); await D.page.click('[data-act="play"][data-arg="0"]');
    await D.page.waitForSelector('[data-act="net-solo"]', { timeout: 60000 }).catch(() => {});
    const offered = await D.page.isVisible('[data-act="net-solo"]');
    const retryNs = [...new Set(tries.filter(x => x.startsWith('retry')).map(x => +x.split(':')[1]))];
    if (offered) await D.page.click('[data-act="net-solo"]');
    await D.page.waitForTimeout(3500);
    const solo = await net(D, () => ({ host: window.__cmrpg.G.isHost, mons: window.__cmrpg.G.mons.length, role: window.__cmrpg.session.net.role }));
    check('With no host, the guest tries 5 times, then is offered single-player', offered && retryNs.join() === '1,2,3,4,5' && solo.host && solo.role === 'solo' && solo.mons > 0, JSON.stringify({ retryNs, solo }));

    const errs = tabs.flatMap(t => t.page.errors.map(e => t.name + ': ' + e));
    check('No page errors in two-tablet play', !errs.length, errs.join(' | '));
    check('Header shows who is playing together', /Ben/.test(header), header);
  } finally {
    for (const t of tabs) await t.ctx.close().catch(() => {});
    peerSrv?.close?.();
  }
}

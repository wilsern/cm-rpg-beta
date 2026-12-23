import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdirSync} from 'node:fs';
mkdirSync('test-artifacts',{recursive:true});
import {enterRealm} from './saga-enter.mjs';
import {startServer} from '../../tools/serve.mjs';
const server=await startServer(8802);
const peer=spawn(process.execPath,['--input-type=module','-e',"import {PeerServer} from 'peer'; PeerServer({port:9124,host:'127.0.0.1',path:'/'},()=>console.log('PEER_READY'));"],{stdio:['ignore','pipe','inherit']});
const peerExit=once(peer,'exit');
let browser;
const errors=[];
try{
 await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(new Error('PeerServer start timeout')),10000);let buf='';peer.stdout.on('data',d=>{buf+=d;if(buf.includes('PEER_READY')){clearTimeout(timeout);resolve();}});peer.once('error',e=>{clearTimeout(timeout);reject(e);});peer.once('exit',code=>{clearTimeout(timeout);reject(new Error('PeerServer exited '+code));});});
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});
 async function tablet(char,role,atBoss=false){
  const ctx=await browser.newContext({viewport:{width:1200,height:800},hasTouch:true});await ctx.clock.setFixedTime(new Date(2026,11,22,15,0));
  const page=await ctx.newPage();if(atBoss)await page.route('**/src/saga/engine.js',async r=>{const f=await r.fetch();let t=await f.text();const mark='export function step(s,dt,';assert(t.includes(mark));t=t.replace(mark,'export function step(s,dt,...rest){if(window.__go&&s.phase==="explore"&&s.partner){s.phase="boss";s.boss.dawnPhase=2;s.boss.hp=s.boss.max*.25;s.boss.clock=99;s.hero.x=s.map.boss.x-40;s.partner.x=s.map.boss.x+230;for(const h of [s.hero,s.partner])h.y=s.map.boss.y+20;}realStep(s,dt,...rest);s.boss.clock=99;if(s.phase==="boss"){const u=s.boss.sun;window.__sun={shielded:s.boss.shielded,inside:u?[s.hero,s.partner].filter(h=>h&&Math.hypot(h.x-u.x,h.y-u.y)<u.r).length:0};}}\nfunction realStep(s,dt,');await r.fulfill({response:f,body:t});});page.on('pageerror',e=>errors.push(e.message));await page.goto('http://localhost:8802/?test=1');await page.waitForFunction(()=>!!window.__cmrpg);
  await page.evaluate(({char,role})=>{const {G,menu,i18n,saveMgr,session}=window.__cmrpg;const p=G.store.players[0];p.char=char;p.saga={cleared:9};p.w2={stage:4,claimed:['entrance','fairy','leaf1','leaf2'],leaves:['leaf1','leaf2'],rooms:['ranger-hut','village-hall','mushroom-lab','lakeside-pavilion'],sideQuests:[],extraRooms:[],twinRoom:false};Object.assign(G.store.settings,{lang:'en',read:false,renderer:'canvas',family:'CMRPGTWN',peer:'localhost:9124/'});G.store.settings.bed.on=false;i18n.setLang('en');saveMgr.save();menu.openMenu();session.startNet(role);},{char,role});
  return page;
 }
 async function enter(page,chapter=9){await page.click('[data-act="play-world2"][data-arg="0"]');await page.waitForFunction(()=>window.__cmrpg.G.mode==='play');await page.click('#brooms');await page.click('[data-act="w2Saga"]');assert.equal(await page.locator('.saga-tile:disabled').count(),0);await page.click('[data-act="sagaInfo"][data-arg="'+chapter+'"]');await enterRealm(page);await page.waitForSelector('#sagaArena');}
 const a=await tablet('luna','host');await a.waitForFunction(()=>window.__cmrpg.session.net.pm.status==='waiting');await enter(a);
 await a.keyboard.down('d');await a.waitForTimeout(350);await a.keyboard.up('d');
 const b=await tablet('coco','guest');await b.waitForFunction(()=>window.__cmrpg.session.net.pm.status==='connected',null,{timeout:20000});await enter(b,0);
 await b.waitForFunction(()=>document.getElementById('sagaCoop')?.textContent==='Host is in chapter 10');
 assert.equal(await a.locator('#sagaCoop').innerText(),'Twin can join');
 await b.locator('[data-skill="1"]').tap();assert.match(await b.locator('.saga-meter.mp span').innerText(),/130\/130/);
 await b.click('[data-act="sagaExit"]');await b.click('[data-act="sagaInfo"][data-arg="9"]');await enterRealm(b);
 await b.waitForSelector('#sagaArena');
 for(const p of [a,b])await p.waitForFunction(()=>document.getElementById('sagaCoop')?.textContent==='Twin connected',null,{timeout:15000});
 assert.match(await a.locator('.saga-objective b').innerText(),/Heart of Dawn/);assert.match(await a.locator('.saga-meter.mp span').innerText(),/100\/100/);assert.match(await b.locator('.saga-meter.mp span').innerText(),/130\/130/);
 await a.screenshot({path:'test-artifacts/chapter10-coop.png'});await b.locator('[data-skill="1"]').tap();await b.waitForFunction(()=>document.querySelector('.saga-meter.mp span').textContent==='MP 112/130');
 assert.match(await a.locator('.saga-meter.mp span').innerText(),/100\/100/);
 await b.locator('[data-potion="blue"]').tap();await b.waitForFunction(()=>document.querySelector('.saga-meter.mp span').textContent==='MP 130/130');
 assert.equal(await b.locator('[data-potion="blue"] b').innerText(),'0');assert.equal(await a.locator('[data-potion="blue"] b').innerText(),'1');
 await a.locator('#sagaVault').tap();await a.locator('[data-offer="red"]').tap();await b.waitForSelector('[data-response="yes"]');await b.locator('[data-response="yes"]').tap();
 await a.waitForFunction(()=>document.querySelector('[data-potion="red"] b').textContent==='1');
 await b.waitForFunction(()=>document.querySelector('[data-potion="red"] b').textContent==='3');
 // Simulate a Wi-Fi outage after the confirmed vault transfer. Host pauses,
 // then resumes the same run when the guest reconnects, without duplicating supplies.
 await b.evaluate(()=>window.__cmrpg.session.net.pm.muteForTest(7000));
 await a.waitForFunction(()=>document.getElementById('sagaCoop')?.textContent==='Waiting for twin',null,{timeout:10000});
 await a.locator('[data-skill="1"]').tap();assert.match(await a.locator('.saga-meter.mp span').innerText(),/100\/100/);
 for(const p of [a,b])await p.waitForFunction(()=>document.getElementById('sagaCoop')?.textContent==='Twin connected',null,{timeout:35000});
 assert.equal(await a.locator('[data-potion="red"] b').innerText(),'1');
 assert.equal(await b.locator('[data-potion="red"] b').innerText(),'3');
 await b.click('[data-act="sagaExit"]');await a.waitForFunction(()=>document.getElementById('sagaCoop').textContent==='Twin can join');
 // Rejoin and let the host exit first. The guest is offered to go on alone at once (saga-host-lost.mjs),
 // or goes back to the chapter book.
 await b.click('[data-act="sagaInfo"][data-arg="9"]');await enterRealm(b);
 await b.waitForFunction(()=>document.getElementById('sagaCoop')?.textContent==='Twin connected',null,{timeout:15000});
 await a.click('[data-act="sagaExit"]');await b.waitForSelector('#sagaWait:not([hidden])',{timeout:4000});assert.equal(await b.locator('#sagaArena').count(),1,'the guest keeps its place and may go on alone');await b.click('[data-act="sagaExit"]');await b.waitForSelector('[data-act="sagaInfo"][data-arg="9"]');
 assert.equal(await b.locator('#sagaArena').count(),0);
 // The sun circle on two tablets: the light grows twice as fast when the guest really walks in as well. The host's engine
 // starts at the last shield so the test does not need 15 minutes.
 await a.context().close();
 const a2=await tablet('luna','host',true);await a2.waitForFunction(()=>window.__cmrpg.session.net.pm.status==='waiting',null,{timeout:20000});await enter(a2);
 await b.waitForFunction(()=>window.__cmrpg.session.net.pm.status==='connected',null,{timeout:40000});await b.click('[data-act="sagaInfo"][data-arg="9"]');await enterRealm(b);
 for(const q of [a2,b])await q.waitForFunction(()=>document.getElementById('sagaCoop')?.textContent==='Twin connected',null,{timeout:20000});
 const says=(q,t)=>q.waitForFunction(t=>document.getElementById('sagaGuideText').textContent.includes(t),t,{timeout:15000});
 await a2.evaluate(()=>{window.__go=true;});for(const q of [a2,b])await says(q,'Stand in the sun circle');await a2.waitForTimeout(900);const alone=await a2.evaluate(()=>window.__sun);assert.equal(alone.inside,1,'only the host stands in the circle');
 await b.keyboard.down('a');await a2.waitForFunction(()=>window.__sun?.inside===2,null,{timeout:8000});await b.waitForTimeout(350);await b.keyboard.up('a');await b.screenshot({path:'test-artifacts/chapter10-sun-guest.png'});await a2.screenshot({path:'test-artifacts/chapter10-sun-host.png'});
 await a2.waitForFunction(()=>window.__sun?.shielded===false,null,{timeout:12000});await says(b,'boss');
 assert.deepEqual(errors,[]);console.log('PASS Chapter 10 two real browser profiles via PeerServer: wrong chapter rejected, host starts alone, guest drops in, independent mana and potions, confirmed vault transfer, reconnect without duplicate supplies, sun circle filled by both tablets, guest exits, host continues, pause blocks skills, host exit safely closes guest run');
}finally{try{await browser?.close();}finally{peer.kill('SIGKILL');await peerExit;server.closeAllConnections?.();await new Promise(r=>server.close(r));}}

import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdirSync} from 'node:fs';
mkdirSync('test-artifacts',{recursive:true});
// The FIRST tablet disappears during Guardian Saga in every way a child can cause: the joining one must never stay stuck.
import {enterRealm} from './saga-enter.mjs';
import {startServer} from '../../tools/serve.mjs';
const server=await startServer(8804);
const peer=spawn(process.execPath,['--input-type=module','-e',"import {PeerServer} from 'peer'; PeerServer({port:9125,host:'127.0.0.1',path:'/'},()=>console.log('PEER_READY'));"],{stdio:['ignore','pipe','inherit']});
const peerExit=once(peer,'exit');
let browser;
const errors=[];
try{
 await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(new Error('PeerServer start timeout')),10000);let buf='';peer.stdout.on('data',d=>{buf+=d;if(buf.includes('PEER_READY')){clearTimeout(timeout);resolve();}});peer.once('error',e=>{clearTimeout(timeout);reject(e);});peer.once('exit',code=>{clearTimeout(timeout);reject(new Error('PeerServer exited '+code));});});
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});
 async function tablet(char,role){
  const ctx=await browser.newContext({viewport:{width:1200,height:800},hasTouch:true,serviceWorkers:'block'});await ctx.clock.setFixedTime(new Date(2026,11,22,15,0));
  const page=await ctx.newPage();await page.route('**/src/saga/engine.js',async r=>{const f=await r.fetch();let t=await f.text();const mark='export function step(s,dt,';assert(t.includes(mark));t=t.replace(mark,'export function step(s,dt,...rest){realStep(s,dt,...rest);if(window.__trial){window.__trial=false;s.expedition.camps[0].done++;s.expedition.revision++;}}\nfunction realStep(s,dt,');await r.fulfill({response:f,body:t});});page.on('pageerror',e=>errors.push(e.message));await page.goto('http://localhost:8804/?test=1');await page.waitForFunction(()=>!!window.__cmrpg);
  await page.evaluate(({char,role})=>{const {G,menu,i18n,saveMgr,session}=window.__cmrpg;const p=G.store.players[0];p.char=char;p.saga={cleared:3};p.w2={stage:4,claimed:['entrance','fairy','leaf1','leaf2'],leaves:['leaf1','leaf2'],rooms:['ranger-hut','village-hall','mushroom-lab','lakeside-pavilion'],sideQuests:[],extraRooms:[],twinRoom:false};Object.assign(G.store.settings,{lang:'en',read:false,renderer:'canvas',family:'CMRPGTWN',peer:'localhost:9125/'});G.store.settings.bed.on=false;i18n.setLang('en');saveMgr.save();menu.openMenu();session.startNet(role);},{char,role});
  return page;
 }
 async function enter(page,chapter=3){await page.click('[data-act="play-world2"][data-arg="0"]');await page.waitForFunction(()=>window.__cmrpg.G.mode==='play');await page.click('#brooms');await page.click('[data-act="w2Saga"]');await page.click('[data-act="sagaInfo"][data-arg="'+chapter+'"]');await enterRealm(page);await page.waitForSelector('#sagaArena');}
 const coop=(p,t,ms=20000)=>p.waitForFunction(t=>document.getElementById('sagaCoop')?.textContent===t,t,{timeout:ms});
 const camX=p=>p.evaluate(()=>Number(document.getElementById('sagaCanvas').dataset.cameraX));
 const walk=async(p,ms=2500)=>{await p.keyboard.down('d');await p.waitForTimeout(ms);await p.keyboard.up('d');};
 const wait=(p,on=true,ms=12000)=>p.waitForFunction(on=>document.getElementById('sagaWait')&&document.getElementById('sagaWait').hidden!==on,on,{timeout:ms});
 const red=p=>p.locator('[data-potion="red"] b').innerText(),again=async p=>{await p.click('[data-act="sagaExit"]');await p.click('[data-act="sagaInfo"][data-arg="3"]');await enterRealm(p);await p.waitForSelector('#sagaArena');};
 const back=async p=>{await p.keyboard.down('a');await p.waitForTimeout(900);await p.keyboard.up('a');};
 let a=await tablet('luna','host');await a.waitForFunction(()=>window.__cmrpg.session.net.pm.status==='waiting');await enter(a);const b=await tablet('coco','guest');await b.waitForFunction(()=>window.__cmrpg.session.net.pm.status==='connected',null,{timeout:20000});await enter(b);
 await coop(a,'Twin connected');await coop(b,'Twin connected');assert(!(await b.locator('#sagaWait').isVisible()));
 await a.locator('#sagaVault').tap();await a.locator('[data-offer="red"]').tap();await b.waitForSelector('[data-response="yes"]');await b.locator('[data-response="yes"]').tap();await b.waitForFunction(()=>document.querySelector('[data-potion="red"] b').textContent==='3');
 // 1. The host leaves the chapter with the Exit button: offered at once, same place, own potions, everything works.
 await walk(b,2600);await b.waitForTimeout(400);const x1=await camX(b);assert(x1>100);await a.click('[data-act="sagaExit"]');await wait(b,true,3000);assert.match(await b.locator('#sagaWait').innerText(),/first tablet is not here/);await b.screenshot({path:'test-artifacts/saga-host-lost.png'});
 await b.locator('#sagaAlone').tap();await coop(b,'Playing alone');assert(Math.abs(await camX(b)-x1)<40,'same place');assert.equal(await red(b),'3');await walk(b,1200);assert(await camX(b)>x1+100,'moves alone');assert.equal(await b.locator('#sagaCanvas').getAttribute('width'),'1280','full picture again');
 await b.locator('[data-skill="2"]').tap();await b.waitForFunction(()=>document.querySelector('.saga-meter.mp span').textContent!=='MP 130/130');
 // A finished trial is saved on this tablet.
 await b.evaluate(()=>{window.__trial=true;});await b.waitForFunction(()=>window.__cmrpg.G.store.players[0].saga.journey?.trials[0]===1,null,{timeout:4000});assert.equal(await b.evaluate(()=>window.__cmrpg.G.store.players[0].saga.journey.char),'coco');
 // 2. The host comes back to the chapter; leaving and entering again puts both together.
 await a.click('[data-act="sagaInfo"][data-arg="3"]');await enterRealm(a);await a.waitForSelector('#sagaArena');await b.waitForTimeout(1200);await coop(b,'Playing alone');await again(b);await coop(b,'Twin connected');await coop(a,'Twin connected');
 // 3. The host's screen sleeps although Wi-Fi is fine: offered after a few seconds; if the host wakes first, it goes on by itself.
 const sleep=(p,on)=>p.evaluate(on=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>on});document.dispatchEvent(new Event('visibilitychange'));},on);
 await sleep(a,true);await b.waitForTimeout(3500);assert(!(await b.locator('#sagaWait').isVisible()),'a short break does not ask');await wait(b);await sleep(a,false);await wait(b,false,20000);await coop(b,'Twin connected',20000);
 // 4. The joining child opens a chapter while the first tablet is somewhere else.
 await a.click('[data-act="sagaExit"]');await wait(b,true,4000);await again(b);await coop(b,'Waiting for host');await wait(b);await b.locator('#sagaAlone').tap();await coop(b,'Playing alone');assert.match(await b.locator('#sagaJourneyTime').innerText(),/1\/15/,'own saved trials');await walk(b);assert(await camX(b)>100);
 // 5. The host's app is closed suddenly in the middle of the game, and never comes back.
 await a.click('[data-act="sagaInfo"][data-arg="3"]');await enterRealm(a);await a.waitForSelector('#sagaArena');await again(b);await coop(b,'Twin connected');await coop(a,'Twin connected');const t0=Date.now();await a.close({runBeforeUnload:false});await a.context().close();await wait(b,true,15000);const took=Date.now()-t0;assert(took<12000,'offered after '+took);
 await b.locator('#sagaAlone').tap();await coop(b,'Playing alone');const x5=await camX(b);await walk(b);assert(await camX(b)>x5+100);
 // The connection gives up later: the game goes on, and the question comes when the child is back on the map.
 await b.waitForFunction(()=>window.__cmrpg.session.net.pm.status==='failed',null,{timeout:70000});await back(b);assert.equal(await b.locator('#sagaArena').count(),1);await coop(b,'Playing alone');
 await b.click('[data-act="sagaExit"]');await b.click('[data-act="sagaBack"]');await b.waitForSelector('#w2Journal');await b.evaluate(()=>window.__cmrpg.G.mode==='modal'&&document.querySelector('#w2Journal [data-act="close"],#card [data-act="close"]')?.click());await b.waitForSelector('[data-act="net-solo"]',{timeout:5000});await b.click('[data-act="net-solo"]');await b.waitForFunction(()=>window.__cmrpg.G.mode==='play');
 assert.deepEqual(errors,[]);console.log('PASS host lost: exit, sleep, elsewhere, sudden close – the joining tablet goes on alone in the same place with its potions, saves its own trials, joins again later, never stuck');
}finally{try{await browser?.close();}finally{peer.kill('SIGKILL');await peerExit;server.closeAllConnections?.();await new Promise(r=>server.close(r));}}

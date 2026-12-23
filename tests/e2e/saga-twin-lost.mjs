import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdirSync} from 'node:fs';
mkdirSync('test-artifacts',{recursive:true});
// One tablet disappears during Guardian Saga: the other must never stay stuck.
import {enterRealm} from './saga-enter.mjs';
import {startServer} from '../../tools/serve.mjs';
const server=await startServer(8763);
const peer=spawn(process.execPath,['--input-type=module','-e',"import {PeerServer} from 'peer'; PeerServer({port:9119,host:'127.0.0.1',path:'/'},()=>console.log('PEER_READY'));"],{stdio:['ignore','pipe','inherit']});
const peerExit=once(peer,'exit');
let browser;
const errors=[];
try{
 await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(new Error('PeerServer start timeout')),10000);let buf='';peer.stdout.on('data',d=>{buf+=d;if(buf.includes('PEER_READY')){clearTimeout(timeout);resolve();}});peer.once('error',e=>{clearTimeout(timeout);reject(e);});peer.once('exit',code=>{clearTimeout(timeout);reject(new Error('PeerServer exited '+code));});});
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});
 async function tablet(char,role){
  const ctx=await browser.newContext({viewport:{width:1200,height:800},hasTouch:true});await ctx.clock.setFixedTime(new Date(2026,11,22,15,0));
  const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto('http://localhost:8763/?test=1');await page.waitForFunction(()=>!!window.__cmrpg);
  await page.evaluate(({char,role})=>{const {G,menu,i18n,saveMgr,session}=window.__cmrpg;const p=G.store.players[0];p.char=char;p.saga={cleared:3};p.w2={stage:4,claimed:['entrance','fairy','leaf1','leaf2'],leaves:['leaf1','leaf2'],rooms:['ranger-hut','village-hall','mushroom-lab','lakeside-pavilion'],sideQuests:[],extraRooms:[],twinRoom:false};Object.assign(G.store.settings,{lang:'en',read:false,renderer:'canvas',family:'CMRPGTWN',peer:'localhost:9119/'});G.store.settings.bed.on=false;i18n.setLang('en');saveMgr.save();menu.openMenu();session.startNet(role);},{char,role});
  return page;
 }
 async function enter(page,chapter=3){await page.click('[data-act="play-world2"][data-arg="0"]');await page.waitForFunction(()=>window.__cmrpg.G.mode==='play');await page.click('#brooms');await page.click('[data-act="w2Saga"]');assert.equal(await page.locator('.saga-tile:disabled').count(),6);await page.click('[data-act="sagaInfo"][data-arg="'+chapter+'"]');await enterRealm(page);await page.waitForSelector('#sagaArena');}
 const coop=(p,t,ms=20000)=>p.waitForFunction(t=>document.getElementById('sagaCoop')?.textContent===t,t,{timeout:ms});
 const camX=p=>p.evaluate(()=>Number(document.getElementById('sagaCanvas').dataset.cameraX));
 const walk=async(p,ms=2500)=>{await p.keyboard.down('d');await p.waitForTimeout(ms);await p.keyboard.up('d');};
 const a=await tablet('luna','host');await a.waitForFunction(()=>window.__cmrpg.session.net.pm.status==='waiting');await enter(a);
 let b=await tablet('coco','guest');await b.waitForFunction(()=>window.__cmrpg.session.net.pm.status==='connected',null,{timeout:20000});await enter(b);
 await coop(a,'Twin connected');await coop(b,'Twin connected');
 // The hint is readable: it does not lie under the potion buttons.
 const tip=await a.locator('.saga-control-tip').boundingBox(),pot=await a.locator('[data-potion="red"]').boundingBox(),stick=await a.locator('.saga-stick').boundingBox();
 assert(tip.x>=stick.x+stick.width-1&&tip.x+tip.width<=pot.x,'control hint clear of the joystick and potions '+JSON.stringify([tip,pot]));
 // B owns 3 life potions after a gift, so a lost or doubled wallet would show.
 await a.locator('#sagaVault').tap();await a.locator('[data-offer="red"]').tap();await b.waitForSelector('[data-response="yes"]');await b.locator('[data-response="yes"]').tap();
 await b.waitForFunction(()=>document.querySelector('[data-potion="red"] b').textContent==='3');

 // 1. Tablet B's battery dies.
 await b.context().close();const gone=Date.now();await coop(a,'Waiting for twin');
 await walk(a,1500);assert.equal(await camX(a),0,'short waits still pause the game');assert(!(await a.locator('#sagaWait').isVisible()),'not offered at once');
 await a.waitForSelector('#sagaWait:not([hidden])',{timeout:20000});const waited=Date.now()-gone;assert(waited>13000&&waited<22000,'offered after about 15 s, was '+waited);
 await a.screenshot({path:'test-artifacts/saga-twin-lost.png'});
 await a.locator('#sagaAlone').tap();await coop(a,'Twin can join');assert(!(await a.locator('#sagaWait').isVisible()));
 await walk(a);assert(await camX(a)>150,'tablet A plays on');
 assert.equal(await a.locator('[data-potion="red"] b').innerText(),'1');

 // 2. Tablet B is charged, opens the game again and joins the same run with its own potions.
 b=await tablet('coco','guest');await b.waitForFunction(()=>window.__cmrpg.session.net.pm.status==='connected',null,{timeout:30000});await enter(b);
 await coop(a,'Twin connected');await coop(b,'Twin connected');
 await b.waitForFunction(()=>document.querySelector('[data-potion="red"] b').textContent==='3');assert.equal(await a.locator('[data-potion="red"] b').innerText(),'1');

 // 3. Tablet B only sleeps (it keeps the old run). A goes on alone; B wakes up and is back by itself.
 const sleep=(p,on)=>p.evaluate(on=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>on});document.dispatchEvent(new Event('visibilitychange'));},on);
 await sleep(b,true);await a.waitForSelector('#sagaWait:not([hidden])',{timeout:25000});await a.locator('#sagaAlone').tap();await coop(a,'Twin can join');
 await sleep(b,false);await coop(a,'Twin connected',40000);await coop(b,'Twin connected',40000);
 assert.equal(await b.locator('[data-potion="red"] b').innerText(),'3');assert.match(await b.locator('.saga-vitals strong').innerText(),/Coco/);

 // 4. Tablet A disappears for good: B is asked to try again or play alone instead of waiting for ever.
 await a.context().close();await b.waitForSelector('[data-act="net-solo"]',{timeout:60000});assert(await b.locator('[data-act="net-retry"]').isVisible());
 await b.click('[data-act="net-solo"]');await b.waitForFunction(()=>window.__cmrpg.G.mode==='play');
 await b.click('#brooms');await b.click('[data-act="w2Saga"]');await b.click('[data-act="sagaInfo"][data-arg="3"]');await enterRealm(b);await b.waitForSelector('#sagaArena');await walk(b);assert(await camX(b)>150,'tablet B can play alone');
 assert.deepEqual(errors,[]);console.log('PASS twin lost: 15 s wait then Continue alone, tablet A plays on, twin rejoins after a restart and after sleep with the same potions, tablet B is freed when tablet A is gone, control hint readable');
}finally{try{await browser?.close();}finally{peer.kill('SIGKILL');await peerExit;server.closeAllConnections?.();await new Promise(r=>server.close(r));}}

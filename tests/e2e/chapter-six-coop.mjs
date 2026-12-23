import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdirSync} from 'node:fs';
mkdirSync('test-artifacts',{recursive:true});
import {enterRealm} from './saga-enter.mjs';
import {startServer} from '../../tools/serve.mjs';
const server=await startServer(8764);
const peer=spawn(process.execPath,['--input-type=module','-e',"import {PeerServer} from 'peer'; PeerServer({port:9109,host:'127.0.0.1',path:'/'},()=>console.log('PEER_READY'));"],{stdio:['ignore','pipe','inherit']});
const peerExit=once(peer,'exit');
let browser;
const errors=[];
try{
 await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(new Error('PeerServer start timeout')),10000);let buf='';peer.stdout.on('data',d=>{buf+=d;if(buf.includes('PEER_READY')){clearTimeout(timeout);resolve();}});peer.once('error',e=>{clearTimeout(timeout);reject(e);});peer.once('exit',code=>{clearTimeout(timeout);reject(new Error('PeerServer exited '+code));});});
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});
 async function tablet(char,role){
  const ctx=await browser.newContext({viewport:{width:1200,height:800},hasTouch:true});await ctx.clock.setFixedTime(new Date(2026,11,22,15,0));
  const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto('http://localhost:8764/?test=1');await page.waitForFunction(()=>!!window.__cmrpg);
  await page.evaluate(({char,role})=>{const {G,menu,i18n,saveMgr,session}=window.__cmrpg;const p=G.store.players[0];p.char=char;p.saga={cleared:5};p.w2={stage:4,claimed:['entrance','fairy','leaf1','leaf2'],leaves:['leaf1','leaf2'],rooms:['ranger-hut','village-hall','mushroom-lab','lakeside-pavilion'],sideQuests:[],extraRooms:[],twinRoom:false};Object.assign(G.store.settings,{lang:'en',read:false,renderer:'canvas',family:'CMRPGTWN',peer:'localhost:9109/'});G.store.settings.bed.on=false;i18n.setLang('en');saveMgr.save();menu.openMenu();session.startNet(role);},{char,role});
  return page;
 }
 async function enter(page,chapter=5){await page.click('[data-act="play-world2"][data-arg="0"]');await page.waitForFunction(()=>window.__cmrpg.G.mode==='play');await page.click('#brooms');await page.click('[data-act="w2Saga"]');assert.equal(await page.locator('.saga-tile:disabled').count(),4);await page.click('[data-act="sagaInfo"][data-arg="'+chapter+'"]');await enterRealm(page);await page.waitForSelector('#sagaArena');}
 const a=await tablet('luna','host');await a.waitForFunction(()=>window.__cmrpg.session.net.pm.status==='waiting');await enter(a);
 await a.keyboard.down('d');await a.waitForTimeout(350);await a.keyboard.up('d');
 const b=await tablet('coco','guest');await b.waitForFunction(()=>window.__cmrpg.session.net.pm.status==='connected',null,{timeout:20000});await enter(b,0);
 await b.waitForFunction(()=>document.getElementById('sagaCoop')?.textContent==='Host is in chapter 6');
 assert.equal(await a.locator('#sagaCoop').innerText(),'Twin can join');
 await b.locator('[data-skill="1"]').tap();assert.match(await b.locator('.saga-meter.mp span').innerText(),/130\/130/);
 await b.click('[data-act="sagaExit"]');await b.click('[data-act="sagaInfo"][data-arg="5"]');await enterRealm(b);
 await b.waitForSelector('#sagaArena');
 assert.equal(await b.locator('#sagaCanvas').getAttribute('data-render-target'),'60','guest must begin at 60 FPS target');
 for(const p of [a,b])await p.waitForFunction(()=>document.getElementById('sagaCoop')?.textContent==='Twin connected',null,{timeout:15000});
 assert.match(await a.locator('.saga-objective b').innerText(),/Frostwind Pass/);assert.match(await a.locator('.saga-meter.mp span').innerText(),/100\/100/);assert.match(await b.locator('.saga-meter.mp span').innerText(),/130\/130/);
 const guestCanvas=await b.locator('#sagaCanvas').evaluate(c=>({width:c.width,height:c.height,target:Number(c.dataset.renderTarget),transform:c.getContext('2d').getTransform().a}));
 assert([768,640].includes(guestCanvas.width));assert.equal(guestCanvas.height,guestCanvas.width*9/16);
 assert([30,60].includes(guestCanvas.target));assert(Math.abs(guestCanvas.transform-guestCanvas.width/1280)<1e-6,'canvas transform must match adaptive resolution');
 assert.equal(await a.locator('#sagaCanvas').getAttribute('width'),'1280');
 await a.evaluate(()=>{const pm=window.__cmrpg.session.net.pm,send=pm.send.bind(pm);window.__forestPackets=0;window.__compactPackets=0;pm.send=m=>{if(m.t==='snap')window.__forestPackets++;if(m.t==='saga-state'&&typeof m.payload==='object')window.__compactPackets++;return send(m);};});
 await b.waitForFunction(()=>document.querySelector('#sagaPerf')?.textContent.includes('sync/s'));
 assert.equal(await b.locator('.saga-vitals #sagaPerf').count(),1);
 console.log('Guest render diagnostics:',await b.locator('#sagaPerf').innerText(),guestCanvas);
 for(const page of [a,b]){const exit=await page.locator('[data-act="sagaExit"]').boundingBox(),map=await page.locator('.saga-minimap').boundingBox();assert(exit&&map);assert(exit.y+exit.height<=map.y||exit.x+exit.width<=map.x||map.x+map.width<=exit.x||map.y+map.height<=exit.y,'Exit and minimap must not overlap');}
 await b.waitForTimeout(500);assert.equal(await a.evaluate(()=>window.__forestPackets),0);assert(await a.evaluate(()=>window.__compactPackets)>0);
 const hiddenDraws=await b.evaluate(async()=>{let n=0;const proto=CanvasRenderingContext2D.prototype,old=proto.drawImage;proto.drawImage=function(...args){if(this.canvas.id==='cv')n++;return old.apply(this,args);};try{await new Promise(r=>setTimeout(r,120));return n;}finally{proto.drawImage=old;}});assert.equal(hiddenDraws,0,'hidden forest continues rendering in Saga');
 // Drop only replaceable host frames for a short interval. The guest must show
 // immediate local walking before the next snapshot, without simulating combat.
 await a.evaluate(()=>{const pm=window.__cmrpg.session.net.pm,send=pm.sendRealtime.bind(pm);let until=0;pm.sendRealtime=m=>{if(m.t!=='saga-state')return send(m);if(!until){const ok=send(m);until=performance.now()+250;return ok;}return performance.now()<until?false:send(m);};});
 const fast=await b.evaluate(async()=>{const c=document.querySelector('#sagaCanvas'),initial=+c.dataset.cameraY;window.dispatchEvent(new KeyboardEvent('keydown',{key:'s'}));await new Promise(r=>{let n=0;const f=()=>++n>=4?r():requestAnimationFrame(f);requestAnimationFrame(f);});const result={motion:c.dataset.motion,dy:+c.dataset.cameraY-initial};window.dispatchEvent(new KeyboardEvent('keyup',{key:'s'}));return result;});
 assert.equal(fast.motion,'walk');assert(fast.dy>0,`guest did not respond to local movement: ${JSON.stringify(fast)}`);
 await b.waitForTimeout(400);
 await a.screenshot({path:'test-artifacts/chapter6-coop.png'});await b.locator('[data-skill="1"]').tap();await b.waitForFunction(()=>document.querySelector('.saga-meter.mp span').textContent==='MP 112/130');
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
 await b.click('[data-act="sagaInfo"][data-arg="5"]');await enterRealm(b);
 await b.waitForFunction(()=>document.getElementById('sagaCoop')?.textContent==='Twin connected',null,{timeout:15000});
 await a.click('[data-act="sagaExit"]');await b.waitForSelector('#sagaWait:not([hidden])',{timeout:4000});assert.equal(await b.locator('#sagaArena').count(),1,'the guest keeps its place and may go on alone');await b.click('[data-act="sagaExit"]');await b.waitForSelector('[data-act="sagaInfo"][data-arg="5"]');
 assert.equal(await b.locator('#sagaArena').count(),0);
 assert.deepEqual(errors,[]);console.log('PASS Chapter 6 two real browser profiles via PeerServer: wrong chapter rejected, host starts alone, guest drops in, independent mana and potions, confirmed vault transfer, reconnect without duplicate supplies, guest exits, host continues, pause blocks skills, host exit safely closes guest run');
}finally{try{await browser?.close();}finally{peer.kill('SIGKILL');await peerExit;server.closeAllConnections?.();await new Promise(r=>server.close(r));}}

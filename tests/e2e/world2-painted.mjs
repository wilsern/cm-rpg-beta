// Runs against the actual candidate (not a mocked renderer).
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { PeerServer } from 'peer';
import { startServer } from '../../tools/serve.mjs';
import { mkdirSync } from 'node:fs';
const watchdog=setTimeout(()=>{console.error('Browser check exceeded 120 seconds');process.exit(1)},120000);
const server=await startServer(8790);
const peer=await new Promise(r=>PeerServer({port:9107,host:'127.0.0.1',path:'/'},r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage','--allow-loopback-in-peer-connection','--disable-features=WebRtcHideLocalIpsWithMdns']});
const errors=[],assetFailures=[];
mkdirSync('test-artifacts',{recursive:true});
const open=async(name,hero)=>{
 const ctx=await browser.newContext({viewport:{width:1200,height:800},deviceScaleFactor:1.5,hasTouch:true});
 await ctx.clock.setFixedTime(new Date(2026,11,16,15,0));
 const page=await ctx.newPage();
 page.on('pageerror',e=>errors.push(name+': '+e.message));
 page.on('response',r=>{if(r.url().includes('/assets/world2/')&&!r.ok())assetFailures.push(r.url()+' '+r.status());});
 await page.goto('http://localhost:8790/?test=1');
 await page.waitForFunction(()=>!!window.__cmrpg);
 await page.evaluate(([n,h])=>{
  const {G,saveMgr,menu,i18n}=window.__cmrpg;
  G.store.players[0].name=n;G.store.players[0].char=h;
  Object.assign(G.store.settings,{family:'CMW2ART7',peer:'localhost:9107/',lang:'en',read:false,time:60,world2RunAway:true,renderer:'canvas'});
  i18n.setLang('en');saveMgr.save();menu.openMenu();
 },[name,hero]);
 return {ctx,page};
};
const verifyArt=async page=>{
 // The promise of an async check already counts as true, so load the module first and then ask a plain question.
 await page.evaluate(async()=>{window.__art=await import('/src/render-2d/world2-art.js');});
 await page.waitForFunction(()=>window.__art.artReady(),null,{timeout:15000});
 const images=await page.evaluate(async()=>{
  const {artImage}=await import('/src/render-2d/world2-art.js');
  return ['scenery','pets','monsters','grass','terrain'].map(k=>[k,artImage(k)?.naturalWidth,artImage(k)?.naturalHeight]);
 });
 assert(images.every(([,w,h])=>w>0&&h>0),'All actual atlases must decode');
 const colors=await page.evaluate(()=>{
  const cv=document.querySelector('#cv'),data=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
  const keys=new Set();for(let i=0;i<data.length;i+=128)keys.add(data[i]+','+data[i+1]+','+data[i+2]);return keys.size;
 });
 assert(colors>1000,'Painted canvas must have detailed image pixels: '+colors);
 console.log('PASS decoded atlases, painted canvas:',JSON.stringify(images),colors,'colors');
};
try{
 const A=await open('Luna','luna'),B=await open('Mimi','mimi');
 console.log('Opened both game sessions');
 await A.page.click('[data-act="play-world2"][data-arg="0"]');
 await A.page.waitForFunction(()=>window.__cmrpg.G.area==='world2',null,{timeout:10000});
 await verifyArt(A.page);
 await A.page.locator('[data-act="w2Continue"]').click({timeout:10000});
 await A.page.waitForFunction(()=>window.__cmrpg.G.mode==='play');
 await A.page.screenshot({path:'test-artifacts/world2-initial.png'});
 // Reopen hero menu before starting the two-session fixture.
 await A.page.evaluate(()=>window.__cmrpg.menu.openMenu());
 console.log('Starting host and guest sessions');
 await A.page.click('[data-act="net"][data-arg="host"]');
 await A.page.waitForFunction(()=>window.__cmrpg.session.net.pm.status==='waiting',null,{timeout:20000});
 await B.page.click('[data-act="net"][data-arg="guest"]');
 await B.page.waitForFunction(()=>window.__cmrpg.session.net.pm.status==='connected',null,{timeout:20000});
 for(const {page} of [A,B]){
   await page.click('[data-act="play-world2"][data-arg="0"]');
   await page.waitForFunction(()=>window.__cmrpg.G.area==='world2',null,{timeout:10000});
   await verifyArt(page);
   // The story starts at the entrance; open the original ranger chapter.
   const continueBtn=page.locator('[data-act="w2Continue"]');
   if(await page.evaluate(()=>window.__cmrpg.G.store.players[0].w2.stage===0)){await continueBtn.waitFor({state:'visible',timeout:10000});await continueBtn.click();}
   await page.waitForFunction(()=>window.__cmrpg.G.mode==='play');
 }
 await A.page.waitForFunction(()=>window.__cmrpg.G.partner?.a==='world2'&&window.__cmrpg.G.partner?.ch==='mimi',null,{timeout:15000});
 await B.page.waitForFunction(()=>window.__cmrpg.G.partner?.a==='world2'&&window.__cmrpg.G.partner?.ch==='luna',null,{timeout:15000});
 console.log('PASS World 2 host/guest see each other');
 // Both tablets may enter an indoor mission at once without consuming each
 // other's story progress, disconnecting, or sharing the local puzzle state.
 for (const {page} of [A,B]){
  await page.evaluate(()=>Object.assign(window.__cmrpg.G.hero,{x:760,y:1330,tx:null,ty:null}));
  await page.waitForSelector('#modal.world2-room:not([hidden]) [data-act="w2Continue"]');
  await page.click('[data-act="w2Continue"]');
 }
 await A.page.click('[data-act="w2Pick"][data-arg="1"]');
 assert.match(await A.page.locator('.w2-room-prompt').innerText(),/2\/3/);
 assert.match(await B.page.locator('.w2-room-prompt').innerText(),/1\/3/);
 for(const {page} of [A,B]){
  assert.equal(await page.evaluate(()=>window.__cmrpg.session.net.pm.status),'connected');
  await page.click('[data-act="w2Run"]');
 }
 console.log('PASS simultaneous indoor rooms keep both tablet sessions connected and independent');

 await A.page.screenshot({path:'test-artifacts/world2-forest.png'});
 // Both existing PeerJS sessions may open the pet race without an extra player slot.
 for (const {page} of [A,B]) {
   await page.evaluate(async()=>{
     const {G}=window.__cmrpg,p=G.store.players[0],old=p.w2.stage;
     const {adoptPet}=await import('/src/systems/cards.js');p.w2.stage=2;
     adoptPet(p,'leaf');p.w2.stage=old;
     (await import('/src/ui/cards.js')).sanctuary();
   });
   await page.click('[data-act="pet-race"]');await page.click('[data-act="pet-race-go"]');
 }
 await A.page.click('#petActivityButton');
 await B.page.waitForFunction(()=>document.getElementById('petRaceProgress')?.textContent.includes('1/5'),null,{timeout:15000});
 assert.equal(await A.page.evaluate(()=>window.__cmrpg.session.net.pm.status),'connected');
 assert.equal(await B.page.evaluate(()=>window.__cmrpg.session.net.pm.status),'connected');
 for (const {page} of [A,B]) await page.evaluate(async()=> (await import('/src/ui/dialogs.js')).closeModal());
 console.log('PASS twin race progress delivered over existing gameplay connection');

 // Place both test heroes at a representative clearing; then tap an actual rendered roaming monster.
 const spot=await A.page.evaluate(async()=>{
   const {G}=window.__cmrpg;const {wildMobs}=await import('/src/world/world2-wildlife.js');
   const m=wildMobs()[0];Object.assign(G.hero,{x:m.x-55,y:m.y,tx:null,ty:null});
   return {x:m.x,y:m.y};
 });
 await A.page.waitForTimeout(200);
 const target=await A.page.evaluate(async()=>{
   const {G}=window.__cmrpg,{wildMobs}=await import('/src/world/world2-wildlife.js');
   const m=wildMobs()[0],r=document.querySelector('#cv').getBoundingClientRect(),scale=r.width<640?r.width/520:r.width/880;
   return {x:r.left+(m.x-G.camX)*scale,y:r.top+(m.y-25-G.camY)*scale};
 });
 await A.page.touchscreen.tap(target.x,target.y);
 await A.page.waitForSelector('#modal.world2-combat:not([hidden])',{timeout:10000});
 const before=await A.page.evaluate(async()=> (await import('/src/world/world2-play.js')).world2Encounter().hp);
 await A.page.click('[data-act="w2Pick"][data-arg="0"]');
 await A.page.waitForSelector('.ans .a');
 await A.page.evaluate(()=>{const q=window.__cmrpg.quiz.currentQ();[...document.querySelectorAll('.ans .a')].find(b=>q.choices[+b.dataset.i]===q.ans).click();});
 const after=await A.page.evaluate(async()=>({hp:(await import('/src/world/world2-play.js')).world2Encounter()?.hp,strike:window.__cmrpg.G.w2Strike?.char}));
 assert(after.hp<before&&after.strike==='luna','Correct question must damage the on-map foe');
 await A.page.screenshot({path:'test-artifacts/world2-combat.png'});
 assert.equal(await B.page.evaluate(()=>window.__cmrpg.session.net.pm.status),'connected');
 console.log('PASS touch encounter, learning question, damage animation; guest remains connected',before,after);
 // Check offline cache on B while it has no active battle.
 await B.page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:15000});
 await B.page.evaluate(()=>window.__cmrpg.session.startNet('solo'));await B.ctx.setOffline(true);await B.page.reload();
 await B.page.waitForFunction(()=>!!window.__cmrpg);
 await B.page.evaluate(()=>{const {G,menu}=window.__cmrpg;G.store.settings.read=false;menu.play(0,'world2');});
 await verifyArt(B.page);
 console.log('PASS World 2 artwork survives offline reload');
 await B.ctx.setOffline(false);
 await B.page.evaluate(()=>{const {G}=window.__cmrpg;G.mode='play';document.querySelector('#modal').hidden=true;Object.assign(G.hero,{x:1410,y:966,tx:null,ty:null});});
 await B.page.waitForTimeout(200);await B.page.screenshot({path:'test-artifacts/world2-bridge.png'});
 assert.deepEqual(assetFailures,[]);assert.deepEqual(errors,[]);
 console.log('PASS no JavaScript runtime or artwork request errors');
}catch(error){console.error(error);process.exitCode=1;}finally{await browser.close();server.close();peer.close?.();clearTimeout(watchdog);process.exit(process.exitCode||0);}

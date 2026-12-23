// Real browser interaction with the World 2 atlas and existing pet save model.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { startServer } from '../../tools/serve.mjs';
import { mkdirSync } from 'node:fs';
const server=await startServer(8793);
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});
const watchdog=setTimeout(()=>{console.error('Pet care test timed out');process.exit(1);},90000);
const errors=[];mkdirSync('test-artifacts',{recursive:true});
try{
 const ctx=await browser.newContext({viewport:{width:1200,height:800},deviceScaleFactor:1,hasTouch:true});
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
 await page.clock.setFixedTime(new Date(2026,11,21,14,0));
 await page.goto('http://localhost:8793/?test=1');await page.waitForFunction(()=>!!window.__cmrpg);
 await page.evaluate(async()=>{
  const {G,menu,i18n,saveMgr}=window.__cmrpg;
  i18n.setLang('en');G.store.settings.read=false;G.store.settings.bed.on=false;
  menu.play(0,'world2');
  const {adoptPet}=await import('/src/systems/cards.js');
  const p=G.store.players[0];p.w2.stage=8;adoptPet(p,'leaf');saveMgr.save();
  const {sanctuary}=await import('/src/ui/cards.js');sanctuary();
 });
 const state=()=>page.evaluate(()=>{const p=window.__cmrpg.G.store.players[0].sanctuary.pets.leaf;return {fed:p.fed||0,treats:p.treats||0,bond:p.bond||0,plays:p.plays||0,races:p.races||0,best:p.bestRace||0};});
 const by=(act,id)=>page.locator('[data-act="'+act+'"]'+(id?'[data-arg="'+id+'"]':'')).first();
 const step=page.locator('#petActivityButton'),again=page.locator('#petAgain');
 const waitAsset=()=>page.evaluate(async()=>{window.__art=await import('/src/render-2d/world2-art.js');}).then(()=>page.waitForFunction(()=>!!window.__art.artImage('pets')));
 const finish=()=>again.waitFor({state:'visible'});
 await by('pet-feed','leaf').tap();await waitAsset();
 await page.waitForTimeout(200);
 const before=await page.locator('#petActivityCanvas').evaluate(c=>c.toDataURL());
 await step.tap();await page.waitForTimeout(500);
 const during=await page.locator('#petActivityCanvas').evaluate(c=>c.toDataURL());assert.notEqual(before,during);
 await page.screenshot({path:'test-artifacts/pet-feeding.png'});
 await finish();assert.deepEqual(await state(),{fed:1,treats:2,bond:0,plays:0,races:0,best:0});
 // Feed cancelled before completion must never consume a treat; no later modal reopening.
 await again.tap();await step.tap();await by('sanctuary').tap();await page.waitForTimeout(1800);
 assert.equal((await state()).fed,1);assert.equal((await state()).treats,2);assert.equal(await page.locator('#petActivityCanvas').count(),0);
 console.log('PASS feeding animation, correct treat deduction, cancellation safety');
 await by('pet-train','leaf').tap();
 for(let i=0;i<5;i++){await step.tap();if(i===1){await page.waitForTimeout(700);await page.screenshot({path:'test-artifacts/pet-fetch.png'});}if(i<4)await page.waitForFunction(()=>!document.getElementById('petActivityButton').disabled);}
 await finish();assert.deepEqual(await state(),{fed:1,treats:3,bond:1,plays:1,races:0,best:0});
 console.log('PASS five throws, single play/bond reward and treat');
 await by('sanctuary').tap();await by('pet-race').tap();await by('pet-race-go').tap();
 for(let i=0;i<5;i++){
  assert.equal((await step.textContent()).includes('Jump'),i===1||i===3);
  await step.tap();if(i===1){await page.waitForTimeout(400);await page.screenshot({path:'test-artifacts/pet-race.png'});}
  if(i<4)await page.waitForFunction(n=>document.getElementById('petRaceProgress').dataset.step===String(n),i+1);
 }
 await finish();const won=await state();assert.equal(won.races,1);assert.equal(won.treats,5);assert(won.best>=1);assert.equal(await page.locator('#petRaceProgress').getAttribute('data-step'),'5');
 console.log('PASS run/jump race, five checkpoints, single reward, saved record');
 // Simulate the existing bedtime/modal replacement in the middle of a race.
 await again.tap();await step.tap();
 await page.evaluate(async()=>{const {openModal}=await import('/src/ui/dialogs.js');openModal('<h2 id="sleepCard">Bedtime</h2>');});
 await page.waitForTimeout(1100);assert.equal(await page.locator('#sleepCard').count(),1);assert.deepEqual(await state(),won);
 console.log('PASS interruption does not reopen a pet activity or award a race');
 // Offline reload, preserves data and uses cached original sprites.
 await page.evaluate(()=>navigator.serviceWorker.ready);
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await ctx.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.__cmrpg);
 assert.deepEqual(await state(),won);
 await page.evaluate(async()=>{const {sanctuary}=await import('/src/ui/cards.js');sanctuary();});
 await by('pet-feed','leaf').tap();await waitAsset();await step.tap();await finish();
 assert.equal((await state()).fed,2);
 console.log('PASS PWA offline reload, pet save and animated feeding');
 // All three UI languages still offer active controls.
 await ctx.setOffline(false);
 for(const [lang,word] of [['ms','Beri epal'],['zh','喂苹果']]){
  await page.evaluate(async lang=>{window.__cmrpg.i18n.setLang(lang);(await import('/src/ui/cards.js')).sanctuary();},lang);
  await by('pet-feed','leaf').tap();assert((await step.textContent()).includes(word));
 }
 assert.deepEqual(errors,[]);console.log('PASS EN/MS/ZH controls; no JavaScript page errors');
}catch(error){console.error(error);process.exitCode=1;}finally{clearTimeout(watchdog);await browser.close();server.close();}

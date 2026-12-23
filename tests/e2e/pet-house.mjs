import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { startServer } from '../../tools/serve.mjs';
import { mkdirSync } from 'node:fs';
const server=await startServer(8794);
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});
const watchdog=setTimeout(()=>{console.error('Pet house test timed out');process.exit(1);},90000);
const errors=[];mkdirSync('test-artifacts',{recursive:true});
try{
 const ctx=await browser.newContext({viewport:{width:1200,height:800},deviceScaleFactor:1,hasTouch:true});
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
 await page.clock.setFixedTime(new Date(2026,11,21,14,0));
 await page.goto('http://localhost:8794/?test=1');await page.waitForFunction(()=>!!window.__cmrpg);
 await page.evaluate(async()=>{
  const {G,menu,i18n,saveMgr}=window.__cmrpg;
  i18n.setLang('en');G.store.settings.lang='en';G.store.settings.read=false;G.store.settings.bed.on=false;
  menu.play(0,'world2');const {adoptPet}=await import('/src/systems/cards.js');
  const p=G.store.players[0];p.w2.stage=8;adoptPet(p,'leaf');saveMgr.save();
  (await import('/src/ui/cards.js')).sanctuary();
 });
 const by=(act,id)=>page.locator('[data-act="'+act+'"]'+(id?'[data-arg="'+id+'"]':'')).first();
 const canvas=page.locator('#petHomeCanvas');
 const ready=async()=>{await page.evaluate(async()=>{window.__art=await import('/src/render-2d/world2-art.js');}).then(()=>page.waitForFunction(()=>!!window.__art.artImage('pets')));await page.waitForTimeout(150);};
 const snapshot=()=>canvas.evaluate(c=>c.toDataURL());
 const saved=()=>page.evaluate(()=>{const p=window.__cmrpg.G.store.players[0];return {home:{...p.sanctuary.home},baths:p.sanctuary.pets.leaf.baths||0};});
 await by('pet-home').tap();await ready();
 assert.equal(await canvas.count(),1);assert.equal(await canvas.getAttribute('width'),'800');
 const palette=await canvas.evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let set=new Set();for(let i=0;i<d.length;i+=72)set.add(d.slice(i,i+3).join(','));return set.size;});
 assert(palette>500,'Detailed room must render');
 await page.screenshot({path:'test-artifacts/pet-house-initial.png'});
 let prev=await snapshot();
 for(const key of ['bed','rug','toy']){await by('pet-decor',key).tap();await page.waitForTimeout(150);const next=await snapshot();assert.notEqual(prev,next);prev=next;}
 assert.deepEqual((await saved()).home,{bed:1,rug:1,toy:1});
 await page.screenshot({path:'test-artifacts/pet-house-custom.png'});
 await by('pet-home-rest').tap();await page.waitForFunction(()=>document.getElementById('petRest')?.textContent==='Wake up'&&!document.getElementById('petRest').disabled);
 await page.screenshot({path:'test-artifacts/pet-house-rest.png'});
 await by('pet-home-rest').tap();await by('pet-home-play').tap();await page.waitForFunction(()=>!document.getElementById('petToyPlay')?.disabled);
 console.log('PASS illustration, three furniture controls, rest and toy interaction');
 await by('pet-bath').tap();await ready();
 const step=page.locator('#petBathStep');
 for(const [i,label] of ['Add soap','Rinse with water','Dry with towel'].entries()){
  assert.equal(await step.textContent(),label);await step.tap();await page.waitForTimeout(400);
  await page.screenshot({path:'test-artifacts/pet-bath-'+i+'.png'});
  if(i<2)await page.waitForFunction(()=>!document.getElementById('petBathStep')?.disabled);
 }
 await step.waitFor({state:'hidden'});assert.equal((await saved()).baths,1);
 await by('pet-home').tap();await by('pet-bath').tap();await step.tap();await by('pet-home').tap();await page.waitForTimeout(1800);
 assert.equal((await saved()).baths,1);assert.equal(await page.locator('#petBathStep').count(),0);
 console.log('PASS three animated bath steps, saved counter and cancellation');
 await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await ctx.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.__cmrpg);
 assert.deepEqual(await saved(),{home:{bed:1,rug:1,toy:1},baths:1});
 await page.evaluate(async()=> (await import('/src/ui/cards.js')).sanctuary());await by('pet-home').tap();await ready();
 await page.setViewportSize({width:360,height:740});await page.waitForTimeout(150);
 const width=await canvas.evaluate(c=>c.getBoundingClientRect().width);assert(width<=360&&width>=200);
 await page.screenshot({path:'test-artifacts/pet-house-phone.png'});
 for(const [lang,id] of [['ms','Rumah Haiwan Saya'],['zh','我的宠物之家']]){
  await page.evaluate(async lang=>{window.__cmrpg.i18n.setLang(lang);(await import('/src/ui/cards.js')).sanctuary();},lang);
  await by('pet-home').tap();assert.equal(await page.locator('.pet-house h2').textContent(),id);
 }
 console.log('PASS offline cottage and save, narrow screen and EN/MS/ZH');
 assert.deepEqual(errors,[]);
}catch(error){console.error(error);process.exitCode=1;}finally{clearTimeout(watchdog);await browser.close();server.close();}

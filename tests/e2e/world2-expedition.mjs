// All sixteen optional rooms from an older completed-story save, via real game UI.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {startServer} from '../../tools/serve.mjs';
import {mkdirSync} from 'node:fs';
const watchdog=setTimeout(()=>{console.error('Expedition browser timeout');process.exit(1)},230000);
const server=await startServer(8796),browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});
const ctx=await browser.newContext({viewport:{width:1200,height:800},hasTouch:true});await ctx.clock.setFixedTime(new Date(2026,11,16,15,0));
const page=await ctx.newPage(),errors=[],fail=[];mkdirSync('test-artifacts',{recursive:true});
page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(!r.ok()&&r.url().startsWith('http://localhost:8796'))fail.push(r.url()+' '+r.status());});
const a=(id,arg)=>page.locator(`#card [data-act="${id}"]${arg==null?'':`[data-arg="${arg}"]`}`);
const click=(id,arg)=>a(id,arg).click({timeout:9000});
const player=()=>page.evaluate(()=>JSON.parse(JSON.stringify(window.__cmrpg.G.store.players[0])));
async function enter(id){
 await page.click('#brooms');await click('w2JournalTab','extra');await click('w2Optional',id);
}
async function room(name,id='w2ExtraCanvas'){
 await page.waitForSelector('#modal.world2-room:not([hidden]) #'+id);
 await page.waitForFunction(id=>{const c=document.getElementById(id);return c&&c.getContext('2d').getImageData(30,30,1,1).data[3]===255;},id);
 await page.evaluate(async()=>{window.__art=await import('/src/render-2d/world2-art.js');}).then(()=>page.waitForFunction(()=>window.__art.artReady(),null,{timeout:12000}));
 assert.match(await page.locator('#card h2').first().innerText(),new RegExp(name));
 await page.screenshot({path:'test-artifacts/expedition-'+name.toLowerCase().replaceAll(' ','-')+'.png'});
}
async function waitExtra(id){await page.waitForFunction(id=>window.__cmrpg.G.store.players[0].w2.extraRooms.includes(id),id);}
async function claim(id){await click('w2ExtraClaim');await waitExtra(id);await page.waitForFunction(()=>window.__cmrpg.G.mode==='play');}
async function matchText(text,act='w2ExtraPick'){await a(act).filter({hasText:text}).first().click();}
async function extrasMemory(rounds){for(let j=0;j<rounds;j++){
 const seq=(await page.locator('#extraPrompt').innerText()).split(': ')[1].split(' → ');
 await click('w2ExtraPick',0);for(const v of seq)await matchText(v);
}}
async function solveSideRunes(){for(let j=0;j<2;j++){
 const seq=(await page.locator('.w2-room-prompt').innerText()).split(': ')[1].split(' → ');
 await click('w2Pick',0);for(const v of seq)await matchText(v,'w2Pick');
}}
async function fight(done){
 for(let i=0;i<65;i++){
  if(await page.evaluate(done))return;
  const q=await page.evaluate(async()=>{const q=(await import('/src/world/world2-play.js')).world2Encounter();return q?{step:q.step,hp:q.hp,hearts:q.hearts}:null});
  if(!q)throw Error('Fight missing');if(!q.hearts)throw Error('Hero defeated unexpectedly');
  if(q.step%2===1)await click('w2Pick',1);
  await click('w2Pick',0);await page.waitForSelector('#qbox .ans .a');
  await page.evaluate(()=>{const q=window.__cmrpg.quiz.currentQ();[...document.querySelectorAll('#qbox .ans .a')].find(b=>q.choices[+b.dataset.i]===q.ans).click();});
  await page.waitForFunction(()=>window.__cmrpg.G.mode==='play'||!!document.querySelector('#card [data-act="w2Pick"]'),null,{timeout:6000});
 }
 throw Error('Combat did not finish');
}
try{
 await page.goto('http://localhost:8796/?test=1');await page.waitForFunction(()=>!!window.__cmrpg);
 await page.evaluate(()=>{const {G,saveMgr,i18n,menu}=window.__cmrpg;
  // This is the pre-expedition save schema, not a newly fabricated completed optional room.
  const p=G.store.players[0];p.w2={stage:8,claimed:['entrance','fairy','leaf1','leaf2','leaf3','ruins','leaf4','shadow-king'],leaves:['leaf1','leaf2','leaf3','leaf4'],sideQuests:[],rooms:['ranger-hut','village-hall','mushroom-lab','lakeside-pavilion','crystal-chamber','rune-hall','sky-walk','heart-chamber'],bossDefeated:true};
  Object.assign(G.store.settings,{lang:'en',read:false,time:60,world2RunAway:true,renderer:'canvas'});i18n.setLang('en');saveMgr.save();menu.openMenu();
 });await page.reload();await page.waitForFunction(()=>!!window.__cmrpg);await page.click('[data-act="play-world2"][data-arg="0"]');await page.waitForFunction(()=>window.__cmrpg.G.mode==='play');
 const before=await player();assert.deepEqual(before.w2.extraRooms,[]);assert.equal(before.w2.stage,8);
 // Enter the new Training Clearing through its actual map marker.
 await page.evaluate(()=>Object.assign(window.__cmrpg.G.hero,{x:150,y:1630,tx:null,ty:null}));await click('w2ExtraDoor','training-area');await room('Training Clearing');
 await matchText('Target');assert.match(await page.locator('#extraFeedback').innerText(),/Try again/);
 for(let i=0;i<8;i++)await matchText('Glowing');await claim('training-area');
 await page.evaluate(()=>Object.assign(window.__cmrpg.G.hero,{x:260,y:1510,tx:null,ty:null,atDock:true}));await page.waitForTimeout(150);
 await enter('storage-cave');await room('Supply Cave');await extrasMemory(2);await claim('storage-cave');
 await enter('item-shop');await room('Forest Market');await click('w2ExtraShop');assert(await page.locator('[data-act="buy"]').count()>0);await click('close');
 await enter('item-shop');
 for(let i=0;i<6;i++){const nums=(await page.locator('#extraPrompt').innerText()).match(/(\d+)\s*([+−])\s*(\d+)\s*=/);assert(nums);const v=+nums[1]+(nums[2]==='−'?-1:1)*+nums[3];await matchText(String(v));}
 await claim('item-shop');
 await enter('heal-house');await room('Willow Rest House');await page.evaluate(()=>window.__cmrpg.G.store.players[0].hp=1);await click('w2ExtraHeal');assert.match(await page.locator('#extraFeedback').innerText(),/Fully healed/);
 for(let i=0;i<4;i++)await matchText((await page.locator('#extraPrompt').innerText()).split(' · ').at(-1));await claim('heal-house');
 await enter('spirit-spring');await room('Spirit Spring');for(const i of [0,2,0,1,2])await click('w2ExtraPick',i);await claim('spirit-spring');
 await enter('energy-core');await room('Energy Core');
 for(let j=0;j<30&&await a('w2ExtraClaim').count()===0;j++){
  const desired=(await page.locator('#extraPrompt').innerText()).split(' · ').at(-1).split(' → ');
  const actual=await a('w2ExtraPick').allTextContents();
  const i=actual.findIndex((v,i)=>v!==desired[i]);assert(i>=0);await click('w2ExtraPick',i);
 }

 await claim('energy-core');
 await enter('canopy-dock');await room('Canopy Dock');for(let i=0;i<6;i++)await matchText('Glowing');await claim('canopy-dock');
 await enter('wind-shrine');await room('Wind Shrine');await extrasMemory(3);await claim('wind-shrine');
 await enter('shadow-nest');await room('Shadow Nest','w2RoomCanvas');await fight(()=>window.__cmrpg.G.store.players[0].w2.extraRooms.includes('shadow-nest'));await waitExtra('shadow-nest');
 await enter('spirit-sanctuary');await room('Spirit Sanctuary');for(let i=0;i<4;i++)await matchText((await page.locator('#extraPrompt').innerText()).split(' · ').at(-1));await claim('spirit-sanctuary');
 console.log('PASS all ten new optional rooms including shop, healing, memory, switches and three waves');
 // The six original side rooms remain available, with their existing reward IDs.
 await enter('spore-cave');await room('Spore Cave','w2RoomCanvas');await fight(()=>window.__cmrpg.G.store.players[0].w2.sideQuests.includes('side-mushroom'));
 await enter('hidden-grotto');await room('Hidden Grotto','w2RoomCanvas');for(const i of [0,2,0])await click('w2Pick',i);await click('w2Claim');
 await enter('waterfall-cave');await room('Whisper Cave','w2RoomCanvas');for(let i=0;i<5;i++)await matchText('Firefly','w2Pick');await click('w2Claim');
 await enter('crystal-mine');await room('Crystal Mine','w2RoomCanvas');await fight(()=>window.__cmrpg.G.store.players[0].w2.sideQuests.includes('side-wolf'));
 await enter('mechanism-room');await room('Mechanism Room','w2RoomCanvas');await solveSideRunes();await click('w2Claim');
 await enter('ancient-library');await room('Ancient Library','w2RoomCanvas');for(const i of [1,0,2])await click('w2Pick',i);await click('w2Claim');
 const after=await player();assert.equal(after.w2.extraRooms.length,10);assert.equal(after.w2.sideQuests.length,6);assert.equal(after.w2.rooms.length,24);assert.deepEqual(after.w2.claimed,before.w2.claimed);assert.deepEqual(after.w2.leaves,before.w2.leaves);
 console.log('PASS all 24 room visits, 16 optional claims, all previous story progress retained');
 // Repeat a room and assert there is no second reward.
 await enter('training-area');for(let i=0;i<8;i++)await matchText('Glowing');await click('w2ExtraClaim');const replay=await player();assert.equal(replay.gold,after.gold);assert.equal(replay.xp,after.xp);assert.deepEqual(replay.w2,after.w2);
 await page.click('#brooms');await click('w2JournalTab','extra');await page.screenshot({path:'test-artifacts/expedition-journal.png'});await click('close');
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);await ctx.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.__cmrpg);const reloaded=await player();assert.deepEqual(reloaded.w2,after.w2);assert.equal(reloaded.gold,after.gold);assert.equal(await page.evaluate(()=>window.__cmrpg.G.store.players[1].w2.stage),0);
 console.log('PASS replay without duplicate XP, offline saves, separate hero');
 await ctx.setOffline(false);assert.deepEqual(errors,[]);assert.deepEqual(fail,[]);
}catch(e){console.error(e,errors,fail);await page.screenshot({path:'test-artifacts/expedition-failure.png'}).catch(()=>{});process.exitCode=1;}
finally{await browser.close();server.close();clearTimeout(watchdog);process.exit(process.exitCode||0);}

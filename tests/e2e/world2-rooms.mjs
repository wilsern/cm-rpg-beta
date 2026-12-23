// End-to-end: complete every story room through the real buttons and reward handlers.
// Only position is fixture-controlled, so the test does not spend time walking between distant landmarks.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {startServer} from '../../tools/serve.mjs';
import {mkdirSync} from 'node:fs';
const watchdog=setTimeout(()=>{console.error('Room test timed out');process.exit(1)},150000);
const server=await startServer(8794);
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});
mkdirSync('test-artifacts',{recursive:true});
const ctx=await browser.newContext({viewport:{width:1200,height:800},hasTouch:true});
await ctx.clock.setFixedTime(new Date(2026,11,16,15,0));
const page=await ctx.newPage(),errors=[],bad=[];
page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(!r.ok()&&r.url().startsWith('http://localhost:8794'))bad.push(r.url()+': '+r.status());});
const root='http://localhost:8794/?test=1';
const act=(id,arg)=>page.locator(`#card [data-act="${id}"]${arg==null?'':`[data-arg="${arg}"]`}`);
const click=async(id,arg)=>act(id,arg).click({timeout:9000});
const stage=()=>page.evaluate(()=>window.__cmrpg.G.store.players[0].w2.stage);
const waitStage=n=>page.waitForFunction(n=>window.__cmrpg.G.store.players[0].w2.stage===n,n,{timeout:10000});
const snapshot=()=>page.evaluate(()=>JSON.parse(JSON.stringify(window.__cmrpg.G.store.players[0])));
async function scene(room,shots=true){
 await page.waitForSelector('#modal.world2-room:not([hidden]) #w2RoomCanvas',{timeout:10000});
 await page.waitForFunction(()=>{const c=document.querySelector('#w2RoomCanvas');return c&&c.getContext('2d').getImageData(50,50,1,1).data[3]===255;});
 await page.evaluate(async()=>{window.__art=await import('/src/render-2d/world2-art.js');}).then(()=>page.waitForFunction(()=>window.__art.artReady(),null,{timeout:12000}));
 await page.waitForTimeout(140);
 const heading=await page.locator('#card h2').first().innerText();
 assert(heading.includes(room),heading+' expected '+room);
 if(shots)await page.screenshot({path:'test-artifacts/room-'+room.toLowerCase().replaceAll(' ','-')+'.png'});
}
async function enter(id,leaf=false){
 await page.evaluate(async([id,leaf])=>{
  const {G}=window.__cmrpg,{W2_PLACES,W2_SPIRIT_LEAVES}=await import('/src/world/world2-map.js');
  const p=(leaf?W2_SPIRIT_LEAVES:W2_PLACES).find(v=>v.id===id);
  Object.assign(G.hero,{x:p.x,y:p.y,tx:null,ty:null,atDock:true});
 },[id,leaf]);
}
async function leaveAndReenter(id,leaf=false){
 await page.evaluate(()=>Object.assign(window.__cmrpg.G.hero,{x:100,y:1650,tx:null,ty:null,atDock:true}));
 await page.waitForTimeout(150);await enter(id,leaf);
}
async function claim(n){
 await page.waitForSelector('[data-act="w2Claim"]');
 await click('w2Claim');await waitStage(n);
}
async function solveRunes(){
 const prompt=await page.locator('.w2-room-prompt').innerText();
 const sequence=prompt.split(': ')[1].split(' → ');
 await click('w2Pick',0);
 for(const rune of sequence){await page.locator('#card .w2-object').filter({hasText:rune}).click();}
 return sequence.length;
}
async function answerCorrect(){
 await page.waitForSelector('#qbox .ans .a');
 await page.evaluate(()=>{const q=window.__cmrpg.quiz.currentQ();[...document.querySelectorAll('#qbox .ans .a')].find(b=>q.choices[+b.dataset.i]===q.ans).click();});
}
async function fight(nextStage){
 for(let i=0;i<35&&await stage()<nextStage;i++){
  const hp=await page.evaluate(async()=> (await import('/src/world/world2-play.js')).world2Encounter()?.hp);
  if(hp===undefined)break;
  if(i>0)await click('w2Pick',1); // guard the incoming thorn attack
  await click('w2Pick',0);await answerCorrect();
  await page.waitForFunction(next=>window.__cmrpg.G.store.players[0].w2.stage===next||!!document.querySelector('#card [data-act="w2Pick"]'),nextStage,{timeout:5000});
 }
 await waitStage(nextStage);
}
try{
 await page.goto(root);await page.waitForFunction(()=>!!window.__cmrpg);
 await page.evaluate(()=>{const {G,saveMgr,i18n,menu}=window.__cmrpg;Object.assign(G.store.settings,{lang:'en',read:false,time:60,world2RunAway:true,renderer:'canvas'});i18n.setLang('en');saveMgr.save();menu.openMenu();});
 await page.click('[data-act="play-world2"][data-arg="0"]');
 await scene('Ranger Hut');await click('w2Continue');await waitStage(1);
 console.log('PASS mission 1 ranger introduction');
 await enter('village');await scene('Village Hall',false);await click('w2Continue');await scene('Village Hall');
 await click('w2Pick',0);assert.equal(await stage(),1);assert.match(await page.locator('[role=status]').innerText(),/Try again/);
 await click('w2Pick',1);await click('w2Run');assert.equal(await stage(),1);
 await leaveAndReenter('village');await click('w2Continue');
 for(const x of [1,0,2])await click('w2Pick',x);await claim(2);
 console.log('PASS mission 2 wrong answer, exit, replay and Moon Bell');
 await enter('leaf1',true);await scene('Spore Laboratory');
 for(const x of [0,2,0,1])await click('w2Pick',x);await claim(3);
 console.log('PASS mission 3 three spore nests');
 await enter('leaf2',true);await scene('Lakeside Pavilion');
 assert.equal(await solveRunes(),3);assert.equal(await solveRunes(),4);await claim(4);
 console.log('PASS mission 4 two memory sequences');
 await enter('leaf3',true);await scene('Crystal Chamber');await fight(5);
 console.log('PASS mission 5 guardian combat');
 await enter('ruins');await scene('Rune Hall',false);await click('w2Continue');await scene('Rune Hall');
 for(const x of [3,0,1,2])await click('w2Pick',x);await claim(6);
 console.log('PASS mission 6 season matching');
 await enter('leaf4',true);await scene('Sky Walk');
 await page.locator('#card .w2-object').filter({hasText:'Platform'}).first().click();
 assert.equal(await stage(),6);
 for(let i=0;i<5;i++)await page.locator('#card .w2-object').filter({hasText:'Firefly'}).click();
 await claim(7);console.log('PASS mission 7 five jumps');
 await enter('heart');await scene('Heart Chamber');await fight(8);
 await page.waitForFunction(()=>document.querySelector('#card h2')?.textContent.includes('The Enchanted Forest'));
 await page.screenshot({path:'test-artifacts/room-world-complete.png'});
 const completed=await snapshot();assert.equal(completed.w2.claimed.length,8);assert.equal(completed.w2.leaves.length,4);assert.equal(completed.w2.rooms.length,8);assert(completed.w2.bossDefeated);
 console.log('PASS mission 8 final boss, all 8 rewards, all 4 leaves');
 await click('close');await page.click('#brooms');await page.waitForSelector('#w2Journal');
 assert.equal(await page.locator('[data-act="w2Replay"]').count(),8);
 await page.screenshot({path:'test-artifacts/room-journal.png'});
 await click('w2Replay','leaf1');await scene('Spore Laboratory',false);
 for(const x of [0,2,0,1])await click('w2Pick',x);await click('w2Claim');await page.waitForSelector('#w2Journal');
 const replayed=await snapshot();assert.deepEqual(replayed.w2,completed.w2);assert.equal(replayed.gold,completed.gold);assert.equal(replayed.xp,completed.xp);
 await click('close');console.log('PASS completed room replay does not pay a second reward');

 await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:12000});
 await ctx.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.__cmrpg);const restored=await snapshot();
 assert.deepEqual(restored.w2,completed.w2);assert.equal(restored.gold,completed.gold);
 assert.equal(await page.evaluate(()=>window.__cmrpg.G.store.players[1].w2.stage),0);
 console.log('PASS offline save, rewards and second hero isolation');
 // Test existing completed/partially completed heroes and mobile translations.
 await page.setViewportSize({width:390,height:844});
 await page.evaluate(()=>{const {G,i18n,menu}=window.__cmrpg;G.store.settings.lang='zh';i18n.setLang('zh');menu.play(1,'world2');});
 await scene('巡守员小屋');
 const bounds=await page.locator('#w2RoomCanvas').boundingBox();assert(bounds.width<=390&&bounds.width>250);
 await click('w2Continue');
 await page.evaluate(()=>{const {G,i18n}=window.__cmrpg;G.store.settings.lang='ms';i18n.setLang('ms');});
 await enter('village');await scene('Dewan Kampung',false);await click('w2Continue');await scene('Dewan Kampung');
 await click('w2Pick',1);
 assert.equal(await page.evaluate(()=>window.__cmrpg.G.store.players[1].w2.stage),1);
 // An unfinished mission cannot pay after the parent ends screen time.
 await page.evaluate(()=>{const {G}=window.__cmrpg;G.store.settings.bed.on=true;G.store.settings.bed.school='14:00';G.store.settings.bed.weekend='14:00';G.store.settings.bed.wake='06:00';});
 await page.waitForSelector('#sleepCard',{timeout:3000});
 assert.equal(await page.evaluate(()=>window.__cmrpg.G.store.players[1].w2.stage),1);
 console.log('PASS phone layout, Chinese and Malay, bedtime interrupts room');
 await ctx.setOffline(false);
 assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
}catch(e){console.error(e);console.error('runtime errors',errors,'failed requests',bad);await page.screenshot({path:'test-artifacts/room-failure.png'}).catch(()=>{});process.exitCode=1;}
finally{await browser.close();server.close();clearTimeout(watchdog);process.exit(process.exitCode||0);}

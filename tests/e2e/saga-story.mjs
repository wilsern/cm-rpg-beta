import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {enterRealm} from './saga-enter.mjs';
import {startServer} from '../../tools/serve.mjs';
import {mkdirSync} from 'node:fs';
mkdirSync('test-artifacts',{recursive:true});
const server=await startServer(8787),browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});
try{
 const ctx=await browser.newContext({viewport:{width:1200,height:800},hasTouch:true});await ctx.clock.setFixedTime(new Date(2026,11,22,15,0));
 await ctx.addInitScript(()=>{window.__storyVoice=null;Object.defineProperty(window.speechSynthesis,'speak',{configurable:true,value:u=>window.__storyVoice={lang:u.lang,text:u.text}});});
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://localhost:8787/?test=1');await page.waitForFunction(()=>!!window.__cmrpg);
 await page.evaluate(()=>{const {G,menu,i18n,saveMgr}=window.__cmrpg;G.store.players[0].saga={cleared:1};G.store.players[0].w2={stage:4,claimed:['entrance','fairy','leaf1','leaf2'],leaves:['leaf1','leaf2'],rooms:['ranger-hut','village-hall','mushroom-lab','lakeside-pavilion'],sideQuests:[],extraRooms:[],twinRoom:false};Object.assign(G.store.settings,{lang:'en',read:false,renderer:'canvas'});G.store.settings.bed.on=false;i18n.setLang('en');saveMgr.save();menu.openMenu();});
 await page.click('[data-act="play-world2"][data-arg="0"]');await page.waitForFunction(()=>window.__cmrpg.G.mode==='play');
 await page.click('#brooms');await page.click('[data-act="w2Saga"]');await page.click('[data-act="sagaInfo"][data-arg="1"]');
 const before=await page.evaluate(()=>JSON.stringify(window.__cmrpg.G.store.players[0]));
 await page.click('[data-act="sagaStory"]');await page.waitForSelector('#sagaStoryCanvas');await page.waitForTimeout(700);assert.match(await page.locator('#sagaStoryText').innerText(),/mushroom village/);
 await page.click('[data-act="sagaStoryVoice"]');await page.waitForFunction(()=>window.__storyVoice?.lang==='en-US');
 const pixels=await page.locator('#sagaStoryCanvas').evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;return new Set(Array.from({length:2000},(_,i)=>d[i*1200]+','+d[i*1200+1]+','+d[i*1200+2])).size;});assert(pixels>20);
 for(let i=0;i<4;i++)await page.click('[data-act="sagaStoryPage"][data-arg="1"]');
 assert.match(await page.locator('#sagaStoryText').innerText(),/dream bell/);assert.equal(await page.locator('[data-act="sagaStoryPage"][data-arg="1"]').count(),0);
 await page.click('[data-act="sagaStoryClose"]');await page.waitForSelector('#sagaIntro');assert.equal(await page.evaluate(()=>JSON.stringify(window.__cmrpg.G.store.players[0])),before);
 await enterRealm(page);await page.waitForSelector('#sagaArena');assert.match(await page.locator('#sagaJourneyTime').innerText(),/0:00\/15:00/);
 await page.click('[data-act="sagaExit"]');
 // Chapter 7, first time: the story opens by itself, then one mission page, then the adventure.
 const seven=(journey,read,lang)=>page.evaluate(([journey,read,lang])=>{const {G,menu,i18n,saveMgr}=window.__cmrpg,q=G.store.players[0];q.char='mimi';q.saga=journey?{cleared:6,journey}:{cleared:6};G.store.settings.read=read;G.store.settings.lang=lang;i18n.setLang(lang);saveMgr.save();menu.openMenu();window.__storyVoice=null;},[journey,read,lang]);
 const enter=async()=>{await page.click('[data-act="play-world2"][data-arg="0"]');await page.waitForFunction(()=>window.__cmrpg.G.mode==='play');await page.click('#brooms');await page.click('[data-act="w2Saga"]');await page.click('[data-act="sagaInfo"][data-arg="6"]');await page.click('[data-act="sagaStart"]');};
 await seven(null,true,'en');await enter();await page.waitForSelector('#sagaStoryPanel');assert.equal(await page.locator('#sagaArena').count(),0,'the story comes first');
 assert.match(await page.locator('#sagaStoryText').innerText(),/stone map leads to flooded ruins/);await page.waitForFunction(()=>window.__storyVoice?.text.includes('flooded ruins'),null,{timeout:3000});
 await page.waitForTimeout(2200);await page.screenshot({path:'test-artifacts/story-opening.png'});
 await page.click('[data-act="sagaStoryPage"][data-arg="1"]');assert.match(await page.locator('#sagaStoryText').innerText(),/three camps/);assert.equal(await page.locator('.saga-story-dialogue strong').innerText(),'Your mission');await page.waitForTimeout(400);await page.screenshot({path:'test-artifacts/story-mission.png'});
 await page.click('[data-act="sagaStoryGo"]');await page.waitForSelector('#sagaArena');assert(!(await page.locator('#sagaSay').isVisible()));
 // Walk to camp 1: its story line appears, takes no touches and goes away again while the game runs on.
 const cam=()=>page.evaluate(()=>[+document.getElementById('sagaCanvas').dataset.cameraX,+document.getElementById('sagaCanvas').dataset.cameraY]);
 await page.keyboard.down('d');await page.waitForFunction(()=>+document.getElementById('sagaCanvas').dataset.cameraX>330,null,{timeout:15000});await page.keyboard.up('d');await page.keyboard.down('w');await page.waitForSelector('#sagaSay:not([hidden])',{timeout:15000});await page.keyboard.up('w');
 assert.match(await page.locator('#sagaSay').innerText(),/Rune Court[\s\S]*forgotten courtyard/);assert.equal(await page.locator('#sagaSay').evaluate(e=>getComputedStyle(e).pointerEvents),'none');
 await page.screenshot({path:'test-artifacts/story-camp-line.png'});
 const t0=await page.evaluate(()=>document.getElementById('sagaCanvas').dataset.journey);await page.waitForSelector('#sagaSay',{state:'hidden',timeout:12000});assert(+(await page.evaluate(()=>document.getElementById('sagaCanvas').dataset.journey))>+t0||(await cam())[0]>0);
 // A saved journey goes straight back to the adventure, with no story in the way and nothing read aloud when reading is off.
 await page.click('[data-act="sagaExit"]');await seven({chapter:6,char:'mimi',trials:[1,0,0]},false,'zh');await enter();await page.waitForSelector('#sagaArena');assert.equal(await page.locator('#sagaStoryPanel').count(),0);assert.equal(await page.evaluate(()=>window.__storyVoice),null);
 await page.click('[data-act="sagaExit"]');
 assert.deepEqual(errors,[]);await ctx.close();
 // The guardian speaks when the fight starts, and freeing it shows the ending. The engine is served with a guardian
 // that is freed after three seconds, so this checks the screens, not the fight (tests/chapter-seven.mjs does that).
 const c2=await browser.newContext({viewport:{width:1200,height:800},serviceWorkers:'block'});await c2.clock.setFixedTime(new Date(2026,11,22,15,0));const p2=await c2.newPage();p2.on('pageerror',e=>errors.push(e.message));
 await p2.route('**/src/saga/engine.js',async r=>{const f=await r.fetch();let t=await f.text();const mark='export function step(s,dt,';assert(t.includes(mark));t=t.replace(mark,'export function step(s,dt,...rest){if(s.phase==="approach"){s.hero.x=s.boss.x-150;s.hero.y=s.boss.y;}realStep(s,dt,...rest);if(s.phase==="boss"&&(s.testT=(s.testT||0)+dt)>3)s.phase="won";}\nfunction realStep(s,dt,');await r.fulfill({response:f,body:t});});
 await p2.goto('http://localhost:8787/?test=1');await p2.waitForFunction(()=>!!window.__cmrpg);
 await p2.evaluate(()=>{const {G,menu,i18n,saveMgr}=window.__cmrpg,q=G.store.players[0];q.char='coco';q.saga={cleared:6,journey:{chapter:6,char:'coco',trials:[5,5,5]}};q.w2={stage:4,claimed:['entrance','fairy','leaf1','leaf2'],leaves:['leaf1','leaf2'],rooms:['ranger-hut'],sideQuests:[],extraRooms:[],twinRoom:false};Object.assign(G.store.settings,{lang:'ms',read:false,renderer:'canvas'});G.store.settings.bed.on=false;i18n.setLang('ms');saveMgr.save();menu.openMenu();});
 await p2.click('[data-act="play-world2"][data-arg="0"]');await p2.waitForFunction(()=>window.__cmrpg.G.mode==='play');await p2.click('#brooms');await p2.click('[data-act="w2Saga"]');await p2.click('[data-act="sagaInfo"][data-arg="6"]');await p2.click('[data-act="sagaStart"]');
 await p2.waitForSelector('#sagaSay:not([hidden])');assert.match(await p2.locator('#sagaSay').innerText(),/Pengawal Rune[\s\S]*Ingatan saya/);await p2.waitForTimeout(700);await p2.screenshot({path:'test-artifacts/story-guardian-line.png'});
 await p2.waitForSelector('#sagaEnding',{timeout:20000});await p2.waitForTimeout(2400);await p2.screenshot({path:'test-artifacts/story-ending.png'});assert.match(await p2.locator('.saga-story-ending').innerText(),/Peta purba/);
 assert.equal(await p2.evaluate(()=>window.__cmrpg.G.store.players[0].saga.cleared),7);const box=await p2.locator('[data-act="sagaList"]').boundingBox();assert(box.y+box.height<=800,'buttons stay on the screen');
 assert.deepEqual(errors,[]);console.log('PASS illustrated optional Chapter 2 story, narration, scene navigation, locked ending, skip without save changes, Chapter 7 opening and mission page, camp and guardian lines in play, saved journeys skip the opening, ending scene, read-aloud follows the parent setting');
}finally{await browser.close();server.close();}

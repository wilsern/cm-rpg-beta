import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {enterRealm} from './saga-enter.mjs';
import {startServer} from '../../tools/serve.mjs';
import {mkdirSync} from 'node:fs';
const server=await startServer(8801),browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});
mkdirSync('test-artifacts',{recursive:true});
try{
 const ctx=await browser.newContext({viewport:{width:1200,height:800},hasTouch:true,serviceWorkers:'block'});
 await ctx.addInitScript(()=>{window.__guideUtterance=null;Object.defineProperty(window.speechSynthesis,'speak',{configurable:true,value:u=>{window.__guideUtterance={text:u.text,lang:u.lang};}});});
 await ctx.clock.setFixedTime(new Date(2026,11,22,15,0));
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/src/saga/engine.js',async r=>{const f=await r.fetch();let t=await f.text();const mark='export function step(s,dt,';assert(t.includes(mark));t=t.replace(mark,'export function step(s,dt,...rest){realStep(s,dt,...rest);if(window.__win)s.phase="won";}\nfunction realStep(s,dt,');await r.fulfill({response:f,body:t});});
 await page.goto('http://localhost:8801/?test=1');await page.waitForFunction(()=>!!window.__cmrpg);
 await page.evaluate(()=>{const {G,menu,i18n,saveMgr}=window.__cmrpg;G.store.players[0].saga={cleared:9,journey:{chapter:9,char:'luna',trials:[0,0,0],wallet:{gold:50,red:2,blue:1,xp:0}}};G.store.players[0].w2={stage:4,claimed:['entrance','fairy','leaf1','leaf2'],leaves:['leaf1','leaf2'],rooms:['ranger-hut','village-hall','mushroom-lab','lakeside-pavilion'],sideQuests:[],extraRooms:[],twinRoom:false};Object.assign(G.store.settings,{lang:'en',read:false,renderer:'canvas'});G.store.settings.bed.on=false;i18n.setLang('en');saveMgr.save();menu.openMenu();});
 await page.click('[data-act="play-world2"][data-arg="0"]');await page.waitForFunction(()=>window.__cmrpg.G.mode==='play');
 await page.click('#brooms');await page.click('[data-act="w2Saga"]');await page.waitForSelector('#sagaBook');
 assert.equal(await page.locator('.saga-tile').count(),10);assert.equal(await page.locator('.saga-tile:disabled').count(),0);
 await page.screenshot({path:'test-artifacts/chapter10-chapters.png'});
 await page.click('[data-act="sagaInfo"][data-arg="9"]');await page.waitForSelector('#sagaPreview');assert.match(await page.locator('#sagaIntro').innerText(),/wakes three guardians/);
 await enterRealm(page);await page.waitForSelector('#sagaArena');await page.waitForTimeout(600);
 assert.equal(await page.locator('#sagaCanvas').getAttribute('data-guide'),'camp');
 assert.match(await page.locator('#sagaGuideText').innerText(),/Follow the lights to Camp/);
 await page.locator('#sagaGuideVoice').tap();
 await page.waitForFunction(()=>window.__guideUtterance?.text.includes('Follow the lights to Camp'));
 assert.equal(await page.evaluate(()=>window.__guideUtterance.lang),'en-US');
 const guideBox=await page.locator('.saga-guide').boundingBox(),attackBox=await page.locator('[data-skill="0"]').boundingBox();assert(guideBox.y+guideBox.height<attackBox.y);

 assert(await page.locator('#sagaTalk').isVisible());assert(!(await page.locator('.saga-merchant').isVisible()));
 await page.locator('#sagaTalk').tap();await page.waitForSelector('.saga-merchant:not([hidden])');
 await page.locator('[data-buy="red"]').tap();await page.waitForFunction(()=>document.querySelector('[data-potion="red"] b').textContent==='3');
 assert.match(await page.locator('#sagaWallet').innerText(),/40 G/);await page.locator('#sagaShopClose').tap();
 assert.match(await page.locator('.saga-meter.mp span').innerText(),/MP 100\/100/);
 assert.equal(await page.locator('[data-skill]').count(),4);assert.match(await page.locator('#sagaJourneyTime').innerText(),/0:00\/15:00/);
 assert.equal(await page.locator('#sagaMini').count(),1);
 assert.equal(await page.locator('#sagaCanvas').getAttribute('data-camera-x'),'0');
 await page.screenshot({path:'test-artifacts/chapter10-action.png'});
 await page.locator('[data-skill="0"]').tap();await page.waitForFunction(()=>document.querySelector('#sagaCanvas').dataset.motion==='0',{},{timeout:3000});await page.screenshot({path:'test-artifacts/chapter10-attack-motion.png'});await page.waitForTimeout(450);
 const box=await page.locator('.saga-stick').boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width*.9,box.y+box.height*.5);await page.waitForTimeout(700);await page.mouse.up();
 await page.locator('[data-skill="2"]').tap();
 await page.waitForFunction(()=>document.querySelector('#sagaCanvas').dataset.motion==='2',{},{timeout:3000});
 await page.waitForFunction(()=>document.querySelector('.saga-key-2 em')?.textContent!=='',{},{timeout:3000});
 assert.match(await page.locator('.saga-key-2 em').innerText(),/^[0-9]/);
 const mana=await page.locator('.saga-meter.mp span').innerText();assert(!mana.includes('100/100'),mana);
 await page.screenshot({path:'test-artifacts/chapter10-action-skill.png'});
 // A stable camera must actually scroll when the character leaves the first viewport.
 await page.keyboard.down('d');await page.waitForFunction(()=>Number(document.querySelector('#sagaCanvas').dataset.cameraX)>150,{},{timeout:10000});await page.keyboard.up('d');
 assert(!(await page.locator('#sagaTalk').isVisible()));assert(!(await page.locator('.saga-merchant').isVisible()));
 await page.screenshot({path:'test-artifacts/chapter10-camera-scrolled.png'});
 await page.locator('.saga-minimap').tap();await page.waitForSelector('#sagaMapPanel:not([hidden])');
 assert.equal(await page.locator('#sagaJournalPanel .saga-page').count(),15);assert.match(await page.locator('#sagaJournalPanel').innerText(),/Collect the dawn seals/);const journey=await page.locator('#sagaCanvas').getAttribute('data-journey');const cam=await page.locator('#sagaCanvas').getAttribute('data-camera-x');await page.keyboard.down('d');await page.waitForTimeout(300);await page.keyboard.up('d');assert.equal(await page.locator('#sagaCanvas').getAttribute('data-camera-x'),cam);assert.equal(await page.locator('#sagaCanvas').getAttribute('data-journey'),journey);
 const unique=await page.locator('#sagaFullMap').evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,k=new Set();for(let i=0;i<d.length;i+=128)k.add(d[i]+','+d[i+1]+','+d[i+2]);return k.size;});assert(unique>500);
 await page.screenshot({path:'test-artifacts/chapter10-overview-map.png'});await page.locator('.saga-map-close').tap();await page.waitForSelector('#sagaMapPanel',{state:'hidden'});
 
 await page.click('[data-act="sagaExit"]');await page.waitForSelector('#sagaBook');
 await page.click('[data-act="sagaBack"]');await page.waitForSelector('#w2Journal');
 await page.click('[data-act="w2Saga"]');
 // Restore a verified saved checkpoint, including a different selected character.
 await page.evaluate(()=>{const {G,saveMgr}=window.__cmrpg;G.store.players[0].saga={cleared:9,journey:{chapter:9,char:'luna',trials:[1,2,0]}};G.store.players[0].char='coco';saveMgr.save();});
 await page.reload();await page.waitForFunction(()=>!!window.__cmrpg);await page.click('[data-act="play-world2"][data-arg="0"]');await page.waitForFunction(()=>window.__cmrpg.G.mode==='play');
 await page.click('#brooms');await page.click('[data-act="w2Saga"]');await page.click('[data-act="sagaInfo"][data-arg="9"]');assert.match(await page.locator('[data-act="sagaStart"]').innerText(),/Resume journey/);await enterRealm(page);await page.waitForSelector('#sagaArena');
 assert.match(await page.locator('#sagaJourneyTime').innerText(),/3:00\/15:00.*3\/15/);
 await page.locator('[data-skill="1"]').tap();await page.waitForFunction(()=>document.querySelector('#sagaCanvas').dataset.motion==='1',{},{timeout:3000});await page.screenshot({path:'test-artifacts/chapter10-coco-cast.png'});
 await page.waitForTimeout(700);await page.locator('[data-skill="3"]').tap();await page.waitForFunction(()=>document.querySelector('#sagaCanvas').dataset.motion==='3',{},{timeout:3000});await page.screenshot({path:'test-artifacts/chapter10-coco-ultimate.png'});
 await page.locator('.saga-minimap').tap();await page.waitForSelector('#sagaMapPanel:not([hidden])');assert.equal(await page.locator('#sagaJournalPanel .saga-page.done').count(),3);await page.locator('.saga-map-close').tap();
 await page.click('[data-act="sagaExit"]');
 // Test sleep interrupts the action and does not award chapter progress.
 await page.click('[data-act="sagaInfo"][data-arg="9"]');await enterRealm(page);
 await page.evaluate(()=>{window.__cmrpg.G.playing=false;window.__cmrpg.bedtime.bedTick(()=>{});});
 await page.waitForTimeout(250);assert.equal(await page.evaluate(()=>window.__cmrpg.G.store.players[0].saga?.cleared||0),9);
 // The finale: the king is freed once, the sunrise story shows, the reward is paid once and the book says so.
 await page.evaluate(()=>{const {G,menu,saveMgr}=window.__cmrpg;G.playing=false;G.store.players[0].saga={cleared:9,journey:{chapter:9,char:'coco',trials:[5,5,5]}};G.store.players[0].gold=100;saveMgr.save();});await page.reload();await page.waitForFunction(()=>!!window.__cmrpg);
 await page.click('[data-act="play-world2"][data-arg="0"]');await page.waitForFunction(()=>window.__cmrpg.G.mode==='play');await page.click('#brooms');await page.click('[data-act="w2Saga"]');await page.click('[data-act="sagaInfo"][data-arg="9"]');await page.evaluate(()=>{window.__win=true;});await page.click('[data-act="sagaStart"]');
 await page.waitForSelector('#sagaResult');assert.match(await page.locator('#sagaResult').innerText(),/The dawn is back! All ten guardians are free!/);assert.match(await page.locator('#sagaResult').innerText(),/\+170 Gold/);assert.equal(await page.locator('#sagaResult [data-act="sagaInfo"]').count(),0,'no next chapter');await page.waitForTimeout(3500);await page.screenshot({path:'test-artifacts/chapter10-finale.png'});
 assert.deepEqual(await page.evaluate(()=>{const p=window.__cmrpg.G.store.players[0];return [p.saga.cleared,p.gold];}),[10,270]);await page.click('[data-act="sagaList"]');await page.waitForSelector('#sagaBook');assert.match(await page.locator('.saga-note').innerText(),/Heroes of the Dawn/);assert.equal(await page.locator('.saga-tile.done').count(),10);await page.screenshot({path:'test-artifacts/chapter10-book.png'});
 await page.click('[data-act="sagaInfo"][data-arg="9"]');assert.match(await page.locator('#sagaIntro').innerText(),/Practice replay/);await page.click('[data-act="sagaStart"]');await page.waitForSelector('#sagaResult');assert.deepEqual(await page.evaluate(()=>{const p=window.__cmrpg.G.store.players[0];return [p.saga.cleared,p.gold];}),[10,270],'paid once');
 assert.deepEqual(errors,[]);console.log('PASS Chapter 10 browser (mission guide, spoken instruction invocation): 10 chapter tiles and locks, chapter preview, game canvas, follow camera and paused journal overview, restored checkpoints, attack and spell motion, joystick, four attack controls, MP consumption and cooldown, exit back to existing map, no accidental progress');
}catch(e){console.error(e);process.exitCode=1}finally{await browser.close();server.close();}

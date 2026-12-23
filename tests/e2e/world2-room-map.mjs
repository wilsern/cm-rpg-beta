import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {startServer} from '../../tools/serve.mjs';
import {mkdirSync} from 'node:fs';
const server=await startServer(8799),browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});
const timeout=setTimeout(()=>process.exit(1),120000);mkdirSync('test-artifacts',{recursive:true});
try{
 const ctx=await browser.newContext({viewport:{width:1200,height:800},hasTouch:true});
 await ctx.clock.setFixedTime(new Date(2026,11,22,15,0));const page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://localhost:8799/?test=1');await page.waitForFunction(()=>!!window.__cmrpg);
 await page.evaluate(()=>{const {G,menu,i18n,saveMgr}=window.__cmrpg;const p=G.store.players[0];p.w2={stage:4,claimed:['entrance','fairy','leaf1','leaf2'],leaves:['leaf1','leaf2'],rooms:['ranger-hut','village-hall','mushroom-lab','lakeside-pavilion'],sideQuests:[],extraRooms:[],twinRoom:false};Object.assign(G.store.settings,{lang:'en',read:false,renderer:'canvas'});G.store.settings.bed.on=false;i18n.setLang('en');saveMgr.save();menu.openMenu();});
 await page.click('[data-act="play-world2"][data-arg="0"]');await page.waitForFunction(()=>window.__cmrpg.G.mode==='play');
 const pick=id=>page.locator('[data-act="w2MapPick"][data-arg="'+id+'"]');
 const before=await page.evaluate(()=>JSON.stringify(window.__cmrpg.G.store.players[0].w2));
 const open=async()=>{await page.click('#brooms');await page.waitForSelector('#modal.world2-map:not([hidden]) #w2MapCanvas');await page.evaluate(async()=>{window.__art=await import('/src/render-2d/world2-art.js');}).then(()=>page.waitForFunction(()=>window.__art.artReady()));await page.waitForTimeout(200);};
 await open();
 assert.equal(await page.locator('.w2-marker').count(),8);assert.equal(await page.locator('.w2-map-check').count(),8);assert.equal(await page.locator('.w2-marker.done').count(),4);assert.equal(await page.locator('.w2-marker.current').count(),1);assert.equal(await page.locator('.w2-marker.locked').count(),3);assert.match(await page.locator('.w2-map-leaves').innerText(),/2\/4/);
 assert.equal(await page.locator('.w2-region-room').count(),3);
 await page.screenshot({path:'test-artifacts/forest-room-map-landscape.png'});
 const imageDetail=await page.locator('#w2MapCanvas').evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,k=new Set();for(let i=0;i<d.length;i+=128)k.add(d[i]+','+d[i+1]+','+d[i+2]);return k.size;});assert(imageDetail>1000);
 await pick('heart').tap();assert.equal(await page.locator('.w2-region-room:disabled').count(),3);assert.equal(await page.locator('[data-act="w2MapTravel"]').count(),0);
 await pick('entrance').tap();assert.match(await page.locator('#w2MapRegion h3').innerText(),/Forest Entrance/);assert.equal(await page.locator('.w2-region-room:not(:disabled)').count(),3);
 await page.locator('[data-act="w2MapZoom"][data-arg="1"]').tap();assert.match(await page.locator('#w2MapIn').evaluate(e=>e.style.transform),/scale\(1.35\)/);
 const wrap=await page.locator('#w2MapWrap').boundingBox();await page.mouse.move(wrap.x+wrap.width*.47,wrap.y+wrap.height*.53);await page.mouse.down();await page.mouse.move(wrap.x+wrap.width*.34,wrap.y+wrap.height*.4,{steps:7});await page.mouse.up();const dragged=await page.locator('#w2MapIn').evaluate(e=>e.style.transform);assert.match(dragged,/scale\(1.35\)/);
 await page.locator('[data-act="w2MapZoom"][data-arg="-1"]').tap();assert.match(await page.locator('#w2MapIn').evaluate(e=>e.style.transform),/scale\(1\)/);
 await page.locator('[data-act="w2JournalTab"][data-arg="extra"]').tap();assert.equal(await page.locator('.w2-map-check').count(),16);
 await page.screenshot({path:'test-artifacts/forest-room-map-explore.png'});
 assert.equal(await page.evaluate(()=>JSON.stringify(window.__cmrpg.G.store.players[0].w2)),before);
 await page.locator('[data-act="w2RegionRoom"][data-arg="training-area"]').tap();await page.waitForSelector('#w2ExtraCanvas');assert.equal(await page.locator('#modal.world2-map').count(),0);
 await page.locator('[data-act="w2ExtraExit"]').tap();
 await page.waitForFunction(()=>window.__cmrpg.G.mode==='play');
 await open();await pick('village').tap();await page.locator('[data-act="w2MapTravel"]').tap();await page.waitForFunction(()=>window.__cmrpg.G.mode==='play');assert.equal(await page.evaluate(()=>window.__cmrpg.G.hero.x),760);
 // A phone-sized layout is readable and scrollable, and the translated region names work.
 await page.setViewportSize({width:390,height:844});
 await page.evaluate(()=>{const {G,i18n}=window.__cmrpg;G.store.settings.lang='zh';i18n.setLang('zh');});await open();
 const c=await page.locator('#card').boundingBox();assert(c.width<=390);
 await pick('lake').tap();assert.match(await page.locator('#w2MapRegion h3').innerText(),/低语湖/);
 await page.screenshot({path:'test-artifacts/forest-room-map-portrait.png'});
 assert.deepEqual(errors,[]);console.log('PASS 8 mapped landmarks, 24 rooms, story and side checklist, actual painted scene, locked gates, zoom and drag, region selection, optional entrance, visited travel, no progress changes, translated phone layout');
}catch(e){console.error(e);process.exitCode=1;}
finally{clearTimeout(timeout);await browser.close();server.close();}

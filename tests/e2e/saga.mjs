import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {startServer} from '../../tools/serve.mjs';
import {mkdirSync} from 'node:fs';
const server=await startServer(8762),browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});
mkdirSync('test-artifacts',{recursive:true});
try{
 const ctx=await browser.newContext({viewport:{width:1200,height:800},hasTouch:true});
 await ctx.clock.setFixedTime(new Date(2026,11,22,15,0));
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://localhost:8762/?test=1');await page.waitForFunction(()=>!!window.__cmrpg);
 await page.evaluate(()=>{const {G,menu,i18n,saveMgr}=window.__cmrpg;G.store.players[0].w2={stage:4,claimed:['entrance','fairy','leaf1','leaf2'],leaves:['leaf1','leaf2'],rooms:['ranger-hut','village-hall','mushroom-lab','lakeside-pavilion'],sideQuests:[],extraRooms:[],twinRoom:false};Object.assign(G.store.settings,{lang:'en',read:false,renderer:'canvas'});G.store.settings.bed.on=false;i18n.setLang('en');saveMgr.save();menu.openMenu();});
 await page.click('[data-act="play-world2"][data-arg="0"]');await page.waitForFunction(()=>window.__cmrpg.G.mode==='play');
 await page.click('#brooms');await page.click('[data-act="w2Saga"]');await page.waitForSelector('#sagaBook');
 assert.equal(await page.locator('.saga-tile').count(),10);assert.equal(await page.locator('.saga-tile:disabled').count(),9);
 await page.screenshot({path:'test-artifacts/saga-chapters.png'});
 await page.click('[data-act="sagaInfo"][data-arg="0"]');await page.waitForSelector('#sagaPreview');
 await page.click('[data-act="sagaStart"]');await page.waitForSelector('#sagaArena');await page.waitForTimeout(600);
 assert.match(await page.locator('.saga-meter.mp span').innerText(),/MP 100\/100/);
 assert.equal(await page.locator('[data-skill]').count(),4);
 await page.screenshot({path:'test-artifacts/saga-action.png'});
 const box=await page.locator('.saga-stick').boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width*.9,box.y+box.height*.5);await page.waitForTimeout(700);await page.mouse.up();
 await page.locator('[data-skill="2"]').tap();
 await page.waitForFunction(()=>document.querySelector('.saga-key-2 em')?.textContent!=='',{},{timeout:3000});
 assert.match(await page.locator('.saga-key-2 em').innerText(),/^[0-9]/);
 const mana=await page.locator('.saga-meter.mp span').innerText();assert(!mana.includes('100/100'),mana);
 await page.screenshot({path:'test-artifacts/saga-action-skill.png'});
 await page.click('[data-act="sagaExit"]');await page.waitForSelector('#sagaBook');
 await page.click('[data-act="sagaBack"]');await page.waitForSelector('#w2Journal');
 await page.click('[data-act="w2Saga"]');
 // Test sleep interrupts the action and does not award chapter progress.
 await page.click('[data-act="sagaInfo"][data-arg="0"]');await page.click('[data-act="sagaStart"]');
 await page.evaluate(()=>{window.__cmrpg.G.playing=false;window.__cmrpg.bedtime.bedTick(()=>{});});
 await page.waitForTimeout(250);assert.equal(await page.evaluate(()=>window.__cmrpg.G.store.players[0].saga?.cleared||0),0);
 assert.deepEqual(errors,[]);console.log('PASS browser: 10 chapter tiles and locks, chapter preview, game canvas, joystick, four attack controls, MP consumption and cooldown, exit back to existing map, no accidental progress');
}catch(e){console.error(e);process.exitCode=1}finally{await browser.close();server.close();}

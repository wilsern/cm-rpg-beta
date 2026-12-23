import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {enterRealm} from './saga-enter.mjs';
import {startServer} from '../../tools/serve.mjs';
import {mkdirSync} from 'node:fs';
const server=await startServer(8766),browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});
mkdirSync('test-artifacts',{recursive:true});
try{
 const ctx=await browser.newContext({viewport:{width:1200,height:800},hasTouch:true});await ctx.clock.setFixedTime(new Date(2026,11,22,15,0));const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://localhost:8766/?test=1');await page.waitForFunction(()=>!!window.__cmrpg);
 await page.evaluate(()=>{const {G,menu,i18n,saveMgr}=window.__cmrpg;G.store.players[0].char='coco';G.store.players[0].w2={stage:4,claimed:['entrance','fairy','leaf1','leaf2'],leaves:['leaf1','leaf2'],rooms:['ranger-hut','village-hall','mushroom-lab','lakeside-pavilion'],sideQuests:[],extraRooms:[],twinRoom:false};Object.assign(G.store.settings,{lang:'en',read:false,renderer:'canvas'});G.store.settings.bed.on=false;i18n.setLang('en');saveMgr.save();menu.openMenu();});
 await page.click('[data-act="play-world2"][data-arg="0"]');await page.waitForFunction(()=>window.__cmrpg.G.mode==='play');await page.click('#brooms');await page.click('[data-act="w2Saga"]');await page.click('[data-act="sagaInfo"][data-arg="0"]');await enterRealm(page);await page.waitForSelector('#sagaCanvas');
 // Follow the actual path toward Fern Glade, using movement only.
 await page.keyboard.down('d');await page.keyboard.down('w');await page.waitForFunction(()=>Number(document.querySelector('#sagaCanvas').dataset.monsters)>=2,{},{timeout:12000});await page.keyboard.up('d');await page.keyboard.up('w');
 await page.waitForFunction(()=>Number(document.querySelector('#sagaCanvas').dataset.movingMonsters)>0);
 assert.equal(await page.locator('#sagaCanvas').getAttribute('data-wave'),'1');await page.screenshot({path:'test-artifacts/monster-wave-1.png'});
 // A real cast should defeat nearby monsters; the next wave arrives before
 // the previous 15-second scheduled spawn point.
 await page.locator('[data-skill="3"]').tap();await page.keyboard.down(' ');await page.waitForFunction(()=>Number(document.querySelector('#sagaCanvas').dataset.wave)>=2,{},{timeout:12000});await page.keyboard.up(' ');
 const state=await page.locator('#sagaCanvas').evaluate(c=>({wave:+c.dataset.wave,count:+c.dataset.monsters,time:+c.dataset.journey}));
 assert(state.wave>=2&&state.count>=1&&state.count<=2&&state.time<15,JSON.stringify(state));
 await page.screenshot({path:'test-artifacts/monster-wave-2.png'});
 await page.locator('.saga-minimap').tap();const before=await page.locator('#sagaCanvas').getAttribute('data-wave');await page.waitForTimeout(1100);assert.equal(await page.locator('#sagaCanvas').getAttribute('data-wave'),before);
 await page.locator('.saga-map-close').tap();await page.click('[data-act="sagaExit"]');assert.deepEqual(errors,[]);
 console.log('PASS browser: real movement to camp, two live moving monsters, actual skill and attack, wave 2 before 15 seconds, pause and exit',state);
}catch(e){console.error(e);process.exitCode=1;}finally{await browser.close();server.close();}

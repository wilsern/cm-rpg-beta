import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {startServer} from '../../tools/serve.mjs';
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
 await page.click('[data-act="sagaStart"]');await page.waitForSelector('#sagaArena');assert.match(await page.locator('#sagaJourneyTime').innerText(),/0:00\/15:00/);
 assert.deepEqual(errors,[]);console.log('PASS illustrated optional Chapter 2 story, narration, scene navigation, locked ending, skip without save changes, gameplay starts normally');
}finally{await browser.close();server.close();}

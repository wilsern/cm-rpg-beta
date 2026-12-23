// The beta test switch in the Parent Panel: opens finished chapters, saves nothing, and does nothing in the live game.
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {chromium} from 'playwright-core';
import {startServer} from '../../tools/serve.mjs';
import {enterRealm} from './saga-enter.mjs';
mkdirSync('test-artifacts',{recursive:true});
const server=await startServer(8793),browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']}),errors=[];
const W2={stage:4,claimed:['entrance','fairy','leaf1','leaf2'],leaves:['leaf1','leaf2'],rooms:['ranger-hut'],sideQuests:[],extraRooms:[],twinRoom:false};
async function open(live=false){
 const ctx=await browser.newContext({viewport:{width:1200,height:800},hasTouch:true,serviceWorkers:'block'});await ctx.clock.setFixedTime(new Date(2026,11,23,15,0));const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
 if(live)await page.route('**/build-info.js*',async r=>{const f=await r.fetch(),t=await f.text();assert(t.includes('betaDirectWorld2: true'));await r.fulfill({response:f,body:t.replace('betaDirectWorld2: true','betaDirectWorld2: false')});});
 // One finished trial comes quickly, and the guardian is freed when the test asks for it.
 await page.route('**/src/saga/engine.js',async r=>{const f=await r.fetch();let t=await f.text();const mark='export function step(s,dt,';assert(t.includes(mark));t=t.replace(mark,'export function step(s,dt,...rest){realStep(s,dt,...rest);if(window.__trial){window.__trial=false;s.expedition.camps[0].done++;s.expedition.revision++;}if(window.__win){window.__win=false;s.phase="won";}}\nfunction realStep(s,dt,');await r.fulfill({response:f,body:t});});
 await page.goto('http://localhost:8793/?test=1');await page.waitForFunction(()=>!!window.__cmrpg);
 await page.evaluate(({W2,live})=>{const {G,menu,i18n,saveMgr}=window.__cmrpg,q=G.store.players[0];q.char='luna';q.gold=50;q.saga={cleared:2,journey:{chapter:2,char:'luna',trials:[3,1,0]}};q.w2=W2;q.isl={step:8,claimed:['arrive','elder','frag1','frag2','frag3','cave','guardian','home','charm'],seen:[],shells:[],talked:[],gates:[]};if(live){q.area='world2';G.store.settings.openChapters=true;}Object.assign(G.store.settings,{lang:'en',read:false,renderer:'canvas'});G.store.settings.bed.on=false;i18n.setLang('en');saveMgr.save();menu.openMenu();},{W2,live});
 return page;
}
const progress=p=>p.evaluate(()=>{const q=window.__cmrpg.G.store.players[0];return JSON.stringify([q.saga,q.gold,q.xp,q.lvl]);});
const locked=p=>p.locator('.saga-tile:disabled').count();
const book=async(p,beta=true)=>{await p.click(beta?'[data-act="play-world2"][data-arg="0"]':'[data-act="play"][data-arg="0"]');await p.waitForFunction(()=>window.__cmrpg.G.mode==='play');await p.click('#brooms');await p.click('[data-act="w2Saga"]');await p.waitForSelector('#sagaBook');};
const leave=async p=>{await p.click('[data-act="sagaBack"]');await p.evaluate(()=>window.__cmrpg.menu.openMenu());};
try{
 const p=await open();const before=await progress(p);
 await book(p);assert.equal(await locked(p),7,'normal: only chapters 1 to 3');await leave(p);
 // The parent turns it on, behind the PIN.
 await p.click('[data-act="play-world2"][data-arg="0"]');await p.waitForFunction(()=>window.__cmrpg.G.mode==='play');await p.click('#bset');await p.fill('#pinIn','1234');await p.click('[data-act="pin-set1"]');await p.fill('#pinIn','1234');await p.click('[data-act="pin-set2"]');
 const box=p.locator('[data-change="openChapters"]');await box.scrollIntoViewIfNeeded();assert.equal(await box.isChecked(),false);await box.check();assert(await p.evaluate(()=>window.__cmrpg.G.store.settings.openChapters===true));await p.screenshot({path:'test-artifacts/test-switch-panel.png'});await p.click('.pp [data-act="close"]');
 await p.evaluate(()=>window.__cmrpg.menu.openMenu());await book(p);assert.equal(await locked(p),2,'chapters 9 and 10 stay closed');assert.equal(await p.locator('.saga-tile.test').count(),5);assert.match(await p.locator('.saga-note').innerText(),/Test play is on/);await p.screenshot({path:'test-artifacts/test-switch-book.png'});
 // Chapter 8 opens with its story; a finished trial is kept for the next visit, but not in the save.
 await p.click('[data-act="sagaInfo"][data-arg="7"]');assert.match(await p.locator('#sagaIntro').innerText(),/Test play — no rewards/);await p.click('[data-act="sagaStart"]');await p.waitForSelector('#sagaStoryPanel');await p.click('[data-act="sagaStoryGo"]');await p.waitForSelector('#sagaArena');
 await p.evaluate(()=>{window.__trial=true;});await p.waitForFunction(()=>/1\/15/.test(document.getElementById('sagaJourneyTime').textContent));await p.waitForTimeout(300);await p.click('[data-act="sagaExit"]');await p.click('[data-act="sagaInfo"][data-arg="7"]');assert.match(await p.locator('[data-act="sagaStart"]').innerText(),/Resume/);await enterRealm(p);await p.waitForFunction(()=>/1\/15/.test(document.getElementById('sagaJourneyTime').textContent));assert.equal(await progress(p),before);
 await p.evaluate(()=>{window.__win=true;});await p.waitForSelector('#sagaResult');assert.match(await p.locator('#sagaResult').innerText(),/Nothing was saved/);assert.equal(await p.locator('#sagaEnding').count(),1);assert.equal(await progress(p),before,'no gold, XP or unlock');
 // The real journey is still there and still saves.
 await p.click('[data-act="sagaList"]');await p.click('[data-act="sagaInfo"][data-arg="2"]');assert.match(await p.locator('[data-act="sagaStart"]').innerText(),/Resume/);await enterRealm(p);await p.waitForFunction(()=>/4\/15/.test(document.getElementById('sagaJourneyTime').textContent));await p.evaluate(()=>{window.__trial=true;});await p.waitForFunction(()=>window.__cmrpg.G.store.players[0].saga.journey.trials[0]===4);await p.click('[data-act="sagaExit"]');
 // Off again: closed again.
 await p.evaluate(()=>{window.__cmrpg.G.store.settings.openChapters=false;});await leave(p);await book(p);assert.equal(await locked(p),7);
 // The live game: no switch in the panel, and even a save that carries the setting opens nothing.
 const l=await open(true);await book(l,false);assert.equal(await locked(l),7);assert.equal(await l.locator('.saga-tile.test').count(),0);await l.click('[data-act="sagaBack"]');await l.evaluate(()=>document.querySelector('[data-act="close"]')?.click());await l.evaluate(()=>window.__cmrpg.menu.openMenu());await l.click('[data-act="play"][data-arg="0"]');await l.click('#bset');await l.fill('#pinIn','1234');await l.click('[data-act="pin-set1"]');await l.fill('#pinIn','1234');await l.click('[data-act="pin-set2"]');await l.waitForSelector('.pp');assert.equal(await l.locator('[data-change="openChapters"]').count(),0);
 assert.deepEqual(errors,[]);console.log('PASS test switch: opens finished chapters behind the PIN, chapters 9 and 10 stay closed, test trials kept until closing, nothing saved or paid, real journey untouched, off closes again, live game ignores it');
}finally{await browser.close();server.closeAllConnections?.();server.close();}

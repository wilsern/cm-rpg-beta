// World Map in the browser: signs, locks, moving and zooming the map, travelling with the existing rules, saves unchanged.
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {chromium} from 'playwright-core';
import {startServer} from '../../tools/serve.mjs';
mkdirSync('test-artifacts',{recursive:true});
const server=await startServer(8794),browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']}),errors=[];
const DONE={step:8,claimed:['arrive','elder','frag1','frag2','frag3','cave','guardian','home','charm'],seen:[],shells:[],talked:[],gates:[]};
async function open({live=false,stage=1,isl=null,area='forest',lang='en',size={width:1200,height:720}}={}){
 const ctx=await browser.newContext({viewport:size,hasTouch:true,serviceWorkers:'block'});await ctx.clock.setFixedTime(new Date(2026,11,23,15,0));const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
 if(live)await p.route('**/build-info.js*',async r=>{const f=await r.fetch();await r.fulfill({response:f,body:(await f.text()).replace('betaDirectWorld2: true','betaDirectWorld2: false')});});
 await p.goto('http://localhost:8794/?test=1');await p.waitForFunction(()=>!!window.__cmrpg);
 await p.evaluate(({stage,isl,area,lang})=>{const {G,menu,i18n,saveMgr}=window.__cmrpg,q=G.store.players[0];Object.assign(q,{char:'mimi',stage,area,gold:77,saga:{cleared:2,journey:{chapter:2,char:'mimi',trials:[3,1,0]}}});if(isl)q.isl=isl;q.w2={stage:4,claimed:['entrance','fairy','leaf1','leaf2'],leaves:['leaf1','leaf2'],rooms:['ranger-hut'],sideQuests:[],extraRooms:[],twinRoom:false};Object.assign(G.store.settings,{lang,read:false,renderer:'canvas'});G.store.settings.bed.on=false;i18n.setLang(lang);saveMgr.save();menu.openMenu();},{stage,isl,area,lang});
 await p.click('[data-act="worldMap"][data-arg="0"]');await p.waitForSelector('#worldMap');await p.waitForFunction(()=>document.querySelector('.wm-art').complete&&document.querySelector('.wm-art').naturalWidth>0);return p;
}
const saved=p=>p.evaluate(()=>{const q=window.__cmrpg.G.store.players[0];return JSON.stringify([q.saga,q.w2,q.isl,q.gold,q.xp,q.lvl,q.stage]);});
const where=p=>p.evaluate(()=>[window.__cmrpg.G.mode,window.__cmrpg.G.area,window.__cmrpg.G.store.players[0].area]);
const stage=p=>p.evaluate(()=>{const m=new DOMMatrix(getComputedStyle(document.querySelector('.wm-stage')).transform);return {x:m.e,y:m.f,k:m.a};});
const sign=(p,id)=>p.locator(`.wm-world[data-arg="${id}"]`);
const again=async p=>{await p.evaluate(()=>window.__cmrpg.menu.openMenu());await p.click('[data-act="worldMap"][data-arg="0"]');await p.waitForSelector('#worldMap');};
try{
 const p=await open(),before=await saved(p);
 // World 3 is open from the start. This child is only in chapter 2 of the Guardian Saga.
 assert.match(await sign(p,'desert').getAttribute('class'),/open/);
 assert.equal(await p.locator('.wm-title').innerText(),'Twin Adventures World Map');assert.equal(await p.locator('.wm-world').count(),5);assert.equal(await p.locator('.wm-world .wm-lock').count(),2);assert.match(await p.locator('.wm-ahead').innerText(),/More Worlds Ahead/);
 for(const id of ['frozen','celestial'])assert.match(await sign(p,id).getAttribute('class'),/soon/);
 // The map always covers the screen.
 const covers=async q=>{const s=await stage(q),v=q.viewportSize();assert(s.x<=.5&&s.y<=.5&&s.x+1672*s.k>=v.width-.5&&s.y+941*s.k>=v.height-.5,JSON.stringify(s));return s;};await covers(p);await p.screenshot({path:'test-artifacts/world-map.png'});
 // The hidden forest is not drawn behind the map.
 const draws=await p.evaluate(async()=>{let n=0;const proto=CanvasRenderingContext2D.prototype,old=proto.drawImage;proto.drawImage=function(...a){n++;return old.apply(this,a);};try{await new Promise(r=>setTimeout(r,300));return n;}finally{proto.drawImage=old;}});assert.equal(draws,0,'hidden drawing behind the map');
 // Worlds 4 and 5: a friendly message, no Enter button, and the action behind the button refuses too.
 for(const id of ['frozen','celestial']){while(await p.evaluate(id=>!document.querySelector(`.wm-world[data-arg="${id}"]`).classList.contains('picked'),id))await p.click('[data-act="wmStep"][data-arg="1"]');await p.waitForTimeout(650);assert.match(await p.locator('#wmInfo').innerText(),/Coming Soon/);assert.equal(await p.locator('[data-act="wmEnter"]').count(),0);await covers(p);
  await p.evaluate(id=>{for(const a of ['forest','world2',id]){const b=document.createElement('button');b.dataset.act='wmEnter';b.dataset.arg=id+','+a;document.getElementById('worldMap').append(b);b.click();b.remove();}},id);assert.equal((await where(p))[0],'modal');assert.equal(await p.locator('#worldMap').count(),1);}
 await p.click('[data-act="wmStep"][data-arg="1"]');assert.match(await p.locator('#wmInfo').innerText(),/More Worlds Ahead/);await p.click('[data-act="wmStep"][data-arg="1"]');assert.match(await p.locator('#wmInfo').innerText(),/More Worlds Ahead/);await p.waitForTimeout(650);await covers(p);await p.screenshot({path:'test-artifacts/world-map-ahead.png'});
 // Zoom buttons and limits.
 const z0=await stage(p);for(let i=0;i<6;i++)await p.click('[data-act="wmZoom"][data-arg="1"]');await p.waitForTimeout(650);const z1=await stage(p);assert(z1.k>z0.k);for(let i=0;i<9;i++)await p.click('[data-act="wmZoom"][data-arg="-1"]');await p.waitForTimeout(650);const z2=await covers(p);assert(Math.abs(z2.k-Math.max(1200/1672,720/941))<.002,'cannot zoom out past the picture');
 // Pinch: two fingers make it bigger around the middle of the fingers.
 const cdp=await p.context().newCDPSession(p),touch=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id}))});
 await touch('touchStart',[[560,400],[640,400]]);for(let i=1;i<=8;i++)await touch('touchMove',[[560-i*15,400],[640+i*15,400]]);await touch('touchEnd',[]);const z3=await covers(p);assert(z3.k>z2.k*1.5,'pinch zooms in '+z3.k);
 // One finger drags; a drag that ends on a sign does not choose it.
 await p.evaluate(()=>document.querySelectorAll('.picked').forEach(e=>e.classList.remove('picked')));await touch('touchStart',[[700,420]]);for(let i=1;i<=8;i++)await touch('touchMove',[[700-i*25,420]]);await touch('touchEnd',[]);const z4=await covers(p);assert(z4.x<z3.x-60,'drag moves the map');assert.equal(await p.locator('.wm-world.picked').count(),0);
 // World 1: the kingdom is open, the island needs the first boss.
 await again(p);await sign(p,'kingdom').tap();await p.waitForTimeout(650);assert.match(await p.locator('#wmInfo').innerText(),/Beat the first boss/);assert.equal(await p.locator('[data-act="wmEnter"]').count(),1);await p.locator('[data-act="wmEnter"]').tap();await p.waitForFunction(()=>window.__cmrpg.G.mode==='play');assert.deepEqual(await where(p),['play','forest','forest']);assert.equal(await p.locator('#worldMap').count(),0);assert.equal(await saved(p),before);
 // World 2 and the Guardian Saga, with all chapter progress; then back to world 1 and to world 2 again.
 for(const [id,area] of [['forest','world2'],['kingdom','forest'],['forest','world2']]){await again(p);await sign(p,id).tap();await p.waitForTimeout(650);await p.locator('[data-act="wmEnter"]').first().tap();await p.waitForFunction(()=>window.__cmrpg.G.mode==='play');assert.deepEqual(await where(p),['play',area,area]);assert.equal(await saved(p),before);}
 await p.click('#brooms');await p.click('[data-act="w2Saga"]');assert.match(await p.locator('.saga-heading b').innerText(),/2\/10/);await p.click('[data-act="sagaInfo"][data-arg="2"]');assert.match(await p.locator('[data-act="sagaStart"]').innerText(),/Resume/);
 // Back goes to the hero screen.
 await again(p);await p.click('[data-act="wmBack"]');await p.waitForSelector('.pick');assert.equal(await p.locator('#worldMap').count(),0);
 // Bedtime: the map closes and no world opens.
 await p.click('[data-act="worldMap"][data-arg="0"]');await sign(p,'kingdom').tap();await p.waitForTimeout(650);await p.evaluate(()=>{const {G}=window.__cmrpg;Object.assign(G.store.settings.bed,{on:true,school:'19:00',weekend:'19:00',wake:'18:00'});window.__cmrpg.bedtime.bedTick(()=>{});});
 if(await p.locator('[data-act="wmEnter"]').count())await p.locator('[data-act="wmEnter"]').first().click();assert.notEqual((await where(p))[0],'play','no playing at bedtime');await p.context().close();
 // Stage 2: Paradise Island opens from the same sign.
 const i=await open({stage:2});await sign(i,'kingdom').tap();await i.waitForTimeout(650);assert.equal(await i.locator('[data-act="wmEnter"]').count(),2);await i.locator('[data-act="wmEnter"].second').tap();await i.waitForFunction(()=>window.__cmrpg.G.mode==='play');assert.equal((await where(i))[1],'island');await i.context().close();
 // The live game: world 2 stays closed until the Paradise Island mission is complete.
 const l=await open({live:true,stage:3});assert.match(await sign(l,'desert').getAttribute('class'),/open/);assert.match(await sign(l,'forest').getAttribute('class'),/locked/);assert.equal(await l.locator('.wm-world .wm-lock').count(),3);await sign(l,'forest').tap();await l.waitForTimeout(650);assert.match(await l.locator('#wmInfo').innerText(),/Paradise Island mission/);assert.equal(await l.locator('[data-act="wmEnter"]').count(),0);
 await l.evaluate(()=>{const b=document.createElement('button');b.dataset.act='wmEnter';b.dataset.arg='forest,world2';document.getElementById('worldMap').append(b);b.click();b.remove();});assert.equal((await where(l))[0],'modal');await l.context().close();
 const f=await open({live:true,stage:3,isl:DONE});assert.match(await sign(f,'forest').getAttribute('class'),/open/);await sign(f,'forest').tap();await f.waitForTimeout(650);await f.locator('[data-act="wmEnter"]').tap();await f.waitForFunction(()=>window.__cmrpg.G.mode==='play');assert.equal((await where(f))[1],'world2');await f.context().close();
 // Other languages and screen sizes: everything stays on the screen.
 for(const [lang,size,title] of [['zh',{width:1334,height:800},/世界地图/],['ms',{width:800,height:360},/Peta Dunia/],['en',{width:800,height:1200},/World Map/]]){const q=await open({lang,size,stage:2});assert.match(await q.locator('.wm-title').innerText(),title);await covers(q);await q.click('[data-act="wmStep"][data-arg="1"]');await q.waitForTimeout(650);for(const s of ['.wm-title','.wm-back','.wm-zoom','.wm-side.left','.wm-side.right','#wmInfo']){const b=await q.locator(s).boundingBox();assert(b.x>=0&&b.y>=0&&b.x+b.width<=size.width+1&&b.y+b.height<=size.height+1,s+' '+lang+JSON.stringify(b));}const t=await q.locator('.wm-title').boundingBox(),z=await q.locator('.wm-zoom').boundingBox();assert(t.x+t.width<=z.x,'title clear of zoom');assert(t.height<size.height*.24,'title is not too big '+t.height);await q.screenshot({path:`test-artifacts/world-map-${lang}-${size.width}.png`});await q.context().close();}
 assert.deepEqual(errors,[]);console.log('PASS world map: five signs, world 3 open for everybody, locks and messages for worlds 4 and 5, buttons and actions refuse them, step, zoom, pinch and drag, worlds 1 and 2 and Paradise Island by the existing rules, progress unchanged, Back, bedtime, live rule for world 2, three languages and screen sizes');
}finally{await browser.close();server.closeAllConnections?.();server.close();}

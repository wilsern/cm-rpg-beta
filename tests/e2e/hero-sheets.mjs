// The Blender heroes in World 2: they load, play in Guardian Saga, forest and rooms, and the painted heroes stay when files are missing.
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {chromium} from 'playwright-core';
import {enterRealm} from './saga-enter.mjs';
import {startServer} from '../../tools/serve.mjs';
mkdirSync('test-artifacts',{recursive:true});
const server=await startServer(8762),browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});
const errors=[];
async function open(char,block=false){
 const ctx=await browser.newContext({viewport:{width:1200,height:800},hasTouch:true,serviceWorkers:'block'});await ctx.clock.setFixedTime(new Date(2026,11,22,15,0));const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
 if(block)await page.route('**/animated/*attack2-back.webp',r=>r.fulfill({status:404,body:''}));
 await page.addInitScript(()=>{const d=CanvasRenderingContext2D.prototype.drawImage;window.__sheets={};CanvasRenderingContext2D.prototype.drawImage=function(i,...a){const m=/animated\/(.+)\.webp/.exec(i?.src||'');if(m)(window.__sheets[m[1]]??=new Set()).add(a[0]/160);return d.call(this,i,...a);};});
 await page.goto('http://localhost:8762/?test=1');await page.waitForFunction(()=>!!window.__cmrpg);
 await page.evaluate(char=>{const {G,menu,i18n,saveMgr}=window.__cmrpg,p=G.store.players[0];p.char=char;p.saga={cleared:3};p.w2={stage:4,claimed:['entrance','fairy','leaf1','leaf2'],leaves:['leaf1','leaf2'],rooms:['ranger-hut','village-hall','mushroom-lab','lakeside-pavilion'],sideQuests:[],extraRooms:[],twinRoom:false};Object.assign(G.store.settings,{lang:'en',read:false,renderer:'canvas'});G.store.settings.bed.on=false;i18n.setLang('en');saveMgr.save();menu.openMenu();},char);
 await page.click('[data-act="play-world2"][data-arg="0"]');await page.waitForFunction(()=>window.__cmrpg.G.mode==='play');return page;
}
const ready=(p,c)=>p.evaluate(async c=>(await import('/src/render-2d/hero-animation.js')).heroSheetsReady(c),c);
const shown=(p,re)=>p.waitForFunction(re=>Object.entries(window.__sheets).some(([k,f])=>new RegExp(re).test(k)&&f.size>0),re,{timeout:4000}).then(()=>true,()=>false);
try{
 for(const char of ['luna','mimi','coco']){
  const p=await open(char);for(let i=0;i<60&&!await ready(p,char);i++)await p.waitForTimeout(150);assert(await ready(p,char),char+' sheets load');
  await p.keyboard.down('d');assert(await shown(p,`^${char}-run-(sider|front45|back45)`),char+' runs in the forest');await p.waitForTimeout(500);await p.keyboard.up('d');
  const frames=await p.evaluate(()=>Math.max(...Object.values(window.__sheets).map(s=>s.size)));assert(frames>=4,'the run really moves: '+frames);assert(await shown(p,`^${char}-idle-`));
  await p.click('#brooms');await p.click('[data-act="w2Saga"]');await p.click('[data-act="sagaInfo"][data-arg="3"]');await enterRealm(p);await p.waitForSelector('#sagaArena');await p.waitForTimeout(300);
  for(const k of [0,1,2]){await p.locator(`[data-skill="${k}"]`).tap();assert(await shown(p,`^${char}-attack${k}-`),`${char} move ${k}`);await p.waitForTimeout(700);}
  await p.screenshot({path:`test-artifacts/hero-sheets-${char}.png`});
  // Only this hero's files were fetched.
  assert((await p.evaluate(()=>performance.getEntriesByType('resource').map(e=>e.name).filter(n=>n.includes('/animated/')))).every(n=>n.includes(`/${char}-`)),'only the played hero is loaded');
  await p.context().close();
 }
 const q=await open('luna',true);await q.keyboard.down('d');await q.waitForTimeout(1500);await q.keyboard.up('d');assert.equal(await ready(q,'luna'),false);assert.equal(await q.evaluate(()=>Object.keys(window.__sheets).length),0,'one missing file: the painted hero stays for every move');
 assert.deepEqual(errors,[]);console.log('PASS hero sheets in World 2: three heroes run and stand in the forest, attack and use skills in Guardian Saga, only the played hero is loaded, painted heroes stay when a file is missing');
}finally{await browser.close();server.closeAllConnections?.();await new Promise(r=>server.close(r));}

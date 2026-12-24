// Story pages and the ending must fit a tablet held sideways: no scrolling, every button on the screen, in all languages.
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {chromium} from 'playwright-core';
import {startServer} from '../../tools/serve.mjs';
mkdirSync('test-artifacts',{recursive:true});
const server=await startServer(8803),browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']}),errors=[];
const fits=async(p,what)=>{const r=await p.evaluate(()=>{const c=document.getElementById('card'),low=[...c.querySelectorAll('button')].map(b=>b.getBoundingClientRect()).filter(b=>b.bottom>innerHeight||b.right>innerWidth).length,cv=c.querySelector('canvas').getBoundingClientRect();return {over:c.scrollHeight-c.clientHeight,wide:c.scrollWidth-c.clientWidth,low,cv:[Math.round(cv.width),Math.round(cv.height)]};});assert(r.over<=1&&r.wide<=1&&r.low===0,what+' '+JSON.stringify(r));assert(r.cv[1]>=150,what+' picture too small '+r.cv);};
try{
 // Every tablet has its own letters: the last two sizes use letters that are about 8% wider than here.
 for(const size of [{width:1200,height:800},{width:1200,height:640},{width:1200,height:720,wide:true},{width:960,height:560,wide:true}])for(const lang of ['zh','ms','en']){
  const ctx=await browser.newContext({viewport:{width:size.width,height:size.height},serviceWorkers:'block'});await ctx.clock.setFixedTime(new Date(2026,11,23,15,0));const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/src/saga/engine.js',async r=>{const f=await r.fetch();let t=await f.text();const mark='export function step(s,dt,';assert(t.includes(mark));t=t.replace(mark,'export function step(s,dt,...rest){realStep(s,dt,...rest);s.phase="won";}\nfunction realStep(s,dt,');await r.fulfill({response:f,body:t});});
  await p.goto('http://localhost:8803/?test=1');await p.waitForFunction(()=>!!window.__cmrpg);
  await p.evaluate(lang=>{const {G,menu,i18n}=window.__cmrpg,q=G.store.players[0];q.saga={cleared:10};q.w2={stage:4,claimed:['entrance','fairy','leaf1','leaf2'],leaves:['leaf1','leaf2'],rooms:['ranger-hut'],sideQuests:[],extraRooms:[],twinRoom:false};Object.assign(G.store.settings,{lang,read:false,renderer:'canvas'});G.store.settings.bed.on=false;i18n.setLang(lang);menu.openMenu();},lang);if(size.wide)await p.addStyleTag({content:'#card,#card *{letter-spacing:.04em!important}'});
  await p.click('[data-act="play-world2"][data-arg="0"]');await p.click('#brooms');await p.click('[data-act="w2Saga"]');
  for(let i=1;i<10;i++){const at=`${size.width}x${size.height} ${lang} chapter ${i+1}`;await p.click(`[data-act="sagaInfo"][data-arg="${i}"]`);await p.click('[data-act="sagaStory"]');for(let n=1;;n++){await fits(p,at+' page '+n);if(i===8&&n===6)await p.screenshot({path:`test-artifacts/story-fits-${size.height}-${lang}.png`});if(!await p.locator('[data-act="sagaStoryPage"][data-arg="1"]').count())break;await p.click('[data-act="sagaStoryPage"][data-arg="1"]');}
   await p.click('[data-act="sagaStoryClose"]');await p.click('[data-act="sagaStart"]');await p.waitForSelector('#sagaEnding');await fits(p,at+' ending');if(i===9)await p.screenshot({path:`test-artifacts/ending-fits-${size.height}-${lang}.png`});await p.click('[data-act="sagaList"]');}
  await ctx.close();}
 assert.deepEqual(errors,[]);console.log('PASS story pages and endings of chapters 2 to 10 fit four screen sizes in three languages, also with wider letters, all buttons visible');
}catch(e){const p=browser.contexts().at(-1)?.pages().at(-1);console.error('What was on the screen:',await p?.evaluate(()=>({mode:window.__cmrpg?.G.mode,area:window.__cmrpg?.G.area,hidden:document.hidden,buttons:[...document.querySelectorAll('#card button')].map(b=>b.dataset.act+' '+(b.dataset.arg||'')),card:document.getElementById('card')?.innerText.slice(0,240)})).catch(String),errors);await p?.screenshot({path:'test-artifacts/story-fits-failed.png'}).catch(()=>{});throw e;
}finally{await browser.close();server.close();}

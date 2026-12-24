import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdirSync,readFileSync} from 'node:fs';
mkdirSync('test-artifacts',{recursive:true});
// What the joining child sees and feels, with two real browsers and a real connection: everything moves in every drawn
// picture, skills start at once, short Wi-Fi gaps do not disturb, and the other child may read the map meanwhile.
import {enterRealm} from './saga-enter.mjs';
import {startServer} from '../../tools/serve.mjs';
const server=await startServer(8806);
const peer=spawn(process.execPath,['--input-type=module','-e',"import {PeerServer} from 'peer'; PeerServer({port:9127,host:'127.0.0.1',path:'/'},()=>console.log('PEER_READY'));"],{stdio:['ignore','pipe','inherit']});
const peerExit=once(peer,'exit');
const browsers=[],errors=[];
try{
 await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(new Error('PeerServer start timeout')),10000);let buf='';peer.stdout.on('data',d=>{buf+=d;if(buf.includes('PEER_READY')){clearTimeout(timeout);resolve();}});peer.once('error',e=>{clearTimeout(timeout);reject(e);});peer.once('exit',code=>{clearTimeout(timeout);reject(new Error('PeerServer exited '+code));});});
 // A browser each, as two tablets have; the test reads every picture that is drawn and the run itself.
 async function tablet(char,role){
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});browsers.push(browser);
  const ctx=await browser.newContext({viewport:{width:1000,height:640},hasTouch:true,serviceWorkers:'block'});await ctx.clock.setFixedTime(new Date(2026,11,22,15,0));const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
  const patch=(file,from,to)=>page.route('**/src/saga/'+file,async r=>{const t=readFileSync('src/saga/'+file,'utf8');assert(t.includes(from),file);await r.fulfill({body:t.replace(from,()=>to),contentType:'text/javascript'});});
  await patch('art.js','export function drawRun(c,s,g=null,route=[]){',"export function drawRun(c,s,g=null,route=[]){(window.__drawn||=[]).push({now:document.timeline.currentTime,x:s.hero.x,y:s.hero.y,k:s.hero.motion?.kind,e:s.hero.motion?.elapsed,p:s.partner&&{x:s.partner.x,y:s.partner.y},b:s.bolts.map(b=>({x:b.x,y:b.y,vx:b.vx,vy:b.vy})),f:s.fx.map(f=>({k:f.kind,x:f.x,y:f.y,t:f.t}))});if(window.__drawn.length>900)window.__drawn.shift();");
  await patch('ui.js','active={s,p,testRun};','active={s,p,testRun};window.__run=s;');
  await page.goto('http://localhost:8806/?test=1');await page.waitForFunction(()=>!!window.__cmrpg);
  await page.evaluate(({char,role})=>{const {G,menu,i18n,saveMgr,session}=window.__cmrpg;const p=G.store.players[0];p.char=char;p.saga={cleared:5};p.w2={stage:4,claimed:['entrance','fairy','leaf1','leaf2'],leaves:['leaf1','leaf2'],rooms:['ranger-hut','village-hall','mushroom-lab','lakeside-pavilion'],sideQuests:[],extraRooms:[],twinRoom:false};Object.assign(G.store.settings,{lang:'en',read:false,renderer:'canvas',family:'CMRPGTWN',peer:'localhost:9127/'});G.store.settings.bed.on=false;i18n.setLang('en');saveMgr.save();menu.openMenu();session.startNet(role);},{char,role});
  return page;
 }
 async function enter(page){await page.click('[data-act="play-world2"][data-arg="0"]');await page.waitForFunction(()=>window.__cmrpg.G.mode==='play');await page.click('#brooms');await page.click('[data-act="w2Saga"]');await page.click('[data-act="sagaInfo"][data-arg="5"]');await enterRealm(page);await page.waitForSelector('#sagaArena');}
 const coop=(p,t,ms=20000)=>p.waitForFunction(t=>document.getElementById('sagaCoop')?.textContent===t,t,{timeout:ms});
 const a=await tablet('luna','host');await a.waitForFunction(()=>window.__cmrpg.session.net.pm.status==='waiting');await enter(a);const b=await tablet('mimi','guest');await b.waitForFunction(()=>window.__cmrpg.session.net.pm.status==='connected',null,{timeout:20000});await enter(b);
 for(const p of [a,b])await coop(p,'Twin connected');
 // A second, quicker lane is open on both tablets and carries the pictures.
 for(const p of [a,b])await p.waitForFunction(()=>(pm=>pm.fast?.readyState==='open'&&performance.now()-pm.fastAt<2500)(window.__cmrpg.session.net.pm),null,{timeout:6000});
 // Far from any monster an arrow flies its whole way (0.77 s): it must move in every drawn picture.
 await b.evaluate(()=>{window.__drawn=[];});await b.keyboard.down(' ');await b.waitForTimeout(1900);await b.keyboard.up(' ');await b.waitForTimeout(300);
 const shots=await b.evaluate(()=>window.__drawn);let arrows=0,stop=0;for(let i=1;i<shots.length;i++){const o=shots[i-1],c=shots[i];if(c.now-o.now<4)continue;for(const v of c.b){const q=o.b.find(w=>w.vx===v.vx&&w.vy===v.vy&&Math.hypot(w.x-v.x,w.y-v.y)<160);if(q){arrows++;if(Math.hypot(q.x-v.x,q.y-v.y)<1)stop++;}}}
 assert(arrows>25&&stop/arrows<.05,`arrows ${stop}/${arrows}`);
 // Both stand in the first camp and fight; the host's hero walks around. Nobody gets tired in this test.
 await a.evaluate(()=>{const s=window.__run,c=s.map.camps[0];Object.assign(s.hero,{x:c.x-80,y:c.y-40});Object.assign(s.partner,{x:c.x+80,y:c.y+40});window.__heal=setInterval(()=>{for(const h of [s.hero,s.partner])if(h){h.hp=h.maxHp;h.mp=h.maxMp;}},60);});
 await a.keyboard.down(' ');await a.keyboard.down('d');let left=false;const pace=async()=>{left=!left;await a.keyboard.up(left?'d':'a');await a.keyboard.down(left?'a':'d');};
 await b.waitForTimeout(900);await b.keyboard.down(' ');await b.evaluate(()=>{window.__drawn=[];});
 for(let i=0;i<6;i++){await b.keyboard.down(i%2?'a':'d');await b.waitForTimeout(700);await b.keyboard.up(i%2?'a':'d');if(i%2)await pace();}
 const drawn=await b.evaluate(()=>window.__drawn);let n=0,still=0,twin=0,twinStop=0;
 for(let i=1;i<drawn.length;i++){const o=drawn[i-1],c=drawn[i];if(c.now-o.now<4)continue;for(const f of c.f){const q=o.f.find(v=>v.k===f.k&&v.x===f.x&&v.y===f.y&&v.t>=f.t);if(q){n++;if(q.t===f.t)still++;}}if(c.p&&o.p){twin++;if(Math.hypot(c.p.x-o.p.x,c.p.y-o.p.y)<.3)twinStop++;}}
 const share=v=>Math.round(v*100)+' %';console.log('drawn',drawn.length,'effects',n,'standing still',share(still/n),'arrows',arrows,'standing still',share(stop/arrows),'twin standing still',share(twinStop/twin));
 assert(n>120&&still/n<.08,`effects ${still}/${n}`);assert(twinStop/twin<.12,`twin ${twinStop}/${twin}`);
 await b.keyboard.up(' ');await b.waitForTimeout(1200);assert.match(await b.locator('#sagaPerf').innerText(),/(1[4-9]|2\d) sync\/s/);await b.screenshot({path:'test-artifacts/saga-guest-smooth.png'});
 // A skill starts within a few pictures although the first tablet cannot answer for a third of a second.
 await a.evaluate(()=>{const pm=window.__cmrpg.session.net.pm,send=pm.send.bind(pm);let until=0;window.__quiet=ms=>{until=performance.now()+ms;};pm.send=(m,lane)=>m.t==='saga-state'&&performance.now()<until?true:send(m,lane);});
 await b.waitForFunction(()=>window.__drawn.at(-1).k===undefined);await a.evaluate(()=>window.__quiet(330));
 const quick=await b.evaluate(async()=>{const from=window.__drawn.length,t=performance.now();window.dispatchEvent(new KeyboardEvent('keydown',{key:'2'}));window.dispatchEvent(new KeyboardEvent('keyup',{key:'2'}));let i=0;while(performance.now()-t<300){await new Promise(r=>requestAnimationFrame(r));i++;if(window.__drawn.at(-1).k===2)return {ms:performance.now()-t,frames:i};}return null;});
 assert(quick&&quick.ms<120,'skill on the screen after '+JSON.stringify(quick));await a.waitForFunction(()=>window.__run.partner.cool[2]>0,null,{timeout:3000});
 // The first tablet opens its map: the twin plays on, the reading hero is safe, nobody is asked to go on alone.
 const at=p=>p.evaluate(()=>({t:window.__run.time,hx:window.__run.hero.x,px:window.__run.partner.x,py:window.__run.partner.y,hp:window.__run.hero.hp}));
 await a.keyboard.up(' ');await a.keyboard.up('d');await a.keyboard.up('a');await a.evaluate(()=>{clearInterval(window.__heal);const s=window.__run;s.hero.hp=60;s.partner.hp=s.partner.maxHp;});await a.locator('.saga-minimap').tap();await a.waitForSelector('#sagaMapPanel:not([hidden])');const m0=await at(a);
 await b.keyboard.down('s');await b.waitForTimeout(900);await b.keyboard.up('s');await b.keyboard.down('w');await b.waitForTimeout(900);await b.keyboard.up('w');await b.locator('[data-skill="1"]').tap();await a.waitForFunction(()=>window.__run.partner.cool[1]>0,null,{timeout:3000});await b.waitForTimeout(5200);
 const m1=await at(a);assert(m1.t-m0.t>5,`the game goes on: ${m1.t-m0.t}`);assert.equal(m1.hx,m0.hx,'the reading hero stays');assert.equal(m1.hp,60,'and is safe');assert.equal(await b.locator('#sagaCoop').innerText(),'Twin connected');assert(!(await b.locator('#sagaWait').isVisible()));
 // Both read the map: the game waits for them, and nobody is hurt.
 await b.locator('.saga-minimap').tap();await b.waitForSelector('#sagaMapPanel:not([hidden])');await b.waitForTimeout(500);const r0=await at(a);await b.waitForTimeout(1500);const r1=await at(a);assert.equal(r1.t,r0.t,'the game waits when both read the map');
 await a.locator('.saga-map-close').tap();await b.waitForTimeout(800);const r2=await at(a);assert(r2.t>r1.t+.4,'and goes on');await b.locator('.saga-map-close').tap();await coop(b,'Twin connected');
 // The second lane falls silent (one tablet cannot use it): the main one takes over by itself.
 await a.evaluate(()=>{const pm=window.__cmrpg.session.net.pm;pm.fast.onmessage=null;pm._hi=()=>{};pm.fast=null;});await b.waitForTimeout(4600);await coop(b,'Twin connected');await coop(a,'Twin connected');assert.match(await b.locator('#sagaPerf').innerText(),/(1[4-9]|2\d) sync\/s/);
 // Without the second lane everything travels on the main one, as before.
 for(const p of [a,b])await p.evaluate(()=>{window.__cmrpg.session.net.pm.fast?.close();});await b.waitForTimeout(2300);assert.match(await b.locator('#sagaPerf').innerText(),/(1[4-9]|2\d) sync\/s/);
 await b.keyboard.down('d');await b.waitForTimeout(600);await b.keyboard.up('d');await b.waitForTimeout(700);const end=await a.evaluate(()=>window.__run.partner.x),mine=await b.evaluate(()=>window.__drawn.at(-1).x);assert(Math.abs(end-mine)<4,`same place on both screens: ${end} ${mine}`);
 // A gap of 0.7 s in the Wi-Fi: no question, no jump to another place, the same place on both screens afterwards.
 await b.keyboard.down('a');await b.waitForTimeout(300);await b.evaluate(()=>window.__cmrpg.session.net.pm.muteForTest(700));await b.waitForTimeout(1100);await b.keyboard.up('a');await b.waitForTimeout(900);assert(!(await b.locator('#sagaWait').isVisible()));const e2=await a.evaluate(()=>window.__run.partner.x),mine2=await b.evaluate(()=>window.__drawn.at(-1).x);assert(Math.abs(e2-mine2)<4,`after a gap: ${e2} ${mine2}`);
 assert.deepEqual(errors,[]);console.log('PASS joining tablet: effects, arrows and twin move in every picture, skills start at once, the other child may read the map, both maps stop the game, main lane alone, short gap');
}finally{for(const x of browsers)await x.close().catch(()=>{});peer.kill('SIGKILL');await peerExit;server.closeAllConnections?.();await new Promise(r=>server.close(r));}

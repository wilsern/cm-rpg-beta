import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {PeerServer} from 'peer';
import {startServer} from '../../tools/serve.mjs';
import {mkdirSync} from 'node:fs';
import {TWIN_STEPS,twinTarget,twinTurn} from '../../src/world/world2-expedition-data.js';
const watchdog=setTimeout(()=>{console.error('Twin room test timed out');process.exit(1)},150000);
const server=await startServer(8797),peer=await new Promise(r=>PeerServer({port:9109,host:'127.0.0.1',path:'/'},r));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage','--allow-loopback-in-peer-connection','--disable-features=WebRtcHideLocalIpsWithMdns']});
mkdirSync('test-artifacts',{recursive:true});const errors=[];
const open=async(name,char)=>{
 const ctx=await browser.newContext({viewport:{width:1200,height:800},hasTouch:true});await ctx.clock.setFixedTime(new Date(2026,11,16,15,0));
 const p=await ctx.newPage();p.on('pageerror',e=>errors.push(name+' '+e.message));await p.goto('http://localhost:8797/?test=1');await p.waitForFunction(()=>!!window.__cmrpg);
 await p.evaluate(async([name,char])=>{const {G,menu,saveMgr,i18n}=window.__cmrpg;
  const {cleanWorld2}=await import('/src/world/world2-mission.js');const hero=G.store.players[0];hero.name=name;hero.char=char;hero.w2=cleanWorld2({claimed:['entrance','fairy','leaf1','leaf2'],leaves:['leaf1','leaf2']});
  Object.assign(G.store.settings,{family:'CMW2TWN9',peer:'localhost:9109/',lang:'en',renderer:'canvas',read:false,time:60,world2RunAway:true});i18n.setLang('en');saveMgr.save();menu.openMenu();
 },[name,char]);return {ctx,p};
};
const a=(p,id,arg)=>p.locator(`#card [data-act="${id}"]${arg==null?'':`[data-arg="${arg}"]`}`);
const click=(p,id,arg)=>a(p,id,arg).click({timeout:10000});
const world=p=>p.click('[data-act="play-world2"][data-arg="0"]');
const step=(p,n)=>p.waitForFunction(n=>Number(document.querySelector('#roomTrialWire')?.dataset.step)===n,n,{timeout:10000});
async function lobby(p){await p.click('#brooms');await click(p,'w2TwinLaunch');await p.waitForSelector('#roomTrialLobby');}
async function player(p){return p.evaluate(()=>JSON.parse(JSON.stringify(window.__cmrpg.G.store.players[0])));}
try{
 const A=await open('Luna','luna'),B=await open('Mimi','mimi');
 await A.p.click('[data-act="net"][data-arg="host"]');await A.p.waitForFunction(()=>window.__cmrpg.session.net.pm.status==='waiting');
 await B.p.click('[data-act="net"][data-arg="guest"]');await B.p.waitForFunction(()=>window.__cmrpg.session.net.pm.status==='connected');
 await world(A.p);await world(B.p);
 for(const {p} of [A,B])await p.waitForFunction(()=>window.__cmrpg.G.area==='world2'&&window.__cmrpg.G.partner?.a==='world2'&&window.__cmrpg.G.partner?.p);
 const beforeA=await player(A.p),beforeB=await player(B.p);
 await lobby(A.p);await lobby(B.p);await click(A.p,'w2TwinStart');
 await B.p.waitForFunction(()=>!!window.__cmrpg.G.partner?.roomTrial?.id);await click(B.p,'w2TwinJoin');
 await step(A.p,0);await step(B.p,0);
 await A.p.waitForFunction(()=>!document.querySelector('[data-act="w2TwinPick"][data-arg="0"]')?.disabled);
 await A.p.screenshot({path:'test-artifacts/twin-room-host.png'});await B.p.screenshot({path:'test-artifacts/twin-room-guest.png'});
 assert(await a(B.p,'w2TwinPick',0).isDisabled());await click(A.p,'w2TwinPick',1);await step(A.p,0);await step(B.p,0);
 // Leave and return mid-trial: the host may not advance while the guest is absent.
 await click(A.p,'w2TwinPick',0);await step(A.p,1);await step(B.p,1);
 await click(B.p,'w2TwinExit');await A.p.waitForFunction(()=>document.getElementById('twinTrialStatus')?.textContent.includes('paused'));
 assert(await a(A.p,'w2TwinPick',0).isDisabled());await lobby(B.p);await click(B.p,'w2TwinJoin');await step(B.p,1);
 for(let i=1;i<TWIN_STEPS;i++){
  const p=twinTurn(i)==='host'?A.p:B.p;await click(p,'w2TwinPick',twinTarget(i));await step(A.p,i+1);await step(B.p,i+1);
 }
 await A.p.screenshot({path:'test-artifacts/twin-room-complete.png'});
 await click(A.p,'w2TwinClaim');await click(B.p,'w2TwinClaim');
 const afterA=await player(A.p),afterB=await player(B.p);
 for(const [a,b] of [[beforeA,afterA],[beforeB,afterB]]){assert.equal(b.w2.twinRoom,true);assert.equal(b.gold,a.gold+40);assert.equal(b.potions,a.potions+1);assert.deepEqual(b.w2.claimed,a.w2.claimed);assert.deepEqual(b.w2.leaves,a.w2.leaves);}
 assert.equal(await a(A.p,'w2TwinClaim').count(),0);assert.equal(await a(B.p,'w2TwinClaim').count(),0);
 await click(A.p,'w2TwinExit');await click(B.p,'w2TwinExit');
 for(const {p} of [A,B])assert.equal(await p.evaluate(()=>window.__cmrpg.session.net.pm.status),'connected');
 console.log('PASS host/guest turn alternation, wrong answers, pause and rejoin, shared completion, independent one-time rewards, existing peer connection');
 await A.p.reload();await B.p.reload();for(const {p} of [A,B]){await p.waitForFunction(()=>!!window.__cmrpg);assert.equal((await player(p)).w2.twinRoom,true);}
 assert.deepEqual(errors,[]);
}catch(e){console.error(e,errors);process.exitCode=1;}
finally{await browser.close();server.close();peer.close?.();clearTimeout(watchdog);process.exit(process.exitCode||0);}

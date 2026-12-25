// The orchestral Main Theme in the game: endless without a seam, smooth changes, its own volume, offline in the installed app, light enough.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {startServer} from '../../tools/serve.mjs';
const server=await startServer(8829),browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']}),errors=[];
const URL_='http://localhost:8829/?test=1',ready=p=>p.waitForFunction(()=>!!window.__cmrpg);
// Every sound that reaches the speaker gets its own ear, so music and effects can be measured apart from each other.
const ears=()=>{const old=AudioNode.prototype.connect;window.__ears=[];AudioNode.prototype.connect=function(d,...a){if(d instanceof AudioDestinationNode&&d.context instanceof AudioContext){const an=d.context.createAnalyser();an.fftSize=2048;old.call(this,an);window.__ears.push({node:this,an});}return old.call(this,d,...a);};
 window.__rms=e=>{const b=new Float32Array(2048);e.an.getFloatTimeDomainData(b);return Math.sqrt(b.reduce((a,v)=>a+v*v,0)/b.length);};
 window.__said=[];Object.defineProperty(SpeechSynthesis.prototype,'speaking',{get:()=>false});SpeechSynthesis.prototype.speak=u=>{window.__said.push(u.volume);u.onstart?.();u.onend?.();};SpeechSynthesis.prototype.cancel=()=>{};};
async function open(ctx){await ctx.clock.setFixedTime(new Date(2026,11,25,15,0));const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(ears);await p.goto(URL_);await ready(p);
 await p.evaluate(async()=>{const {G,saveMgr}=window.__cmrpg;const q=G.store.players[0];Object.assign(q,{char:'mimi',stage:5,saga:{cleared:1}});q.isl={...(q.isl||{}),step:8};Object.assign(G.store.settings,{tut:true,music:true,musicVol:'mid'});saveMgr?.save?.();const m=await import('/src/systems/music.js');window.__music=m.musicNow;});return p;}
const tap=async p=>{await p.evaluate(async()=>{const a=await import('/src/systems/audio.js');a.audio();window.__beep=a.beep;(await import('/src/systems/music.js')).musicTick();});await p.waitForFunction(()=>window.__music().id==='theme',null,{timeout:15000});await p.waitForTimeout(1500);};
try{
 const ctx=await browser.newContext({viewport:{width:1200,height:720},hasTouch:true});let p=await open(ctx);await tap(p);
 // 1. Endless: play the file the way the game does, over three joins, and compare each join with the music around it.
 const loop=await p.evaluate(async()=>{const {TRACKS,LEAD}=await import('/src/systems/music-rules.js'),R=32000,S=TRACKS.theme,c=new OfflineAudioContext(2,R*(S*3+5),R),t0=performance.now(),b=await c.decodeAudioData(await(await fetch('/assets/music/theme.opus')).arrayBuffer()),decode=performance.now()-t0,s=c.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=LEAD;s.loopEnd=LEAD+S;s.connect(c.destination);s.start(0,LEAD);const d=(await c.startRendering()).getChannelData(0),
  step=(a,z)=>{let m=0;for(let i=a;i<z;i++)m=Math.max(m,Math.abs(d[i]-d[i-1]));return m;},level=(a,z)=>{let e=0;for(let i=a;i<z;i++)e+=d[i]*d[i];return 20*Math.log10(Math.sqrt(e/(z-a))+1e-9);},out=[];
  for(const k of [1,2,3]){const j=Math.round(k*S*R);out.push({jump:step(j-32,j+32)/step(j-16000,j+16000),before:level(j-R*.5|0,j),after:level(j,j+R*.5|0),quietest:Math.min(...Array.from({length:40},(_,i)=>level(j-R+i*R/20|0,j-R+(i+1)*R/20|0)))});}
  return {seconds:S,decode,mb:b.length*b.numberOfChannels*4/1e6,out};});
 assert.equal(loop.seconds,60);for(const o of loop.out){assert(o.jump<=1,`click ${o.jump}`);assert(Math.abs(o.before-o.after)<6,`step ${o.before} ${o.after}`);assert(o.quietest>-52,`hole ${o.quietest}`);}
 // 2. Smooth change of place: never silent, never a jump in level, and only one tune afterwards.
 const change=async go=>{await p.evaluate(()=>{window.__log=[];const e=window.__ears.find(e=>e.node.gain&&e.an.context.state);window.__iv=setInterval(()=>window.__log.push(window.__rms(e)),30);});await go();await p.waitForTimeout(4200);return p.evaluate(()=>{clearInterval(window.__iv);const l=window.__log;let run=0,worst=0;for(const v of l){run=v<.0008?run+1:0;worst=Math.max(worst,run);}return {hole:worst*30,peak:Math.max(...l),n:l.length};});};
 const to=await change(()=>p.click('[data-act="play"][data-arg="0"]')),id1=await p.evaluate(()=>window.__music().id);assert.equal(id1,'kingdom');assert(to.hole<=150,`silent for ${to.hole} ms`);
 const back=await change(()=>p.evaluate(()=>{const {G,menu}=window.__cmrpg;(menu.showMenu||menu.home||menu.open||(()=>{G.playing=false;}))();G.playing=false;})),id2=await p.evaluate(()=>window.__music().id);assert.equal(id2,'theme');assert(back.hole<=150,`silent for ${back.hole} ms`);
 // 3. The music has its own volume: effects and the reading voice stay as loud as before.
 const vol={};for(const v of ['low','mid','high']){await p.evaluate(v=>{window.__cmrpg.G.store.settings.musicVol=v;},v);await p.evaluate(async()=>(await import('/src/systems/music.js')).musicTick());await p.waitForTimeout(1200);
  vol[v]=await p.evaluate(async()=>{const music=window.__music().level;window.__beep(600,.3);const e=window.__ears.at(-1);let m=0;for(let i=0;i<14;i++){await new Promise(r=>setTimeout(r,20));m=Math.max(m,window.__rms(e));}const {speak}=await import('/src/systems/voice.js');speak({say:'hello',lang:'en-US'});return {music,beep:m,voice:window.__said.at(-1)};});}
 assert(vol.low.music<vol.mid.music&&vol.mid.music<vol.high.music);assert(Math.abs(vol.low.beep-vol.high.beep)<.012,'effects keep their volume');assert(vol.low.voice===vol.high.voice,'the reading voice keeps its volume');
 await p.evaluate(()=>{window.__cmrpg.G.store.settings.music=false;});await p.waitForFunction(()=>window.__music().id===null);const alone=await p.evaluate(async()=>{window.__beep(600,.3);const e=window.__ears.at(-1);let m=0;for(let i=0;i<14;i++){await new Promise(r=>setTimeout(r,20));m=Math.max(m,window.__rms(e));}return m;});assert(alone>.02,'effects still sound when the music is off');
 // 4. Installed app without internet: reload, tap, the theme plays.
 await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForFunction(async()=>{for(const k of await caches.keys())if(await (await caches.open(k)).match('assets/music/theme.opus'))return true;return false;},null,{timeout:60000});
 await ctx.setOffline(true);await p.close();p=await open(ctx);await tap(p);const off=await p.evaluate(async()=>({online:navigator.onLine,id:window.__music().id,rms:Math.max(...await Promise.all([0,100,200,300,400].map(async t=>{await new Promise(r=>setTimeout(r,t));return window.__rms(window.__ears.find(e=>e.node.gain));})))}));assert.equal(off.online,false);assert(off.rms>.005,'it can be heard offline');await ctx.setOffline(false);
 // 5. Light enough: picture times in the forest on a processor slowed down four times, with and without the music.
 await p.evaluate(()=>{window.__cmrpg.G.store.settings.music=true;});await p.click('[data-act="play"][data-arg="0"]');await p.waitForTimeout(2500);const cdp=await ctx.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 const frames=()=>p.evaluate(()=>new Promise(ok=>{const t=[];let a=performance.now();const f=n=>{t.push(n-a);a=n;t.length<150?requestAnimationFrame(f):ok(t.slice(5).sort((x,y)=>x-y));};requestAnimationFrame(f);}));
 const mean=a=>a.reduce((x,y)=>x+y,0)/a.length,runs={on:[],off:[]};for(let i=0;i<3;i++)for(const k of ['on','off']){await p.evaluate(k=>{window.__cmrpg.G.store.settings.music=k==='on';},k);await p.waitForTimeout(1500);runs[k].push(mean(await frames()));}
 const on=mean(runs.on),offMs=mean(runs.off);assert(on<offMs*1.15+1,`with music ${on} ms, without ${offMs} ms`);
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({loop,to,back,vol,effectsAlone:alone,offline:off,frameMs:{withMusic:+on.toFixed(1),without:+offMs.toFixed(1)}},(k,v)=>typeof v==='number'?+v.toFixed(3):v));
 console.log('PASS theme: endless over three joins, smooth changes both ways, own volume, offline after a restart, no slower pictures');
}finally{await browser.close();server.close();}

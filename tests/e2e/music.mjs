// Background music in the browser: starts after a tap, follows the place, gets soft, stops when it should, loops without a gap.
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {chromium} from 'playwright-core';
import {startServer} from '../../tools/serve.mjs';
import {enterRealm} from './saga-enter.mjs';
// The menu theme is a piece with an ending (approved like this on 25 December 2026): it closes, breathes for a moment and starts again.
const ENDS=['theme'];
mkdirSync('test-artifacts',{recursive:true});
const server=await startServer(8797),browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']}),errors=[];
async function open({time=[15,0],bed=false}={}){
 const ctx=await browser.newContext({viewport:{width:1200,height:720},hasTouch:true,serviceWorkers:'block'});await ctx.clock.setFixedTime(new Date(2026,11,23,...time));const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
 // A tap on the output, to hear what really reaches the speaker; and a reading voice that the test controls.
 await p.addInitScript(()=>{const old=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...a){if(d instanceof AudioDestinationNode&&d.context instanceof AudioContext){const c=d.context;c.__ear??=(()=>{const n=c.createAnalyser();n.fftSize=8192;window.__ear=n;return n;})();old.call(this,c.__ear);}return old.call(this,d,...a);};
  window.__talk=false;Object.defineProperty(SpeechSynthesis.prototype,'speaking',{get:()=>window.__talk});SpeechSynthesis.prototype.speak=u=>{window.__talk=true;window.__said=u;u.onstart?.();};SpeechSynthesis.prototype.cancel=()=>{window.__talk=false;};});
 await p.goto('http://localhost:8797/?test=1');await p.waitForFunction(()=>!!window.__cmrpg);
 await p.evaluate(async bed=>{const {G,menu,i18n,saveMgr}=window.__cmrpg;const q=G.store.players[0];Object.assign(q,{char:'mimi',stage:5,saga:{cleared:1}});q.isl={step:8,claimed:['arrive','elder','frag1','frag2','frag3','cave','guardian','home','charm'],seen:[],shells:[],talked:[],gates:[]};q.w2={stage:4,claimed:['entrance','fairy','leaf1','leaf2'],leaves:['leaf1','leaf2'],rooms:['ranger-hut','village-hall','mushroom-lab','lakeside-pavilion'],sideQuests:[],extraRooms:[],twinRoom:false};G.store.settings.lang='en';G.store.settings.bed.on=bed;i18n.setLang('en');saveMgr.save();if(!bed)menu.openMenu();window.__music=(await import('/src/systems/music.js')).musicNow;},bed);return p;
}
const id=p=>p.evaluate(()=>window.__music().id),level=p=>p.evaluate(()=>window.__music().level);
const plays=(p,want)=>p.waitForFunction(want=>window.__music().id===want,want,{timeout:15000}).catch(async()=>assert.equal(await id(p),want));
const loud=p=>p.evaluate(async()=>{let m=0;for(let i=0;i<8;i++){const b=new Float32Array(8192);window.__ear?.getFloatTimeDomainData(b);m=Math.max(m,Math.sqrt(b.reduce((a,v)=>a+v*v,0)/b.length));await new Promise(r=>setTimeout(r,120));}return m;});
const near=(p,v)=>p.waitForFunction(v=>Math.abs(window.__music().level-v)<.03,v,{timeout:5000}).catch(async()=>assert.fail(`level ${await level(p)}, wanted ${v}`));
try{
 const p=await open();await p.waitForTimeout(900);assert.equal(await id(p),null,'nothing before the first tap');
 // The first tap starts the menu tune; the child's button stops and starts it and remembers.
 await p.click('[data-act="music"]');assert.equal(await p.evaluate(()=>window.__cmrpg.G.store.settings.music),false);assert.match(await p.locator('[data-act="music"]').innerText(),/Off/);await p.waitForTimeout(700);assert.equal(await id(p),null);
 await p.click('[data-act="music"]');await plays(p,'theme');await near(p,.5);assert(await loud(p)>.01,'sound reaches the speaker');await p.screenshot({path:'test-artifacts/music-menu.png'});
 // Each place has its own tune.
 await p.click('[data-act="play"][data-arg="0"]');await plays(p,'kingdom');await p.screenshot({path:'test-artifacts/music-hud.png'});assert(await p.locator('#bmus').isVisible());
 await p.evaluate(()=>window.__cmrpg.menu.play(0,'island'));await plays(p,'island');
 // Soft in a battle with questions, and nearly gone while the game reads aloud.
 await p.evaluate(()=>window.__cmrpg.menu.play(0,'forest'));await plays(p,'kingdom');await p.evaluate(()=>{const {G,battle}=window.__cmrpg;G.store.settings.read=false;const m=G.mons.find(m=>!m.boss);(battle.startBattle||battle.openBattle)(m);});await near(p,.2);
 const quiet=await p.evaluate(async()=>{(await import('/src/systems/voice.js')).speak({say:'hello',lang:'en-US'});return window.__talk;});assert(quiet);await near(p,.075);
 await p.evaluate(()=>{window.__talk=false;window.__said.onend?.();});await near(p,.2);await p.evaluate(()=>{window.__cmrpg.G.store.settings.world2RunAway=true;document.getElementById('modal').hidden=true;window.__cmrpg.G.mode='play';window.__cmrpg.G.foe=null;document.getElementById('card').innerHTML='';});await near(p,.5);
 // Action bar button.
 await p.click('#bmus');await p.waitForFunction(()=>window.__music().id===null);assert.equal(await p.getAttribute('#bmus','aria-pressed'),'false');await p.waitForTimeout(1500);assert(await loud(p)<.002,'silent when off');await p.click('#bmus');await plays(p,'kingdom');
 // Hidden or screen off: the sound system sleeps, then goes on.
 const hide=h=>p.evaluate(async h=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h});document.dispatchEvent(new Event('visibilitychange'));await new Promise(r=>setTimeout(r,300));return (await import('/src/systems/audio.js')).context().state;},h);
 assert.equal(await hide(true),'suspended');assert.equal(await hide(false),'running');await plays(p,'kingdom');
 // Second tablet: silent by default, the parent can allow it.
 await p.evaluate(async()=>{(await import('/src/net/session.js')).net.role='guest';});await p.waitForFunction(()=>window.__music().id===null);await p.evaluate(()=>{window.__cmrpg.G.store.settings.musicHost=false;});await plays(p,'kingdom');await p.evaluate(async()=>{(await import('/src/net/session.js')).net.role='solo';window.__cmrpg.G.store.settings.musicHost=true;});
 // Parent Panel: volume and switches.
 await p.evaluate(()=>window.__cmrpg.pp.openParent());for(let i=0;i<2;i++){await p.fill('#pinIn','1234');await p.click(`[data-act="pin-set${i+1}"]`);}
 await p.selectOption('[data-change="musicVol"]','high');await near(p,.9);await p.selectOption('[data-change="musicVol"]','low');await near(p,.25);await p.uncheck('[data-change="music"]');await p.waitForFunction(()=>window.__music().id===null);await p.check('[data-change="music"]');await plays(p,'kingdom');await p.locator('[data-change="music"]').scrollIntoViewIfNeeded();await p.screenshot({path:'test-artifacts/music-parent.png'});
 assert.deepEqual(await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('cm-rpg-save-v2')||Object.entries(localStorage).find(([k])=>/save/.test(k))[1]).settings;return [s.music,s.musicVol,s.musicHost];}),[true,'low',true]);
 await p.selectOption('[data-change="musicVol"]','mid');
 // Guardian Saga: World 2 tune, chapter tune, guardian tune, and the chapter's own sound button.
 await p.evaluate(()=>window.__cmrpg.menu.play(0,'world2'));await plays(p,'forest');
 await p.click('#brooms');await p.click('[data-act="w2Saga"]');await p.click('[data-act="sagaInfo"][data-arg="1"]');await p.waitForSelector('#sagaIntro');
 await enterRealm(p);await plays(p,'saga-2');await p.click('#sagaSound');await p.waitForFunction(()=>window.__music().id===null);await p.click('#sagaSound');await plays(p,'saga-2');
 await p.context().close();
 // Bedtime: the sleep screen is silent.
 const b=await open({time:[23,30],bed:true});await b.waitForSelector('#sleepCard');await b.mouse.click(600,600);await b.evaluate(async()=>(await import('/src/systems/audio.js')).audio());await b.waitForTimeout(1500);assert.equal(await id(b),null,'silent at bedtime');
 // Every tune decodes on this browser, has the right length and joins its own start without a gap or a click.
 const loops=await b.evaluate(async()=>{const {TRACKS,LEAD}=await import('/src/systems/music-rules.js'),out=[];for(const [id,sec] of Object.entries(TRACKS)){const buf=await new OfflineAudioContext(2,1,32000).decodeAudioData(await (await fetch(`/assets/music/${id}.opus`)).arrayBuffer());const x=new OfflineAudioContext(1,32000*3,32000),s=x.createBufferSource();s.buffer=buf;s.loop=true;s.loopStart=LEAD;s.loopEnd=LEAD+sec;s.connect(x.destination);s.start(0,LEAD+sec-1.5);const d=(await x.startRendering()).getChannelData(0);let jump=0,usual=0,low=1;for(let i=1;i<d.length;i++){const q=Math.abs(d[i]-d[i-1]);if(Math.abs(i-48000)<40)jump=Math.max(jump,q);else usual=Math.max(usual,q);}
  for(let i=47000;i<49000;i+=400){let e=0;for(let j=0;j<400;j++)e+=d[i+j]**2;low=Math.min(low,Math.sqrt(e/400));}let peak=0;for(const v of buf.getChannelData(0))peak=Math.max(peak,Math.abs(v));out.push({id,extra:buf.duration-sec,jump:jump/usual,low,peak});}return out;});
 for(const l of loops){assert(l.extra>=.75&&l.extra<.9,`${l.id} length ${l.extra}`);assert(l.jump<=1.05,`${l.id} click ${l.jump}`);assert(l.low>.0004||ENDS.includes(l.id),`${l.id} gap ${l.low}`);assert(l.peak<1,`${l.id} peak ${l.peak}`);}
 console.log(loops.map(l=>`${l.id} ${l.jump.toFixed(2)} ${l.low.toFixed(4)} ${l.peak.toFixed(2)}`).join('\n'));
 assert.deepEqual(errors,[]);console.log('PASS music: starts on a tap, one tune per place, soft for questions and reading, silent at bedtime / hidden / off / second tablet, seamless loops');
}finally{await browser.close();server.close();}

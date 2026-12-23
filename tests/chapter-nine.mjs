// Chapter 9 rules: garden maze, hedge doors, finding the real weaver alone and together, wire, story and progression.
import assert from 'node:assert/strict';
import {createRun,step,joinRun,leaveRun,cast} from '../src/saga/engine.js';
import {cleanSagaMessage,snapshot} from '../src/saga/wire.js';
import {playableChapter,claimChapter,saveJourney,readJourney,CAMP_STORIES} from '../src/saga/chapters.js';
import {expeditionCheckpoint,pageNames} from '../src/saga/expedition.js';
import {isBlocked,onSky,doorOpen,nextObjective} from '../src/saga/realm-map.js';
import {missionGuide,guideText,guideRoute} from '../src/saga/guide.js';
import {merchants} from '../src/saga/economy.js';
const p={char:'luna',saga:{cleared:8}};assert(playableChapter(p,8));assert(!playableChapter({...p,saga:{cleared:8}},9));assert.notDeepEqual(pageNames(7),pageNames(8));assert(CAMP_STORIES[8].every(v=>v.length===3&&v.every(Boolean)));
const quiet=s=>{s.hazards=[];s.boss.clock=99;},run=(s,n)=>{for(let i=0;i<n;i++){quiet(s);step(s,.05);}};
const reach=s=>{const m=s.map,g=24,seen=new Set(),q=[[Math.round(m.spawn.x/g),Math.round(m.spawn.y/g)]];seen.add(q[0]+'');while(q.length){const [x,y]=q.pop();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=[x+dx,y+dy];if(seen.has(k+'')||isBlocked(s,k[0]*g,k[1]*g,23,true))continue;seen.add(k+'');q.push(k);}}return a=>seen.has([Math.round(a.x/g),Math.round(a.y/g)]+'');};
// Map: hedges are solid; with every door closed all important places can still be reached.
{const s=createRun(8,'luna',null,{chapterOne:true}),m=s.map;assert(isBlocked(s,760,800,18,true)&&!onSky(m,760,800));assert(m.doors.every(d=>!doorOpen(s,d)&&isBlocked(s,d.x,d.y,18,true)));
 s.phase='approach';const at=reach(s);for(const a of [...m.camps,m.hub,m.boss,...merchants(s)])assert(at(a),'reachable '+JSON.stringify(a));for(const v of m.bridges)for(const e of [v.a,v.b])if(!m.blocks.some(([x,y])=>Math.hypot(x-e.x,y-e.y)<90))assert(at(e),'no closed-off lane '+JSON.stringify(e));
 s.phase='explore';for(const c of m.camps){assert(guideRoute(s,c).length>0);for(let a=0;a<6.28;a+=.2)assert(!isBlocked(s,c.x+Math.cos(a)*145,c.y+Math.sin(a)*145,18,true));for(let a=0;a<6.28;a+=.1)assert(!isBlocked(s,c.x+Math.cos(a)*198,c.y+Math.sin(a)*198,18,true)||m.blocks.some(([x,y])=>Math.hypot(x-c.x-Math.cos(a)*198,y-c.y-Math.sin(a)*198)<90));}
 for(const a of merchants(s))assert(!isBlocked(s,a.x,a.y,18,true));
 // A finished camp opens its own door and gives a shorter way; the guide lights use it at once.
 const len=r=>{let n=0,a=s.hero;for(const b of r){n+=Math.hypot(b.x-a.x,b.y-a.y);a=b;}return n;};s.hero.x=620;s.hero.y=1080;const target={x:900,y:1640},far=len(guideRoute(s,target));s.expedition.camps[0].done=5;assert(doorOpen(s,m.doors[0])&&!doorOpen(s,m.doors[1])&&!isBlocked(s,620,1330,18,true));const near=len(guideRoute(s,target));assert(near<far*.6,near+' '+far);
 // The door is part of the finished camp, so it is still open after a break.
 const again=createRun(8,'luna',expeditionCheckpoint(s),{chapterOne:true});assert(doorOpen(again,again.map.doors[0])&&!doorOpen(again,again.map.doors[2]));}
// Guardian.
const fresh=(ch='luna')=>{const s=createRun(8,ch,{trials:[5,5,5],wallet:{gold:50,red:6,blue:6,xp:160}},{chapterOne:true});s.hero.x=s.boss.x-60;s.hero.y=s.boss.y+20;step(s,.05);assert.equal(s.phase,'boss');return s;};
const s=fresh(),h=s.hero;assert.equal(s.boss.max,880);const twin=joinRun(s,'mimi');twin.x=h.x;twin.y=h.y+30;
s.boss.hp=640;quiet(s);step(s,.05);assert(s.boss.shielded);assert.equal(s.boss.prisms.length,3);assert.equal(s.boss.prisms.filter(a=>a.real).length,1);
run(s,16);assert(s.boss.shielded&&s.boss.prisms.every(a=>!a.lit),'nobody is found while they are still walking to their places');run(s,8);
for(const a of s.boss.prisms)assert(!isBlocked(s,a.x,a.y,22,true)&&Math.hypot(a.x-s.map.boss.x,a.y-s.map.boss.y)>180);assert.equal(nextObjective(s),s.map.boss,'the arrow does not give the answer away');
const g0=missionGuide(s);assert.equal(g0.kind,'findWeaver');assert.equal(g0.target,null);assert(guideText(g0,'zh').includes('金色'));assert.deepEqual(cleanSagaMessage(snapshot(s,'maze')).state.boss.prisms,s.boss.prisms);
// A doll that is touched goes away; the others stay; no damage and no new monsters.
const doll=s.boss.prisms.find(a=>!a.real),hp=h.hp,foes=s.foes.length;h.x=doll.x;h.y=doll.y;run(s,1);assert(doll.lit&&s.boss.shielded);assert.equal(h.hp,hp);assert.equal(s.foes.length,foes);
// After a while the guide lights help. The twin touches the real one.
h.x=s.map.boss.x;h.y=s.map.boss.y;run(s,190);assert(missionGuide(s).target?.real);const real=s.boss.prisms.find(a=>a.real);twin.x=real.x+10;twin.y=real.y;run(s,1);assert(!s.boss.shielded&&s.boss.prisms.length===0);assert(Math.hypot(s.boss.x-real.x,s.boss.y-real.y)<5,'she is where she was found');assert.equal(s.boss.hp,640);
// Second time: four, walking in a circle; an attack finds her too, and a hit never hurts the shielded guardian.
leaveRun(s);h.x=s.map.boss.x;h.y=s.map.boss.y;s.boss.hp=352;run(s,30);assert.equal(s.boss.prisms.length,4);const a0={...s.boss.prisms[0]};run(s,20);assert(Math.hypot(s.boss.prisms[0].x-a0.x,s.boss.prisms[0].y-a0.y)>25,'they walk');
const r2=s.boss.prisms.find(a=>a.real);h.mp=100;h.x=s.map.boss.x+(r2.x-s.map.boss.x)*.55;h.y=s.map.boss.y+(r2.y-s.map.boss.y)*.55;assert(cast(s,0));run(s,8);assert(!s.boss.shielded,'an attack finds her');assert.equal(s.boss.hp,352);assert.equal(s.boss.weavePhase,2);
// An archer's arrow works as well.
{const m=fresh('mimi');m.boss.hp=640;run(m,30);const t=m.boss.prisms.find(a=>a.real);m.hero.x=m.map.boss.x;m.hero.y=m.map.boss.y;for(let i=0;i<200&&m.boss.shielded;i++){cast(m,0);run(m,1);}assert(!m.boss.shielded&&t.real);}
// Woven danger areas: announced early, and there is always free floor beside the hero.
for(const w of [0,1,2]){for(let k=0;k<40;k++){const q=k/40*6.28,R=k%4*85;h.x=s.map.boss.x+Math.cos(q)*R;h.y=s.map.boss.y+Math.sin(q)*R;s.hazards=[];s.boss.weavePhase=w;s.boss.stun=0;s.boss.clock=0;s.boss.hp=[880,600,300][w];step(s,.05);assert(s.hazards.length>=1&&s.hazards.length<=1+2*w);assert(s.hazards.every(a=>a.thread&&a.t>1.7&&a.damage===12));
  let free=1e9;for(let u=0;u<48;u++)for(let d=80;d<=260;d+=15){const x=h.x+Math.cos(u*.131)*d,y=h.y+Math.sin(u*.131)*d;if(isBlocked(s,x,y,18,true))continue;if(!s.hazards.some(a=>{const X=x-a.x,Y=y-a.y,z=X*a.dx+Y*a.dy;return a.kind==='circle'?Math.hypot(X,Y)<a.r+18:z>-18&&z<a.len+18&&Math.abs(X*a.dy-Y*a.dx)<a.r+18;}))free=Math.min(free,d);}assert(free<=140,'free floor '+free+' phase '+w+' at '+k);}}
assert(!cleanSagaMessage({...snapshot(s,'maze'),chapter:10}));assert(saveJourney(p,expeditionCheckpoint(s)));assert.equal(readJourney(p,8).chapter,8);assert(claimChapter(p,8));assert(!claimChapter(p,8));assert(playableChapter(p,9));
console.log('PASS Chapter 9 garden maze, hedge doors and shortcuts kept in the save, real weaver found by touch, attack and twin, dolls harmless, late hint, health floors, wire, guide, checkpoint and reward');

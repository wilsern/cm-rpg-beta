// Chapter 8 rules: sky map, star lifts, carrying stars to the moon bowl alone and together, wire, story and progression.
import assert from 'node:assert/strict';
import {createRun,step,joinRun,leaveRun} from '../src/saga/engine.js';
import {cleanSagaMessage,snapshot} from '../src/saga/wire.js';
import {playableChapter,claimChapter,saveJourney,readJourney,CAMP_STORIES} from '../src/saga/chapters.js';
import {expeditionCheckpoint,pageNames} from '../src/saga/expedition.js';
import {isBlocked,onSky} from '../src/saga/realm-map.js';
import {missionGuide,guideText,guideRoute} from '../src/saga/guide.js';
import {merchants} from '../src/saga/economy.js';
const p={char:'luna',saga:{cleared:7}};assert(playableChapter(p,7));assert(!playableChapter({...p,saga:{cleared:7}},8));assert.notDeepEqual(pageNames(6),pageNames(7));assert(CAMP_STORIES[7].every(v=>v.length===3&&v.every(Boolean)));
const quiet=s=>{s.hazards=[];s.boss.clock=99;},run=(s,n,q=s.hero)=>{for(let i=0;i<n;i++){quiet(s);step(s,.05);}};
// Map: nobody can stand in the open sky; everything important is reachable on foot, without a lift.
{const s=createRun(7,'luna',null,{chapterOne:true}),m=s.map;assert(isBlocked(s,1200,700,18,true)&&isBlocked(s,2300,1700,18,true)&&!onSky(m,1200,700));
 s.phase='approach';const g=24,seen=new Set(),q=[[Math.round(m.spawn.x/g),Math.round(m.spawn.y/g)]];seen.add(q[0]+'');while(q.length){const [x,y]=q.pop();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=[x+dx,y+dy];if(seen.has(k+'')||isBlocked(s,k[0]*g,k[1]*g,23,true))continue;seen.add(k+'');q.push(k);}}
 for(const a of [...m.camps,m.hub,m.boss,...merchants(s),...m.lifts.flat(),...m.islands])assert(seen.has([Math.round(a.x/g),Math.round(a.y/g)]+''),'reachable '+JSON.stringify(a));
 for(const v of m.bridges){const n=60;for(let k=0;k<=n;k++)assert(!isBlocked(s,v.a.x+(v.b.x-v.a.x)*k/n,v.a.y+(v.b.y-v.a.y)*k/n,18,true),'bridge open');}
 s.phase='explore';for(const c of m.camps)assert(guideRoute(s,c).length>0,'the lights find camp '+c.id);
 // Everything a camp needs fits on its island.
 for(const c of m.camps)for(let a=0;a<6.28;a+=.2)assert(!isBlocked(s,c.x+Math.cos(a)*145,c.y+Math.sin(a)*145,18,true));}
// Lifts: one trip per step on, both ways, for both twins, never while waiting on the pad.
{const s=createRun(7,'luna',null,{chapterOne:true}),q=joinRun(s,'coco'),[a,b]=s.map.lifts[0];s.hero.x=a.x;s.hero.y=a.y;step(s,.05);assert(Math.hypot(s.hero.x-b.x,s.hero.y-b.y)<5);assert(Math.hypot(q.x-b.x,q.y-b.y)>200,'the twin stays');for(let i=0;i<40;i++)step(s,.05);assert(Math.hypot(s.hero.x-b.x,s.hero.y-b.y)<5,'no bouncing back');
 s.hero.x=b.x+90;step(s,.05);s.hero.x=b.x;step(s,.05);assert(Math.hypot(s.hero.x-a.x,s.hero.y-a.y)<5,'and home again');q.x=a.x;q.y=a.y;step(s,.05);assert(Math.hypot(q.x-b.x,q.y-b.y)<5);}
// Guardian.
const s=createRun(7,'luna',{trials:[5,5,5],wallet:{gold:50,red:6,blue:6,xp:160}},{chapterOne:true}),h=s.hero;assert.equal(s.boss.max,800);h.x=s.boss.x-95;h.y=s.boss.y;step(s,.05);assert.equal(s.phase,'boss');const twin=joinRun(s,'mimi');
s.boss.hp=600;quiet(s);step(s,.05);assert(s.boss.shielded&&s.boss.bowl);assert.equal(s.boss.prisms.length,2);for(const a of s.boss.prisms)assert(!isBlocked(s,a.x,a.y,22,true)&&Math.hypot(a.x-s.boss.bowl.x,a.y-s.boss.bowl.y)>150);
assert.equal(missionGuide(s).kind,'pickStar');assert(guideText(missionGuide(s),'zh').includes('星星'));
const [a,b]=s.boss.prisms,bowl=s.boss.bowl;h.x=a.x;h.y=a.y;twin.x=b.x;twin.y=b.y;run(s,1);assert.equal(h.carry,a.id);assert.equal(twin.carry,b.id);assert.equal(missionGuide(s).kind,'carryStar');
h.x=a.x+40;h.y=a.y;run(s,1);assert(Math.abs(a.x-h.x)<1,'the star travels with the hero');assert.deepEqual(cleanSagaMessage(snapshot(s,'sky')).state.boss.prisms,s.boss.prisms);assert.equal(cleanSagaMessage(snapshot(s,'sky',true)).state.partner.carry,b.id);
// The twin leaves: the star stays where it was and the other hero can fetch it, one at a time.
leaveRun(s);run(s,1);assert.equal(b.by,null);h.x=b.x;h.y=b.y;run(s,1);assert.equal(b.by,null,'one star at a time');h.x=bowl.x;h.y=bowl.y;run(s,1);assert(a.lit&&h.carry===null);assert(s.boss.shielded);h.x=b.x;h.y=b.y;run(s,1);assert.equal(h.carry,b.id);h.x=bowl.x;h.y=bowl.y;run(s,1);assert(!s.boss.shielded&&s.boss.bowl===null);
// Second time: three stars; a hero who is down puts the star down, the twin finishes.
const t2=joinRun(s,'coco');s.boss.hp=320;run(s,1);assert.equal(s.boss.prisms.length,3);const c=s.boss.prisms[0];t2.x=c.x;t2.y=c.y;h.x=s.map.boss.x+150;h.y=s.map.boss.y+230;run(s,1);assert.equal(t2.carry,c.id);t2.hp=0;run(s,1);assert.equal(c.by,null);assert.equal(t2.carry,null);
for(const k of s.boss.prisms){h.x=k.x;h.y=k.y;run(s,1);h.x=bowl.x;h.y=bowl.y;run(s,1);assert(k.lit);}assert(!s.boss.shielded);assert.equal(s.boss.wingPhase,2);
// Danger areas leave open lanes and are announced long enough before.
s.hazards=[];s.boss.clock=0;s.boss.stun=0;step(s,.05);assert.equal(s.hazards.filter(k=>k.kind==='circle').length,3);assert.equal(s.hazards.filter(k=>k.kind==='line').length,2);assert(s.hazards.every(k=>k.star&&k.t>1.7&&k.damage===16));
assert(!cleanSagaMessage({...snapshot(s,'sky'),chapter:10}));assert(saveJourney(p,expeditionCheckpoint(s)));assert.equal(readJourney(p,7).chapter,7);assert(claimChapter(p,7));assert(!claimChapter(p,7));assert(playableChapter(p,8));
console.log('PASS Chapter 8 sky map, star lifts, stars carried alone and together, dropped when a twin leaves or rests, health floors, wire, guide, checkpoint and reward');

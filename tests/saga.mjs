import assert from 'node:assert/strict';
import {CHAPTERS,HEROES,MANA_COST,cleanSaga,canChapter,claimChapter,sagaProgress,readJourney,saveJourney} from '../src/saga/chapters.js';
import {createRun,step,cast} from '../src/saga/engine.js';
import {isBlocked,cameraFor,WORLD_W,WORLD_H,VIEW_W,VIEW_H} from '../src/saga/realm-map.js';
import {TRIAL_SECONDS,MIN_JOURNEY,activeJourneySeconds,completedPages,expeditionCheckpoint} from '../src/saga/expedition.js';
import {motionPose} from '../src/saga/motion-art.js';
assert.equal(CHAPTERS.length,10);assert.equal(MIN_JOURNEY,900);assert.equal(WORLD_W*WORLD_H,VIEW_W*VIEW_H*9);
assert.deepEqual(cleanSaga({cleared:99}),{cleared:10});assert.deepEqual(cleanSaga({cleared:'9'}),{cleared:0});assert(!cleanSaga({cleared:0,journey:{chapter:0,char:'luna',trials:[6,0,0]}}).journey);
const p={char:'coco'};assert(!canChapter(p,1));assert(saveJourney(p,{chapter:0,char:'coco',trials:[1,2,0]}));assert.deepEqual(readJourney(p,0).trials,[1,2,0]);assert.equal(activeJourneySeconds(createRun(0,'luna',readJourney(p,0))),180);
for(let i=0;i<10;i++){assert(canChapter(p,i));assert(claimChapter(p,i));assert.equal(claimChapter(p,i),null);}assert.equal(sagaProgress(p),10);
for(const char of Object.keys(HEROES)){
 const s=createRun(0,char),h=s.hero;const x=h.x;step(s,.05,{x:1,y:0});assert(h.x>x);assert(h.move);assert.notEqual(motionPose(h,s.time).foot,0);
 for(let k=0;k<4;k++){h.mp=h.maxMp;h.cool=[0,0,0,0];assert(cast(s,k));assert.equal(h.motion.kind,k);assert(!h.motion.released);assert.equal(h.mp,h.maxMp-(k?MANA_COST[k-1]:0));step(s,.05);assert(h.motion);const m=motionPose(h,s.time);assert(m.p>0);for(let i=0;i<25;i++)step(s,.05);assert(!h.motion);}
 h.mp=0;assert(!cast(s,3));step(s,.05);assert(h.mp>0);
}
// Verify no AFK progression, no early boss, and a real page checkpoint after 60 active seconds.
const idle=createRun(0,'luna');const c=idle.expedition.camps[0];idle.hero.x=c.x;idle.hero.y=c.y;step(idle,.05);
for(let j=0;j<200;j++){idle.hero.hp=idle.hero.maxHp;step(idle,.05);}
assert.equal(activeJourneySeconds(idle),0);assert.equal(c.spawned,1);assert.equal(idle.phase,'explore');assert(isBlocked(idle,idle.boss.x,idle.boss.y,18,true));
for(let i=0;i<10;i++){
 const s=createRun(i,'luna');assert.equal(s.stones.length,3);assert.equal(s.phase,'explore');assert.equal(s.expedition.camps.length,3);
 const n=40,cols=Math.ceil(WORLD_W/n),rows=Math.ceil(WORLD_H/n),ix=(x,y)=>Math.round(x/n)+Math.round(y/n)*cols;
 const start=ix(s.hero.x,s.hero.y),seen=new Set([start]),q=[start];
 for(let j=0;j<q.length;j++){const k=q[j],x=k%cols,y=Math.floor(k/cols);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,k2=a+b*cols;if(a<0||a>=cols||b<0||b>=rows||seen.has(k2)||isBlocked(s,a*n,b*n,18,true))continue;seen.add(k2);q.push(k2);}}
 for(const a of [...s.stones,s.map.hub])assert(seen.has(ix(a.x,a.y)),'unreachable chapter '+(i+1));
 assert(!seen.has(ix(s.boss.x,s.boss.y)));assert.deepEqual(cameraFor({x:WORLD_W,y:WORLD_H}),{x:WORLD_W-VIEW_W,y:WORLD_H-VIEW_H});
 const checkpoint={chapter:i,char:'luna',trials:[5,5,5]},boss=createRun(i,'luna',checkpoint);
 assert.equal(boss.phase,'approach');assert.equal(activeJourneySeconds(boss),900);boss.hero.x=boss.boss.x-70;boss.hero.y=boss.boss.y;step(boss,.05);assert.equal(boss.phase,'boss');
 let last=boss.boss.hp;for(let j=0;j<1800&&boss.phase==='boss';j++){boss.hero.hp=boss.hero.maxHp;cast(boss,1);cast(boss,3);step(boss,.05,{attack:true});assert(boss.boss.hp<=last);last=boss.boss.hp;}
 assert.equal(boss.phase,'won','chapter '+(i+1));
}
console.log('PASS 15 active-minute gate, idle rejection, safe checkpoints and migration, three heroes and all four timed actions, ten map reachability checks and ten bosses');

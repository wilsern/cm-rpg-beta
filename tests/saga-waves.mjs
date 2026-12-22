import assert from 'node:assert/strict';
import {createRun,step,joinRun,cast} from '../src/saga/engine.js';
import {currentCamp,TRIAL_SECONDS,expeditionCheckpoint,activeJourneySeconds,WAVE_DELAY} from '../src/saga/expedition.js';
import {cleanSagaMessage,snapshot} from '../src/saga/wire.js';
for(const index of [0,1,2,3]){
 const s=createRun(index,'coco',null,{chapterOne:true}),h=s.hero,c=s.expedition.camps[0];
 h.x=c.x;h.y=c.y;step(s,.05);assert.equal(c.foes.length,2);assert.equal(c.spawned,1);
 const e=c.foes[0],before={x:e.x,y:e.y};for(let t=0;t<10;t++)step(s,.05);
 assert(Math.hypot(e.x-before.x,e.y-before.y)>10);assert(e.moving);assert(e.walk>0);
 assert.equal(c.spawned,1,'no stacking active waves');
 // A real cast clears the starting group, then a fresh group appears before
 // the old 15-second timer. (The rest of the test uses controlled fixtures.)
 assert(cast(s,3));for(let t=0;t<20;t++)step(s,.05,{attack:true});
 for(let t=0;t<60&&c.spawned===1;t++)step(s,.05,{attack:true});
 assert.equal(c.spawned,2);assert(c.elapsed<15);assert(c.foes.length<=2);assert.equal(c.runes.length,1);
 for(let wave=2;wave<4;wave++){for(const f of c.foes)f.hp=0;for(let j=0;j<Math.ceil(WAVE_DELAY/.05)+1;j++)step(s,.05,{x:.2});assert.equal(c.spawned,wave+1);}
 assert.equal(c.runes.length,2);
 for(const f of c.foes)f.hp=0;for(let j=0;j<16;j++)step(s,.05,{x:.2});assert.equal(c.extraWaves,1);assert(c.foes.length<=2);
 // Extra waves cannot pile up; no further waves once the active minute is over.
 for(const f of c.foes)f.hp=0;c.elapsed=TRIAL_SECONDS;c.runes.forEach(r=>r.taken=true);step(s,.05,{x:.2});assert.equal(c.done,1);assert.equal(c.extraWaves,0);assert.equal(s.foes.length,0);
 const cp=expeditionCheckpoint(s);assert.deepEqual(cp.trials,[1,0,0]);const resumed=createRun(index,'coco',cp,{chapterOne:true});assert.equal(activeJourneySeconds(resumed),60);
 const coop=createRun(index,'luna',null,{chapterOne:true});const p=joinRun(coop,'mimi');const cc=coop.expedition.camps[0];Object.assign(coop.hero,{x:cc.x,y:cc.y});Object.assign(p,{x:cc.x+20,y:cc.y});step(coop,.05);assert.equal(cc.foes.length,3);assert(cleanSagaMessage(snapshot(coop,'wave-test')));for(const f of cc.foes)f.hp=0;for(let j=0;j<16;j++)step(coop,.05,{x:.2},{x:-.2});assert.equal(cc.spawned,2);assert.equal(cc.foes.length,3);assert.equal(coop.foes.length,3);assert(activeJourneySeconds(coop)<1);
}
console.log('PASS all released chapters: roaming/approaching monsters, 2 solo/3 twin waves, real attack clear, 0.75s next wave, reinforcement combat, bounded foes, no extra wave after 60s, checkpoint and shared snapshot');

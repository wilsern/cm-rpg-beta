import assert from 'node:assert/strict';
import {createRun,step,cast,joinRun} from '../src/saga/engine.js';
import {cleanSagaMessage,snapshot} from '../src/saga/wire.js';
import {playableChapter,claimChapter,saveJourney,readJourney} from '../src/saga/chapters.js';
import {expeditionCheckpoint,pageNames} from '../src/saga/expedition.js';
import {isBlocked} from '../src/saga/realm-map.js';
import {missionGuide} from '../src/saga/guide.js';
const p={char:'luna',saga:{cleared:3}};
assert(playableChapter(p,3));assert(!playableChapter(p,4));assert.notDeepEqual(pageNames(2),pageNames(3));
const s=createRun(3,'luna',{trials:[5,5,5],wallet:{gold:50,red:6,blue:6,xp:160}},{chapterOne:true});
assert.equal(s.boss.max,480);const h=s.hero;h.x=s.boss.x-95;h.y=s.boss.y;step(s,.05);assert.equal(s.phase,'boss');
const partner=joinRun(s,'mimi');s.boss.hp=338;cast(s,0);for(let i=0;i<6;i++)step(s,.05);
assert.equal(s.boss.hp,336);assert(s.boss.shielded);assert.equal(s.boss.prisms.length,2);
assert.equal(missionGuide(s).kind,'prism');assert.equal(missionGuide(s).target.id,0);
assert.deepEqual(cleanSagaMessage(snapshot(s,'prism-test')).state.boss.prisms,s.boss.prisms);
assert(!cleanSagaMessage({...snapshot(s,'prism-test'),chapter:10}));
const touch=a=>{partner.x=a.x;partner.y=a.y;step(s,.05);};
touch(s.boss.prisms[1]);assert(!s.boss.prisms[1].lit);
h.mp=h.maxMp;cast(s,3);for(let i=0;i<20;i++)step(s,.05);assert.equal(s.boss.hp,336);
for(const a of s.boss.prisms){assert(!isBlocked(s,a.x,a.y,22,true));touch(a);assert(a.lit);}
assert(!s.boss.shielded);s.boss.hp=168;step(s,.05);assert(s.boss.shielded);assert.equal(s.boss.prisms.length,3);
for(const a of s.boss.prisms){assert(!isBlocked(s,a.x,a.y,22,true));touch(a);assert(a.lit);}
assert(!s.boss.shielded);s.boss.clock=0;step(s,.05);assert(s.hazards.some(a=>a.prism&&a.kind==='circle'));assert(s.hazards.filter(a=>a.prism&&a.kind==='line').length>=4);
assert(saveJourney(p,expeditionCheckpoint(s)));assert.equal(readJourney(p,3).chapter,3);assert(claimChapter(p,3));assert(!claimChapter(p,3));assert(playableChapter(p,4));
console.log('PASS Chapter 4 shield floors, ordered prism activation, twin activation, guide, wire, distinct attack, checkpoint and rewards');

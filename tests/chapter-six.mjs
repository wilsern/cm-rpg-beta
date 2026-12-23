import assert from 'node:assert/strict';
import {createRun,step,cast,joinRun} from '../src/saga/engine.js';
import {cleanSagaMessage,snapshot} from '../src/saga/wire.js';
import {playableChapter,claimChapter,saveJourney,readJourney} from '../src/saga/chapters.js';
import {expeditionCheckpoint,pageNames} from '../src/saga/expedition.js';
import {isBlocked} from '../src/saga/realm-map.js';
import {missionGuide,guideText} from '../src/saga/guide.js';
const p={char:'luna',saga:{cleared:5}};
assert(playableChapter(p,5));assert(!playableChapter(p,6));assert.notDeepEqual(pageNames(4),pageNames(5));
const s=createRun(5,'luna',{trials:[5,5,5],wallet:{gold:50,red:6,blue:6,xp:160}},{chapterOne:true});
assert.equal(s.boss.max,640);const h=s.hero;h.x=s.boss.x-95;h.y=s.boss.y;step(s,.05);assert.equal(s.phase,'boss');
const partner=joinRun(s,'mimi');s.boss.hp=485;cast(s,0);for(let i=0;i<6;i++)step(s,.05);
assert.equal(s.boss.hp,480);assert(s.boss.shielded);assert.equal(s.boss.prisms.length,0);
assert.equal(s.foes.filter(e=>e.frostGuard&&e.hp>0).length,2);
assert.equal(missionGuide(s).kind,'iceGuard');assert(guideText(missionGuide(s),'zh').includes('冰霜守卫'));
assert.equal(cleanSagaMessage(snapshot(s,'frost-test')).state.foes.filter(e=>e.frostGuard).length,2);
assert(!cleanSagaMessage({...snapshot(s,'frost-test'),chapter:10}));
h.mp=h.maxMp;cast(s,3);for(let i=0;i<20;i++)step(s,.05);assert.equal(s.boss.hp,480);
for(const e of s.foes.filter(e=>e.frostGuard))e.hp=0;step(s,.05);
assert(s.boss.shielded);assert.equal(s.boss.prisms.length,1);assert.equal(missionGuide(s).kind,'thaw');
const touch=a=>{partner.x=a.x;partner.y=a.y;step(s,.05);};
for(const a of s.boss.prisms){assert(!isBlocked(s,a.x,a.y,22,true));touch(a);assert(a.lit);}
assert(!s.boss.shielded);s.boss.hp=256;step(s,.05);assert(s.boss.shielded);assert.equal(s.foes.filter(e=>e.frostGuard&&e.hp>0).length,3);
for(const e of s.foes.filter(e=>e.frostGuard))e.hp=0;step(s,.05);assert.equal(s.boss.prisms.length,2);
assert.deepEqual(cleanSagaMessage(snapshot(s,'frost-test')).state.boss.prisms,s.boss.prisms);
for(const a of [...s.boss.prisms].reverse()){assert(!isBlocked(s,a.x,a.y,22,true));touch(a);assert(a.lit);}
assert(!s.boss.shielded);s.boss.clock=0;step(s,.05);assert.equal(s.hazards.filter(a=>a.frost&&a.kind==='circle').length,3);assert.equal(s.hazards.filter(a=>a.frost&&a.kind==='line').length,2);
assert(saveJourney(p,expeditionCheckpoint(s)));assert.equal(readJourney(p,5).chapter,5);assert(claimChapter(p,5));assert(!claimChapter(p,5));assert(playableChapter(p,6));assert(!playableChapter(p,7));
console.log('PASS Chapter 6 ice guard phases, protected health floors, co-op warmth collection, localized guide, wire, ice hazards, checkpoints and one-time reward');

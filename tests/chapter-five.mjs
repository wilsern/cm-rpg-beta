import assert from 'node:assert/strict';
import {createRun,step,cast,joinRun} from '../src/saga/engine.js';
import {cleanSagaMessage,snapshot} from '../src/saga/wire.js';
import {playableChapter,claimChapter,saveJourney,readJourney} from '../src/saga/chapters.js';
import {expeditionCheckpoint,pageNames} from '../src/saga/expedition.js';
import {isBlocked} from '../src/saga/realm-map.js';
import {missionGuide,guideText} from '../src/saga/guide.js';
import {atlasSpecValid,animationFrame,drawImportedHero} from '../src/render-2d/hero-animation.js';
const p={char:'luna',saga:{cleared:4}};
assert(playableChapter(p,4));assert(!playableChapter(p,5));assert.notDeepEqual(pageNames(3),pageNames(4));
const s=createRun(4,'luna',{trials:[5,5,5],wallet:{gold:50,red:6,blue:6,xp:160}},{chapterOne:true});
assert.equal(s.boss.max,560);const h=s.hero;h.x=s.boss.x-95;h.y=s.boss.y;step(s,.05);assert.equal(s.phase,'boss');
const partner=joinRun(s,'mimi');s.boss.hp=425;cast(s,0);for(let i=0;i<6;i++)step(s,.05);
assert.equal(s.boss.hp,420);assert(s.boss.shielded);assert.equal(s.boss.prisms.length,2);
assert.equal(missionGuide(s).kind,'vent');assert(guideText(missionGuide(s),'zh').includes('冷却'));
assert.deepEqual(cleanSagaMessage(snapshot(s,'ember-test')).state.boss.prisms,s.boss.prisms);
assert(!cleanSagaMessage({...snapshot(s,'ember-test'),chapter:10}));
const touch=a=>{partner.x=a.x;partner.y=a.y;step(s,.05);};
h.mp=h.maxMp;cast(s,3);for(let i=0;i<20;i++)step(s,.05);assert.equal(s.boss.hp,420);
for(const a of [...s.boss.prisms].reverse()){assert(!isBlocked(s,a.x,a.y,22,true));touch(a);assert(a.lit);}
assert(!s.boss.shielded);s.boss.hp=224;step(s,.05);assert(s.boss.shielded);assert.equal(s.boss.prisms.length,3);
for(const a of [...s.boss.prisms].reverse()){assert(!isBlocked(s,a.x,a.y,22,true));touch(a);assert(a.lit);}
assert(!s.boss.shielded);s.boss.clock=0;step(s,.05);assert(s.hazards.some(a=>a.ember&&a.kind==='circle'));assert.equal(s.hazards.filter(a=>a.ember&&a.kind==='line').length,3);
assert(saveJourney(p,expeditionCheckpoint(s)));assert.equal(readJourney(p,4).chapter,4);assert(claimChapter(p,4));assert(!claimChapter(p,4));assert(playableChapter(p,5));
const a={path:'assets/characters/animated/luna-run-front.webp',width:256,height:256,columns:4,frames:8,fps:12};
assert(atlasSpecValid(a));assert(!atlasSpecValid({...a,path:'https://example.com/x.webp'}));assert(!atlasSpecValid({...a,width:1024}));
assert.equal(animationFrame({hp:100,motion:{elapsed:.5,duration:1}},0,a),4);
assert.equal(animationFrame({hp:100},1,a),4);assert.equal(drawImportedHero(null,h,0),false);
console.log('PASS Chapter 5 unlock, shield floors, any-order cooling seals, twin activation, guide, wire, hazards, checkpoints, rewards and animation fallback');

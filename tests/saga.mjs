import assert from 'node:assert/strict';
import {CHAPTERS,HEROES,MANA_COST,cleanSaga,canChapter,claimChapter,sagaProgress} from '../src/saga/chapters.js';
import {createRun,step,cast} from '../src/saga/engine.js';
assert.equal(CHAPTERS.length,10);assert.equal(new Set(CHAPTERS.map(x=>x.name[0])).size,10);assert.equal(new Set(CHAPTERS.map(x=>x.boss[0])).size,10);assert.equal(new Set(CHAPTERS.map(x=>JSON.stringify(x.blocks))).size,10);
assert.deepEqual(cleanSaga({cleared:99}),{cleared:10});assert.deepEqual(cleanSaga({cleared:'9'}),{cleared:0});
const p={};assert(!canChapter(p,1));for(let i=0;i<10;i++){assert(canChapter(p,i));assert(claimChapter(p,i));assert.equal(claimChapter(p,i),null);}assert.equal(sagaProgress(p),10);
for(const char of Object.keys(HEROES)){const s=createRun(0,char),h=s.hero;assert(h.hp===HEROES[char].hp&&h.mp===HEROES[char].mp);const x=h.x;step(s,.05,{x:1,y:0});assert(h.x>x);assert(cast(s,2));assert.equal(h.mp,h.maxMp-MANA_COST[1]);assert(!cast(s,2));h.mp=0;assert(!cast(s,3));step(s,.05);assert(h.mp>0);}
for(let i=0;i<10;i++){
 const s=createRun(i,'luna');assert.equal(s.stones.length,3);assert.equal(s.foes.length,3);assert.equal(s.phase,'explore');
 // Drive movement into every seal, and combat through all minions and each actual boss.
 // Arrange proximity for deterministic combat assertions, independently of navigation.
 s.foes.forEach(e=>{s.hero.x=e.x-40;s.hero.y=e.y;for(let j=0;j<300&&e.hp>0;j++){s.hero.mp=s.hero.maxMp;s.hero.hp=s.hero.maxHp;cast(s,1);step(s,.05,{attack:true});}assert.equal(e.hp,0);});
 for(const a of s.stones){s.hero.x=a.x;s.hero.y=a.y;step(s,.05);assert(a.taken);}
 assert.equal(s.phase,'boss');
 s.hero.x=s.boss.x-70;s.hero.y=s.boss.y;
 let last=s.boss.hp;for(let j=0;j<1800&&s.phase==='boss';j++){s.hero.hp=s.hero.maxHp;cast(s,1);cast(s,3);step(s,.05,{attack:true});assert(s.boss.hp<=last);last=s.boss.hp;}
 assert.equal(s.phase,'won','chapter '+(i+1));
}
const lose=createRun(0,'coco');lose.hero.hp=1;const e=lose.foes[0];lose.hero.x=e.x;lose.hero.y=e.y;e.clock=0;step(lose,.05);assert.equal(lose.phase,'lost');assert(!cast(lose,2));
console.log('PASS 10 unique chapter maps and bosses, boss gates, all 10 boss fights, progress/one-time claims, all hero classes, mana, regen, cooldown, movement and defeat');

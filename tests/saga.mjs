import assert from 'node:assert/strict';
import {CHAPTERS,HEROES,MANA_COST,cleanSaga,canChapter,claimChapter,sagaProgress} from '../src/saga/chapters.js';
import {createRun,step,cast} from '../src/saga/engine.js';
import {isBlocked,cameraFor,WORLD_W,WORLD_H,VIEW_W,VIEW_H} from '../src/saga/realm-map.js';
assert.equal(WORLD_W*WORLD_H,VIEW_W*VIEW_H*9);
assert.equal(CHAPTERS.length,10);assert.equal(new Set(CHAPTERS.map(x=>x.name[0])).size,10);assert.equal(new Set(CHAPTERS.map(x=>x.boss[0])).size,10);assert.equal(new Set(CHAPTERS.map(x=>JSON.stringify(x.blocks))).size,10);
assert.deepEqual(cleanSaga({cleared:99}),{cleared:10});assert.deepEqual(cleanSaga({cleared:'9'}),{cleared:0});
const p={};assert(!canChapter(p,1));for(let i=0;i<10;i++){assert(canChapter(p,i));assert(claimChapter(p,i));assert.equal(claimChapter(p,i),null);}assert.equal(sagaProgress(p),10);
for(const char of Object.keys(HEROES)){const s=createRun(0,char),h=s.hero;assert(h.hp===HEROES[char].hp&&h.mp===HEROES[char].mp);const x=h.x;step(s,.05,{x:1,y:0});assert(h.x>x);assert(cast(s,2));assert.equal(h.mp,h.maxMp-MANA_COST[1]);assert(!cast(s,2));h.mp=0;assert(!cast(s,3));step(s,.05);assert(h.mp>0);}
for(let i=0;i<10;i++){
 const s=createRun(i,'luna');assert.equal(s.stones.length,3);assert.equal(s.foes.length,6);assert.equal(s.phase,'explore');
 assert(isBlocked(s,s.boss.x,s.boss.y,18,true));assert(s.map.paths.length>=3);
 // Flood fill the real collision map: all three seals, all six minions and the hub
 // must be reachable without teleportation; the locked boss arena must not.
 const n=40,cols=Math.ceil(WORLD_W/n),rows=Math.ceil(WORLD_H/n);
 const ix=(x,y)=>Math.round(x/n)+Math.round(y/n)*cols;
 const start=ix(s.hero.x,s.hero.y),seen=new Set([start]),q=[start];
 for(let j=0;j<q.length;j++){const k=q[j],x=k%cols,y=Math.floor(k/cols);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,k2=a+b*cols;if(a<0||a>=cols||b<0||b>=rows||seen.has(k2)||isBlocked(s,a*n,b*n,18,true))continue;seen.add(k2);q.push(k2);}}
 for(const a of [...s.stones,...s.foes,s.map.hub])assert(seen.has(ix(a.x,a.y)),'unreachable chapter '+(i+1)+' '+a.x+','+a.y);
 assert(!seen.has(ix(s.boss.x,s.boss.y)));
 assert.deepEqual(cameraFor({x:0,y:0}),{x:0,y:0});assert.deepEqual(cameraFor({x:WORLD_W,y:WORLD_H}),{x:WORLD_W-VIEW_W,y:WORLD_H-VIEW_H});
 // Drive movement into every seal, and combat through all minions and each actual boss.
 // Arrange proximity for deterministic combat assertions, independently of navigation.
 s.foes.forEach(e=>{s.hero.x=e.x-40;s.hero.y=e.y;for(let j=0;j<300&&e.hp>0;j++){s.hero.mp=s.hero.maxMp;s.hero.hp=s.hero.maxHp;cast(s,1);step(s,.05,{attack:true});}assert.equal(e.hp,0);});
 for(const a of s.stones){s.hero.x=a.x;s.hero.y=a.y;step(s,.05);assert(a.taken);}
 assert.equal(s.phase,'approach');
 assert(!isBlocked(s,s.boss.x,s.boss.y,18,true));
 s.hero.x=s.boss.x-70;s.hero.y=s.boss.y;step(s,.05);assert.equal(s.phase,'boss');
 let last=s.boss.hp;for(let j=0;j<1800&&s.phase==='boss';j++){s.hero.hp=s.hero.maxHp;cast(s,1);cast(s,3);step(s,.05,{attack:true});assert(s.boss.hp<=last);last=s.boss.hp;}
 assert.equal(s.phase,'won','chapter '+(i+1));
}
const lose=createRun(0,'coco');lose.hero.hp=1;const e=lose.foes[0];lose.hero.x=e.x;lose.hero.y=e.y;e.clock=0;step(lose,.05);assert.equal(lose.phase,'lost');assert(!cast(lose,2));
console.log('PASS 10 nine-times-larger maps, reachable camps and springs, bounded camera, gated sanctuaries and all 10 boss fights, progress/one-time claims, all hero classes, mana, regen, cooldown, movement and defeat');

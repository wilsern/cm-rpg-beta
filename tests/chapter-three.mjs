import assert from 'node:assert/strict';
import {createRun,step,cast,joinRun} from '../src/saga/engine.js';
import {cleanSagaMessage,snapshot} from '../src/saga/wire.js';
import {playableChapter,claimChapter,saveJourney,readJourney} from '../src/saga/chapters.js';
import {expeditionCheckpoint,pageNames} from '../src/saga/expedition.js';
import {isBlocked} from '../src/saga/realm-map.js';
import {missionGuide} from '../src/saga/guide.js';
import {merchants,merchantNear,buyPotion,usePotion} from '../src/saga/economy.js';
const p={char:'luna',saga:{cleared:2}};
assert(playableChapter(p,2));assert(!playableChapter(p,3));assert.notDeepEqual(pageNames(1),pageNames(2));
const s=createRun(2,'luna',{trials:[5,5,5],wallet:{gold:50,red:6,blue:6,xp:160}},{chapterOne:true});
const ch=s.map.channel;assert(isBlocked(s,ch.x,800,20,true));for(const y of ch.crossings)assert(!isBlocked(s,ch.x,y,20,true));
assert.equal(s.boss.max,400);assert.equal(s.phase,'approach');const h=s.hero;h.x=s.boss.x-95;h.y=s.boss.y;step(s,.05);assert.equal(s.phase,'boss');
const t=joinRun(s,'mimi');s.boss.hp=282;cast(s,0);for(let i=0;i<6;i++)step(s,.05);
assert.equal(s.boss.hp,280);assert(s.boss.shielded);assert(s.boss.echo);
assert.equal(missionGuide(s).kind,'echo');
const msg=cleanSagaMessage(snapshot(s,'river-test'));assert(msg);assert.deepEqual(msg.state.boss.echo,s.boss.echo);
assert(!cleanSagaMessage({...snapshot(s,'river-test'),chapter:10}));
h.mp=h.maxMp;cast(s,3);for(let i=0;i<20;i++)step(s,.05);assert.equal(s.boss.hp,280);
t.x=s.boss.echo.x;t.y=s.boss.echo.y;step(s,.05);assert(!s.boss.shielded);assert.equal(s.boss.echo,null);
s.boss.hp=140;step(s,.05);assert(s.boss.shielded);assert.equal(s.boss.tidePhase,2);t.x=s.boss.echo.x;t.y=s.boss.echo.y;step(s,.05);assert(!s.boss.shielded);
s.boss.clock=0;step(s,.05);assert(s.hazards.some(a=>a.water&&a.kind==='circle'));assert(s.hazards.some(a=>a.water&&a.kind==='line'));
assert(saveJourney(p,expeditionCheckpoint(s)));assert.equal(readJourney(p,2).chapter,2);
assert(claimChapter(p,2));assert(!claimChapter(p,2));assert(playableChapter(p,3));assert(!playableChapter(p,4));
console.log('PASS Chapter 3 river collisions, two shell phases, guide, partner echo collection, wire, water attacks, save and reward');

for(let i=0;i<4;i++){
 const shop=createRun(i,'luna',{wallet:{gold:100,red:1,blue:1,xp:0}},{chapterOne:true});
 const h=shop.hero,npc=merchants(shop)[0],p2=joinRun(shop,'mimi',{wallet:{gold:100,red:1,blue:1,xp:0}});
 assert(merchantNear(shop,h));assert(buyPotion(shop,'red',h));assert.equal(h.wallet.gold,90);
 h.x=npc.x+250;h.y=npc.y;assert(!merchantNear(shop,h));assert(!buyPotion(shop,'blue',h));
 assert.equal(h.wallet.gold,90);assert(merchantNear(shop,p2));assert(buyPotion(shop,'blue',p2));assert.equal(p2.wallet.gold,88);
 h.hp=50;assert(usePotion(shop,'red',h));assert.equal(h.hp,100);
 h.wallet.red=0;h.hp=30;h.potionCd=0;assert.equal(missionGuide(shop).kind,'shop');assert.deepEqual(missionGuide(shop).target,npc);
 for(const a of merchants(shop))assert(!isBlocked(shop,a.x,a.y,22,true));
}
console.log('PASS visible merchant coordinates, proximity-only purchases, independent twin wallets, guide navigation, and use from backpack away from NPC');

import assert from 'node:assert/strict';
import {createRun,joinRun,step,castFor} from '../src/saga/engine.js';
import {buyPotion,usePotion,earn,merchantNear} from '../src/saga/economy.js';
import {snapshot,cleanSagaMessage} from '../src/saga/wire.js';
import {expeditionCheckpoint,activeJourneySeconds} from '../src/saga/expedition.js';
import {saveJourney,readJourney,claimChapter} from '../src/saga/chapters.js';
const s=createRun(0,'luna',null,{chapterOne:true}),h=s.hero;
assert.deepEqual(h.wallet,{gold:0,red:2,blue:1,xp:0});
assert(!buyPotion(s,'red'));earn(h,30,80);assert.equal(h.level,2);
assert.equal(h.maxHp,140);assert(buyPotion(s,'red'));assert.equal(h.wallet.gold,20);assert.equal(h.wallet.red,3);
h.hp=60;h.mp=0;assert(usePotion(s,'red'));assert.equal(h.hp,110);assert(!usePotion(s,'blue'));
for(let i=0;i<61;i++)step(s,.05);assert.equal(h.mp,0);assert(usePotion(s,'blue'));assert.equal(h.mp,40);
const p=joinRun(s,'coco');assert.notEqual(p.wallet,h.wallet);assert.equal(p.hp,100);assert.equal(p.mp,130);
const x=p.x;step(s,.05,{}, {x:1,y:0});assert(p.x>x);assert(castFor(s,p,1));assert.equal(p.mp,112);assert.equal(h.mp,40);
p.hp=0;p.x=h.x;p.y=h.y;for(let i=0;i<61;i++)step(s,.05);assert(p.hp>0);
const c=s.expedition.camps[0];h.x=c.x;h.y=c.y;p.x=c.x-15;p.y=c.y;for(let i=0;i<100;i++){step(s,.05,{x:.2},{x:-.2});}
assert(activeJourneySeconds(s)<=5.001);assert(activeJourneySeconds(s)>0);
const msg=snapshot(s,'test-run');assert(cleanSagaMessage(msg));assert(!cleanSagaMessage({...msg,payload:'{"__proto__":{}}'}));assert.equal(cleanSagaMessage({t:'saga-input',run:'test-run',x:900,y:-900,action:'cheat'}).action,null);
const data={char:'luna'};assert(saveJourney(data,expeditionCheckpoint(s)));assert.deepEqual(readJourney(data,0).wallet,h.wallet);
const b=createRun(0,'luna',{trials:[5,5,5],wallet:{gold:100,red:8,blue:8,xp:320}},{chapterOne:true});joinRun(b,'mimi');b.hero.x=b.boss.x-80;b.hero.y=b.boss.y;step(b,.05);assert.equal(b.phase,'boss');assert(!merchantNear(b));assert(!buyPotion(b,'red'));b.boss.hp=120;step(b,.05);assert(b.boss.summoned);assert.equal(b.foes.length,2);b.boss.hp=50;b.boss.clock=0;step(b,.05);assert(b.hazards.some(a=>a.kind==='line'));
assert(claimChapter(data,0));assert(!claimChapter(data,0));
console.log('PASS chapter one economy, level growth, no passive mana, potion cooldown and purchase restrictions, independent twin controls, revive, single journal clock, bounded wire, boss phases, checkpoint and one-time reward');

// All transfers are host-owned, confirmed by the recipient and saved as one pair.
const v=createRun(0,'luna',null,{chapterOne:true}),t=joinRun(v,'mimi');
const {offerVault,respondVault,vaultReady}=await import('../src/saga/vault.js');
earn(v.hero,20,0);assert(vaultReady(v));assert(offerVault(v,'host','gold',0));let id=v.vault.offer.id;
assert(!respondVault(v,'host',id,true,1,()=>true));assert(!respondVault(v,'guest',id,true,1,()=>false));assert.equal(v.hero.wallet.gold,20);assert.equal(t.wallet.gold,0);
assert(offerVault(v,'host','gold',2));id=v.vault.offer.id;assert(respondVault(v,'guest',id,true,3,()=>true));assert.equal(v.hero.wallet.gold,15);assert.equal(t.wallet.gold,5);assert(!respondVault(v,'guest',id,true,4,()=>true));
assert(offerVault(v,'guest','swap',5));assert(respondVault(v,'host',v.vault.offer.id,true,6,()=>true));assert.equal(t.wallet.red,1);assert.equal(v.hero.wallet.red,3);assert.equal(t.wallet.blue,2);assert.equal(v.hero.wallet.blue,0);
const cp=expeditionCheckpoint(v),saved={char:'luna'};assert(saveJourney(saved,cp));const restored=createRun(0,'luna',readJourney(saved,0),{chapterOne:true});assert.deepEqual(joinRun(restored,'mimi').wallet,t.wallet);
assert(offerVault(v,'host','red',10));assert(!respondVault(v,'guest',v.vault.offer.id,true,21000,()=>true));
console.log('PASS Friendship Vault: recipient confirmation, rejected duplicate, save rollback, gold gift, potion swap, paired checkpoint restore and expiry');

assert.deepEqual(cleanSagaMessage({t:'saga-closed',run:'test-run'}),{t:'saga-closed',run:'test-run'});
assert.equal(cleanSagaMessage({t:'saga-leave'}),null);
assert.equal(cleanSagaMessage({...msg,payload:JSON.stringify({...JSON.parse(msg.payload),chapterOne:false})}),null);
console.log('PASS closed/leave run identity and snapshot field allowlist');

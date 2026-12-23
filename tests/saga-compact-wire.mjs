import assert from 'node:assert/strict';
import {createRun,joinRun,step} from '../src/saga/engine.js';
import {snapshot,cleanSagaMessage} from '../src/saga/wire.js';
import {createGuestView} from '../src/saga/guest-view.js';
const s=createRun(5,'luna',null,{chapterOne:true});joinRun(s,'coco');const camp=s.map.camps[0];s.hero.x=s.partner.x=camp.x;s.hero.y=s.partner.y=camp.y;step(s,.05,{x:1,y:0});assert(s.foes.length>0);
const old=snapshot(s,'test'),compact=snapshot(s,'test',true),clean=cleanSagaMessage(compact);assert(clean);assert(cleanSagaMessage(old));const oldBytes=JSON.stringify(old).length,newBytes=JSON.stringify(compact).length;assert(newBytes<oldBytes);assert.deepEqual(clean.state.hero,s.hero);assert.deepEqual(clean.state.partner,s.partner);assert.deepEqual(clean.state.foes,s.foes);assert.deepEqual(clean.state.expedition.camps[0].foes.map(f=>f.hp),s.expedition.camps[0].foes.map(f=>f.hp));assert.equal(new Set(s.foes.map(f=>f.viewId)).size,s.foes.length);assert(!cleanSagaMessage({...compact,payload:{...compact.payload,constructor:{}}}));
const view=createGuestView();const before=view.frame(s,{x:0,y:0},1/30,0,true,'test');const e=s.foes[0];e.x+=20;const after=view.frame(s,{x:0,y:0},1/30,.03,true,'test');assert(after.foes[0].x>before.foes[0].x&&after.foes[0].x<e.x);assert.equal(after.foes[0].hp,e.hp);
console.log(`PASS compact wire ${oldBytes} → ${newBytes} bytes (${Math.round(100*(1-newBytes/oldBytes))}% less), unchanged authority, monster interpolation and validation`);

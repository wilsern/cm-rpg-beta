import assert from 'node:assert/strict';
import {createRun,joinRun,step} from '../src/saga/engine.js';
import {snapshot,cleanSagaMessage} from '../src/saga/wire.js';
const s=createRun(5,'luna',null,{chapterOne:true});joinRun(s,'coco');const camp=s.map.camps[0];s.hero.x=s.partner.x=camp.x;s.hero.y=s.partner.y=camp.y;step(s,.05,{x:1,y:0});assert(s.foes.length>0);
const old=snapshot(s,'test'),compact=snapshot(s,'test',true),clean=cleanSagaMessage(compact);assert(clean);assert(cleanSagaMessage(old));const oldBytes=JSON.stringify(old).length,newBytes=JSON.stringify(compact).length;assert(newBytes<oldBytes);// The compact form keeps every field; numbers are rounded to three decimals.
const near=(a,b,path='')=>{if(typeof b==='number')return assert(Math.abs(a-b)<=.0006,`${path}: ${a} ${b}`);if(b&&typeof b==='object'){assert(a,path);assert.deepEqual(Object.keys(a).sort(),Object.keys(b).filter(k=>b[k]!==undefined).sort(),path);for(const k in b)if(b[k]!==undefined)near(a[k],b[k],path+'.'+k);return;}assert.equal(a,b,path);};
near(clean.state.hero,s.hero);near(clean.state.partner,s.partner);near(clean.state.foes,s.foes);assert.deepEqual(clean.state.expedition.camps[0].foes.map(f=>f.hp),s.expedition.camps[0].foes.map(f=>f.hp));for(const c of clean.state.expedition.camps)assert(c.foes.every(e=>clean.state.foes.includes(e)&&e.camp===c.id),'camp monsters are the ones in the big list');assert.equal(new Set(s.foes.map(f=>f.viewId)).size,s.foes.length);assert(!cleanSagaMessage({...compact,payload:{...compact.payload,constructor:{}}}));
// A swing does not carry the whole monster it aims at, and the own arrows and effects of the joining hero are marked.
for(let i=0;i<90;i++)step(s,1/60,{x:0,y:0,attack:true},{x:0,y:0,attack:true});let marked=0,plain=0,swings=0;
for(let i=0;i<240;i++){s.hero.hp=s.partner.hp=90;step(s,1/60,{x:0,y:0,attack:true},{x:0,y:0,attack:true});const m=cleanSagaMessage(JSON.parse(JSON.stringify(snapshot(s,'test',true,{q:i+1,ack:[7,120,5]}))));assert(m);assert.deepEqual(m.ack,[7,120,5]);assert.equal(m.q,i+1);for(const h of [m.state.hero,m.state.partner])if(h.motion){swings++;assert(!('target' in h.motion));assert(h.motion.aim&&h.motion.release>0);}for(const b of m.state.bolts){assert(!b.owner&&!b.target);b.own?marked++:plain++;}for(const f of m.state.fx)f.own?marked++:plain++;}
assert(swings>50&&marked>50&&plain>50,`${swings} ${marked} ${plain}`);
// Broken or hostile numbers never get through.
assert.deepEqual(cleanSagaMessage({...compact,ack:['x',-4,1e12],q:'9'}).ack,[0,0,0]);assert.equal(cleanSagaMessage({...compact,q:-1}).q,0);
assert.deepEqual(cleanSagaMessage({t:'saga-input',run:'test',x:.5,y:9,attack:true,action:'2',n:12,rest:'yes'}),{t:'saga-input',run:'test',x:.5,y:1,attack:true,action:'2',n:12,rest:false});
console.log(`PASS compact wire ${oldBytes} → ${newBytes} bytes (${Math.round(100*(1-newBytes/oldBytes))}% less), every field kept, own arrows and effects marked, swings without their target, numbers checked`);

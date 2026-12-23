// The joining tablet goes on alone from the last picture it received: every chapter, at a camp and at the guardian.
import assert from 'node:assert/strict';
import {createRun,step,joinRun,castFor,takeOver} from '../src/saga/engine.js';
import {cleanSagaMessage,snapshot} from '../src/saga/wire.js';
import {CHAPTERS} from '../src/saga/chapters.js';
// What tablet B holds after a message, exactly as ui.js does it.
const receive=(g,m)=>{const v=cleanSagaMessage(m).state;Object.assign(g,v,{hero:v.partner,partner:v.hero});};
const wire=m=>JSON.parse(JSON.stringify(m));
for(let i=0;i<CHAPTERS.length;i++){
 // In the middle of a trial.
 const a=createRun(i,'luna',null,{chapterOne:true}),b=createRun(i,'coco',null,{chapterOne:true});joinRun(a,'coco');const c=a.map.camps[1];for(const h of [a.hero,a.partner]){h.x=c.x+30;h.y=c.y;}
 for(let k=0;k<160;k++){castFor(a,a.partner,k%2);step(a,.05,{x:Math.cos(a.time),y:Math.sin(a.time)},{x:-Math.sin(a.time),y:Math.cos(a.time),attack:true});}
 a.partner.wallet.red=3;a.hero.wallet.red=1;receive(b,wire(snapshot(a,'r',true)));assert(b.partner);const at={x:b.hero.x,y:b.hero.y,hp:b.hero.hp},secs=b.expedition.camps[1].elapsed,alive=b.foes.filter(e=>e.hp>0).length;assert(secs>0);
 takeOver(b);assert.equal(b.partner,null);assert.equal(b.hero.char,'coco');assert.equal(b.hero.wallet.red,3,'own supplies');assert.deepEqual({x:b.hero.x,y:b.hero.y,hp:b.hero.hp},at,'same place and life');assert.equal(b.expedition.camps[1].elapsed,secs);assert.equal(b.foes.filter(e=>e.hp>0).length,alive);
 // It plays on: a whole trial can be finished, and the hero moves.
 const h=b.hero,x0=h.x;step(b,.05,{x:1,y:0});step(b,.05,{x:1,y:0});assert(h.x!==x0);
 for(let k=0;k<9000&&b.expedition.camps[1].done===0;k++){h.hp=h.maxHp;h.mp=h.maxMp;const rune=b.expedition.camps[1].runes.find(r=>!r.taken),foe=b.foes.filter(e=>e.hp>0).sort((p,q)=>Math.hypot(p.x-h.x,p.y-h.y)-Math.hypot(q.x-h.x,q.y-h.y))[0],t=rune||(foe&&Math.hypot(foe.x-h.x,foe.y-h.y)>200?foe:{x:c.x+Math.cos(b.time)*90,y:c.y+Math.sin(b.time)*90}),d=Math.hypot(t.x-h.x,t.y-h.y)||1;castFor(b,h,k%4);step(b,.05,{x:(t.x-h.x)/d,y:(t.y-h.y)/d,attack:true});}
 assert.equal(b.expedition.camps[1].done,1,'chapter '+(i+1)+' trial finished alone');assert.equal(new Set(b.foes.map(e=>e.viewId)).size,b.foes.length);
 // In the guardian fight, resting: the hero stands up again and the fight goes on.
 const g=createRun(i,'mimi',{trials:[5,5,5]},{chapterOne:true}),j=createRun(i,'luna',null,{chapterOne:true});joinRun(g,'luna');for(const q of [g.hero,g.partner]){q.x=g.map.boss.x-110;q.y=g.map.boss.y+20;}step(g,.05);assert.equal(g.phase,'boss');g.boss.hp=g.boss.max*.72;step(g,.05);
 if(i===7||i===9&&g.boss.bowl){const s0=g.boss.prisms[0];g.partner.x=s0.x;g.partner.y=s0.y;step(g,.05);assert.equal(s0.by,'twin');}
 g.partner.hp=i===7?g.partner.hp:0;receive(j,wire(snapshot(g,'r',true)));takeOver(j);assert(j.hero.hp>0&&j.phase==='boss');if(i===7)assert.equal(j.boss.prisms[0].by,'host','the star stays in this hero’s hands');for(let k=0;k<60;k++)step(j,.05,{x:0,y:0,attack:true});assert(['boss','won'].includes(j.phase));if(i===7)assert.equal(j.hero.carry,j.boss.prisms[0].id);
}
console.log('PASS take over: ten chapters, same place, life, supplies and trial, monsters fight on, trial finished alone, guardian fight goes on');

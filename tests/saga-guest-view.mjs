import assert from 'node:assert/strict';
import {createRun,joinRun,step,castFor} from '../src/saga/engine.js';
import {createGuestView} from '../src/saga/guest-view.js';
import {snapshot,cleanSagaMessage} from '../src/saga/wire.js';
import {isBlocked} from '../src/saga/realm-map.js';
import {PeerManager} from '../src/net/peer-manager.js';
const right={x:1,y:0,attack:false},idle={x:0,y:0,attack:false},DT=1/60,F=1000/60;
// The joining tablet's copy of the game: gets what the wire carries, with the heroes swapped.
function twin(index,char,hostChar='luna'){
 const s=createRun(index,hostChar,null,{chapterOne:true});joinRun(s,char);const g=createRun(index,char,null,{chapterOne:true}),view=createGuestView();let q=0;
 const show=(ack,now)=>{const m=cleanSagaMessage(JSON.parse(JSON.stringify(snapshot(s,'r',true,{q:++q,ack}))));assert(m);Object.assign(g,m.state,{hero:m.state.partner,partner:m.state.hero});view.receive(g,m.ack,now,'r');};
 return {s,g,view,show};
}
{ // Walking answers in the first drawn frame and the received state is never changed.
 const {s,g,view,show}=twin(0,'coco');let now=1000;show([0,0,0],now);const seen=JSON.stringify(g),speed=225*DT;view.sent(1);
 let d=view.frame(g,right,DT,true,now+=F);assert(Math.abs(d.hero.x-g.hero.x-speed)<.6,'the first step is a whole step: '+(d.hero.x-g.hero.x));assert.equal(d.hero.move,1);
 let x=d.hero.x;for(let i=0;i<14;i++){d=view.frame(g,right,DT,true,now+=F);assert(Math.abs(d.hero.x-x-speed)<.6,'even steps');x=d.hero.x;}
 assert.equal(JSON.stringify(g),seen,'the view only shows; it does not change the state');assert.equal(d.hero.hp,g.hero.hp);assert.equal(d.hero.mp,g.hero.mp);assert.deepEqual(d.hero.wallet,g.hero.wallet);
 // The first tablet used the same input 40 ms later than this one: nothing to correct, no jump.
 for(let i=0;i<9;i++)step(s,DT,idle,right);show([1,9*F,0],now);const before=d.hero.x;d=view.frame(g,right,DT,true,now+=F);assert(Math.abs(d.hero.x-before-speed)<.6,'a late picture does not pull the hero back: '+(d.hero.x-before));
 // Nothing arrives any more: the hero stops instead of running far away.
 const at=d.hero.x;for(let i=0;i<30;i++)d=view.frame(g,right,DT,false,now+=F);assert(Math.abs(d.hero.x-at)<3);assert.equal(d.hero.move,0);
 // The first tablet says the hero is somewhere else: a small mistake is repaired softly, a lift at once.
 for(let i=0;i<60;i++)step(s,DT,idle,idle);s.partner.x+=40;view.sent(2);show([2,1000,0],now);let old=d.hero.x,most=0;for(let i=0;i<60;i++){d=view.frame(g,idle,DT,true,now+=F);most=Math.max(most,Math.abs(d.hero.x-old));old=d.hero.x;}
 assert(most<14,'soft repair '+most.toFixed(1));assert(Math.abs(d.hero.x-g.hero.x)<3,'the right place in the end');
 s.partner.x+=600;view.sent(3);show([3,1000,0],now);d=view.frame(g,idle,DT,true,now+=F);assert(Math.abs(d.hero.x-s.partner.x)<1,'a lift is shown at once');
}
{ // Never through a wall.
 const {s,g,view,show}=twin(2,'coco');s.partner.x=s.map.channel.x-s.map.channel.width/2-20;s.partner.y=750;let now=0;show([0,0,0],now);view.sent(1);
 for(let j=0;j<40;j++){const v=view.frame(g,right,DT,true,now+=F);assert(!isBlocked(g,v.hero.x,v.hero.y,18,true));assert(v.hero.x<g.map.channel.x);}
}
for(const char of ['luna','mimi','coco'])for(const k of [0,1,2,3]){ // A skill starts on this screen at once and is not shown twice when the first tablet's picture arrives.
 const {s,g,view,show}=twin(1,char),c=s.map.camps[0];Object.assign(s.hero,{x:c.x-60,y:c.y});Object.assign(s.partner,{x:c.x+40,y:c.y});step(s,DT,right);for(let i=0;i<20;i++)step(s,DT,idle);assert(s.foes.length);s.foes.forEach((e,j)=>{if(j)e.hp=0;else Object.assign(e,{x:s.partner.x+(char==='luna'?90:230),y:s.partner.y,hp:500,max:500});});s.partner.mp=s.partner.maxMp;
 let now=0,n=1;show([0,0,0],now);view.frame(g,idle,DT,true,now+=F);const hp=JSON.stringify(g.foes.map(e=>e.hp));view.sent(n);assert.equal(view.act(k,n),true);let d=view.frame(g,idle,DT,true,now+=F);assert.equal(d.hero.motion?.kind,k,'the swing starts at once');assert(d.fx.some(f=>f.kind==='charge'));
 let last=d.hero.motion.elapsed,used=0;const shown=[];
 for(let i=0;i<50;i++){ // 6 frames of Wi-Fi each way
  if(i===6)assert(castFor(s,s.partner,k));step(s,DT,idle,idle);if(i>=6)used+=F;if(i%3===0&&i>=6)show([1,used,1],now);else if(i%3===0)show([0,0,0],now);
  d=view.frame(g,idle,DT,true,now+=F);if(d.hero.motion?.kind===k){assert(d.hero.motion.elapsed>=last-1e-9,'the swing never starts again');last=d.hero.motion.elapsed;}else last=9;
  shown.push(d.bolts.length);assert.equal(d.fx.filter(f=>f.own&&f.kind==='charge').length,0,'the picture’s copy of the own effect is left out');
 }
 assert.equal(d.hero.motion,null);if(k===0&&char!=='luna')assert.equal(Math.max(...shown),1,'one arrow, not two');
 assert.equal(hp.includes('null'),false);assert(Math.hypot(d.hero.x-s.partner.x,d.hero.y-s.partner.y)<3,'same place after the skill');
}
{ // The first tablet refuses a skill (it knows better): the swing ends, no mana is gone.
 const {s,g,view,show}=twin(0,'mimi');let now=0;show([0,0,0],now);view.sent(1);assert(view.act(1,1));s.partner.cool[1]=5;let d;for(let i=0;i<30;i++){step(s,DT,idle,idle);if(i%3===0)show(i<4?[0,0,0]:[1,(i-3)*F,1],now);d=view.frame(g,idle,DT,true,now+=F);}
 assert.equal(d.hero.motion,null);assert.equal(d.hero.mp,s.partner.mp);
 s.partner.mp=3;s.partner.cool=[0,0,0,0];view.sent(2);show([2,500,1],now);view.sent(3);assert.equal(view.act(3,3),false,'no mana, no swing');
}
{ // Arrows, effects, the twin and the monsters move in every drawn frame, though a picture comes only every third one.
 const {s,g,view,show}=twin(1,'coco','mimi'),c=s.map.camps[0];Object.assign(s.hero,{x:c.x-60,y:c.y});Object.assign(s.partner,{x:c.x+300,y:c.y+150});for(let i=0;i<30;i++)step(s,DT,right,idle);let now=0,frozen=0,n=0,twinSteps=[],arrows=0,old=null;
 for(let i=0;i<240;i++){s.hero.hp=100;s.partner.hp=100;if(i%40===0)castFor(s,s.hero,0);const a=i/60*1.2;step(s,DT,{x:Math.cos(a),y:Math.sin(a)},idle);if(i%3===0)show([0,0,0],now+30);const d=view.frame(g,idle,DT,true,now+=F);
  if(old&&i>30){for(const f of d.fx){const o=old.fx.find(q=>q.kind===f.kind&&q.x===f.x&&q.y===f.y);if(o){n++;if(o.t<=f.t)frozen++;}}for(const b of d.bolts){const o=old.bolts.find(q=>q.vx===b.vx&&q.vy===b.vy);if(o){arrows++;const v=Math.hypot(b.x-o.x,b.y-o.y)/DT;assert(v>450&&v<850,'arrow speed '+v);}}twinSteps.push(Math.hypot(d.partner.x-old.partner.x,d.partner.y-old.partner.y)/DT);}old=d;}
 assert(n>40&&frozen===0,`effects ${n}, standing still ${frozen}`);assert(arrows>20);assert(Math.min(...twinSteps)>150&&Math.max(...twinSteps)<330,`twin ${Math.min(...twinSteps)}–${Math.max(...twinSteps)} px/s`);
}
// No realtime packets are enqueued behind a congested data channel; reliable commands still send.
const fake={conn:{bufferSize:1,dataChannel:{bufferedAmount:0}},sent:0,send(){this.sent++;return true;}},rt=PeerManager.prototype.sendRealtime;
assert.equal(rt.call(fake,{}),false);fake.conn.bufferSize=0;fake.conn.dataChannel.bufferedAmount=70000;assert.equal(rt.call(fake,{}),false);fake.conn.dataChannel.bufferedAmount=0;assert.equal(rt.call(fake,{}),true);assert.equal(fake.sent,1);
fake.fast={readyState:'open',bufferedAmount:40000};fake.fastAt=performance.now();assert.equal(rt.call(fake,{}),false,'the fast lane is full');fake.fast.bufferedAmount=0;assert.equal(rt.call(fake,{}),true);assert.equal(fake.sent,2);fake.fast.readyState='closed';let lane='?';fake.send=(m,l)=>{lane=l;return true;};assert.equal(rt.call(fake,{}),true);assert.equal(lane,null,'without the fast lane the main one is used');fake.fast.readyState='open';rt.call(fake,{});assert.equal(lane,fake.fast);fake.fastAt=performance.now()-3500;rt.call(fake,{});assert.equal(lane,null,'a silent fast lane is not trusted');
console.log('PASS guest view: own hero answers at once with even steps, no pull back by late pictures, soft repair, lifts, walls, stop when nothing comes, skills shown once, refused skill undone, arrows, effects and twin move in every frame, received state untouched, both lanes held back when full');

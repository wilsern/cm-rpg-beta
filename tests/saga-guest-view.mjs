import assert from 'node:assert/strict';
import {createRun,joinRun} from '../src/saga/engine.js';
import {createGuestView} from '../src/saga/guest-view.js';
import {isBlocked} from '../src/saga/realm-map.js';
import {PeerManager} from '../src/net/peer-manager.js';
const s=createRun(0,'coco',null,{chapterOne:true});joinRun(s,'luna');const view=createGuestView(),input={x:1,y:0,attack:false},idle={x:0,y:0,attack:false};
const original=JSON.stringify(s);let rendered=view.frame(s,input,1/60,0,true,'r');assert(rendered.hero.x>s.hero.x);assert.equal(rendered.hero.move,1);assert.equal(JSON.stringify(s),original);assert.equal(rendered.hero.mp,s.hero.mp);
let previous=rendered.hero.x,maxJump=0;for(let frame=1;frame<=60;frame++){if(frame%6===0)s.hero.x+=22.5;const base=JSON.stringify(s);rendered=view.frame(s,input,1/60,frame%6/60,true,'r');maxJump=Math.max(maxJump,Math.abs(rendered.hero.x-previous));previous=rendered.hero.x;assert.equal(JSON.stringify(s),base);assert(Math.abs(rendered.hero.x-s.hero.x)<=90);}
assert(maxJump<12,`guest still jumps: ${maxJump}`);for(let j=0;j<60;j++)rendered=view.frame(s,idle,1/60,.1,true,'r');assert(Math.abs(rendered.hero.x-s.hero.x)<.1);assert.strictEqual(view.frame(s,input,1/60,.4,false,'r'),s);
const river=createRun(2,'coco',null,{chapterOne:true});joinRun(river,'luna');river.hero.x=river.map.channel.x-river.map.channel.width/2-20;river.hero.y=750;for(let j=0;j<30;j++){const v=view.frame(river,input,1/60,.1,true,'river');assert(!isBlocked(river,v.hero.x,v.hero.y,18,true));assert(v.hero.x<river.map.channel.x);}
// No realtime packets are enqueued behind a congested data channel; reliable commands still send.
const fake={conn:{bufferSize:1,dataChannel:{bufferedAmount:0}},sent:0,send(){this.sent++;return true;}};
assert.equal(PeerManager.prototype.sendRealtime.call(fake,{}),false);fake.conn.bufferSize=0;fake.conn.dataChannel.bufferedAmount=70000;assert.equal(PeerManager.prototype.sendRealtime.call(fake,{}),false);fake.conn.dataChannel.bufferedAmount=0;assert.equal(PeerManager.prototype.sendRealtime.call(fake,{}),true);assert.equal(fake.sent,1);
console.log(`PASS guest immediate visual movement, snapshot smoothing (${maxJump.toFixed(1)}px max frame jump vs 22.5px snapshots), collision, convergence, stale freeze, unchanged authority and backpressure`);

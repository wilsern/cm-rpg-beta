import assert from 'node:assert/strict';
import {createRun,joinRun,step,castFor} from '../src/saga/engine.js';
import {snapshot,cleanSagaMessage} from '../src/saga/wire.js';
import {createGuestView,LIVE_MS} from '../src/saga/guest-view.js';
import {isBlocked} from '../src/saga/realm-map.js';
// Two tablets and an imitation of home Wi-Fi (uneven delay, short gaps, lost packets) with the real rules on both sides.
// Measured is what the child at the second tablet sees: how evenly things move from one drawn picture to the next.
let seed=1;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const wifi={good:()=>3+rnd()*7,home:()=>8+rnd()*22+(rnd()<.02?40+rnd()*90:0),busy:()=>15+rnd()*45+(rnd()<.05?80+rnd()*140:0)};
function play({net,index=0,char='mimi',secs=30,loss=0,hostFps=60,start=null,prepare=null,child}){
 seed=11+index;const s=createRun(index,'luna',null,{chapterOne:true});joinRun(s,char);const c=start||s.map.camps[0];Object.assign(s.hero,{x:c.x-60,y:c.y-40});Object.assign(s.partner,{x:c.x+60,y:c.y+40});prepare?.(s);
 const g=createRun(index,char,null,{chapterOne:true}),view=createGuestView(),up=[],down=[],post=(q,at,m)=>{if(rnd()>=loss){q.push({t:at+wifi[net](),m});q.sort((a,b)=>a.t-b.t);}};
 let remote={x:0,y:0,attack:false,n:0},held=0,button=0,sent=-1e9,q=0,seen=0,n=0,wire=-1e9,last=null,got=-1e9,busyTill=0,heard=0,hPrev=0,gPrev=0,hNext=0,gNext=5,soon=false;const out=[],late=[];let press=null;
 for(let now=0;now<secs*1000;now++){
  if(now>=hNext){hNext=now+1000/hostFps+(rnd()<.02?16:0);const dt=Math.min(.05,(now-hPrev)/1000);hPrev=now;
   while(up.length&&up[0].t<=now){const m=up.shift().m;heard=now;if(m.n>=remote.n){if(m.n>remote.n)held=0;remote=m;}if(m.action){button=Math.max(button,m.n);castFor(s,s.partner,+m.action);soon=true;}}
   s.hero.hp=s.hero.maxHp;s.partner.hp=s.partner.maxHp;s.partner.mp=Math.max(60,s.partner.mp);if(s.boss.hp<s.boss.max*.8)s.boss.hp=s.boss.max*.8;const a=now/1000*.9,old=now-heard>400;
   step(s,dt,{x:Math.cos(a),y:Math.sin(a),attack:Math.floor(now/3000)%2===0},old?{x:0,y:0}:remote);if(!old)held+=dt*1000;
   if(now-sent>45||soon){soon=false;sent=now;post(down,now,JSON.stringify(snapshot(s,'r',true,{q:++q,ack:[remote.n,Math.round(held),button]})));}}
  if(now>=gNext){gNext=now+16.667+(rnd()<.02?16:0);const dt=Math.min(.05,(now-gPrev)/1000);gPrev=now;
   while(down.length&&down[0].t<=now){const m=cleanSagaMessage(JSON.parse(down.shift().m));assert(m);if(m.q<=seen)continue;seen=m.q;got=now;Object.assign(g,m.state,{hero:m.state.partner,partner:m.state.hero});view.receive(g,m.ack,now,'r');}
   if(!seen)continue;const cmd=child(now/1000,s),input={x:cmd.x,y:cmd.y,attack:!!cmd.attack},live=now-got<LIVE_MS,busy=!!(input.x||input.y||input.attack),was=last&&(last.x||last.y||last.attack),changed=!last||Math.abs(input.x-last.x)>.02||Math.abs(input.y-last.y)>.02||input.attack!==last.attack;if(busy)busyTill=now+250;
   if(changed&&(!busy||!was||now-wire>30)||now-wire>(now<busyTill?45:95)){view.sent(++n);post(up,now,cleanSagaMessage({t:'saga-input',run:'r',...input,n}));wire=now;last=input;}
   if(cmd.press!==undefined&&!press&&live){view.sent(++n);if(view.act(cmd.press,n,live))press={now,k:cmd.press};up.push({t:now+wifi[net](),m:cleanSagaMessage({t:'saga-input',run:'r',...input,action:String(cmd.press),n})});up.sort((a,b)=>a.t-b.t);}
   const d=view.frame(g,input,dt,live,now);if(press&&d.hero.motion?.kind===press.k){late.push(now-press.now);press=null;}
   assert(!isBlocked(g,d.hero.x,d.hero.y,17.9,true),`own hero in a wall at ${d.hero.x.toFixed(0)},${d.hero.y.toFixed(0)}`);
   out.push({now,dt,input,h:{x:d.hero.x,y:d.hero.y,dash:!!d.hero.dash},p:{x:d.partner.x,y:d.partner.y},f:d.foes.map(e=>({i:e.viewId,x:e.x,y:e.y})),b:d.bolts.map(b=>({x:b.x,y:b.y,vx:b.vx,vy:b.vy})),fx:d.fx.map(f=>({k:f.kind,x:f.x,y:f.y,t:f.t})),t:d.time});}
 }
 const end=out.at(-1);return {out,late,off:Math.hypot(end.h.x-s.partner.x,end.h.y-s.partner.y),delay:view.delay};
}
function look({out,late}){
 const vel=(p,q,dt)=>({x:(q.x-p.x)/dt,y:(q.y-p.y)/dt}),d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),avg=a=>a.reduce((x,y)=>x+y,0)/(a.length||1),own=[],twin=[],mon=[];let hitch=0,stop=0,arrows=0,frozen=0,fx=0,back=0;
 for(let i=3;i<out.length;i++){const z=out[i-2],a=out[i-1],c=out[i];if(c.t<a.t)back++;
  if([a,c,out[i-3]].every(q=>Math.hypot(q.input.x-z.input.x,q.input.y-z.input.y)<.06)&&![z,a,c].some(q=>q.h.dash)){const k=d(vel(z.h,a.h,a.dt),vel(a.h,c.h,c.dt));own.push(k);if(k>60)hitch++;}
  twin.push(d(vel(z.p,a.p,a.dt),vel(a.p,c.p,c.dt)));for(const e of c.f){const o=a.f.find(x=>x.i===e.i),w=z.f.find(x=>x.i===e.i);if(o&&w)mon.push(d(vel(w,o,a.dt),vel(o,e,c.dt)));}
  for(const e of c.b){const o=a.b.find(p=>p.vx===e.vx&&p.vy===e.vy&&d(p,e)<120);if(o){arrows++;if(d(o,e)<1)stop++;}}for(const e of c.fx){const o=a.fx.find(p=>p.k===e.k&&p.x===e.x&&p.y===e.y&&p.t>=e.t);if(o){fx++;if(o.t===e.t)frozen++;}}}
 return {own:avg(own),hitches:hitch/(own.length/3600),twin:avg(twin),monsters:avg(mon),arrows:stop/(arrows||1),effects:frozen/(fx||1),late:avg(late),back};
}
// The child walks in curves, turns sharply every 1.7 s, holds attack half of the time and uses a skill every 4 s.
const child=t=>{const leg=Math.floor(t/1.7),a=leg*2.1+Math.sin(t*1.3)*.5,c={x:Math.cos(a),y:Math.sin(a),attack:Math.floor(t/2)%2===0};if(t%4>3&&t%4<3.02)c.press=1+Math.floor(t/4)%3;return c;};
const table={};
for(const [net,loss,limit] of [['good',0,40],['home',.005,75],['busy',.02,150]]){const rows=['luna','mimi','coco'].map(char=>look(play({net,loss,char,child,index:1}))),r=Object.fromEntries(Object.keys(rows[0]).map(k=>[k,rows.reduce((n,v)=>n+v[k],0)/3]));table[net]=r;
 // The version before had: twin 80–100, monsters 26–31, 78–81 % of arrow and 89 % of effect pictures standing still, 170–515 hitches a minute, skills 70–140 ms late.
 assert(r.twin<18,`${net}: twin ${r.twin}`);assert(r.monsters<7,`${net}: monsters ${r.monsters}`);assert(r.arrows<.03,`${net}: arrows standing still ${r.arrows}`);assert(r.effects<.06,`${net}: effects standing still ${r.effects}`);assert(r.hitches<limit,`${net}: hitches ${r.hitches}`);assert(r.own<14,`${net}: own hero ${r.own}`);assert(r.late<3,`${net}: skill shown after ${r.late} ms`);assert.equal(r.back,0,'time never runs backwards on the screen');}
console.table(Object.fromEntries(Object.entries(table).map(([k,r])=>[k,{'own hero shake':+r.own.toFixed(1),'hitches/min':Math.round(r.hitches),'twin shake':+r.twin.toFixed(1),'monster shake':+r.monsters.toFixed(1),'arrows still %':+(100*r.arrows).toFixed(1),'effects still %':+(100*r.effects).toFixed(1),'skill shown after ms':Math.round(r.late)}])));
// Every realm: the child wanders over the whole map (walls, water, bridges, hedge doors, star lifts), then stands still: the hero on
// the second screen is where the first tablet has it.
const wander=(t,s)=>{if(t>26)return {x:0,y:0};const h=s.partner,goals=[s.map.camps[0],s.map.hub,s.map.camps[1],...(s.map.lifts||[]).flat(),s.map.camps[2],s.map.spawn],g=goals[Math.floor(t/3.1)%goals.length],a=Math.atan2(g.y-h.y,g.x-h.x)+Math.sin(t*2.3)*.8,c={x:Math.cos(a),y:Math.sin(a),attack:Math.floor(t)%3===0};if(t%3>2&&t%3<2.02)c.press=2;return c;};
for(let index=0;index<10;index++)for(const net of ['home','busy']){const r=play({net,loss:.01,index,char:['mimi','luna','coco'][index%3],child:wander,secs:28,hostFps:index%2?60:40});assert(r.off<4,`chapter ${index+1} ${net}: ${r.off.toFixed(1)} px apart`);assert(r.delay<=.2);}
// The guardian fight of every realm, with its shields, dolls and carried lights.
for(let index=0;index<10;index++){const r=play({net:'home',loss:.01,index,char:['coco','mimi','luna'][index%3],child:(t,s)=>t>14?{x:0,y:0}:{...child(t)},secs:16,start:{x:createRun(index,'luna',null,{chapterOne:true}).map.boss.x,y:createRun(index,'luna',null,{chapterOne:true}).map.boss.y+150},prepare:s=>{for(const c of s.expedition.camps)c.done=5;s.stones.forEach(a=>a.taken=true);s.phase='approach';step(s,1/60,{x:0,y:0});}});assert(r.off<4,`guardian ${index+1}: ${r.off.toFixed(1)} px apart`);const v=look(r);assert(v.arrows<.03&&v.effects<.06&&v.twin<20,`guardian ${index+1} ${JSON.stringify(v)}`);}
console.log('PASS second tablet with imitated Wi-Fi: even movement of own hero, twin, monsters, arrows and effects, skills at once, ten realms and ten guardians end at the same place, never in a wall');

// What the joining tablet draws. The first tablet decides everything; its picture arrives about 20 times a second and a
// little late. This file only makes that smooth to look at and never changes the received state:
//  · this child's own hero answers at once. The same rules as on the first tablet (stepHero) run here on a copy, and
//    every picture that arrives corrects the copy: start from the hero in the picture, repeat what the child did since.
//  · everybody else is shown a moment later (about 0.07 s), gliding between two pictures instead of jumping.
import {stepHero,flyBolts,fadeFx,castFor} from './engine.js';
import {isBlocked} from './realm-map.js';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,f)=>a+(b-a)*f;
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const LIVE_MS=350;       // no picture for this long: the own hero stops too, so it cannot run far from where it really is
const SNAP=170,KEEP=1.5;        // a bigger mistake than this is a star lift or a new place, not Wi-Fi; seconds remembered
const still={x:0,y:0,attack:false};
const copy=o=>o&&typeof o==='object'?Array.isArray(o)?o.map(copy):Object.fromEntries(Object.entries(o).map(([k,v])=>[k,copy(v)])):o;
export function createGuestView(){
 let run,recs,play,offsets,offset,delay,lastAt,lastNow,me,fix,pull,far,clock,log,starts,acts,ended;
 function reset(id=null){run=id;recs=[];play=null;offsets=[];offset=null;delay=.07;lastAt=lastNow=null;me=null;fix={x:0,y:0};pull={x:0,y:0};far=0;clock=0;log=[];starts=new Map();acts=[];ended=null;}
 reset();
 // ── the own hero ────────────────────────────────────────────────────────────────────────────────────────────────
 // The monsters the own hero can aim at: copies, so a predicted hit never touches the received state. They are updated in
 // place because arrows and swings on their way point at them.
 const same=(list,next,id)=>{const old=new Map(list.map(a=>[a[id],a]));return next.map(a=>old.has(a[id])?Object.assign(old.get(a[id]),copy(a)):copy(a));};
 function world(s){
  if(!me)me={fx:[],bolts:[],hazards:[],pending:[],foes:[],boss:{prisms:[]},partner:null};
  const prisms=same(me.boss.prisms||[],s.boss.prisms||[],'id');
  Object.assign(me,{index:s.index,chapter:s.chapter,map:s.map,chapterOne:s.chapterOne,phase:s.phase,expedition:s.expedition,time:s.time});
  me.foes=same(me.foes,s.foes.filter(e=>Number.isFinite(e.viewId)),'viewId');Object.assign(me.boss,copy(s.boss),{prisms});
 }
 // The hero in the picture is as old as the picture. Repeat the inputs the first tablet had not used yet.
 function replay(s,ack){
  const h=copy(s.hero),from=Math.min(clock,starts.has(ack[0])?starts.get(ack[0])+ack[1]/1000:clock-.08);
  const w={...me,fx:[],bolts:[],foes:me.foes.map(copy),boss:copy(me.boss),hero:h};
  for(const f of log){
   for(const a of f.acts)if(a.n>ack[2])castFor(w,h,a.k);
   const dt=Math.min(f.dt,f.end-from);if(dt>1e-6){w.time+=dt;stepHero(w,dt,f.input,h);flyBolts(w,dt);}
  }
  for(const a of acts)if(a.n>ack[2])castFor(w,h,a.k);
  return h;
 }
 function correct(s,ack){
  world(s);const real=replay(s,ack),h=me.hero;
  if(!h||h.char!==real.char||(h.hp<=0)!==(real.hp<=0)||gap(real,h)>SNAP){me.hero=real;fix={x:0,y:0};far=0;pull={x:0,y:0};if(real.motion)real.motion.target=null;return;}
  fix={x:real.x-h.x,y:real.y-h.y};
  const {x,y,walk,dir,face,aim,motion,dash,move,...truth}=real,mine=h.motion;Object.assign(h,truth);
  // Swings: keep the one on the screen when the first tablet shows the same one, or cannot have seen it yet.
  const agrees=mine&&motion&&mine.kind===motion.kind&&Math.abs(mine.elapsed-motion.elapsed)<.15,young=mine&&mine.elapsed<.12;
  const over=!mine&&motion&&ended&&ended.kind===motion.kind&&clock-ended.at<.15&&motion.elapsed>motion.duration*.6;
  if(!agrees&&!young&&!over){h.motion=motion?{...motion,target:null}:null;h.dash=dash;if(motion)Object.assign(h,{dir,face,aim});}
 }
 function walk(input,dt,live){
  const h=me.hero,cmd=live?input:still,before=h.motion;me.time+=dt;stepHero(me,dt,cmd,h);flyBolts(me,dt);fadeFx(me,dt);
  if(before&&!h.motion)ended={kind:before.kind,at:clock+dt};
  clock+=dt;log.push({end:clock,dt,input:{x:cmd.x,y:cmd.y,attack:cmd.attack},acts});acts=[];while(log.length&&log[0].end<clock-KEEP)log.shift();
  // Bring the hero to the right place gently: up to 30 pixels at a quarter of its own speed, which nobody notices while the
  // whole picture moves with the hero; a bigger mistake quicker. The pull itself starts and ends softly.
  const off=Math.hypot(fix.x,fix.y);far=off>45?far+dt:0;
  if(far>.6){h.x+=fix.x;h.y+=fix.y;fix={x:0,y:0};far=0;return;}
  const want=off<(h.move?.2:2.5)?0:off<30?Math.min(off*6,60):60+(off-30)*10,q=1-Math.exp(-dt*12);
  pull.x+=((off?fix.x/off*want:0)-pull.x)*q;pull.y+=((off?fix.y/off*want:0)-pull.y)*q;
  const step=Math.hypot(pull.x,pull.y)*dt;if(!want&&step<.05)return;
  const f=dt*Math.min(1,off/(step||1)),dx=pull.x*f,dy=pull.y*f;
  if(!isBlocked(me,h.x+dx,h.y,18,true)){h.x+=dx;fix.x-=dx;}if(!isBlocked(me,h.x,h.y+dy,18,true)){h.y+=dy;fix.y-=dy;}
 }
 // ── everybody else ──────────────────────────────────────────────────────────────────────────────────────────────
 function remember(s,now){
  const last=recs.at(-1),t=s.time;if(last&&t<last.time)return;
  const sample=t-now/1000;if(offset!==null&&sample<offset-.35)offsets=[];
  offsets.push({now,sample});while(offsets.length>1&&now-offsets[0].now>500)offsets.shift();offset=Math.max(...offsets.map(a=>a.sample));
  // How long can a picture stay away? Show the others that much later: follow a slow Wi-Fi at once, forget it slowly.
  if(last&&lastAt!==null)delay=clamp(Math.max(now/1000+offset-last.time+.004,delay-.04*(now-lastAt)/1000),.045,.2);lastAt=now;
  const rec={time:t,partner:s.partner,foes:new Map(s.foes.map(e=>[e.viewId,e])),boss:s.boss,bolts:s.bolts,fx:s.fx};
  if(last&&t===last.time)recs[recs.length-1]=rec;else recs.push(rec);
  while(recs.length>2&&(recs[1].time<play-.05||recs.length>40))recs.shift();   // 40: while this tablet reads its map nothing is drawn
 }
 function tick(now){
  const dt=lastNow===null?0:clamp((now-lastNow)/1000,0,.25),newest=recs.at(-1).time,target=now/1000+offset-delay;lastNow=now;
  if(play===null||Math.abs(target-play)>.6)play=target;else play+=dt*(1+clamp((target-play)*2,-.2,.2));
  play=Math.min(play,newest);
 }
 const slide=(a,b,f,max=150)=>!b?a:!a||gap(a,b)>max?(f<1&&a?a:b):{x:mix(a.x,b.x,f),y:mix(a.y,b.y,f)};
 // A swing seen at time t: the newer picture knows when it began, the older one when it ends.
 function swing(a,b,t,ta,tb){
  for(const [m,at] of [[b?.motion,tb],[a?.motion,ta]])if(m){const e=m.elapsed+t-at;if(e>=0&&e<m.duration)return {...m,elapsed:e,released:e>=m.release};}
  return null;
 }
 function others(s){
  let i=recs.length-1;while(i>0&&recs[i-1].time>=play)i--;
  const b=recs[i],a=recs[Math.max(0,i-1)],span=b.time-a.time,f=span>0?clamp((play-a.time)/span,0,1):1,near=f<.5?a:b;
  const foes=[];for(const [id,e] of f<1?a.foes:b.foes){if(e.hp<=0)continue;const n=b.foes.get(id)||e,now=recs.at(-1).foes.get(id),p=slide(e,n,f),wind=n.wind?n.wind+b.time-play:0;foes.push({...n,...p,hp:now?.hp>0?now.hp:e.hp,walk:mix(e.walk||0,Math.max(e.walk||0,n.walk||0),f),wind:wind>.3?0:wind,moving:e.moving||n.moving});}
  let partner=null;if(s.partner){const p=a.partner||b.partner,q=b.partner||p;partner={...s.partner,...slide(p,q,f),walk:mix(p.walk||0,Math.max(p.walk||0,q.walk||0),f),move:p.move||q.move,dir:near.partner?.dir||q.dir,face:(near.partner||q).face,aim:(near.partner||q).aim,motion:swing(p,q,play,a.time,b.time),inv:(near.partner||q).inv,shield:(near.partner||q).shield};}
  const boss={...s.boss,...slide(a.boss,b.boss,f)};
  if(s.boss.prisms?.length)boss.prisms=s.boss.prisms.map(v=>{const p=a.boss.prisms?.find(o=>o.id===v.id),q=b.boss.prisms?.find(o=>o.id===v.id);return p&&q&&(v.doll||v.by)?{...v,...slide(p,q,f)}:v;});
  // Arrows fly straight and effects fade evenly, so their place at any moment follows from one picture.
  const bolts=[],fx=[];
  for(const o of b.bolts){const back=b.time-play;if(!o.own&&o.t+back<=.77+1e-6)bolts.push({...o,x:o.x-o.vx*back,y:o.y-o.vy*back,t:o.t+back});}
  for(const o of b.fx){const t=o.t+b.time-play;if(!o.own&&t<=o.max+1e-6)fx.push({...o,t});}
  if(a!==b){const on=play-a.time;
   for(const o of a.bolts){const t=o.t-on;if(o.own||t<=0||b.bolts.some(v=>v.vx===o.vx&&v.vy===o.vy&&Math.abs(v.t-o.t+span)<.004))continue;bolts.push({...o,x:o.x+o.vx*on,y:o.y+o.vy*on,t});}
   for(const o of a.fx)if(!o.own&&o.t>on&&o.t<=span+.002)fx.push({...o,t:o.t-on});
  }
  return {foes,partner,boss,bolts,fx};
 }
 return {
  reset,
  // A new picture: s is the received state (s.hero is this child's hero), ack = [last input used, for how many ms, last action].
  receive(s,ack=[0,0,0],now=performance.now(),id=run){if(run!==id)reset(id);correct(s,ack);remember(s,now);},
  // Input message n was sent just now; it counts from the start of the coming frame.
  sent(n){starts.set(n,clock);if(starts.size>120)starts.delete(starts.keys().next().value);},
  // A skill button: true when the hero can do it, and then it starts at once.
  act(k,n,live=true){if(!me?.hero||!live)return false;acts.push({k,n});return castFor(me,me.hero,k);},
  get own(){return me?.hero||null;},get delay(){return delay;},
  frame(s,input,dt,live,now=performance.now()){
   if(!me?.hero||!recs.length||!s.partner)return s;
   walk(input,clamp(dt,0,.05),live);tick(now);
   const h=me.hero,o=others(s),hero={...s.hero,x:h.x,y:h.y,walk:h.walk,move:h.move,dir:h.dir,face:h.face,aim:h.aim,motion:h.motion,dash:h.dash,inv:h.inv,shield:h.shield};
   return {...s,...o,time:play,hero,bolts:[...o.bolts,...me.bolts],fx:[...o.fx,...me.fx]};
  }
 };
}

import {CHAPTERS,HEROES,MANA_COST,COOLDOWN} from './chapters.js';
import {realmMap,VIEW_W,VIEW_H,isBlocked} from './realm-map.js';
import {makeExpedition,updateExpedition,journeyComplete} from './expedition.js';
import {cleanWallet,upgrade,earn,usePotion} from './economy.js';
export const W=VIEW_W,H=VIEW_H;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const unit=(x,y)=>{const d=Math.hypot(x,y)||1;return {x:x/d,y:y/d};};
const hit=(a,b,r)=>dist(a,b)<r;
function move(s,o,x,y){const hero=o===s.hero||o===s.partner;if(!isBlocked(s,x,o.y,18,hero))o.x=x;if(!isBlocked(s,o.x,y,18,hero))o.y=y;}
// Find an open point near the desired landmark (important beside real bridge channels).
function safePoint(s,x,y,center){if(!isBlocked(s,x,y,22))return {x,y};for(let r=20;r<185;r+=20){for(let i=0;i<12;i++){const a=i*Math.PI/6,xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r;if(!isBlocked(s,xx,yy,22)&&Math.hypot(xx-center.x,yy-center.y)<330)return {x:xx,y:yy};}}return {x:center.x,y:center.y};}
function enemy(s,x,y,i,elite,camp,page){const p=safePoint(s,x,y,s.map.camps[camp]),hp=(elite?90:34)+i*3+page*4+(s.index===1&&s.chapterOne?6:s.index===4&&s.chapterOne?8:s.index===5&&s.chapterOne?10:s.index===6&&s.chapterOne?12:s.index===7&&s.chapterOne?14:s.index===8&&s.chapterOne?16:s.index===9&&s.chapterOne?16:0);return {...p,viewId:++s.enemySeq,hp,max:hp,spore:s.index===1&&s.chapterOne&&(elite||page>=2),attack:(elite?9:6)+Math.min(i,8)*.32,clock:1.4,stun:0,camp,homeX:p.x,homeY:p.y,elite,hitFlash:0,wind:0,moving:false,walk:0};}
export function createRun(index,char,checkpoint=null,options={}){
 const bossHp=options.chapterOne&&BOSS_HP[index]||210+index*30,chapter=CHAPTERS[index],h=HEROES[char]||HEROES.luna,map=realmMap(index),expedition=makeExpedition(map,checkpoint);
 const hero={x:map.spawn.x,y:map.spawn.y,hp:h.hp,maxHp:h.hp,mp:h.mp,maxMp:h.mp,char:HEROES[char]?char:'luna',face:1,dir:'front',cool:[0,0,0,0],shield:0,inv:0,move:0,aim:{x:1,y:0},walk:0,motion:null,dash:null,acted:false};
 if(options.chapterOne){hero.wallet=cleanWallet(checkpoint?.wallet);hero.level=1;hero.potionCd=0;upgrade(hero);}
 const stones=map.camps.map((a,i)=>({...a,taken:expedition.camps[i].done===5}));
 return {index,chapter,map,hero,chapterOne:!!options.chapterOne,twinWallet:checkpoint?.twinWallet?cleanWallet(checkpoint.twinWallet):null,vault:{offer:null,notice:null},vaultSeq:0,enemySeq:0,stones,foes:[],expedition,springs:map.springs.map(a=>({...a,used:false})),boss:{x:map.boss.x,y:map.boss.y,hp:bossHp,max:bossHp,moonPhase:0,tidePhase:0,prismPhase:0,emberPhase:0,frostPhase:0,runePhase:0,wingPhase:0,weavePhase:0,dawnPhase:0,sun:null,bowl:null,prisms:[],echo:null,shielded:false,clock:1.8,stun:0,hitFlash:0},phase:journeyComplete({expedition})?'approach':'explore',time:0,fx:[],bolts:[],hazards:[],pending:[]};
}
// Guardian strength in Chapters 2-10, and where each one stops to raise a shield (phase counter, then the shares).
const BOSS_HP=[0,320,400,480,560,640,720,800,880,960];
const SHIELDS=[null,['moonPhase',.65,.30],['tidePhase',.70,.35],['prismPhase',.70,.35],['emberPhase',.75,.40],['frostPhase',.75,.40],['runePhase',.75,.40],['wingPhase',.75,.40],['weavePhase',.75,.40],['dawnPhase',.75,.50,.25]];
const targetList=s=>[...s.foes.filter(x=>x.hp>0),...(s.phase==='boss'&&s.boss.hp>0&&!s.boss.shielded?[s.boss]:[]),...(s.phase==='boss'&&s.index===8&&s.boss.shielded?s.boss.prisms.filter(a=>a.hp>0):[])];
// `own` marks what the joining hero does itself: tablet B shows those at once (guest-view.js) and skips the host's copy.
function effect(s,x,y,kind,r=40,duration=.55,angle=0){if(s.fx.length>180)s.fx.shift();s.fx.push({x,y,kind,r,t:duration,max:duration,angle,...(s.own?{own:true}:{})});}
function as(s,h,act){const hero=s.hero,own=s.own;s.hero=h;s.own=!!s.partner&&h===s.partner;try{return act();}finally{s.hero=hero;s.own=own;}}
function hurt(s,e,d,stun=0){if(e.doll){e.hp=0;return;}if(e.hp<=0||e===s.boss&&e.shielded)return;
 const shield=e===s.boss&&s.chapterOne&&SHIELDS[s.index],floor=shield&&e[shield[0]]<shield.length-1?e.max*shield[1+e[shield[0]]]:0;
 e.hp=Math.max(floor,e.hp-d);e.stun=Math.max(e.stun,stun);e.hitFlash=.17;effect(s,e.x,e.y,e.hp?'strike':'clear',40);if(e.hp===0&&e!==s.boss){if(s.chapterOne){earn(s.hero,e.light?e.bonus||0:e.elite?5:3,e.light?e.bonus?2:0:e.elite?12:6);const other=s.hero===s.partner?s.primary:s.partner;if(other&&other.hp>0&&dist(other,e)<500)earn(other,e.light?e.bonus||0:3,e.light?e.bonus?2:0:6);return;}s.hero.mp=Math.min(s.hero.maxMp,s.hero.mp+14);s.hero.hp=Math.min(s.hero.maxHp,s.hero.hp+9);}}
function heroHurt(s,d){const h=s.hero;if(h.inv>0)return;h.hp=Math.max(0,h.hp-d*(h.shield>0?.35:1));h.inv=.55;effect(s,h.x,h.y,'hurt',45);if(h.hp<=0&&!s.partner)s.phase='lost';}
function nearest(s,range){return targetList(s).filter(e=>dist(e,s.hero)<=range).sort((a,b)=>dist(a,s.hero)-dist(b,s.hero))[0];}
function aimHero(h,v){h.aim=v;h.face=v.x<-0.1?-1:v.x>0.1?1:h.face;h.dir=Math.abs(v.x)>Math.abs(v.y)*1.4?'side':Math.abs(v.x)>.3?(v.y<0?'back45':'front45'):v.y<0?'back':'front';}
function projectile(s,e,d,kind='bolt',v=null,offset=0){const h=s.hero;v=v||unit(e.x-h.x,e.y-h.y);const perp={x:-v.y,y:v.x};s.bolts.push({x:h.x+v.x*26+perp.x*offset,y:h.y+v.y*26+perp.y*offset,vx:v.x*640,vy:v.y*640,t:.77,d,target:e,kind,owner:h});}
const durations=[.38,.58,.55,.86],releases=[.13,.23,.10,.42];
export function cast(s,k){
 if(!['explore','approach','boss'].includes(s.phase)||!Number.isInteger(k)||k<0||k>3)return false;
 const h=s.hero,cls=HEROES[h.char],cost=k?MANA_COST[k-1]:0;if(h.hp<=0||h.cool[k]>0||h.mp<cost||h.motion&&h.motion.elapsed<h.motion.release)return false;
 const near=nearest(s,k===0?cls.range:k===3?390:cls.range+80);
 h.mp-=cost;h.cool[k]=k?COOLDOWN[k-1]:(h.char==='luna'?.42:.5);
 const aim=near?unit(near.x-h.x,near.y-h.y):{...h.aim};aimHero(h,aim);
 const a={kind:k,elapsed:0,duration:durations[k],release:releases[k],aim,target:near,released:false};h.motion=a;
 // Only intentional combat near a threat contributes to the expedition's active-time clock.
 if(near||nearest(s,430))h.acted=true;
 effect(s,h.x,h.y,'charge',k===3?66:35,releases[k],Math.atan2(aim.y,aim.x));
 return true;
}
function release(s,a){
 const h=s.hero,cls=HEROES[h.char],k=a.kind,v=a.aim,near=a.target&&a.target.hp>0?a.target:nearest(s,k===0?cls.range:k===3?390:cls.range+80),angle=Math.atan2(v.y,v.x);
 if(k===0){
  if(h.char==='luna'){if(near&&dist(near,h)<cls.range+30)hurt(s,near,cls.damage);effect(s,h.x+v.x*60,h.y+v.y*60,'slash',105,.34,angle);}
  else projectile(s,near,cls.damage,h.char==='mimi'?'arrow':'bolt',near?unit(near.x-h.x,near.y-h.y):v);
 }
 if(k===1){
  if(h.char==='luna'){targetList(s).filter(e=>dist(e,h)<210).forEach(e=>hurt(s,e,36,.35));effect(s,h.x,h.y,'spin',215,.55,angle);}
  else if(h.char==='mimi'){const targets=targetList(s).filter(e=>dist(e,h)<410).sort((x,y)=>dist(x,h)-dist(y,h));for(let j=0;j<3;j++){const e=targets[j]||targets[0]||null;projectile(s,e,12,'arrow',e?unit(e.x-h.x,e.y-h.y):{x:Math.cos(angle+(j-1)*.18),y:Math.sin(angle+(j-1)*.18)},(j-1)*11);}effect(s,h.x,h.y,'archer',95,.42,angle);}
  else{const p=near||{x:h.x+v.x*130,y:h.y+v.y*130};targetList(s).filter(e=>dist(e,p)<130).forEach(e=>hurt(s,e,33,1.4));effect(s,p.x,p.y,'frost',145,.85,angle);}
 }
 if(k===2){
  if(h.char==='coco'){h.hp=Math.min(h.maxHp,h.hp+38);h.shield=2;effect(s,h.x,h.y,'heal',125,.88);}
  else {h.dash={x:v.x,y:v.y,left:.24};h.shield=3;h.inv=.8;effect(s,h.x,h.y,h.char==='luna'?'shield':'wind',105,.62,angle);}
 }
 if(k===3){const p=near||{x:h.x+v.x*100,y:h.y+v.y*100};targetList(s).filter(e=>dist(e,p)<240).forEach(e=>hurt(s,e,60,1));effect(s,p.x,p.y,h.char==='luna'?'dawn':h.char==='mimi'?'star-rain':'meteor',240,1.05,angle);}
}
function threat(s,b){
 const h=s.hero;
 if(s.index===9&&s.chapterOne){
  // Shadow drops around the hero, then rays from the king with wide open lanes, then both.
  const a=Math.atan2(h.y-b.y,h.x-b.x),n=b.dawnPhase,drop=(x,y,t)=>s.hazards.push({x,y,kind:'circle',t,r:64,sun:true,damage:12});
  drop(h.x,h.y,1.85);if(n===2)for(const o of [-1,1])drop(h.x-Math.sin(a)*185*o,h.y+Math.cos(a)*185*o,2.1);
  if(n===1||n===3)for(const o of n===1?[-.62,.62]:[-.68,.68,Math.PI])s.hazards.push({x:b.x,y:b.y,dx:Math.cos(a+o),dy:Math.sin(a+o),kind:'line',t:1.95,r:26,len:450,sun:true,damage:12});
  return;
 }
 if(s.index===8&&s.chapterOne){
  // Balls of yarn drop where the hero stands; later she weaves threads around that spot. The squares in between stay free.
  const yarn=(x,y,t,r=62)=>s.hazards.push({x,y,kind:'circle',t,r,thread:true,damage:12}),R=s.map.arenaRadius-24,c=s.map.boss;
  const line=(o,side)=>{const at=(side?h.x-c.x:h.y-c.y)+o;if(Math.abs(at)>R-40)return;const l=Math.sqrt(R*R-at*at);s.hazards.push({x:side?c.x+at:c.x-l,y:side?c.y-l:c.y+at,dx:side?0:1,dy:side?1:0,kind:'line',t:1.95,r:24,len:2*l,thread:true,damage:12});};
  yarn(h.x,h.y,1.8);if(b.weavePhase>0)for(const o of [-192,192])line(o,false);if(b.weavePhase>1)for(const o of [-215,215])line(o,true);
  return;
 }
 if(s.index===7&&s.chapterOne){
  const a=Math.atan2(h.y-b.y,h.x-b.x),star=(x,y,t,r=66)=>s.hazards.push({x,y,kind:'circle',t,r,star:true,damage:16});
  // Falling stars around the hero; then feather gusts with open lanes between them; last a third star.
  star(h.x,h.y,1.8);for(let j=0;j<b.wingPhase;j++){const q=a+1.4+j*2.3;star(h.x+Math.cos(q)*150,h.y+Math.sin(q)*150,2+j*.12);}
  if(b.wingPhase>0)for(const o of b.wingPhase===1?[.6]:[-.6,.6])s.hazards.push({x:b.x,y:b.y,dx:Math.cos(a+o),dy:Math.sin(a+o),kind:'line',t:1.85,r:28,len:470,star:true,damage:16});
  return;
 }
 if(s.index===6&&s.chapterOne){
  const a=Math.atan2(h.y-b.y,h.x-b.x);
  // Falling stones telegraph their landing; later the sentinel sweeps paired rune beams.
  for(let j=0;j<1+b.runePhase;j++){const q=a+j*2.1;s.hazards.push({x:j?h.x+Math.cos(q)*125:h.x,y:j?h.y+Math.sin(q)*125:h.y,kind:'circle',t:1.8+j*.12,r:72,ruin:true,damage:19});}
  if(b.runePhase>0)for(const o of b.runePhase===1?[.55]:[-.65,.65])s.hazards.push({x:b.x,y:b.y,dx:Math.cos(a+o),dy:Math.sin(a+o),kind:'line',t:1.8,r:30,len:480,ruin:true,damage:19});
  return;
 }
 if(s.index===5&&s.chapterOne){
  const a=Math.atan2(h.y-b.y,h.x-b.x);
  // Wind gusts and a ring of ice bursts leave clearly marked escape lanes.
  for(const o of b.frostPhase===0?[0]:[-.5,.5])s.hazards.push({x:b.x,y:b.y,dx:Math.cos(a+o),dy:Math.sin(a+o),kind:'line',t:1.65,r:32,len:470,frost:true});
  if(b.frostPhase===2)for(let j=0;j<3;j++){const q=a+j*Math.PI*2/3;s.hazards.push({x:b.x+Math.cos(q)*175,y:b.y+Math.sin(q)*175,kind:'circle',t:1.85,r:72,frost:true});}
  return;
 }
 if(s.index===4&&s.chapterOne){
  // Telegraph a sweeping flame lane and, in later phases, falling embers.
  const a=Math.atan2(h.y-b.y,h.x-b.x);
  for(const o of b.emberPhase===0?[0]:b.emberPhase===1?[-.38,.38]:[-.65,0,.65])
   s.hazards.push({x:b.x,y:b.y,dx:Math.cos(a+o),dy:Math.sin(a+o),kind:'line',t:1.65,r:34,len:490,ember:true});
  if(b.emberPhase>0)s.hazards.push({x:h.x,y:h.y,kind:'circle',t:1.8,r:85,ember:true});
  return;
 }
 if(s.index===3&&s.chapterOne){
  const a=Math.atan2(h.y-b.y,h.x-b.x),offsets=b.prismPhase===0?[0,Math.PI]:b.prismPhase===1?[-.6,.6]:[0,Math.PI/2,Math.PI,-Math.PI/2];
  for(const o of offsets)s.hazards.push({x:b.x,y:b.y,dx:Math.cos(a+o),dy:Math.sin(a+o),kind:'line',t:1.6,r:27,len:525,prism:true});
  if(b.prismPhase===2)s.hazards.push({x:h.x,y:h.y,kind:'circle',t:1.7,r:84,prism:true});
  return;
 }
 if(s.index===2&&s.chapterOne){
  const angle=Math.atan2(h.y-b.y,h.x-b.x);
  for(const offset of b.tidePhase===0?[0]:b.tidePhase===1?[-.28,.28]:[0,Math.PI/2,-Math.PI/2]){
   const a=angle+offset;s.hazards.push({x:b.x,y:b.y,dx:Math.cos(a),dy:Math.sin(a),kind:'line',t:1.45,r:30,len:540,water:true});
  }
  if(b.tidePhase===2)s.hazards.push({x:h.x,y:h.y,kind:'circle',t:1.6,r:85,water:true});
  return;
 }
 if(s.index===1&&s.chapterOne){
  if(b.moonPhase===0||b.moonPhase===2){s.hazards.push({x:h.x,y:h.y,kind:'circle',t:1.25,r:90});if(b.moonPhase===2){const v=unit(h.x-b.x,h.y-b.y);s.hazards.push({x:b.x,y:b.y,dx:v.x,dy:v.y,kind:'line',t:1.45,r:36,len:580});}return;}
  const angle=Math.atan2(h.y-b.y,h.x-b.x);for(let j=0;j<4;j++){const a=angle+j*Math.PI/2;s.hazards.push({x:b.x,y:b.y,dx:Math.cos(a),dy:Math.sin(a),kind:'line',t:1.28,r:32,len:510});}return;
 }
 const pat=s.chapterOne?(b.hp<b.max*.3?'cross':'pulse'):s.chapter.pattern==='final'?['pulse','cross','line','dash'][Math.floor(s.time/4)%4]:s.chapter.pattern;
 if(pat==='line'||pat==='dash'){const v=unit(h.x-b.x,h.y-b.y);s.hazards.push({x:b.x,y:b.y,dx:v.x,dy:v.y,kind:'line',t:1.05,r:pat==='dash'?45:32,len:pat==='dash'?420:650});}
 else if(pat==='cross'){for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]])s.hazards.push({x:b.x,y:b.y,dx,dy,kind:'line',t:1.13,r:28,len:480});}
 else s.hazards.push({x:h.x,y:h.y,kind:'circle',t:1.1,r:98});
}
function hazardHits(a,h){if(a.kind==='circle')return hit(a,h,a.r+12);const x=h.x-a.x,y=h.y-a.y,d=x*a.dx+y*a.dy;return d>=-12&&d<=a.len+12&&Math.abs(x*a.dy-y*a.dx)<a.r+12;}
export const stepHero=(s,dt,input,hero)=>as(s,hero,()=>heroFrame(s,dt,input,hero));
function heroFrame(s,dt,input,h){
 if(h.hp<=0){h.move=0;return false;}const cls=HEROES[h.char],before={x:h.x,y:h.y};
 h.cool=h.cool.map(t=>Math.max(0,t-dt));h.inv=Math.max(0,h.inv-dt);h.shield=Math.max(0,h.shield-dt);h.potionCd=Math.max(0,(h.potionCd||0)-dt);if(!s.chapterOne)h.mp=Math.min(h.maxMp,h.mp+dt*6);
 let x=Number(input.x)||0,y=Number(input.y)||0;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}
 h.move=l>.12?1:0;if(h.move){if(!h.motion)aimHero(h,unit(x,y));move(s,h,h.x+x*cls.speed*dt,h.y+y*cls.speed*dt);}
 if(h.dash){const a=h.dash,t=Math.min(a.left,dt);move(s,h,h.x+a.x*660*t,h.y+a.y*660*t);a.left-=t;if(s.time% .09<dt)effect(s,h.x,h.y,'wind',42,.28);if(a.left<=0){if(h.char==='luna')targetList(s).filter(e=>dist(e,h)<95).forEach(e=>hurt(s,e,20));h.dash=null;}}
 const moved=dist(before,h)>Math.max(.05,cls.speed*dt*.06);if(moved)h.walk+=dt;else h.move=0;
 if(h.motion){const a=h.motion;a.elapsed+=dt;if(!a.released&&a.elapsed>=a.release){a.released=true;release(s,a);}if(a.elapsed>=a.duration)h.motion=null;}
 if(input.attack)cast(s,0);
 const active=moved||h.acted;h.acted=false;return active;
}
// Star lifts (Chapter 8). A hero is moved once when stepping on; to go back, step off and on again.
function useLifts(s,h){
 if(!s.map.lifts||!h||h.hp<=0)return;
 if(h.onLift){if(!s.map.lifts.flat().some(a=>dist(a,h)<58))h.onLift=false;return;}
 for(const [a,b] of s.map.lifts)for(const [from,to] of [[a,b],[b,a]])if(dist(from,h)<34){effect(s,from.x,from.y,'dawn',90,.8);h.x=to.x;h.y=to.y;h.onLift=true;h.dash=null;h.inv=Math.max(h.inv,.8);effect(s,to.x,to.y,'dawn',90,.8);return;}
}
// Chapter 10: the rescued guardians share their light with every hero who is standing.
function cheer(s,live,share){for(const a of live){a.hp=Math.min(a.maxHp,a.hp+a.maxHp*share);a.mp=Math.min(a.maxMp,a.mp+a.maxMp*share);effect(s,a.x,a.y,'heal',110,1);}}
// Chapters 8 and 10: lights that are carried to a bowl.
function carryLights(s,b,h,p){
 // A star is picked up by touching it and travels with that hero to the moon bowl. Each twin carries one at a time,
 // so two twins finish in half the walks. A hero who needs rest, or leaves, puts the star down where it is.
 const people={host:h,twin:p};
 for(const a of b.prisms){
  if(a.lit)continue;let who=a.by&&people[a.by];if(a.by&&(!who||who.hp<=0||who.carry!==a.id)){if(who)who.carry=null;a.by=null;who=null;}
  if(!who)for(const k of ['host','twin']){const q=people[k];if(q&&q.hp>0&&q.carry==null&&dist(q,a)<50){a.by=k;q.carry=a.id;who=q;effect(s,a.x,a.y,'heal',70,.7);break;}}
  if(who){a.x=who.x;a.y=who.y;if(dist(who,b.bowl)<62){a.lit=true;a.by=null;who.carry=null;effect(s,b.bowl.x,b.bowl.y,'dawn',100,1);}}
 }
}
export function joinRun(s,char,checkpoint){if(s.partner)return s.partner;const h=createRun(s.index,char,{...(checkpoint||{}),wallet:s.twinWallet||checkpoint?.wallet},{chapterOne:s.chapterOne}).hero;h.x=s.hero.x;h.y=s.hero.y;h.inv=3;s.partner=h;return h;}
export function leaveRun(s){if(s.partner?.wallet)s.twinWallet={...s.partner.wallet};s.partner=null;s.vault={offer:null,notice:'cancelled'};}
// The first tablet is gone and the joining one goes on by itself: it takes the last picture it received and becomes the one
// that decides. Same place, same trial, same supplies; only what belonged to the other tablet is dropped.
export function takeOver(s){
 const h=s.hero;s.partner=null;s.primary=h;s.twinWallet=null;s.vault={offer:null,notice:null};s.bolts=[];s.hazards=[];s.pending=[];
 h.motion=null;h.dash=null;h.acted=false;h.revive=0;h.inv=Math.max(h.inv||0,3);if(h.hp<=0)h.hp=Math.ceil(h.maxHp*.5);
 // Snapshots carry the camp's monsters twice; from now on both lists must be the same monsters again.
 for(const c of s.expedition.camps)c.foes=s.foes.filter(e=>e.camp===c.id);
 s.enemySeq=Math.max(s.enemySeq||0,...s.foes.map(e=>e.viewId||0));
 for(const a of s.boss.prisms||[])if('by' in a)a.by=a.by==='twin'?'host':null;
 return s;
}
export function castFor(s,h,k){return as(s,h,()=>cast(s,k));}
export function flyBolts(s,dt){
 for(const a of s.bolts){a.x+=a.vx*dt;a.y+=a.vy*dt;a.t-=dt;if(a.target&&a.target.hp>0&&hit(a,a.target,a.target===s.boss?55:28)){as(s,a.owner||s.hero,()=>hurt(s,a.target,a.d));a.t=0;}}
 s.bolts=s.bolts.filter(a=>a.t>0);
}
export function fadeFx(s,dt){s.fx=s.fx.filter(a=>(a.t-=dt)>0);}
export function step(s,dt,input={x:0,y:0,attack:false},partnerInput={}){
 if(!['explore','approach','boss'].includes(s.phase))return;
 dt=clamp(dt,0,.05);s.time+=dt;const h=s.hero,p=s.partner;s.primary=h;
 const moved=stepHero(s,dt,input,h),partnerMoved=p?stepHero(s,dt,partnerInput,p):false;
 useLifts(s,h);useLifts(s,p);
 const live=[h,p].filter(a=>a&&a.hp>0);
 if(!live.length){s.phase='lost';return;}
 if(p){for(const a of [h,p])if(a.hp<=0&&live.some(b=>dist(a,b)<90)){a.revive=(a.revive||0)+dt;if(a.revive>=3){a.hp=Math.ceil(a.maxHp*.4);a.inv=3;a.revive=0;effect(s,a.x,a.y,'heal',100);}}else a.revive=0;}
 const nearestHero=o=>live.reduce((a,b)=>dist(a,o)<=dist(b,o)?a:b);
 const activeCamp=hero=>s.expedition.camps.some(c=>c.done<5&&dist(c,hero)<395);
 const journalHero=(p&&p.hp>0&&activeCamp(p)&&(!activeCamp(h)||!moved&&partnerMoved))?p:h.hp>0?h:live[0];
 s.hero=journalHero;
 if(s.phase==='explore'){
  updateExpedition(s,dt,{moved:journalHero===p?partnerMoved:moved,acted:false,spawn:(x,y,i,elite,camp,page)=>enemy(s,x,y,i,elite,camp,page),effect});
  // Runes can land close to a channel; relocate once to a demonstrably walkable spot.
  for(const c of s.expedition.camps)for(const a of c.runes)if(!a.safe){Object.assign(a,safePoint(s,a.x,a.y,c));a.safe=true;}
 }
 s.hero=h;
 for(const e of s.foes){
  if(e.hp<=0)continue;e.hitFlash=Math.max(0,e.hitFlash-dt);e.wind=Math.max(0,e.wind-dt);e.stun=Math.max(0,e.stun-dt);e.moving=false;if(e.stun>0)continue;
  const target=nearestHero(e),d=dist(e,target),home={x:e.homeX,y:e.homeY},away=dist(e,home),before={x:e.x,y:e.y};
  const camp=s.phase==='explore'?s.map.camps[e.camp]:null,canChase=camp?dist(target,camp)<430&&d<520:d<340;
  if(away>340||!canChase&&away>120){const v=unit(home.x-e.x,home.y-e.y);move(s,e,e.x+v.x*95*dt,e.y+v.y*95*dt);}
  else if(canChase&&d>46){const v=unit(target.x-e.x,target.y-e.y),speed=e.light?88:e.elite?92:82;move(s,e,e.x+v.x*speed*dt,e.y+v.y*speed*dt);}
  else if(!canChase&&d>46){const a=s.time*.65+e.homeX*.027+e.homeY*.019,p={x:home.x+Math.cos(a)*72,y:home.y+Math.sin(a)*72};if(dist(e,p)>8){const v=unit(p.x-e.x,p.y-e.y);move(s,e,e.x+v.x*42*dt,e.y+v.y*42*dt);}}
  e.moving=dist(e,before)>.12;if(e.moving)e.walk=(e.walk||0)+dt;
  e.clock-=dt;if(e.spore&&d>=58&&d<245&&e.clock<=0&&s.hazards.length<18){e.wind=.3;s.hazards.push({x:target.x,y:target.y,kind:'circle',t:1.35,r:65,damage:7});e.clock=3.5;}
  if(d<58&&e.clock<=0){e.wind=.3;s.hero=target;heroHurt(s,e.attack);s.hero=h;e.clock=e.light?1.9:1.4;}
 }
 for(const a of s.springs){if(!s.chapterOne&&!a.used&&s.time>1&&hit(a,h,65)&&(h.hp<h.maxHp-12||h.mp<h.maxMp-25)){a.used=true;h.hp=h.maxHp;h.mp=h.maxMp;effect(s,a.x,a.y,'heal',115);}}
 if(s.phase==='explore'&&journeyComplete(s)){s.phase='approach';effect(s,s.map.boss.x,s.map.boss.y,'dawn',170,1);}
 if(s.phase==='approach'&&live.some(a=>dist(a,s.map.boss)<s.map.arenaRadius)){s.phase='boss';s.boss.clock=1.8;if(s.index===9&&s.chapterOne)cheer(s,live,1);effect(s,s.boss.x,s.boss.y,'dawn',170,1);}
 if(s.phase==='boss'){const b=s.boss;
 if(s.index===1&&s.chapterOne){
  const threshold=b.moonPhase===0?.65:b.moonPhase===1?.30:0;
  if(!b.shielded&&threshold&&b.hp<=b.max*threshold+1e-7){
   b.moonPhase++;b.shielded=true;b.clock=2.2;
   for(let j=0;j<2;j++){const theta=(j?Math.PI:0)+b.moonPhase*.8,px=b.x+Math.cos(theta)*120,py=b.y+Math.sin(theta)*120;
    const center=s.map.boss,p=safePoint(s,px,py,center);const e=enemy(s,p.x,p.y,1,false,2,2);Object.assign(e,p,{homeX:p.x,homeY:p.y,moonGuard:true,spore:true});s.foes.push(e);}
   effect(s,b.x,b.y,'shield',135,1);
  }
  if(b.shielded&&!s.foes.some(e=>e.moonGuard&&e.hp>0)){b.shielded=false;b.clock=1.7;effect(s,b.x,b.y,'dawn',145,1);}
 }
 if(s.index===2&&s.chapterOne){
  const threshold=b.tidePhase===0?.70:b.tidePhase===1?.35:0;
  if(!b.shielded&&threshold&&b.hp<=b.max*threshold+1e-7){
   b.tidePhase++;b.shielded=true;b.clock=2.5;
   const center=s.map.boss,side=b.tidePhase===1?-1:1;
   b.echo=safePoint(s,center.x+side*160,center.y+130,center);
   effect(s,b.x,b.y,'shield',145,1);
  }
  if(b.shielded&&b.echo&&live.some(a=>dist(a,b.echo)<48)){
   effect(s,b.echo.x,b.echo.y,'heal',90,1);b.echo=null;b.shielded=false;b.clock=1.8;
  }
 }
 if(s.index===9&&s.chapterOne){
  const limits=SHIELDS[9].slice(1),center=s.map.boss;
  if(!b.shielded&&b.dawnPhase<3&&b.hp<=b.max*limits[b.dawnPhase]+1e-7){
   // Each shield asks for something the heroes already know: charge the sun stones, carry the lights, then stand in the
   // sun circle together. Three more rescued guardians arrive every time.
   b.dawnPhase++;b.shielded=true;b.clock=3.2;b.since=s.time;b.prisms=[];
   if(b.dawnPhase===1)b.prisms=[-Math.PI/2,Math.PI*.17,Math.PI*.83].map((a,id)=>({x:center.x+Math.cos(a)*215,y:center.y+Math.sin(a)*205,id,lit:false,charge:0}));
   if(b.dawnPhase===2){b.bowl={x:center.x,y:center.y+40};b.prisms=[Math.PI*.95,Math.PI*1.5,Math.PI*2.05].map((a,id)=>({x:center.x+Math.cos(a)*255,y:center.y+Math.sin(a)*245,id,lit:false,by:null}));}
   if(b.dawnPhase===3){
    // In the sun circle the king's shadow cannot reach anybody; only three small shadows come to look.
    b.sun={x:center.x,y:center.y,r:118,fill:0};s.hazards=[];
    for(let j=0;j<3;j++){const q=.5+j*Math.PI*2/3,x=center.x+Math.cos(q)*270,y=center.y+Math.sin(q)*270,e=enemy(s,x,y,2,false,2,0);Object.assign(e,{x,y,homeX:center.x,homeY:center.y,light:true,bonus:0,hp:24,max:24,attack:4,clock:2.2,sunGuest:true});s.foes.push(e);}
   }
   effect(s,b.x,b.y,'shield',145,1);
  }
  if(b.shielded){
   if(b.sun){b.clock=3;b.sun.fill=Math.min(1,b.sun.fill+dt/5.2*live.filter(a=>dist(a,b.sun)<b.sun.r).length);}
   else if(b.bowl)carryLights(s,b,h,p);
   else for(const a of b.prisms)if(!a.lit&&live.some(v=>dist(v,a)<54)){a.charge=Math.min(1,a.charge+dt/.9);if(a.charge>=1-1e-7){a.lit=true;effect(s,a.x,a.y,'heal',90,1);}}
   if(b.sun?b.sun.fill>=1:b.prisms.every(a=>a.lit)){const last=!!b.sun;b.shielded=false;b.sun=b.bowl=null;b.prisms=[];b.clock=2;for(const e of s.foes)if(e.sunGuest&&e.hp>0){e.hp=0;effect(s,e.x,e.y,'clear',50);}b.stun=Math.max(b.stun,last?2.2:.8);h.carry=null;if(p)p.carry=null;cheer(s,live,.35);effect(s,b.x,b.y,'dawn',last?320:160,1.2);}
  }
 }
 if(s.index===8&&s.chapterOne){
  const threshold=b.weavePhase===0?.75:b.weavePhase===1?.40:0,center=s.map.boss;
  if(!b.shielded&&threshold&&b.hp<=b.max*threshold+1e-7){
   // She hides among thread dolls. A golden thread leads to the real one; the second time they walk in a circle.
   b.weavePhase++;b.shielded=true;b.clock=3.4;b.since=s.time;b.spin=0;const n=b.weavePhase+2,real=Math.floor(s.time*7)%n;
   b.prisms=Array.from({length:n},(_,id)=>({id,doll:true,real:id===real,hp:1,lit:false,a:.55+id*Math.PI*2/n,x:center.x,y:center.y}));
   effect(s,b.x,b.y,'shield',145,1);
  }
  if(b.shielded){
   if(b.weavePhase===2)b.spin+=dt*.2;const ready=s.time-b.since>1.1;
   for(const a of b.prisms){const q=a.a+b.spin,go=Math.min(1,(s.time-b.since)/.9);a.x=center.x+Math.cos(q)*215*go;a.y=center.y+Math.sin(q)*195*go;if(!ready){a.hp=1;continue;}if(!a.lit&&(a.hp<=0||live.some(v=>dist(v,a)<56))){a.lit=true;a.hp=0;effect(s,a.x,a.y-30,a.real?'dawn':'clear',a.real?150:70,a.real?1:.7);}}
   const me=b.prisms.find(a=>a.real);b.x=me.x;b.y=me.y;
   if(me.lit){for(const a of b.prisms)if(!a.lit)effect(s,a.x,a.y-30,'clear',60,.7);b.shielded=false;b.prisms=[];b.clock=2;b.stun=Math.max(b.stun,.9);}
  }
 }
 if(s.index===7&&s.chapterOne){
  const threshold=b.wingPhase===0?.75:b.wingPhase===1?.40:0,center=s.map.boss;
  if(!b.shielded&&threshold&&b.hp<=b.max*threshold+1e-7){
   b.wingPhase++;b.shielded=true;b.clock=3.2;b.bowl={x:center.x,y:center.y+118};
   const angles=b.wingPhase===1?[Math.PI*.95,Math.PI*1.95]:[Math.PI*.9,Math.PI*1.5,Math.PI*2.1];
   b.prisms=angles.map((a,id)=>({...safePoint(s,center.x+Math.cos(a)*265,center.y+Math.sin(a)*265,center),id,lit:false,by:null}));
   effect(s,b.x,b.y,'shield',145,1);
  }
  if(b.shielded){
   carryLights(s,b,h,p);
   if(b.prisms.length&&b.prisms.every(a=>a.lit)){b.shielded=false;b.bowl=null;b.clock=1.8;h.carry=null;if(p)p.carry=null;effect(s,b.x,b.y,'dawn',150,1);}
  }
 }
 if(s.index===6&&s.chapterOne){
  const threshold=b.runePhase===0?.75:b.runePhase===1?.40:0;
  if(!b.shielded&&threshold&&b.hp<=b.max*threshold+1e-7){
   b.runePhase++;b.shielded=true;b.clock=3.1;
   const center=s.map.boss,angles=b.runePhase===1?[Math.PI*.6,Math.PI*1.55]:[Math.PI*.15,Math.PI*.85,Math.PI*1.5];
   b.prisms=angles.map((a,id)=>({...safePoint(s,center.x+Math.cos(a)*218,center.y+Math.sin(a)*218,center),id,lit:false,charge:0}));
   effect(s,b.x,b.y,'shield',145,1);
  }
  if(b.shielded){
   // Either twin may charge a stone; both can charge separate stones simultaneously.
   for(const node of b.prisms)if(!node.lit&&live.some(a=>dist(a,node)<52)){
    node.charge=Math.min(1,node.charge+dt/.8);
    if(node.charge>=1-1e-7){node.charge=1;node.lit=true;effect(s,node.x,node.y,'heal',90,1);}
   }
   if(b.prisms.length&&b.prisms.every(a=>a.lit)){b.shielded=false;b.clock=1.8;effect(s,b.x,b.y,'dawn',150,1);}
  }
 }
 if(s.index===5&&s.chapterOne){
  const threshold=b.frostPhase===0?.75:b.frostPhase===1?.40:0;
  if(!b.shielded&&threshold&&b.hp<=b.max*threshold+1e-7){
   b.frostPhase++;b.shielded=true;b.clock=2.8;b.prisms=[];
   const center=s.map.boss;
   for(let j=0;j<b.frostPhase+1;j++){
    const angle=j*Math.PI*2/(b.frostPhase+1)+.6,p=safePoint(s,center.x+Math.cos(angle)*140,center.y+Math.sin(angle)*140,center);
    const e=enemy(s,p.x,p.y,5,false,2,0);Object.assign(e,p,{homeX:p.x,homeY:p.y,frostGuard:true,attack:7,clock:2});s.foes.push(e);
   }
   effect(s,b.x,b.y,'shield',145,1);
  }
  if(b.shielded&&!s.foes.some(e=>e.frostGuard&&e.hp>0)){
   if(!b.prisms.length){const center=s.map.boss,angles=b.frostPhase===1?[Math.PI/2]:[Math.PI*.75,Math.PI*1.6];b.prisms=angles.map((a,id)=>({...safePoint(s,center.x+Math.cos(a)*210,center.y+Math.sin(a)*210,center),id,lit:false}));}
   for(const node of b.prisms)if(!node.lit&&live.some(a=>dist(a,node)<52)){node.lit=true;effect(s,node.x,node.y,'heal',90,1);}
   if(b.prisms.every(a=>a.lit)){b.shielded=false;b.clock=1.8;effect(s,b.x,b.y,'dawn',150,1);}
  }
 }
 if(s.index===4&&s.chapterOne){
  const threshold=b.emberPhase===0?.75:b.emberPhase===1?.40:0;
  if(!b.shielded&&threshold&&b.hp<=b.max*threshold+1e-7){
   b.emberPhase++;b.shielded=true;b.clock=2.8;
   const center=s.map.boss,angles=b.emberPhase===1?[Math.PI/2,Math.PI*1.5]:[0,Math.PI*2/3,Math.PI*4/3];
   b.prisms=angles.map((a,id)=>({...safePoint(s,center.x+Math.cos(a)*216,center.y+Math.sin(a)*216,center),id,lit:false}));
   effect(s,b.x,b.y,'shield',145,1);
  }
  if(b.shielded){
   // Unlike the numbered crystal puzzle, cooling vents can be visited in any order.
   for(const node of b.prisms)if(!node.lit&&live.some(a=>dist(a,node)<52)){node.lit=true;effect(s,node.x,node.y,'frost',90,1);}
   if(b.prisms.length&&b.prisms.every(a=>a.lit)){b.shielded=false;b.clock=1.8;effect(s,b.x,b.y,'dawn',150,1);}
  }
 }
 if(s.index===3&&s.chapterOne){
  const threshold=b.prismPhase===0?.70:b.prismPhase===1?.35:0;
  if(!b.shielded&&threshold&&b.hp<=b.max*threshold+1e-7){
   b.prismPhase++;b.shielded=true;b.clock=2.5;
   const center=s.map.boss,angles=b.prismPhase===1?[Math.PI/2,Math.PI]:[Math.PI*.15,Math.PI*.85,Math.PI*1.5];
   b.prisms=angles.map((a,id)=>({...safePoint(s,center.x+Math.cos(a)*205,center.y+Math.sin(a)*205,center),id,lit:false}));
   effect(s,b.x,b.y,'shield',145,1);
  }
  if(b.shielded){
   const node=b.prisms.find(a=>!a.lit);
   if(node&&live.some(a=>dist(a,node)<52)){node.lit=true;effect(s,node.x,node.y,'heal',90,1);}
   if(b.prisms.length&&b.prisms.every(a=>a.lit)){b.shielded=false;b.clock=1.8;effect(s,b.x,b.y,'dawn',150,1);}
  }
 }
 if(s.chapterOne&&s.index===0&&b.hp<=b.max*.6&&!b.summoned){b.summoned=true;for(let j=0;j<2;j++){const e=enemy(s,b.x+(j?90:-90),b.y+105,0,false,2,1);e.x=b.x+(j?90:-90);e.y=b.y+105;e.homeX=e.x;e.homeY=e.y;s.foes.push(e);}}b.hitFlash=Math.max(0,b.hitFlash-dt);b.stun=Math.max(0,b.stun-dt);b.clock-=dt;if(b.stun<=0){const target=nearestHero(b),d=dist(b,target);if(!b.shielded&&d>115&&d<800){const v=unit(target.x-b.x,target.y-b.y),nx=b.x+v.x*(62+s.index*4)*dt,ny=b.y+v.y*(62+s.index*4)*dt;if(Math.hypot(nx-s.map.boss.x,ny-s.map.boss.y)<s.map.arenaRadius-55)move(s,b,nx,ny);}if(b.clock<=0&&d<740){s.hero=target;threat(s,b);s.hero=h;b.clock=(s.index>=8&&s.chapterOne?3:Math.max(2.25,3.5-s.index*.12))*(b.hp<b.max/2?.82:1);}}}
 flyBolts(s,dt);
 for(const a of s.hazards){a.t-=dt;if(a.t<=0)for(const target of live)if(hazardHits(a,target)){s.hero=target;heroHurt(s,a.damage??(17+s.index*2));s.hero=h;}}
 s.hazards=s.hazards.filter(a=>a.t>0);
 fadeFx(s,dt);
 if(h.hp<=0&&(!p||p.hp<=0)){s.phase='lost';return;}
 if(s.phase==='boss'&&s.boss.hp<=0){s.phase='won';s.hazards=[];s.bolts=[];effect(s,s.boss.x,s.boss.y,'heal',190);}
}

import {CHAPTERS,HEROES,MANA_COST,COOLDOWN} from './chapters.js';
import {realmMap,VIEW_W,VIEW_H,isBlocked} from './realm-map.js';
export const W=VIEW_W,H=VIEW_H;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const unit=(x,y)=>{const d=Math.hypot(x,y)||1;return {x:x/d,y:y/d};};
const hit=(a,b,r)=>dist(a,b)<r;
function move(s,o,x,y){if(!isBlocked(s,x,o.y,18,o===s.hero))o.x=x;if(!isBlocked(s,o.x,y,18,o===s.hero))o.y=y;}
function enemy(x,y,i){return {x,y,hp:32+3*i,max:32+3*i,attack:7+i*.45,clock:1.2,stun:0};}
export function createRun(index,char){
 const chapter=CHAPTERS[index],h=HEROES[char]||HEROES.luna,map=realmMap(index);
 const hero={x:map.spawn.x,y:map.spawn.y,hp:h.hp,maxHp:h.hp,mp:h.mp,maxMp:h.mp,char:HEROES[char]?char:'luna',face:1,dir:'front',cool:[0,0,0,0],shield:0,inv:0,move:0,aim:{x:1,y:0}};
 const stones=map.camps.map(a=>({...a,taken:false}));
 const foes=stones.flatMap((a,i)=>[[-92,-64],[92,64]].map(([dx,dy])=>({...enemy(a.x+dx,a.y+dy,index),camp:i,homeX:a.x+dx,homeY:a.y+dy})));
 return {index,chapter,map,hero,stones,foes,springs:map.springs.map(a=>({...a,used:false})),boss:{x:map.boss.x,y:map.boss.y,hp:170+index*28,max:170+index*28,clock:1.8,stun:0},phase:'explore',time:0,fx:[],bolts:[],hazards:[],message:'',rescue:0};
}
const targetList=s=>[...s.foes.filter(x=>x.hp>0),...(s.phase==='boss'&&s.boss.hp>0?[s.boss]:[])];
function effect(s,x,y,kind,r=40){s.fx.push({x,y,kind,r,t:.45,max:.45});}
function hurt(s,e,d,stun=0){if(e.hp<=0)return;e.hp=Math.max(0,e.hp-d);e.stun=Math.max(e.stun,stun);effect(s,e.x,e.y,e.hp?'strike':'clear',40);if(e.hp===0&&e!==s.boss){s.hero.mp=Math.min(s.hero.maxMp,s.hero.mp+12);s.hero.hp=Math.min(s.hero.maxHp,s.hero.hp+5);}}
function heroHurt(s,d){const h=s.hero;if(h.inv>0)return;h.hp=Math.max(0,h.hp-d*(h.shield>0?.35:1));h.inv=.55;effect(s,h.x,h.y,'hurt',45);if(h.hp<=0)s.phase='lost';}
function nearest(s,range){return targetList(s).filter(e=>dist(e,s.hero)<=range).sort((a,b)=>dist(a,s.hero)-dist(b,s.hero))[0];}
function projectile(s,e,d,kind='bolt'){const h=s.hero;const v=unit(e.x-h.x,e.y-h.y);s.bolts.push({x:h.x,y:h.y,vx:v.x*580,vy:v.y*580,t:.72,d,target:e,kind});}
export function cast(s,k){
 if(!['explore','approach','boss'].includes(s.phase)||!Number.isInteger(k)||k<0||k>3)return false;
 const h=s.hero,cls=HEROES[h.char],cost=k?MANA_COST[k-1]:0;if(h.cool[k]>0||h.mp<cost)return false;
 const near=nearest(s,k===0?cls.range:k===3?390:cls.range+80);
 if(k===0&&!near)return false;
 if(k===1&&!near)return false;
 h.mp-=cost;h.cool[k]=k?COOLDOWN[k-1]:(h.char==='luna'?.42:.5);
 if(near)h.aim=unit(near.x-h.x,near.y-h.y);
 if(k===0){if(h.char==='luna'){hurt(s,near,cls.damage);effect(s,h.x+h.aim.x*60,h.y+h.aim.y*60,'slash',95);}else projectile(s,near,cls.damage,h.char==='mimi'?'arrow':'bolt');}
 if(k===1){
  if(h.char==='luna'){targetList(s).filter(e=>dist(e,h)<210).forEach(e=>hurt(s,e,36,.35));effect(s,h.x,h.y,'slash',210);}
  else if(h.char==='mimi'){for(const e of targetList(s).filter(e=>dist(e,h)<410).slice(0,3))projectile(s,e,31,'arrow');}
  else {targetList(s).filter(e=>dist(e,near)<130).forEach(e=>hurt(s,e,33,1.4));effect(s,near.x,near.y,'frost',140);}
 }
 if(k===2){
  if(h.char==='coco'){h.hp=Math.min(h.maxHp,h.hp+38);h.shield=2;effect(s,h.x,h.y,'heal',100);}
  else {const v=h.aim;for(let i=0;i<8;i++)move(s,h,h.x+v.x*18,h.y+v.y*18);h.shield=3;h.inv=.8;effect(s,h.x,h.y,'heal',105);if(h.char==='luna')targetList(s).filter(e=>dist(e,h)<95).forEach(e=>hurt(s,e,20));}
 }
 if(k===3){const p=near||h;targetList(s).filter(e=>dist(e,p)<240).forEach(e=>hurt(s,e,60,1));effect(s,p.x,p.y,'ultimate',240);}
 return true;
}
function threat(s,b){
 const h=s.hero,pat=s.chapter.pattern==='final'?['pulse','cross','line','dash'][Math.floor(s.time/4)%4]:s.chapter.pattern;
 if(pat==='line'||pat==='dash'){const v=unit(h.x-b.x,h.y-b.y);s.hazards.push({x:b.x,y:b.y,dx:v.x,dy:v.y,kind:'line',t:1.05,r:pat==='dash'?45:32,len:pat==='dash'?420:650});}
 else if(pat==='cross'){for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]])s.hazards.push({x:b.x,y:b.y,dx,dy,kind:'line',t:1.13,r:28,len:480});}
 else s.hazards.push({x:h.x,y:h.y,kind:'circle',t:1.1,r:98});
}
function hazardHits(a,h){if(a.kind==='circle')return hit(a,h,a.r+12);const x=h.x-a.x,y=h.y-a.y,d=x*a.dx+y*a.dy;return d>=-12&&d<=a.len+12&&Math.abs(x*a.dy-y*a.dx)<a.r+12;}
export function step(s,dt,input={x:0,y:0,attack:false}){
 if(!['explore','approach','boss'].includes(s.phase))return;
 dt=clamp(dt,0,.05);s.time+=dt;const h=s.hero,cls=HEROES[h.char];
 h.cool=h.cool.map(t=>Math.max(0,t-dt));h.inv=Math.max(0,h.inv-dt);h.shield=Math.max(0,h.shield-dt);h.mp=Math.min(h.maxMp,h.mp+dt*6);
 let x=Number(input.x)||0,y=Number(input.y)||0;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}
 h.move=l>.12?1:0;if(h.move){h.aim=unit(x,y);h.face=x<0?-1:1;h.dir=Math.abs(x)>Math.abs(y)*1.4?'side':y<0?'back':'front';move(s,h,h.x+x*cls.speed*dt,h.y+y*cls.speed*dt);}
 if(input.attack)cast(s,0);
 for(const e of s.foes){if(e.hp<=0)continue;e.stun=Math.max(0,e.stun-dt);if(e.stun>0)continue;const d=dist(e,h),away=Math.hypot(e.x-e.homeX,e.y-e.homeY);if(away>310||d>470&&away>8){const v=unit(e.homeX-e.x,e.homeY-e.y);move(s,e,e.x+v.x*85*dt,e.y+v.y*85*dt);}else if(d<310&&d>46){const v=unit(h.x-e.x,h.y-e.y);move(s,e,e.x+v.x*75*dt,e.y+v.y*75*dt);}e.clock-=dt;if(d<58&&e.clock<=0){heroHurt(s,e.attack);e.clock=1.3;}}
 for(const a of s.stones){if(!a.taken&&hit(a,h,41)){a.taken=true;h.mp=Math.min(h.maxMp,h.mp+22);h.hp=Math.min(h.maxHp,h.hp+16);effect(s,a.x,a.y,'heal',75);}}
 for(const a of s.springs){if(!a.used&&s.time>1&&hit(a,h,65)&&(h.hp<h.maxHp-12||h.mp<h.maxMp-25)){a.used=true;h.hp=h.maxHp;h.mp=h.maxMp;effect(s,a.x,a.y,'heal',115);}}
 if(s.phase==='explore'&&s.stones.every(a=>a.taken)&&s.foes.every(e=>e.hp<=0)){s.phase='approach';effect(s,s.map.boss.x,s.map.boss.y,'ultimate',170);}
 if(s.phase==='approach'&&dist(h,s.map.boss)<s.map.arenaRadius){s.phase='boss';s.boss.clock=1.8;effect(s,s.boss.x,s.boss.y,'ultimate',170);}
 if(s.phase==='boss'){
  const b=s.boss;b.stun=Math.max(0,b.stun-dt);b.clock-=dt;if(b.stun<=0){const d=dist(b,h);if(d>115&&d<800){const v=unit(h.x-b.x,h.y-b.y),nx=b.x+v.x*(62+s.index*4)*dt,ny=b.y+v.y*(62+s.index*4)*dt;if(Math.hypot(nx-s.map.boss.x,ny-s.map.boss.y)<s.map.arenaRadius-55)move(s,b,nx,ny);}if(b.clock<=0&&d<740){threat(s,b);b.clock=Math.max(2.25,3.5-s.index*.12)*(b.hp<b.max/2?.82:1);}}
 }
 for(const a of s.bolts){a.x+=a.vx*dt;a.y+=a.vy*dt;a.t-=dt;if(a.target.hp>0&&hit(a,a.target,a.target===s.boss?55:28)){hurt(s,a.target,a.d);a.t=0;}}
 s.bolts=s.bolts.filter(a=>a.t>0);
 for(const a of s.hazards){a.t-=dt;if(a.t<=0&&hazardHits(a,h))heroHurt(s,17+s.index*2);}
 s.hazards=s.hazards.filter(a=>a.t>0);
 s.fx=s.fx.filter(a=>(a.t-=dt)>0);
 if(s.phase==='boss'&&s.boss.hp<=0){s.phase='won';s.hazards=[];s.bolts=[];effect(s,s.boss.x,s.boss.y,'heal',190);}
}

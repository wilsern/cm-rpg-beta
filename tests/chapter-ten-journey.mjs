import assert from 'node:assert/strict';
// Drive normal movement, attacks, mana regeneration and skills; never teleport or grant health.
import {buyPotion,usePotion,merchantNear} from '../src/saga/economy.js';
import {createRun,step,cast} from '../src/saga/engine.js';
import {isBlocked,WORLD_W,WORLD_H} from '../src/saga/realm-map.js';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),N=40,C=WORLD_W/N,R=WORLD_H/N;
function nav(s,target){const h=s.hero,valid=(x,y)=>!isBlocked(s,x,y,26,true);let a=Math.round(h.x/N),b=Math.round(h.y/N),z=Math.round(target.x/N),w=Math.round(target.y/N);const start=a+b*C,end=z+w*C,q=[start],prev=new Int32Array(C*R);prev.fill(-2);prev[start]=-1;for(let i=0;i<q.length;i++){const k=q[i],x=k%C,y=Math.floor(k/C);if(k===end)break;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=x+dx,v=y+dy,j=u+v*C;if(u<0||v<0||u>=C||v>=R||prev[j]!==-2||!valid(u*N,v*N))continue;prev[j]=k;q.push(j);}}
 if(prev[end]===-2)return target;let cur=end;while(prev[cur]>=0&&prev[cur]!==start)cur=prev[cur];const r={x:(cur%C)*N,y:Math.floor(cur/C)*N};return dist(h,r)<14?target:r;}
import {activeJourneySeconds,completedPages,MIN_JOURNEY,currentCamp} from '../src/saga/expedition.js';
for(const [i,char] of ['coco','luna','mimi'].flatMap(char=>[[9,char]])){
 const s=createRun(i,char,null,{chapterOne:true});let dest=null,unlock=null;
 for(let t=0;t<36000&&['explore','approach','boss'].includes(s.phase);t++){
  const h=s.hero,foes=s.foes.filter(e=>e.hp>0).sort((a,b)=>dist(h,a)-dist(h,b)),e=s.phase==='boss'&&!s.boss.shielded?s.boss:foes[0],camp=currentCamp(s);
  let target=s.phase==='approach'?s.map.boss:s.expedition.camps.find(c=>c.done<5);
  if(s.phase==='explore'&&target){
   const c=target;
   if(dist(c,h)<300){
    const rune=c.runes.find(a=>!a.taken);
    if(rune)target=rune;
    else if(e&&e.camp===c.id&&dist(e,c)<310&&dist(e,h)>(char==='luna'?80:190))target=e;
    else {const angle=s.time*.62;target={x:c.x+Math.cos(angle)*110,y:c.y+Math.sin(angle)*110};}
   }
  }
  if(h.hp<h.maxHp-50)usePotion(s,'red');if(h.mp<h.maxMp-40)usePotion(s,'blue');if(merchantNear(s)){if(h.wallet.red<4)buyPotion(s,'red');if(h.wallet.blue<4)buyPotion(s,'blue');}if(h.hp<75)cast(s,2);
  if(e&&dist(e,h)<(char==='luna'?210:320)){cast(s,1);cast(s,3);if(dist(e,h)<(char==='luna'?120:300))cast(s,0);}
  if(s.phase==='boss'&&s.boss.shielded)target=s.boss.sun||(s.hero.carry!=null?s.boss.bowl:s.boss.prisms.find(a=>!a.lit))||h;
  if(s.phase==='boss'&&e){const d=dist(h,e),ideal=char==='luna'?95:200;target=d>ideal+25?e:d<ideal-50?{x:h.x+(h.x-e.x),y:h.y+(h.y-e.y)}:h;const a=s.hazards.find(a=>{const x=h.x-a.x,y=h.y-a.y,along=x*a.dx+y*a.dy;return a.kind==='circle'?Math.hypot(x,y)<a.r+30:along>-20&&along<a.len+20&&Math.abs(x*a.dy-y*a.dx)<a.r+30;});if(a){const x=h.x-a.x,y=h.y-a.y,sign=x*(-a.dy)+y*a.dx>=0?1:-1;target=a.kind==='line'?{x:h.x-a.dy*150*sign,y:h.y+a.dx*150*sign}:{x:h.x+150,y:h.y};}}
  if(!target)target=h;target={x:Math.max(100,Math.min(WORLD_W-100,target.x)),y:Math.max(135,Math.min(WORLD_H-135,target.y))};
  if(t%10===0||!dest){dest=dist(h,target)<320&&!isBlocked(s,target.x,target.y,22,true)?target:nav(s,target);}
  if(char==='luna'&&e&&dist(e,h)<110&&!s.hazards.length&&(!camp||!camp.runes.some(a=>!a.taken)))dest=e;
  const dx=dest.x-h.x,dy=dest.y-h.y,d=Math.hypot(dx,dy);
  step(s,.05,{x:d>7?dx/d:0,y:d>7?dy/d:0,attack:!!e&&dist(h,e)<(char==='luna'?130:310)});
  if(unlock===null&&s.phase==='approach')unlock=s.time;
 }
 assert.equal(s.phase,'won','normal playthrough failed chapter '+(i+1)+' '+char+' '+JSON.stringify({phase:s.phase,boss:s.boss,hero:[s.hero.x,s.hero.y],dest,hp:s.hero.hp,done:completedPages(s),time:s.time,camps:s.expedition.camps.map(c=>[c.done,Math.round(c.elapsed),c.runes.map(a=>a.taken),c.foes.map(e=>e.hp)])}));
 assert.equal(s.boss.hp,0);assert.equal(completedPages(s),15);assert(activeJourneySeconds(s)>=MIN_JOURNEY);assert(unlock>=900);assert(s.boss.dawnPhase===3);assert(s.time<=1200);console.log('PASS realm',i+1,char,'full 15-minute journey & boss, simulated seconds',Math.round(s.time));
}

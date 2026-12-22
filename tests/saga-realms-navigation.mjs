import assert from 'node:assert/strict';
// Drive normal movement, attacks, mana regeneration and skills; never teleport or grant health.
import {createRun,step,cast} from '../src/saga/engine.js';
import {isBlocked,WORLD_W,WORLD_H} from '../src/saga/realm-map.js';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),N=40,C=WORLD_W/N,R=WORLD_H/N;
function nav(s,target){const h=s.hero,valid=(x,y)=>!isBlocked(s,x,y,26,true);let a=Math.round(h.x/N),b=Math.round(h.y/N),z=Math.round(target.x/N),w=Math.round(target.y/N);const start=a+b*C,end=z+w*C,q=[start],prev=new Int32Array(C*R);prev.fill(-2);prev[start]=-1;for(let i=0;i<q.length;i++){const k=q[i],x=k%C,y=Math.floor(k/C);if(k===end)break;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=x+dx,v=y+dy,j=u+v*C;if(u<0||v<0||u>=C||v>=R||prev[j]!==-2||!valid(u*N,v*N))continue;prev[j]=k;q.push(j);}}
 if(prev[end]===-2)return target;let cur=end;while(prev[cur]>=0&&prev[cur]!==start)cur=prev[cur];const r={x:(cur%C)*N,y:Math.floor(cur/C)*N};return dist(h,r)<14?target:r;}
for(let i=0;i<10;i++){const s=createRun(i,'coco');let dest=null;for(let t=0;t<12000&&['explore','approach','boss'].includes(s.phase);t++){
const h=s.hero,foes=s.foes.filter(e=>e.hp>0).sort((a,b)=>dist(h,a)-dist(h,b)),stones=s.stones.filter(e=>!e.taken).sort((a,b)=>dist(h,a)-dist(h,b)),e=s.phase==='boss'?s.boss:foes[0];let target=s.phase==='approach'?s.boss:stones[0]||e;
if(h.hp<75)cast(s,2);if(e&&dist(e,h)<300){cast(s,1);cast(s,3);cast(s,0);}
if(s.phase==='boss'){const d=dist(h,e);target=d>240?e:d<130?{x:h.x+(h.x-e.x),y:h.y+(h.y-e.y)}:h;
 const a=s.hazards[0];if(a)target={x:h.x+(a.kind==='line'?-a.dy*170:h.x-a.x+150),y:h.y+(a.kind==='line'?a.dx*170:h.y-a.y)};}
if(!target)target=h;if(t%10===0||!dest)dest=nav(s,target);let dx=dest.x-h.x,dy=dest.y-h.y,d=Math.hypot(dx,dy);step(s,.05,{x:d>7?dx/d:0,y:d>7?dy/d:0,attack:true});}
assert.equal(s.phase,'won','normal playthrough failed in chapter '+(i+1));assert.equal(s.boss.hp,0);console.log('PASS realm',i+1,'full navigation and combat, simulated seconds',Math.round(s.time));}

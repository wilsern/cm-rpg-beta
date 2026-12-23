// Chapter 7 map: every road a child can see can be walked, the canal is only crossed on the bridges, and everything can be reached.
import assert from 'node:assert/strict';
import {createRun} from '../src/saga/engine.js';
import {isBlocked} from '../src/saga/realm-map.js';
import {onStone} from '../src/saga/ruins-art.js';
import {merchants} from '../src/saga/economy.js';
const s=createRun(6,'luna',null,{chapterOne:true}),m=s.map,ch=m.channel;
s.phase='approach';   // the guardian's gate is open, so the whole road counts
for(const p of m.paths)for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/12);for(let k=0;k<=n;k++){const x=a.x+(b.x-a.x)*k/n,y=a.y+(b.y-a.y)*k/n;assert(!isBlocked(s,x,y,18,true),`road blocked at ${Math.round(x)},${Math.round(y)}`);assert(onStone(m,x,y));}}
for(let y=120;y<2050;y+=10)if(!ch.crossings.some(v=>Math.abs(y-v)<ch.gap/2))assert(isBlocked(s,ch.x,y,18,true),'canal is solid at '+y);
for(const y of ch.crossings)for(let x=ch.x-160;x<=ch.x+160;x+=10)assert(!isBlocked(s,x,y,18,true));
assert(!onStone(m,1500,1000)&&!isBlocked(s,1500,1000,18,true),'shallow water can be waded');
// Flood fill from the start: camps, merchants and the guardian are reachable.
const g=24,seen=new Set(),q=[[Math.round(m.spawn.x/g),Math.round(m.spawn.y/g)]];seen.add(q[0]+'');while(q.length){const [x,y]=q.pop();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=[x+dx,y+dy];if(seen.has(k+'')||isBlocked(s,k[0]*g,k[1]*g,18,true))continue;seen.add(k+'');q.push(k);}}
for(const a of [...m.camps,m.hub,m.boss,...merchants(s)])assert(seen.has([Math.round(a.x/g),Math.round(a.y/g)]+''),'reachable');
console.log('PASS Sunken Ruins map: every painted road is walkable, canal crossed only on three bridges, shallows can be waded, camps, merchants and guardian reachable');

// Chapter 8, Moonlit Heights: original painted night sky with floating islands. The sky, islands, waterfalls and bridges
// are drawn once into the map picture. Only the moths, the guardian, the lifts and a few twinkles are drawn per frame.
// What can be walked on comes from realm-map.js (SKY); this file only paints it.
import {sprite,tile} from '../render-2d/world2-art.js';
const TAU=Math.PI*2;
const oval=(c,x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();};
const ring=(c,x,y,rx,ry,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.stroke();};
const random=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
export function star5(c,x,y,r,col,turn=0){c.fillStyle=col;c.beginPath();for(let i=0;i<10;i++){const a=turn-Math.PI/2+i*Math.PI/5,k=i%2?r*.46:r;c.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k);}c.closePath();c.fill();}
// A star seed: a small smiling star with a leaf. The same picture on the map, in the story and at the moon bowl.
export function starSeed(c,x,y,t,r=22,lit=false){
 c.save();c.translate(x,y+Math.sin(t*3+x)*4);const g=c.createRadialGradient(0,0,r*.2,0,0,r*2);g.addColorStop(0,lit?'#d8fff0b0':'#fff1b0b0');g.addColorStop(1,'#fff1b000');c.fillStyle=g;c.fillRect(-r*2,-r*2,r*4,r*4);
 c.rotate(Math.sin(t*1.8+x)*.14);star5(c,0,0,r*1.12,'#c98a2e');star5(c,0,-1,r,lit?'#e9fff2':'#ffe27a');star5(c,-r*.08,-r*.16,r*.52,'#fff7d2');
 c.fillStyle='#5a3a18';oval(c,-r*.2,-r*.02,r*.075,r*.12,'#5a3a18');oval(c,r*.2,-r*.02,r*.075,r*.12,'#5a3a18');c.strokeStyle='#5a3a18';c.lineWidth=1.6;c.beginPath();c.arc(0,r*.12,r*.14,.2,Math.PI-.2);c.stroke();
 c.fillStyle='#8fdca0';c.beginPath();c.ellipse(r*.24,-r*1.08,r*.3,r*.14,-.6,0,TAU);c.fill();c.restore();
}
function cloud(c,x,y,w,col,rand){for(let i=0;i<9;i++){const u=i/8-.5;oval(c,x+u*w,y+Math.sin(i*2.1)*w*.03,w*(.13+rand()*.07),w*(.05+.05*Math.cos(u*3)),col);}}
function lamp(c,x,y,h=54){c.strokeStyle='#5d5a86';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x,y-h);c.stroke();const g=c.createRadialGradient(x,y-h-8,2,x,y-h-8,40);g.addColorStop(0,'#ffeaa5c0');g.addColorStop(1,'#ffeaa500');c.fillStyle=g;c.fillRect(x-40,y-h-48,80,80);star5(c,x,y-h-9,13,'#ffe487');}
function sky(c,W,H,rand){
 const g=c.createLinearGradient(0,0,W*.3,H);g.addColorStop(0,'#10163f');g.addColorStop(.45,'#28316d');g.addColorStop(.8,'#55559a');g.addColorStop(1,'#8a6fae');c.fillStyle=g;c.fillRect(0,0,W,H);
 // A soft river of stars across the sky.
 for(let i=0;i<70;i++){const u=rand();oval(c,u*W,H*(.62-.42*u)+(rand()-.5)*420,150+rand()*170,60+rand()*60,'#9d9be60d');}
 for(let i=0;i<900;i++){const x=rand()*W,y=rand()*H,r=.8+rand()*rand()*3.2;c.globalAlpha=.35+rand()*.6;oval(c,x,y,r,r,rand()<.2?'#ffe6b0':'#e9f0ff');}
 c.globalAlpha=1;for(let i=0;i<46;i++)star5(c,rand()*W,rand()*H,4+rand()*6,'#fff3c9b8',rand());
 // The moon.
 const mx=2760,my=420,m=c.createRadialGradient(mx,my,120,mx,my,620);m.addColorStop(0,'#f5efd980');m.addColorStop(.35,'#cfd0ff30');m.addColorStop(1,'#cfd0ff00');c.fillStyle=m;c.fillRect(mx-620,my-420,1240,1060);
 const f=c.createRadialGradient(mx-60,my-60,30,mx,my,215);f.addColorStop(0,'#fffbea');f.addColorStop(.75,'#f0e4bf');f.addColorStop(1,'#d9c79c');c.fillStyle=f;c.beginPath();c.arc(mx,my,205,0,TAU);c.fill();
 for(const [x,y,r] of [[-70,-40,38],[60,-85,24],[40,50,46],[-50,90,26],[110,20,18],[-120,40,18]])oval(c,mx+x,my+y,r,r*.9,'#d8c89a70');
 for(let i=0;i<34;i++){const y=140+rand()*(H-200);cloud(c,rand()*W,y,260+rand()*420,y>H*.62?'#c9b6e626':'#8f98d61f',rand);}
}
// An island: rock hanging below, then the moonlit meadow on top.
function rock(c,a,rand){
 const depth=70+a.ry*.62,n=11;c.save();const g=c.createLinearGradient(0,a.y,0,a.y+a.ry+depth);g.addColorStop(0,'#6b5f92');g.addColorStop(.5,'#4a4274');g.addColorStop(1,'#2a2757');c.fillStyle=g;
 c.beginPath();c.moveTo(a.x-a.rx,a.y);for(let i=0;i<=n;i++){const u=i/n*2-1,edge=Math.sqrt(Math.max(0,1-u*u)),tip=(i%2?1:.62)*(1-.55*Math.abs(u));c.lineTo(a.x+u*a.rx*.985,a.y+edge*a.ry+depth*tip*(.82+rand()*.3));}c.lineTo(a.x+a.rx,a.y);c.closePath();c.fill();
 c.strokeStyle='#9d8fcb40';c.lineWidth=3;for(let i=0;i<7;i++){const u=-.8+i*.26,e=Math.sqrt(1-u*u)*a.ry;c.beginPath();c.moveTo(a.x+u*a.rx,a.y+e+8);c.lineTo(a.x+u*a.rx*.96+(rand()-.5)*18,a.y+e+depth*(.35+rand()*.3));c.stroke();}
 for(let i=0;i<4;i++){const u=-.66+i*.44,x=a.x+u*a.rx,y=a.y+Math.sqrt(1-u*u)*a.ry+30+rand()*24;c.fillStyle=i%2?'#a8e6ff90':'#d9b6ff90';c.beginPath();c.moveTo(x-7,y);c.lineTo(x,y+30);c.lineTo(x+7,y);c.lineTo(x,y-12);c.closePath();c.fill();}
 c.restore();
}
function waterfall(c,a,u,w,h){
 const x=a.x+u*a.rx,y=a.y+Math.sqrt(1-u*u)*a.ry-10,g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#d6f6ffe0');g.addColorStop(.6,'#9fd8ff90');g.addColorStop(1,'#bfe6ff00');
 c.fillStyle=g;c.beginPath();c.moveTo(x-w/2,y);c.quadraticCurveTo(x-w*.62,y+h*.5,x-w*.8,y+h);c.lineTo(x+w*.8,y+h);c.quadraticCurveTo(x+w*.62,y+h*.5,x+w/2,y);c.closePath();c.fill();
 c.strokeStyle='#ffffff80';c.lineWidth=3;for(const k of [-.3,0,.28]){c.beginPath();c.moveTo(x+k*w,y+4);c.lineTo(x+k*w*1.3,y+h*.72);c.stroke();}
 for(const k of [-.7,-.2,.35,.8])oval(c,x+k*w,y+h*.93,w*.5,13,'#e6f7ff2c');
 // The little stream that feeds it.
 c.strokeStyle='#8fd0ef';c.lineWidth=w*.62;c.lineCap='round';c.beginPath();c.moveTo(a.x+u*a.rx*.62,a.y+a.ry*.34);c.quadraticCurveTo(x-12,y-a.ry*.3,x,y-4);c.stroke();c.strokeStyle='#d8f5ff90';c.lineWidth=3;c.stroke();
}
function meadow(c,a,rand){
 c.save();oval(c,a.x,a.y+9,a.rx+3,a.ry+3,'#31406f');oval(c,a.x,a.y,a.rx,a.ry,'#3f7f86');c.beginPath();c.ellipse(a.x,a.y,a.rx,a.ry,0,0,TAU);c.clip();
 const g=c.createRadialGradient(a.x,a.y-a.ry*.3,20,a.x,a.y,a.rx);g.addColorStop(0,'#6fb39a');g.addColorStop(.7,'#468b8c');g.addColorStop(1,'#356a80');c.fillStyle=g;c.fillRect(a.x-a.rx,a.y-a.ry,a.rx*2,a.ry*2);
 const grass=tile(c,'grass');if(grass){c.globalAlpha=.26;c.fillStyle=grass;c.fillRect(a.x-a.rx,a.y-a.ry,a.rx*2,a.ry*2);c.globalAlpha=1;}
 for(let i=0;i<a.rx*.32;i++){const q=rand()*TAU,k=Math.sqrt(rand()),x=a.x+Math.cos(q)*a.rx*k,y=a.y+Math.sin(q)*a.ry*k;if(rand()<.3)star5(c,x,y,4+rand()*3,rand()<.5?'#fff2b8':'#e5d3ff',rand());else{c.strokeStyle='#a7dcc060';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x-3,y-8);c.moveTo(x+4,y);c.lineTo(x+7,y-7);c.stroke();}}
 c.restore();ring(c,a.x,a.y-1,a.rx-3,a.ry-3,'#c9f1dc88',4);
}
function plaza(c,x,y,rx,ry){oval(c,x,y+6,rx,ry,'#5e5a8c');oval(c,x,y,rx,ry,'#b7b3d8');for(let j=0;j<14;j++){const q=j*TAU/14;c.fillStyle=j%2?'#c9c5e4':'#a9a5cf';c.beginPath();c.moveTo(x,y);c.ellipse(x,y,rx-5,ry-5,0,q,q+TAU/14*.94);c.closePath();c.fill();}oval(c,x,y,rx*.52,ry*.52,'#7f7cb4');star5(c,x,y,ry*.44,'#f7e6a6');ring(c,x,y,rx-3,ry-3,'#fff4cf90',3);}
function bridge(c,b,rand){
 const {a,b:z,half}=b,len=Math.hypot(z.x-a.x,z.y-a.y);c.save();c.translate(a.x,a.y);c.rotate(Math.atan2(z.y-a.y,z.x-a.x));
 c.fillStyle='#1a1f4d60';c.fillRect(0,-half+20,len,half*2);const g=c.createLinearGradient(0,-half,0,half);g.addColorStop(0,'#d8d2ff');g.addColorStop(.5,'#aeb4f0');g.addColorStop(1,'#8a8bd2');c.fillStyle=g;c.fillRect(0,-half,len,half*2);
 for(let x=0,i=0;x<len;x+=34,i++){c.fillStyle=i%2?'#c9cbf8d0':'#b6b9efd0';c.fillRect(x+2,-half+12,30,half*2-24);if(rand()<.22)star5(c,x+17,(rand()-.5)*half*1.3,5,'#fff6cfb0');}
 c.fillStyle='#6765a8';for(const y of [-half,half-9])c.fillRect(0,y,len,9);c.fillStyle='#f4ecff';for(const y of [-half,half-9])c.fillRect(0,y,len,3);c.restore();
}
export function paintSky(c,m){
 const W=m.width,H=m.height,rand=random(80808);sky(c,W,H,rand);
 // Far islands, too far to visit.
 for(const [x,y,k] of [[2360,190,.42],[610,1840,.5],[3120,1720,.62],[1420,1350,.0],[520,560,.4],[3560,1290,.4],[2880,1900,.4]]){if(!k)continue;const a={x,y,rx:170*k,ry:70*k};c.globalAlpha=.5;rock(c,a,rand);oval(c,x,y,a.rx,a.ry,'#4f8a93');c.globalAlpha=1;}
 const order=[...m.islands].sort((a,b)=>a.y-b.y);for(const a of order)rock(c,a,rand);
 for(const [i,u,w,h] of [[2,-.52,46,250],[4,.06,42,300],[5,.36,44,230],[7,.34,44,270],[9,.1,30,150]])waterfall(c,m.islands[i],u,w,h);
 for(const b of m.bridges)bridge(c,b,rand);
 for(const a of order)meadow(c,a,rand);
 for(const [i,u,w,h] of [[2,-.52,46,250],[4,.06,42,300],[5,.36,44,230]]){const a=m.islands[i],x=a.x+u*a.rx,y=a.y+Math.sqrt(1-u*u)*a.ry-10;c.strokeStyle='#86c9ea';c.lineWidth=w*.5;c.lineCap='round';c.beginPath();c.moveTo(x-u*a.rx*.16,y-a.ry*.24);c.quadraticCurveTo(x-6,y-24,x,y+6);c.stroke();c.strokeStyle='#dff7ff';c.lineWidth=3;c.stroke();}
 // Stepping stones lead from the middle of each island to its bridges.
 for(const v of m.bridges)for(const [a,z] of [[v.a,v.b],[v.b,v.a]]){if(a.x===m.boss.x)continue;const d=Math.hypot(z.x-a.x,z.y-a.y),ux=(z.x-a.x)/d,uy=(z.y-a.y)/d,isl=m.islands.find(i=>i.x===a.x&&i.y===a.y);for(let k=30,j=0;k<d;k+=46,j++){const x=a.x+ux*k+(j%2?9:-9)*uy,y=a.y+uy*k+(j%2?-9:9)*ux;if(((x-isl.x)/(isl.rx-20))**2+((y-isl.y)/(isl.ry-16))**2>1)break;oval(c,x,y+4,24,14,'#2f5f6a90');oval(c,x,y,23,13,j%2?'#c6c3e4':'#b2aed6');ring(c,x,y,22,12,'#ece8ff80',2);}}
 for(const a of [m.spawn,m.hub,...m.camps])plaza(c,a.x,a.y,128,88);
 for(const pair of m.lifts)for(const a of pair){oval(c,a.x,a.y+4,46,26,'#3b3a78');oval(c,a.x,a.y,44,24,'#8f8bd8');ring(c,a.x,a.y,34,18,'#fff0b0',3);}
 // The guardian's moon floor.
 const b=m.boss,R=m.arenaRadius;oval(c,b.x,b.y,R-14,R-14,'#6f6fb0');for(const [k,n] of [[1,26],[.8,20],[.58,14],[.36,8]])for(let j=0;j<n;j++){const q=j*TAU/n;c.fillStyle=(j+n)%2?'#a6a4d6':'#9896cc';c.beginPath();c.moveTo(b.x,b.y);c.arc(b.x,b.y,(R-20)*k,q,q+TAU/n*.96);c.closePath();c.fill();}
 const pts=[[-210,-120],[-120,-215],[20,-170],[120,-240],[230,-110],[180,60],[60,215],[-110,190],[-235,60]];c.strokeStyle='#fff3c988';c.lineWidth=3;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(b.x+x,b.y+y):c.moveTo(b.x+x,b.y+y));c.closePath();c.stroke();for(const [x,y] of pts)star5(c,b.x+x,b.y+y,13,'#fff0b4');
 oval(c,b.x,b.y,96,96,'#7d7abf');c.fillStyle='#f6ebc0';c.beginPath();c.arc(b.x,b.y,78,0,TAU);c.fill();c.fillStyle='#8e8bcd';c.beginPath();c.arc(b.x+30,b.y-14,66,0,TAU);c.fill();star5(c,b.x+34,b.y-12,22,'#fff0b4');ring(c,b.x,b.y,R-24,R-24,'#fff4cf',6);
 // Trees, lamps and landmarks stand on the far rims, outside the walkable edge.
 const rim=(a,u,h,id,flip)=>sprite(c,'scenery',id,a.x+u*a.rx*.97,a.y-Math.sqrt(1-u*u)*a.ry+16,h,flip);
 const [spawn,fork,A,mid,B,C,hub,,T,S]=m.islands;
 for(const [a,list] of [[spawn,[[-.55,118,'moon-tree'],[.35,96,'spruce']]],[fork,[[-.4,92,'moon-tree']]],[A,[[-.75,140,'moon-tree'],[-.45,168,'moon-tree'],[-.1,120,'flowers'],[.62,150,'moon-tree'],[.84,108,'spruce']]],[mid,[[-.72,110,'moon-tree'],[-.2,86,'flowers']]],[B,[[-.8,118,'spruce'],[-.5,130,'crystals'],[.55,132,'crystals'],[.82,120,'spruce']]],[C,[[-.82,120,'spruce'],[.5,140,'moon-tree'],[.8,112,'spruce']]],[hub,[[-.55,96,'spruce']]],[T,[[-.5,120,'moon-tree'],[.3,104,'crystals']]],[S,[[-.55,104,'crystals'],[.5,122,'moon-tree']]]])for(const [u,h,id] of list)rim(a,u,h,id,u>0);
 // Cloud Bridge: a rainbow gate of cloud.
 {const x=B.x+20,y=B.y-B.ry+26;for(const [r,col] of [[96,'#ffd7ea'],[84,'#ffeec2'],[72,'#c9f5e4'],[60,'#c4dcff']]){c.strokeStyle=col;c.lineWidth=12;c.beginPath();c.arc(x,y,r,Math.PI,TAU);c.stroke();}cloud(c,x-84,y,150,'#f3efffe0',rand);cloud(c,x+84,y,150,'#f3efffe0',rand);}
 // Moonspire: a tall tower with a moon on top.
 {const x=C.x-40,y=C.y-C.ry+34;const g=c.createLinearGradient(x-34,0,x+34,0);g.addColorStop(0,'#7672b4');g.addColorStop(.4,'#dcd8f8');g.addColorStop(1,'#6b67a8');c.fillStyle=g;c.beginPath();c.moveTo(x-38,y);c.lineTo(x-24,y-190);c.lineTo(x+24,y-190);c.lineTo(x+38,y);c.closePath();c.fill();c.fillStyle='#6361a6';c.fillRect(x-36,y-202,72,16);for(const h of [40,92,144]){c.fillStyle='#ffe79a';c.beginPath();c.arc(x,y-h,9,Math.PI,0);c.lineTo(x+9,y-h+15);c.lineTo(x-9,y-h+15);c.closePath();c.fill();}c.fillStyle='#fff3c4';c.beginPath();c.arc(x,y-232,28,0,TAU);c.fill();c.fillStyle='#3a4283';c.beginPath();c.arc(x+13,y-240,24,0,TAU);c.fill();}
 for(const a of m.camps){lamp(c,a.x-150,a.y-40);lamp(c,a.x+168,a.y+6);}lamp(c,m.spawn.x-118,m.spawn.y+30);lamp(c,m.hub.x+112,m.hub.y+22);for(const q of [.12,.38,.62,.88])lamp(c,b.x+Math.cos(q*TAU)*(R-26),b.y+Math.sin(q*TAU)*(R-26)+8,70);
 for(const [x,y,w,h,k] of m.blocks){oval(c,x,y+h*.4,w*.6,h*.42,'#24406b70');sprite(c,'scenery',k?'crystals':'rocks',x,y+h*.62,h+52);}
 for(let i=0;i<20;i++){const x=rand()*W,y=H*.7+rand()*H*.32;if(!m.islands.some(a=>Math.abs(x-a.x)<a.rx+220&&Math.abs(y-a.y)<a.ry+170))cloud(c,x,y,300+rand()*300,'#dccbf03c',rand);}
}
// Per frame: twinkles in view, a falling star now and then, and the glow of the lifts.
export function skyLife(c,m,cam,t,view){
 c.save();for(let i=0;i<16;i++){const x=cam.x+((i*379+71)%view.w),y=cam.y+((i*233+97)%view.h);if(m.islands.some(a=>((x-a.x)/a.rx)**2+((y-a.y)/a.ry)**2<1.1))continue;c.globalAlpha=Math.max(0,Math.sin(t*1.7+i*1.9))*.8;star5(c,x,y,5+(i%3)*2,'#fff6d6',t*.2);}
 const k=(t%7)/1.1;if(k<1){const n=Math.floor(t/7),x=cam.x+((n*397)%900)+260-k*230,y=cam.y+30+k*150;c.globalAlpha=Math.sin(k*Math.PI)*.85;c.strokeStyle='#fff3c4';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x+74,y-48);c.stroke();star5(c,x,y,9,'#fffbe6',t);}
 c.globalAlpha=1;for(const a of m.lifts.flat()){if(a.x<cam.x-80||a.x>cam.x+view.w+80||a.y<cam.y-120||a.y>cam.y+view.h+80)continue;for(let j=0;j<3;j++){const u=(t*.55+j/3)%1;c.globalAlpha=(1-u)*.85;ring(c,a.x,a.y-u*54,38-u*16,20-u*8,'#ffeeb0',3);}c.globalAlpha=1;star5(c,a.x,a.y-22-Math.sin(t*3)*5,12,'#fff3c0',t*.8);}
 c.restore();
}
// The moon bowl that the fallen stars go home to, and the light above a hero who carries one.
export function moonBowl(c,x,y,t,filled,total){
 c.save();c.translate(x,y);oval(c,0,8,58,20,'#2b2c6380');ring(c,0,2,64+Math.sin(t*4)*5,25+Math.sin(t*4)*2,'#fff1ad',4);c.fillStyle='#8481c6';c.beginPath();c.moveTo(-44,-20);c.quadraticCurveTo(0,42,44,-20);c.closePath();c.fill();oval(c,0,-20,44,13,'#e9e5ff');oval(c,0,-19,36,9,'#4b4a94');
 for(let i=0;i<total;i++){const px=(i-(total-1)/2)*25;if(i<filled)starSeed(c,px,-34,t,11,true);else{c.globalAlpha=.55;star5(c,px,-34,9,'#c8c4f2');c.globalAlpha=1;}}c.restore();
}
// Star moth: a small fluffy flyer. Elite moths wear a crown.
export function starMoth(c,e,t,size,lunge=0){
 const k=size/68,flap=Math.sin((e.moving?t*17:t*9)+e.x*.05),y=e.y-30*k-Math.sin(t*3.2+e.x*.03)*6;c.save();c.translate(e.x+lunge,y);c.scale(k,k);
 for(const s of [-1,1]){c.save();c.scale(s*(.62+.38*Math.abs(flap)),1);const g=c.createLinearGradient(0,-26,46,20);g.addColorStop(0,'#b9a6ff');g.addColorStop(1,'#6d7be0');c.fillStyle=g;c.strokeStyle='#4a4798';c.lineWidth=2;c.beginPath();c.moveTo(5,-4);c.bezierCurveTo(16,-36,48,-34,42,-8);c.bezierCurveTo(40,2,22,4,5,2);c.closePath();c.fill();c.stroke();c.fillStyle='#8f9bf0';c.beginPath();c.moveTo(5,0);c.bezierCurveTo(24,2,34,14,24,22);c.bezierCurveTo(16,26,8,14,5,6);c.closePath();c.fill();c.stroke();star5(c,30,-15,7,'#fff0b0');c.restore();}
 oval(c,0,2,11,18,'#f3ecff');oval(c,0,8,9,11,'#dccfff');oval(c,0,-14,13,11.5,'#fff8ff');c.strokeStyle='#5a559f';c.lineWidth=2.4;c.lineCap='round';for(const s of [-1,1]){c.beginPath();c.moveTo(s*5,-23);c.quadraticCurveTo(s*9,-35,s*15,-35);c.stroke();oval(c,s*15,-35,3,3,'#ffe48a');oval(c,s*5,-14,3.4,4.4,'#2c2a5a');oval(c,s*5+1,-16,1.2,1.4,'#fff');}
 if(e.elite){c.fillStyle='#ffd873';c.beginPath();c.moveTo(-10,-24);c.lineTo(-11,-35);c.lineTo(-4,-29);c.lineTo(0,-38);c.lineTo(4,-29);c.lineTo(11,-35);c.lineTo(10,-24);c.closePath();c.fill();}
 c.restore();
}
// Starwing Warden: a big, gentle star owl.
export function starwing(c,e,bob,t){
 const up=e.shielded?34:0;c.save();c.translate(e.x,e.y-70-bob-up);const flap=Math.sin(t*(e.shielded?7:2.6));
 for(const s of [-1,1]){c.save();c.scale(s,1);c.rotate(-.12-flap*.2-(e.shielded?.35:0));for(let j=0;j<4;j++){c.save();c.translate(30,-14);c.rotate(.16+j*.26);const g=c.createLinearGradient(0,0,92-j*9,0);g.addColorStop(0,'#5b62b8');g.addColorStop(1,j%2?'#a9b6ff':'#c9c0ff');c.fillStyle=g;c.strokeStyle='#30336f';c.lineWidth=3;c.beginPath();c.ellipse(46-j*3,0,50-j*4,14,0,0,TAU);c.fill();c.stroke();star5(c,72-j*7,0,6,'#fff0b4');c.restore();}c.restore();}
 const g=c.createLinearGradient(0,-70,0,62);g.addColorStop(0,'#7b82d6');g.addColorStop(1,'#444a99');c.fillStyle=g;c.strokeStyle='#2c2f68';c.lineWidth=4;c.beginPath();c.ellipse(0,6,50,58,0,0,TAU);c.fill();c.stroke();oval(c,0,22,33,37,'#e6e2ff');for(let r=0;r<3;r++)for(let j=-1;j<2;j++)star5(c,j*17+(r%2?8:0),8+r*15,5,'#b7b2ee');
 c.fillStyle='#7b82d6';c.beginPath();c.ellipse(0,-40,46,35,0,0,TAU);c.fill();c.stroke();for(const s of [-1,1]){c.fillStyle='#5b62b8';c.beginPath();c.moveTo(s*18,-66);c.lineTo(s*44,-90);c.lineTo(s*40,-54);c.closePath();c.fill();c.stroke();}
 const blink=t%4<.13;for(const s of [-1,1]){oval(c,s*18,-40,18,18,'#fff7dd');ring(c,s*18,-40,18,18,'#2c2f68',3);if(blink){c.strokeStyle='#2c2f68';c.lineWidth=4;c.beginPath();c.moveTo(s*18-9,-40);c.lineTo(s*18+9,-40);c.stroke();}else{oval(c,s*18,-39,10,11,'#2b2a5c');oval(c,s*18+3,-43,4,4,'#fff');}}
 c.fillStyle='#ffc65c';c.beginPath();c.moveTo(-7,-28);c.lineTo(7,-28);c.lineTo(0,-15);c.closePath();c.fill();
 c.fillStyle='#ffe28a';c.beginPath();c.moveTo(-24,-70);c.lineTo(-27,-90);c.lineTo(-12,-80);c.lineTo(0,-99);c.lineTo(12,-80);c.lineTo(27,-90);c.lineTo(24,-70);c.closePath();c.fill();c.strokeStyle='#b98a2e';c.lineWidth=3;c.stroke();star5(c,0,-82,7,'#fff');
 for(const s of [-1,1])for(let j=0;j<3;j++)oval(c,s*18+(j-1)*8,63,5,7,'#ffc65c');
 if(e.shielded){c.lineWidth=5;ring(c,0,-8,108,108,'#d9dcff',5);oval(c,0,-8,104,104,'#aeb8ff1c');for(let j=0;j<7;j++){const q=j*TAU/7+t*.5;star5(c,Math.cos(q)*108,-8+Math.sin(q)*108,9,'#fff0b4',t);}}
 c.restore();
}

// Chapter 9, Shadow Labyrinth: an original painted garden maze at dusk. Hedges, lanes and clearings are drawn once into the
// map picture. Per frame only the hedge doors, lit lamps, fireflies, the puffs and the guardian are drawn.
// What can be walked on comes from realm-map.js (MAZE); this file only paints it.
import {sprite} from '../render-2d/world2-art.js';
import {onSky,doorOpen} from './realm-map.js';
const TAU=Math.PI*2;
const oval=(c,x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();};
const ring=(c,x,y,rx,ry,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.stroke();};
const line=(c,p,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();};
const random=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const leaf=(c,x,y,r,a,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,r*.52,a,0,TAU);c.fill();};
const canvas=(w,h)=>{const v=document.createElement('canvas');v.width=w;v.height=h;return v;};
// All lanes and clearings as one shape, moved by dy and made larger by grow.
function walk(m,dy=0,grow=0){
 const p=new Path2D();for(const a of m.islands)p.addPath((()=>{const q=new Path2D();q.ellipse(a.x,a.y+dy,a.rx+grow,a.ry+grow,0,0,TAU);return q;})());
 for(const v of m.bridges){const q=new Path2D(),h=v.half+grow,len=Math.hypot(v.b.x-v.a.x,v.b.y-v.a.y);q.roundRect(-h,-h,len+2*h,2*h,h);p.addPath(q,new DOMMatrix().translate(v.a.x,v.a.y+dy).rotate(Math.atan2(v.b.y-v.a.y,v.b.x-v.a.x)*180/Math.PI));}
 return p;
}
function texture(base,draw,n,seed){const v=canvas(256,256),c=v.getContext('2d'),r=random(seed);c.fillStyle=base;c.fillRect(0,0,256,256);for(let i=0;i<n;i++){const x=r()*256,y=r()*256,s=[r(),r(),r()];for(const ox of [-256,0,256])for(const oy of [-256,0,256])if(Math.abs(x+ox-128)<170&&Math.abs(y+oy-128)<170)draw(c,x+ox,y+oy,s);}return v;}
const HEDGE=['#33506a','#3b5f74','#2d4463','#47717c','#3a5670'];
function lamp(c,x,y,h=62){line(c,[[x,y],[x,y-h]],6,'#33294f');line(c,[[x,y-h],[x+15,y-h-7],[x+17,y-h+4]],4,'#33294f');oval(c,x,y,11,5,'#241d3c');const lx=x+17,ly=y-h+18;c.fillStyle='#8d6f8e';c.beginPath();c.roundRect(lx-10,ly-13,20,25,7);c.fill();c.fillStyle='#4a3a63';c.fillRect(lx-8,ly-16,16,4);c.fillRect(lx-6,ly+11,12,3);}
const lampLight=a=>({x:a[0]+17,y:a[1]-44});
// Lamps of each camp, then of the guardian's room.
const LAMPS=[[[900,330],[1460,330],[930,680],[1430,690],[1290,960],[1010,960],[1010,1240]],[[1440,1520],[2040,1520],[1480,1840],[2000,1846],[2216,1500],[2440,1240],[1010,1540]],[[2330,330],[2906,330],[2360,680],[2880,690],[2730,940],[2790,1220],[2150,900]],[[3130,960],[3750,960],[3150,1270],[3730,1270],[3330,1560],[3040,1530]]];
function puffball(c,x,y,r,cols,rand){for(let i=0;i<r*1.9;i++){const q=rand()*TAU,k=Math.sqrt(rand())*r;leaf(c,x+Math.cos(q)*k,y+Math.sin(q)*k*.94,5+rand()*4,rand()*3,cols[Math.min(cols.length-1,Math.floor((1-(Math.sin(q)*k/r+1)/2)*cols.length))]);}}
const TOP=['#22385a','#2e4f69','#3f6f7c','#5b9390'];
function pot(c,x,y,w=30){c.fillStyle='#8a5b74';c.beginPath();c.moveTo(x-w/2,y-20);c.lineTo(x+w/2,y-20);c.lineTo(x+w*.36,y+4);c.lineTo(x-w*.36,y+4);c.closePath();c.fill();c.fillStyle='#a87288';c.fillRect(x-w/2-3,y-25,w+6,7);}
function topiary(c,a,rand){
 const [x,y,w,h,k]=a,b=y+h/2-4;oval(c,x,b+3,w*.52,14,'#1b173866');
 if(k===0){pot(c,x,b);line(c,[[x,b-24],[x,b-44]],7,'#4d3a4f');oval(c,x,b-72,35,34,TOP[0]);puffball(c,x,b-72,34,TOP,rand);oval(c,x,b-116,20,19,TOP[0]);puffball(c,x,b-116,19,TOP,rand);}
 if(k===1){pot(c,x,b);for(const [q,r] of [[40,34],[72,27],[100,20],[122,12]]){oval(c,x,b-q,r,r*.62,TOP[0]);puffball(c,x,b-q,r*.9,TOP,rand);}leaf(c,x,b-138,8,1.57,'#f2c3a3');}
 if(k===2){oval(c,x,y+4,w*.62,h*.68,'#8c81ad');oval(c,x,y,w*.58,h*.6,'#27477a');oval(c,x-8,y-4,w*.48,h*.44,'#355f93');oval(c,x+14,y-8,17,13,'#fff2cc');oval(c,x+20,y-11,14,11,'#355f93');for(const [dx,dy,r] of [[-42,12,15],[-22,20,11],[36,18,14]]){oval(c,x+dx,y+dy,r,r*.55,'#5b9390');leaf(c,x+dx,y+dy-4,6,-.6,'#f5b9d4');leaf(c,x+dx+4,y+dy-5,6,.8,'#ffd9e8');}for(let i=0;i<11;i++){const q=i/11*TAU;oval(c,x+Math.cos(q)*w*.6,y+3+Math.sin(q)*h*.66,10+i%3*2,7,i%2?'#a59bc4':'#786d9b');}}
 if(k===3){// A hedge clipped into a snail.
  oval(c,x+4,b-14,56,17,TOP[1]);puffball(c,x+4,b-14,20,TOP,rand);oval(c,x+8,b-46,40,37,TOP[0]);puffball(c,x+8,b-46,38,TOP,rand);c.strokeStyle='#a9d6bf';c.lineWidth=5;c.lineCap='round';c.beginPath();for(let q=0;q<11;q+=.3){const r=31-q*2.6;c.lineTo(x+8+Math.cos(q)*r,b-46+Math.sin(q)*r*.94);}c.stroke();oval(c,x-46,b-34,19,18,TOP[1]);puffball(c,x-46,b-34,17,TOP,rand);for(const s of [-1,1]){line(c,[[x-46+s*7,b-48],[x-48+s*11,b-66]],4,'#5b9390');oval(c,x-48+s*11,b-68,4.5,4.5,'#ffe9a8');oval(c,x-47+s*7,b-36,3,4,'#1c2340');}line(c,[[x-51,b-26],[x-46,b-23],[x-41,b-26]],2.5,'#1c2340');}
 if(k===4){c.fillStyle='#776a9d';c.fillRect(x-9,b-44,18,44);oval(c,x,b,26,9,'#5f5386');oval(c,x,b-46,32,14,'#a89dcb');oval(c,x,b-48,27,11,'#c9c0e2');c.fillStyle='#ffe3a6';c.beginPath();c.moveTo(x-2,b-50);c.lineTo(x+14,b-66);c.lineTo(x+10,b-46);c.fill();for(let i=0;i<8;i++){const q=i*TAU/8;oval(c,x+Math.cos(q)*22,b-48+Math.sin(q)*9,1.8,1.4,'#5f5386');}}
 if(k===5){// A garden swing with a flower roof.
  for(const s of [-1,1]){line(c,[[x+s*56,b],[x+s*46,b-104]],7,'#5a4169');line(c,[[x+s*36,b],[x+s*46,b-104]],7,'#4a3559');line(c,[[x+s*32,b-100],[x+s*30,b-28]],3,'#d9c7a0');}line(c,[[x-54,b-104],[x+54,b-104]],9,'#6d5080');c.fillStyle='#a87288';c.beginPath();c.roundRect(x-38,b-32,76,11,5);c.fill();c.fillStyle='#8a5b74';c.beginPath();c.roundRect(x-36,b-60,72,20,6);c.fill();for(let i=0;i<15;i++)leaf(c,x-56+i*8,b-108-Math.sin(i*1.7)*5,8,i,i%3?'#5b9390':'#f5b9d4');}
}
// A lane or clearing edge with roses.
function rose(c,x,y,r,col){leaf(c,x-r*.8,y+r*.5,r*.7,.4,'#5b9390');oval(c,x,y,r,r*.92,col);oval(c,x-r*.15,y-r*.15,r*.62,r*.56,'#ffffff40');ring(c,x,y,r*.45,r*.4,'#00000022',1.5);}
export function paintMaze(c,m){
 const W=m.width,H=m.height,r=random(90909);
 const hedge=texture('#29405c',(k,x,y,s)=>leaf(k,x,y,7+s[0]*7,s[1]*3.1,HEDGE[Math.floor(s[2]*HEDGE.length)]),520,11);
 const path=texture('#8b80aa',(k,x,y,s)=>{if(s[0]<.75){k.fillStyle=['#9489b4','#8277a1','#9f95bc'][Math.floor(s[1]*3)];k.beginPath();k.ellipse(x,y,15+s[2]*12,9+s[2]*6,s[1]*.6-.3,0,TAU);k.fill();k.strokeStyle='#756a9466';k.lineWidth=1.5;k.stroke();}else leaf(k,x,y,4,s[1]*3,'#6f9a95');},120,22);
 const meadow=texture('#5b868c',(k,x,y,s)=>{if(s[0]<.86){k.strokeStyle=['#6d9c99','#4d767f','#7fb0a6'][Math.floor(s[1]*3)];k.lineWidth=2;k.beginPath();k.moveTo(x,y);k.quadraticCurveTo(x+(s[2]-.5)*8,y-7,x+(s[2]-.5)*12,y-12);k.stroke();}else oval(k,x,y,2.4,2.1,s[1]<.5?'#ffe3b5':'#f6c7e0');},380,33);
 c.fillStyle=c.createPattern(hedge,'repeat');c.fillRect(0,0,W,H);
 for(let i=0;i<90;i++){const x=r()*W,y=r()*H,g=c.createRadialGradient(x,y,10,x,y,210);g.addColorStop(0,i%2?'#7ab3a524':'#1a174838');g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(x-210,y-210,420,420);}
 // Clipped hedge tops: light rim, then the leafy wall that faces us, then the ground.
 c.fillStyle='#6fa5a0';c.fill(walk(m,-60,12));c.fillStyle='#4f7f88';c.fill(walk(m,0,9));
 for(const [dy,col] of [[-60,'#3a6072'],[-48,'#315167'],[-35,'#28425b'],[-21,'#20344f'],[-9,'#192843']]){c.fillStyle=col;c.fill(walk(m,dy));}
 for(let i=0;i<15000;i++){const x=80+r()*(W-160),y=60+r()*(H-140);if(onSky(m,x,y))continue;const k=[14,28,42,58].findIndex(d=>onSky(m,x,y+d));if(k<0)continue;leaf(c,x,y,5+r()*4,r()*3,[['#1d3150','#26405b'],['#26405b','#2f5169'],['#34596d','#3f6b79'],['#4b7f86','#62998f']][k][i%2]);}
 const ground=walk(m);c.fillStyle=c.createPattern(path,'repeat');c.fill(ground);
 {const grass=c.createPattern(meadow,'repeat');for(const a of m.islands){c.fillStyle=grass;c.beginPath();c.ellipse(a.x,a.y,a.rx,a.ry,0,0,TAU);c.fill();const g=c.createRadialGradient(a.x,a.y,20,a.x,a.y,a.rx);g.addColorStop(0,'#c5e8cf30');g.addColorStop(.6,'#c5e8cf00');g.addColorStop(1,'#1e234c55');c.fillStyle=g;c.fill();}}
 // Lanes stay visible as worn trails through the clearings.
 for(const v of m.bridges){const len=Math.hypot(v.b.x-v.a.x,v.b.y-v.a.y),ux=(v.b.x-v.a.x)/len,uy=(v.b.y-v.a.y)/len;for(let k=0,j=0;k<len;k+=44,j++){const x=v.a.x+ux*k+(j%2?10:-10)*uy,y=v.a.y+uy*k+(j%2?-10:10)*ux;if(Math.hypot(x-m.boss.x,y-m.boss.y)<m.arenaRadius)continue;oval(c,x,y+4,23,13,'#4a406b66');oval(c,x,y,22,12.5,j%2?'#b5aacd':'#a69bc1');ring(c,x,y-1,19,10,'#d8cfe955',2);}}
 // Soft shade under the north hedges.
 {const v=canvas(W/2,H/2),k=v.getContext('2d');k.scale(.5,.5);k.fillStyle='#151238';k.fillRect(0,0,W,H);k.globalCompositeOperation='destination-out';k.filter='blur(9px)';k.fill(walk(m,24,-2));c.save();c.clip(ground);c.globalAlpha=.62;c.drawImage(v,0,0,W,H);c.restore();}
 const plaza=(x,y,rx,ry)=>{oval(c,x,y+6,rx,ry,'#4e4470');oval(c,x,y,rx,ry,'#a79ccb');for(let j=0;j<16;j++){const q=j*TAU/16;c.fillStyle=j%2?'#bdb3da':'#998ec0';c.beginPath();c.moveTo(x,y);c.ellipse(x,y,rx-5,ry-5,0,q,q+TAU/16*.93);c.closePath();c.fill();}oval(c,x,y,rx*.5,ry*.5,'#6d6196');for(let j=0;j<6;j++){const q=j*TAU/6;leaf(c,x+Math.cos(q)*rx*.25,y+Math.sin(q)*ry*.25,ry*.26,q,'#f2c3a3');}oval(c,x,y,ry*.17,ry*.15,'#fff1c9');ring(c,x,y,rx-3,ry-3,'#efe6ff90',3);};
 for(const a of [m.spawn,m.hub,...m.camps])plaza(a.x,a.y,126,86);
 // Roses and mushrooms along the hedges; only on hedge tops and walls, never on the way.
 for(let i=0;i<900;i++){const x=110+r()*(W-220),y=130+r()*(H-250);if(onSky(m,x,y,6))continue;const edge=onSky(m,x,y,34),wall=onSky(m,x,y+44,0);if(!edge&&!wall&&r()<.72)continue;rose(c,x,y,5+r()*4,['#f5b9d4','#ffd9b8','#cbb8ff','#fff0c4'][i%4]);}
 // Tall trees and moon flowers inside the thick hedges.
 for(let i=0,n=0;i<900&&n<70;i++){const x=120+r()*(W-240),y=190+r()*(H-300);if(onSky(m,x,y,34)||onSky(m,x-50,y-30,10)||onSky(m,x+50,y-30,10)||onSky(m,x,y-90,6)||onSky(m,x,y+40,6))continue;n++;sprite(c,'scenery',n%4===0?'moon-tree':'spruce',x,y+20,104+r()*46,n%2>0);}
 // Twilight Gate: a hedge arch with a moon.
 {const x=m.camps[0].x,y=m.camps[0].y-m.islands[1].ry+10;for(const s of [-1,1]){oval(c,x+s*92,y-46,27,62,TOP[0]);puffball(c,x+s*92,y-58,28,TOP,r);puffball(c,x+s*92,y-18,28,TOP,r);}c.strokeStyle=TOP[1];c.lineWidth=40;c.beginPath();c.arc(x,y-86,92,Math.PI,TAU);c.stroke();for(let q=Math.PI;q<TAU;q+=.16)puffball(c,x+Math.cos(q)*92,y-86+Math.sin(q)*92,19,TOP,r);const g=c.createRadialGradient(x,y-96,8,x,y-96,74);g.addColorStop(0,'#fff0c4b0');g.addColorStop(1,'#fff0c400');c.fillStyle=g;c.fillRect(x-74,y-170,148,148);oval(c,x,y-96,29,29,'#fff1c9');oval(c,x+13,y-104,25,25,'#2b4660');for(let i=0;i<9;i++)rose(c,x+Math.cos(Math.PI+i*.39)*100,y-86+Math.sin(Math.PI+i*.39)*98,8,i%2?'#f5b9d4':'#ffd9b8');}
 // Hedge Court: a big clipped owl looks over the clearing.
 {const x=m.camps[1].x+128,y=m.camps[1].y-m.islands[2].ry+26;oval(c,x,y-54,52,58,TOP[0]);puffball(c,x,y-54,52,TOP,r);for(const s of [-1,1]){c.fillStyle=TOP[2];c.beginPath();c.moveTo(x+s*16,y-104);c.lineTo(x+s*46,y-132);c.lineTo(x+s*44,y-84);c.fill();oval(c,x+s*19,y-78,16,16,'#ffeab5');oval(c,x+s*19,y-77,8,9,'#1c2340');oval(c,x+s*19+3,y-81,3,3,'#fff');}c.fillStyle='#ffb98a';c.beginPath();c.moveTo(x-7,y-68);c.lineTo(x+7,y-68);c.lineTo(x,y-54);c.fill();for(const [q,s] of [[-338,1],[-272,0]])topiary(c,[x+q,y-14,82,52,s],r);}
 // Dream Lanterns: paper lanterns on strings.
 {const a=m.camps[2],y=a.y-m.islands[3].ry+34;for(const s of [-1,0,1])line(c,[[a.x+s*250,y+(s?52:0)],[a.x+s*250,y-104+(s?30:0)]],8,'#4a3559');const cols=['#ffd28f','#f7a8c4','#b9a6ff','#9fe0d0','#ffe9a8'];for(const s of [-1,1]){const p=[];for(let k=0;k<=12;k++){const u=k/12;p.push([a.x+s*250*u,y-104+30*u+Math.sin(u*Math.PI)*36]);}line(c,p,3,'#e6d6b8');for(let k=1;k<12;k+=2){const [px,py]=p[k],col=cols[(k+(s>0?2:0))%5];const g=c.createRadialGradient(px,py+20,3,px,py+20,40);g.addColorStop(0,col+'90');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(px-40,py-20,80,80);oval(c,px,py+20,13,16,col);oval(c,px-4,py+15,4,6,'#ffffff80');c.fillStyle='#4a3559';c.fillRect(px-6,py+3,12,4);c.fillRect(px-5,py+34,10,3);}}}
 // The guardian's room: a huge woven rug with spools of thread around it.
 const b=m.boss,R=m.arenaRadius;oval(c,b.x,b.y,R-6,R-6,'#3f3263');
 for(const [k,n,p,q] of [[.95,40,'#6f5598','#5c4584'],[.78,32,'#8a6bb0','#74589c'],[.6,24,'#5f4a8a','#6f5799'],[.42,18,'#a07fc0','#8a6bb0']])for(let j=0;j<n;j++){c.fillStyle=j%2?p:q;c.beginPath();c.moveTo(b.x,b.y);c.arc(b.x,b.y,(R-10)*k,j*TAU/n,(j+1)*TAU/n);c.closePath();c.fill();}
 for(const [k,col,w] of [[.95,'#f2c3a3',5],[.78,'#ffe3b5',4],[.6,'#f2c3a3',4],[.42,'#ffe3b5',4]]){ring(c,b.x,b.y,(R-10)*k,(R-10)*k,col,w);c.setLineDash([12,10]);ring(c,b.x,b.y,(R-10)*k-9,(R-10)*k-9,'#fff6dd80',2);c.setLineDash([]);}
 for(let j=0;j<16;j++){const q=j*TAU/16;for(const [k,s] of [[.865,13],[.51,10]]){const x=b.x+Math.cos(q)*(R-10)*k,y=b.y+Math.sin(q)*(R-10)*k;c.save();c.translate(x,y);c.rotate(q+Math.PI/4);c.fillStyle=j%2?'#ffe3b5':'#f5b9d4';c.fillRect(-s/2,-s/2,s,s);c.restore();}}
 oval(c,b.x,b.y,92,92,'#4d3c78');for(let j=0;j<8;j++){const q=j*TAU/8;leaf(c,b.x+Math.cos(q)*46,b.y+Math.sin(q)*46,34,q,j%2?'#f5b9d4':'#cbb8ff');}oval(c,b.x,b.y,25,25,'#fff1c9');
 for(let j=0;j<72;j++){const q=j*TAU/72;line(c,[[b.x+Math.cos(q)*(R-24),b.y+Math.sin(q)*(R-24)],[b.x+Math.cos(q)*(R-6),b.y+Math.sin(q)*(R-6)]],3,'#ffe3b5b0');}
 const spool=(x,y,col)=>{oval(c,x,y+2,27,10,'#1b173866');oval(c,x,y-4,25,9,'#8a6a55');c.fillStyle=col;c.fillRect(x-18,y-52,36,46);for(let k=0;k<7;k++)line(c,[[x-18,y-48+k*6.5],[x+18,y-45+k*6.5]],2,'#ffffff30');oval(c,x,y-54,25,9,'#b98f6e');oval(c,x,y-56,23,7,'#d3aa84');oval(c,x,y-56,6,2.5,'#5b4338');};
 for(const [q,col] of [[-2.55,'#c77da6'],[-2.1,'#e0a95f'],[-1.05,'#7f8fe0'],[-.6,'#6fbfae'],[2.72,'#7f8fe0'],[.42,'#c77da6']])spool(b.x+Math.cos(q)*(R+12),b.y+Math.sin(q)*(R+12),col);
 {const x=b.x,y=b.y-R+10;line(c,[[x-78,y],[x-78,y-118]],13,'#5a4169');line(c,[[x+78,y],[x+78,y-118]],13,'#5a4169');line(c,[[x-92,y-112],[x+92,y-112]],14,'#6d5080');line(c,[[x-84,y-20],[x+84,y-20]],10,'#6d5080');for(let k=0;k<17;k++)line(c,[[x-64+k*8,y-106],[x-64+k*8,y-24]],2,'#efe6ff90');c.fillStyle='#8a6bb0';c.fillRect(x-66,y-60,132,38);for(let k=0;k<9;k++){c.save();c.translate(x-56+k*14,y-41);c.rotate(.785);c.fillStyle=k%2?'#ffe3b5':'#f5b9d4';c.fillRect(-5,-5,10,10);c.restore();}}
 for(const a of LAMPS.flat())lamp(c,a[0],a[1]);
 for(const a of [...m.blocks].sort((p,q)=>p[1]-q[1]))topiary(c,a,r);
}
// ---- drawn in every frame ----
let glow=null,spark=null;
function lights(){
 const make=(n)=>{const v=canvas(n,n),k=v.getContext('2d'),g=k.createRadialGradient(n/2,n/2,2,n/2,n/2,n/2);g.addColorStop(0,'#fff0bce0');g.addColorStop(.3,'#ffd68d70');g.addColorStop(1,'#ffc97a00');k.fillStyle=g;k.fillRect(0,0,n,n);return v;};
 glow=make(164);spark=make(26);
}
// Before people and danger areas: lamps of finished camps and fireflies. Ready-made pictures in their own size: scaling
// them or a dusk picture over the whole screen in every frame made this chapter three times slower to draw.
export function mazeLight(c,s,cam,t,view){
 if(!glow)lights();
 const near=(x,y,p)=>x>cam.x-p&&x<cam.x+view.w+p&&y>cam.y-p&&y<cam.y+view.h+p;
 LAMPS.forEach((list,i)=>{if(!(i<3?doorOpen(s,{camp:i}):s.phase!=='explore'))return;for(const a of list){const p=lampLight(a);if(!near(p.x,p.y,90))continue;c.globalAlpha=.86+Math.sin(t*2.3+p.x)*.14;c.drawImage(glow,Math.round(p.x-82),Math.round(p.y-82));c.globalAlpha=1;oval(c,p.x,p.y,8,10,'#fff3cc');}});
 for(let i=0;i<13;i++){const x=cam.x+((i*379+71+Math.sin(t*.5+i)*60)%view.w+view.w)%view.w,y=cam.y+((i*233+97+Math.cos(t*.4+i*2)*50)%view.h+view.h)%view.h,a=Math.max(0,Math.sin(t*1.6+i*1.9));if(a<.08)continue;c.globalAlpha=a;c.drawImage(spark,x-13,y-13);}c.globalAlpha=1;
}
// A hedge door: closed with shadow threads, or two open leaves.
export function mazeDoor(c,d,s,t){
 const open=doorOpen(s,d),y=d.y+d.h/2;for(const q of [-1,1]){const x=d.x+q*84;oval(c,x,y-34,17,42,TOP[1]);for(let k=0;k<5;k++)leaf(c,x+(k%2?6:-6),y-8-k*14,10,k,TOP[1+k%3]);oval(c,x,y-82,13,13,open?'#fff0bc':'#8d6f8e');oval(c,x-3,y-85,4,5,'#ffffff90');}
 if(open){for(const q of [-1,1]){c.fillStyle='#4a6f86';c.beginPath();c.moveTo(d.x+q*72,y);c.lineTo(d.x+q*56,y+12);c.lineTo(d.x+q*56,y-52);c.lineTo(d.x+q*72,y-66);c.closePath();c.fill();}return;}
 c.fillStyle='#3a2c63d8';c.beginPath();c.roundRect(d.x-72,y-72,144,72,8);c.fill();for(let k=0;k<11;k++){const x=d.x-66+k*13.2;line(c,[[x,y-70],[x+Math.sin(t*1.7+k)*4,y-34],[x,y-3]],4,k%2?'#8f72c4':'#6b539f');}
 line(c,[[d.x-70,y-50],[d.x,y-40+Math.sin(t*2)*2],[d.x+70,y-50]],3,'#f5b9d4');oval(c,d.x,y-40,21,21,'#2a2148');ring(c,d.x,y-40,21,21,'#ffe3b5',3);c.font='bold 24px sans-serif';c.textAlign='center';c.fillStyle='#ffe3b5';c.fillText(String(d.camp+1),d.x,y-31.5);
}
// Firefly: what this chapter collects.
export function firefly(c,x,y,t,r=22){
 if(!glow)lights();c.save();c.translate(x,y+Math.sin(t*3.4+x)*5);const k=r/22;c.scale(k,k);c.drawImage(glow,-46,-34,92,92);const f=Math.sin(t*22)*.35;
 for(const s of [-1,1]){c.save();c.scale(s,1);c.rotate(-.55-f);oval(c,17,-7,16,8,'#eaf6ffb8');ring(c,17,-7,16,8,'#ffffff',1.2);c.restore();}
 oval(c,0,10,11.5,14,'#ffe88a');oval(c,-3,7,4,6,'#fffbe0');line(c,[[-10,7],[10,7]],2,'#e0a94a');oval(c,0,-7,11,10,'#5a4169');for(const s of [-1,1]){oval(c,s*4.4,-7,3.3,4,'#fff');oval(c,s*4.2,-6.5,1.8,2.5,'#201a36');line(c,[[s*4,-15],[s*8,-23]],1.8,'#5a4169');oval(c,s*8,-23,2.2,2.2,'#ffe88a');}c.strokeStyle='#ffd9e8';c.lineWidth=1.4;c.beginPath();c.arc(0,-3,2.6,.2,Math.PI-.2);c.stroke();c.restore();
}
// Shadow puff: a small round ball of fluff with bright eyes. Big ones wear a thimble.
export function shadowPuff(c,e,t,size,lunge=0){
 const k=size/68,hop=e.moving?Math.abs(Math.sin((e.walk||0)*11))*9:Math.sin(t*3+e.x*.03)*2;c.save();c.translate(e.x+lunge,e.y-hop);c.scale(k,k);
 for(const s of [-1,1])oval(c,s*10,-2,7,4.5,'#2a2148');for(let j=0;j<13;j++){const q=j*TAU/13+Math.sin(t*2+e.x)*.05;oval(c,Math.cos(q)*19,-26+Math.sin(q)*18,8,8,'#4a3878');}oval(c,0,-26,23,21,'#5a4590');oval(c,-6,-34,9,6,'#7b63b5');
 const blink=(t+e.x*.013)%3.6<.12;for(const s of [-1,1]){if(blink)line(c,[[s*8-4,-26],[s*8+4,-26]],2.5,'#ffe9a8');else{oval(c,s*8,-27,6,7,'#ffe9a8');oval(c,s*8+1,-26,3,4,'#241b40');oval(c,s*8+2,-28,1.3,1.5,'#fff');}}
 line(c,[[-4,-16],[0,-14],[4,-16]],2,'#ffd9e8');oval(c,-15,-19,3.5,2.2,'#f5b9d480');oval(c,15,-19,3.5,2.2,'#f5b9d480');line(c,[[0,-45],[Math.sin(t*2+e.x)*4,-54],[6,-58]],2.5,'#8f72c4');
 if(e.elite){c.fillStyle='#ffd27d';c.beginPath();c.moveTo(-12,-43);c.lineTo(-9,-62);c.lineTo(9,-62);c.lineTo(12,-43);c.closePath();c.fill();oval(c,0,-62,9,3.5,'#ffe9b0');for(let j=0;j<6;j++)oval(c,-8+j%3*8,-56+Math.floor(j/3)*7,1.5,1.5,'#c98f3c');line(c,[[-13,-43],[13,-43]],4,'#e8b45c');}
 c.restore();
}
// Midnight Weaver: round, sleepy and shy, with a nightcap and knitting needles. Her thread dolls have button eyes.
export function weaver(c,e,bob,t,doll=false){
 c.save();c.translate(e.x,e.y-bob);const body=doll?'#9a8bbd':'#6b4d94',dark=doll?'#8273a8':'#50387a',light=doll?'#bcb0d8':'#8d6cb8';
 const sway=Math.sin(t*2+(e.id||0))*3;for(const s of [-1,1])for(let j=0;j<3;j++){const x=s*(24+j*17),lift=e.moving?Math.max(0,Math.sin(t*9+j*2+(s>0?1.5:0)))*7:0;line(c,[[s*(20+j*8),-34],[x+s*7,-26-j*3-lift],[x+s*3,-4-lift]],9,dark);oval(c,x+s*5,-3-lift,10,6,doll?'#a59bc4':['#f5b9d4','#ffe3b5','#9fe0d0'][j]);}
 for(let j=0;j<20;j++){const q=j*TAU/20;oval(c,Math.cos(q)*47,-58+Math.sin(q)*42,12,12,dark);}oval(c,0,-58,53,47,body);oval(c,-16,-80,20,13,light+'90');oval(c,0,-50,35,31,doll?'#e6dcec':'#f6e4ec');
 if(doll){for(const s of [-1,1]){oval(c,s*14,-57,9.5,9.5,'#7a5f9e');ring(c,s*14,-57,6.8,6.8,'#a98fc9',2);for(const [u,v] of [[-2.4,-2.4],[2.4,-2.4],[-2.4,2.4],[2.4,2.4]])oval(c,s*14+u,-57+v,1.4,1.4,'#efe6ff');oval(c,s*26,-44,5,3,'#f5b9d4');}c.setLineDash([4,3]);c.strokeStyle='#7a5f9e';c.lineWidth=2.6;c.beginPath();c.arc(0,-46,9,.25,Math.PI-.25);c.stroke();c.setLineDash([]);c.fillStyle='#c9a3c4';c.fillRect(24,-88,17,15);c.setLineDash([3,3]);c.strokeStyle='#e6def5';c.lineWidth=2;c.strokeRect(24,-88,17,15);c.setLineDash([]);}
 else{const blink=t%4.2<.14;for(const s of [-1,1]){if(blink)line(c,[[s*14-9,-57],[s*14+9,-57]],3.5,'#33224f');else{oval(c,s*14,-58,11,13,'#fff');oval(c,s*14,-56,8,10,'#33224f');oval(c,s*14+3,-60,3.2,3.8,'#fff');oval(c,s*14-3,-52,1.7,2,'#d9c8ff');}oval(c,s*27,-44,6,3.5,'#f7a8c4a0');}c.strokeStyle='#8a4a6e';c.lineWidth=2.8;c.lineCap='round';c.beginPath();c.arc(0,-43,5.5,.25,Math.PI-.25);c.stroke();}
 // Nightcap.
 c.fillStyle=doll?'#b58fb4':'#3f4a9a';c.beginPath();c.moveTo(-34,-93);c.quadraticCurveTo(-6,-146,34,-130+sway);c.quadraticCurveTo(56,-122+sway,54,-104+sway);c.quadraticCurveTo(38,-118,34,-93);c.closePath();c.fill();line(c,[[-36,-93],[0,-101],[36,-93]],11,doll?'#a59bc4':'#ffe3b5');oval(c,54,-99+sway,8,8,doll?'#a59bc4':'#fff1c9');if(!doll){oval(c,3,-117,6,6,'#fff1c9');oval(c,6,-119,5,5,'#3f4a9a');}
 if(!doll){const k=Math.sin(t*5)*5;line(c,[[-40,-34],[-8+k,-20]],4,'#e8d5b0');line(c,[[40,-34],[8-k,-20]],4,'#e8d5b0');oval(c,-40,-34,5,5,'#f5b9d4');oval(c,40,-34,5,5,'#f5b9d4');c.fillStyle='#ffd27d';c.beginPath();c.roundRect(-13,-24,26,19,4);c.fill();for(let j=0;j<4;j++)line(c,[[-9+j*6,-22],[-9+j*6,-7]],1.8,'#d99a45');}
 else line(c,[[0,-140],[sway,-200]],2,'#a59bc490');
 c.restore();
}
// While she hides: the golden thread from the lamp in the middle of the rug to the real one.
export function goldenThread(c,center,a,t){
 const dx=a.x-center.x,dy=a.y-16-center.y,p=[];for(let k=0;k<=16;k++){const u=k/16,w=Math.sin(u*Math.PI)*Math.sin(t*2.2+u*7)*9;p.push([center.x+dx*u-dy*.03*w/3,center.y+dy*u+w]);}
 line(c,p,9,'#ffcf6a38');line(c,p,3.5,'#ffd98a');const u=(t*.55)%1,k=p[Math.min(16,Math.floor(u*17))];oval(c,k[0],k[1],6,6,'#fff6d6');
 oval(c,center.x,center.y+4,27,10,'#1b173866');oval(c,center.x,center.y-13,23,21,'#ffcf6a');for(let j=0;j<4;j++){c.strokeStyle='#d99a45';c.lineWidth=2.5;c.beginPath();c.ellipse(center.x,center.y-13,21,7+j*4,j*.8,0,Math.PI);c.stroke();}
}

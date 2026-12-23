// Chapter 7, The Sunken Ruins: original painted ground. Everything here is drawn once into the map picture, so it
// costs nothing while playing. Only `wading` runs per frame (soft ripples under a hero who leaves the causeway).
// Positions of walls, bridges and camps come from realm-map.js; this file never changes what is solid.
import {sprite,tile} from '../render-2d/world2-art.js';
const oval=(c,x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();};
const ring=(c,x,y,rx,ry,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.stroke();};
const STONE=['#b9ae8c','#ada282','#c4b996','#b3a686','#a79d7f'];
function poly(c,points,width,col,dy=0){c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y+dy):c.moveTo(p.x,p.y+dy));c.stroke();}
// Repeatable "random" numbers: both tablets paint the same ruins.
const random=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
export function column(c,x,y,h=92,w=30,broken=false){
 oval(c,x,y+3,w*.95,w*.36,'#0a2c3480');ring(c,x,y+4,w*1.15,w*.44,'#bdeee555',2);
 const g=c.createLinearGradient(x-w/2,0,x+w/2,0);g.addColorStop(0,'#8a8168');g.addColorStop(.35,'#d8cdaa');g.addColorStop(1,'#7a735c');
 c.fillStyle='#867d64';c.fillRect(x-w*.72,y-11,w*1.44,12);c.fillStyle=g;c.beginPath();c.moveTo(x-w/2,y-10);c.lineTo(x-w*.44,y-h);
 if(broken){c.lineTo(x-w*.2,y-h-9);c.lineTo(x-w*.02,y-h+7);c.lineTo(x+w*.22,y-h-5);}
 c.lineTo(x+w*.44,y-h+(broken?9:0));c.lineTo(x+w/2,y-10);c.closePath();c.fill();
 c.strokeStyle='#6f684f66';c.lineWidth=2;for(const k of [-.22,0,.22]){c.beginPath();c.moveTo(x+w*k,y-14);c.lineTo(x+w*k*.9,y-h+10);c.stroke();}
 if(!broken){c.fillStyle='#d0c5a2';c.fillRect(x-w*.68,y-h-10,w*1.36,12);c.fillStyle='#928a6e';c.fillRect(x-w*.68,y-h,w*1.36,3);}
 // Ivy, so the ruin still belongs to the Enchanted Forest.
 for(let j=0;j<5;j++)oval(c,x-w*.4+(j%2)*7,y-h*.25-j*11,6,4,j%2?'#5f9a5c':'#478052');
}
function fallenColumn(c,x,y,len,a){
 c.save();c.translate(x,y);c.rotate(a);oval(c,0,10,len*.55,17,'#0a2c3460');const g=c.createLinearGradient(0,-14,0,15);g.addColorStop(0,'#cfc4a0');g.addColorStop(1,'#77705a');
 c.fillStyle=g;for(let k=-1;k<2;k++){c.beginPath();c.roundRect(k*len/3-len/6+3,-14,len/3-6,28,6);c.fill();}
 c.fillStyle='#3e878780';c.fillRect(-len/2,8,len,9);c.restore();
}
function lily(c,x,y,r,flower){
 for(const [dx,dy,k] of [[0,0,1],[r*1.35,r*.4,.72],[-r*.95,r*.72,.6]]){c.fillStyle='#4f9a63';c.strokeStyle='#8fcf86';c.lineWidth=1.5;c.beginPath();c.moveTo(x+dx,y+dy);c.ellipse(x+dx,y+dy,r*k,r*k*.55,0,.35,6);c.closePath();c.fill();c.stroke();}
 if(flower){for(let j=0;j<7;j++){const q=j*Math.PI*2/7;oval(c,x+Math.cos(q)*6,y-6+Math.sin(q)*4,5,3.6,'#ffd9ea');}oval(c,x,y-6,3.6,3,'#ffd976');}
}
const fish=(c,x,y,a)=>{c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#0f4a5455';c.beginPath();c.ellipse(0,0,19,6.5,0,0,7);c.fill();c.beginPath();c.moveTo(-16,0);c.lineTo(-29,-8);c.lineTo(-29,8);c.closePath();c.fill();c.restore();};
// Slabs across a raised causeway: cut joints and slightly different stones along each straight piece.
function slabs(c,a,b,rand){
 const len=Math.hypot(b.x-a.x,b.y-a.y);if(len<20)return;c.save();c.translate(a.x,a.y);c.rotate(Math.atan2(b.y-a.y,b.x-a.x));
 for(let x=0,row=0;x<len;x+=54,row++){const w=Math.min(54,len-x);for(let k=0;k<3;k++){c.fillStyle=STONE[Math.floor(rand()*5)];c.fillRect(x+1.5,-66+k*44+1.5,w-3,41);}
  if(rand()<.3)oval(c,x+w*.5,-50+rand()*100,9,5,'#6d9a6466');}
 c.restore();
}
function disc(c,x,y,rx,ry,rand){
 oval(c,x,y+22,rx+15,ry+10,'#0c3b44b0');oval(c,x,y+12,rx+5,ry+5,'#777057');oval(c,x,y,rx,ry,'#6f6850');
 for(const [k,n] of [[1,18],[.72,13],[.44,8]])for(let j=0;j<n;j++){const q=j*Math.PI*2/n,q2=(j+.93)*Math.PI*2/n;c.fillStyle=STONE[Math.floor(rand()*5)];c.beginPath();c.moveTo(x,y);c.ellipse(x,y,(rx-5)*k,(ry-5)*k,0,q,q2);c.closePath();c.fill();}
 ring(c,x,y,(rx-5)*.72,(ry-5)*.72,'#6f685099',3);ring(c,x,y,(rx-5)*.44,(ry-5)*.44,'#6f685099',3);
 oval(c,x,y,(rx-5)*.18,(ry-5)*.18,'#d3c8a4');ring(c,x,y,rx-2,ry-2,'#ece0b880',3);
}
export function paintRuins(c,m,runeStone){
 const W=m.width,H=m.height,rand=random(70707);
 // Shallow, clear water over an old courtyard floor.
 const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#3f8f8e');g.addColorStop(.5,'#337f86');g.addColorStop(1,'#2a6d7c');c.fillStyle=g;c.fillRect(0,0,W,H);
 const water=tile(c,'water');if(water){c.globalAlpha=.2;c.fillStyle=water;c.fillRect(0,0,W,H);c.globalAlpha=1;}
 for(let y=70;y<H;y+=112)for(let x=70+(y%224?64:0);x<W;x+=128){const v=rand();if(v<.2)continue;c.fillStyle=v<.6?'#9fd0b817':'#12454f1f';c.beginPath();c.roundRect(x+4,y+4,120,104,10);c.fill();c.strokeStyle='#c8efe01c';c.lineWidth=2;c.stroke();}
 for(let i=0;i<26;i++)oval(c,rand()*W,rand()*H,120+rand()*150,50+rand()*60,'#1d5d6a30');
 c.lineCap='round';for(let i=0;i<420;i++){const x=rand()*W,y=rand()*H,w=16+rand()*30;c.strokeStyle='#d5fff226';c.lineWidth=2.5;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w*.5,y-7,x+w,y);c.stroke();}
 for(let i=0;i<46;i++)fish(c,120+rand()*(W-240),160+rand()*(H-320),rand()*6.28);
 for(let i=0;i<16;i++)fallenColumn(c,160+rand()*(W-320),190+rand()*(H-380),130+rand()*60,rand()*3.1);
 // Deep canal: solid except at the three stone crossings.
 const ch=m.channel,left=ch.x-ch.width/2,deep=c.createLinearGradient(left,0,left+ch.width,0);deep.addColorStop(0,'#154a5a');deep.addColorStop(.5,'#0d3243');deep.addColorStop(1,'#154a5a');
 c.fillStyle='#8c836aff';c.fillRect(left-20,0,ch.width+40,H);c.fillStyle=deep;c.fillRect(left,0,ch.width,H);
 for(let y=0;y<H;y+=64){c.strokeStyle='#5f5943';c.lineWidth=2;for(const x of [left-20,left+ch.width])c.strokeRect(x,y,20,64);}
 for(let y=10;y<H;y+=34){c.strokeStyle='#6fc3cf40';c.lineWidth=3;c.beginPath();c.moveTo(left+14+rand()*30,y);c.quadraticCurveTo(ch.x,y+16,left+ch.width-14-rand()*30,y+2);c.stroke();}
 // Raised causeways: shadow in the water, side wall, then the paved top.
 for(const p of m.paths)poly(c,p,164,'#0c3b44b0',22);
 for(const p of m.paths)poly(c,p,150,'#777057',12);
 for(const p of m.paths)poly(c,p,150,'#6f6850');
 for(const p of m.paths)poly(c,p,140,'#b1a686');
 for(const p of m.paths)for(let i=1;i<p.length;i++)slabs(c,p[i-1],p[i],rand);
 for(const p of m.paths)for(const q of p.slice(1,-1)){oval(c,q.x,q.y,70,70,'#b9ae8c');ring(c,q.x,q.y,45,45,'#7f775c80',3);}
 for(const y of ch.crossings){const x=left-34,w=ch.width+68,h=ch.gap;c.fillStyle='#0c3b4490';c.fillRect(x,y-h/2+18,w,h);c.fillStyle='#6f6850';c.fillRect(x,y-h/2,w,h);
  for(let j=0;j<5;j++)for(let k=0;k<5;k++){c.fillStyle=STONE[Math.floor(rand()*5)];c.fillRect(x+3+k*(w-4)/5,y-h/2+16+j*(h-32)/5,(w-4)/5-4,(h-32)/5-4);}
  for(const side of [-1,1]){const yy=y+side*(h/2-7);c.fillStyle='#8d846a';c.fillRect(x-4,yy-7,w+8,20);c.fillStyle='#d8cda9';c.fillRect(x-4,yy-9,w+8,9);}
 }
 for(const a of [m.spawn,m.hub,...m.camps])disc(c,a.x,a.y,160,124,rand);
 for(let i=0;i<70;i++){const x=110+rand()*(W-220),y=160+rand()*(H-320);if(!onStone(m,x,y,46)&&Math.abs(x-ch.x)>150)lily(c,x,y,13+rand()*9,rand()<.45);}
}
// Walls, landmarks and border. The same rectangles as the collision map; no spruce or meadow here.
export function dressRuins(c,m,runeStone){
 const W=m.width,H=m.height,rand=random(9107);
 const cluster=(x,y,k,h)=>{if(k%4===0)sprite(c,'scenery','ruin',x,y,h*1.35);else if(k%4===1){column(c,x-24,y-16,h*.95,27,true);column(c,x+22,y,h*.7,30,k%3===0);}else if(k%4===2){sprite(c,'scenery','rocks',x-6,y,h*.95);column(c,x+38,y+4,h*.6,24,true);}else{column(c,x-34,y,h*.85,28);column(c,x+30,y,h*.85,28);c.fillStyle='#c9be9b';c.fillRect(x-60,y-h*.85-24,116,17);c.fillStyle='#8a8168';c.fillRect(x-60,y-h*.85-9,116,4);}};
 for(let i=0;i<32;i++){cluster(60+i*124,128+(i%2)*14,i,92+(i%3)*14);cluster(28+i*124,H-12-(i%2)*14,i+2,80+(i%3)*10);}
 for(let i=1;i<17;i++){cluster(44,i*126+40,i*3+1,86);cluster(W-44,i*126+40,i*3+2,86);}
 for(const [x,y,w,h,k] of m.blocks){oval(c,x,y+h*.35,w*.62,h*.5,'#0c3b4470');ring(c,x,y+h*.36,w*.66,h*.54,'#c9f5ea38',3);cluster(x,y+h*.46,k+Math.floor(rand()*4),Math.max(92,h+44));}
 const [court,archive,garden]=m.camps;
 // Rune Court: a ring of standing rune stones.
 for(const [dx,dy] of [[-178,-62],[-128,-124],[0,-158],[-60,-150],[178,60],[-178,62]])runeStone(c,court.x+dx,court.y+dy,0,22);
 // Sunken Archive: a wall of carved tablets.
 {const x=archive.x-6,y=archive.y-126;c.fillStyle='#5f5943';c.fillRect(x-150,y-66,232,70);c.fillStyle='#d8cda9';c.fillRect(x-158,y-76,248,13);for(let j=0;j<6;j++){c.fillStyle=j%2?'#c2b793':'#aea382';c.beginPath();c.roundRect(x-142+j*37,y-54,30,52,[9,9,2,2]);c.fill();c.strokeStyle='#5c6f62';c.lineWidth=2.5;for(let k=0;k<4;k++){c.beginPath();c.moveTo(x-136+j*37,y-42+k*10);c.lineTo(x-136+j*37+10+((j*7+k*5)%9),y-42+k*10);c.stroke();}}}
 // Pillar Garden: whole columns with flowers in between.
 for(const [dx,dy] of [[-190,-40],[-140,-112],[-52,-146],[190,20],[-190,58]])column(c,garden.x+dx,garden.y+dy,104,28);
 for(const [dx,dy] of [[-166,-80],[-98,-134],[184,62],[-178,96]])sprite(c,'scenery','flowers',garden.x+dx,garden.y+dy+16,58);
}
// The sentinel's temple floor.
export function paintSanctuary(c,m,runeStone){
 const a=m.boss,R=m.arenaRadius,rand=random(4242);oval(c,a.x,a.y+24,R+6,R+4,'#0c3b44b0');oval(c,a.x,a.y+10,R-8,R-8,'#6f6850');
 for(const [k,n] of [[1,30],[.82,24],[.63,18],[.43,12],[.24,8]])for(let j=0;j<n;j++){const q=(j+(n%4)*.25)*Math.PI*2/n;c.fillStyle=STONE[Math.floor(rand()*5)];c.beginPath();c.moveTo(a.x,a.y);c.arc(a.x,a.y,(R-14)*k,q,q+Math.PI*2/n*.96);c.closePath();c.fill();}
 for(const k of [.82,.63,.43,.24]){ring(c,a.x,a.y,(R-14)*k,(R-14)*k,'#6f6850aa',4);}
 // A sun of blue and gold tiles: the sentinel's promise to the forest.
 for(let j=0;j<16;j++){const q=j*Math.PI/8;c.fillStyle=j%2?'#e6c777':'#5aa3a4';c.beginPath();c.moveTo(a.x+Math.cos(q-.1)*92,a.y+Math.sin(q-.1)*92);c.lineTo(a.x+Math.cos(q)*(j%2?148:128),a.y+Math.sin(q)*(j%2?148:128));c.lineTo(a.x+Math.cos(q+.1)*92,a.y+Math.sin(q+.1)*92);c.closePath();c.fill();}
 ring(c,a.x,a.y,88,88,'#e6c777',6);ring(c,a.x,a.y,R-18,R-18,'#ece0b8',7);
 for(let j=0;j<10;j++){const q=j*Math.PI/5;runeStone(c,a.x+Math.cos(q)*292,a.y+Math.sin(q)*292,0,19);}
 for(const [dx,dy,h] of [[-215,-262,140],[215,-262,140],[-120,-318,150],[120,-318,150]])column(c,a.x+dx,a.y+dy,h,36);
 c.fillStyle='#d0c5a2';c.fillRect(a.x-152,a.y-488,304,22);c.fillStyle='#8a8168';c.fillRect(a.x-152,a.y-468,304,5);
}
function pointSeg(x,y,a,b){const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/l)):0;return Math.hypot(x-a.x-t*dx,y-a.y-t*dy);}
export function onStone(m,x,y,r=0){
 if([m.spawn,m.hub,...m.camps].some(a=>((x-a.x)/(160+r))**2+((y-a.y)/(124+r))**2<1)||Math.hypot(x-m.boss.x,y-m.boss.y)<m.arenaRadius+r)return true;
 if(m.channel&&Math.abs(x-m.channel.x)<m.channel.width/2+34+r&&m.channel.crossings.some(v=>Math.abs(y-v)<m.channel.gap/2+r))return true;
 return m.paths.some(p=>p.slice(1).some((b,i)=>pointSeg(x,y,p[i],b)<72+r));
}
// Ripples under anyone who wades beside the causeway. Looks only; walking speed is the same.
export function wading(c,m,h,t){
 if(!h||onStone(m,h.x,h.y))return;c.save();for(let i=0;i<2;i++){const k=(t*(h.move?1.5:.6)+i*.5)%1;c.globalAlpha=(1-k)*.6;ring(c,h.x,h.y+5,24+k*30,8+k*11,'#dcfff6',2.5);}c.restore();
}

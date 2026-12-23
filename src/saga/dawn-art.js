// Chapter 10, Heart of Dawn: an original painted sunrise meadow. The picture itself is painted in morning light; a dusk
// colour lies over it and gets thinner with every finished camp. Per frame: that colour, open flowers, the rescued
// guardians (ready-made pictures), little shadows and the king.
import {sprite,tile} from '../render-2d/world2-art.js';
import {HEART_TREE} from './realm-map.js';
const TAU=Math.PI*2;
const oval=(c,x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();};
const ring=(c,x,y,rx,ry,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.stroke();};
const line=(c,p,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();};
const petal=(c,x,y,r,a,col,w=.52)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,r*w,a,0,TAU);c.fill();};
const random=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const canvas=(w,h)=>{const v=document.createElement('canvas');v.width=w;v.height=h;return v;};
const mix=(a,b,k)=>'#'+[0,1,2].map(i=>{const p=parseInt(a.slice(1+i*2,3+i*2),16),q=parseInt(b.slice(1+i*2,3+i*2),16);return Math.round(p+(q-p)*k).toString(16).padStart(2,'0');}).join('');
// The colours of the ten guardians, in order: used on the floor of the king's meadow.
const TEN=['#8fbf6a','#d79ad8','#5fc4d6','#a99bf0','#f29a55','#a9dcf5','#cdbb86','#8f9cf0','#b48ad8','#ffd65e'];
function rays(c,n,r1,r2,wide,col,turn=0){c.fillStyle=col;c.beginPath();for(let j=0;j<n;j++){const a=turn+j*TAU/n;c.moveTo(Math.cos(a-wide)*r1,Math.sin(a-wide)*r1);c.quadraticCurveTo(Math.cos(a-wide*.5)*r2*.8,Math.sin(a-wide*.5)*r2*.8,Math.cos(a)*r2,Math.sin(a)*r2);c.quadraticCurveTo(Math.cos(a+wide*.5)*r2*.8,Math.sin(a+wide*.5)*r2*.8,Math.cos(a+wide)*r1,Math.sin(a+wide)*r1);}c.fill();}
// What this chapter collects: a small smiling sun on a seal.
export function sunSeal(c,x,y,t,r=22,lit=true){
 c.save();c.translate(x,y+Math.sin(t*3+x)*4);const k=r/22;c.scale(k,k);if(lit){const g=c.createRadialGradient(0,0,6,0,0,44);g.addColorStop(0,'#fff0a8b8');g.addColorStop(1,'#fff0a800');c.fillStyle=g;c.fillRect(-44,-44,88,88);}
 rays(c,10,13,25,.2,lit?'#ffb53d':'#7d7596',t*.5);oval(c,0,0,16,16,lit?'#e79a2e':'#6a6285');oval(c,0,-1,14.5,14.5,lit?'#ffd95f':'#9a92b5');oval(c,-4,-6,6,3.5,'#ffffff70');for(const s of [-1,1]){oval(c,s*5,-2,1.9,2.7,'#5a3a18');oval(c,s*8.5,3,2.4,1.5,'#ff9a6a90');}c.strokeStyle='#5a3a18';c.lineWidth=1.6;c.lineCap='round';c.beginPath();c.arc(0,2,3.6,.2,Math.PI-.2);c.stroke();c.restore();
}
function flower(c,x,y,r,open,k){
 const col=['#ffd65e','#ff9fb4','#ffffff','#ffb877'][k%4],deep=['#e79a2e','#d9688a','#d8d2f0','#e0824a'][k%4];line(c,[[x,y+r*1.6],[x,y]],2.5,'#4f8a55');petal(c,x-r*.6,y+r*1.2,r*.6,.6,'#5f9f62');petal(c,x+r*.6,y+r*1.05,r*.6,-.6,'#5f9f62');
 if(open){for(let j=0;j<8;j++){const a=j*TAU/8;petal(c,x+Math.cos(a)*r*.75,y+Math.sin(a)*r*.62,r*.58,a,col,.55);}oval(c,x,y,r*.42,r*.36,deep);}else{petal(c,x,y-r*.1,r*.75,Math.PI/2,deep,.55);petal(c,x-r*.18,y-r*.1,r*.7,Math.PI/2+.2,col,.42);}
}
// Flowers beside the roads. Those that belong to a finished camp open.
let spots=null,spotKey=null;
function flowers(m){
 if(spotKey===m.paths)return spots;const r=random(1010);spotKey=m.paths;spots=[];
 m.paths.slice(0,3).forEach((path,camp)=>{for(let i=1;i<Math.min(6,path.length);i++){const a=path[i-1],b=path[i],len=Math.hypot(b.x-a.x,b.y-a.y);if(len<30)continue;for(let d=50;d<len;d+=74){const s=r()<.5?-1:1,o=82+r()*26,x=a.x+(b.x-a.x)*d/len-(b.y-a.y)/len*o*s,y=a.y+(b.y-a.y)*d/len+(b.x-a.x)/len*o*s;if(m.paths.some(q=>q.slice(1).some((e,j)=>{const f=q[j],dx=e.x-f.x,dy=e.y-f.y,l=dx*dx+dy*dy||1,u=Math.max(0,Math.min(1,((x-f.x)*dx+(y-f.y)*dy)/l));return Math.hypot(x-f.x-u*dx,y-f.y-u*dy)<76;}))||m.blocks.some(([bx,by,w,h])=>Math.abs(x-bx)<w/2+14&&Math.abs(y-by)<h/2+24)||[m.spawn,m.hub,...m.camps].some(q=>Math.hypot(x-q.x,(y-q.y)*1.2)<170)||spots.some(q=>Math.hypot(q.x-x,q.y-y)<44))continue;spots.push({x,y,r:11+r()*5,k:spots.length,camp});}}});
 return spots;
}
function heartTree(c,x,y,r){
 // Roots, trunk with a warm heart, and a wide golden crown.
 oval(c,x,y+44,240,52,'#2c3f2a55');for(const [dx,dy,w] of [[-190,46,26],[-120,62,32],[-40,70,30],[60,70,32],[140,58,30],[200,42,24]]){c.strokeStyle='#7a5138';c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x+dx*.3,y-30);c.quadraticCurveTo(x+dx*.55,y+dy*.8,x+dx,y+dy);c.stroke();c.strokeStyle='#9a6b48';c.lineWidth=w*.4;c.beginPath();c.moveTo(x+dx*.3-3,y-34);c.quadraticCurveTo(x+dx*.55-4,y+dy*.7,x+dx-4,y+dy-6);c.stroke();}
 const g=c.createLinearGradient(x-100,0,x+100,0);g.addColorStop(0,'#6b4530');g.addColorStop(.4,'#a8764f');g.addColorStop(1,'#6b4530');c.fillStyle=g;c.beginPath();c.moveTo(x-112,y+48);c.quadraticCurveTo(x-62,y-60,x-78,y-250);c.lineTo(x+78,y-250);c.quadraticCurveTo(x+62,y-60,x+112,y+48);c.quadraticCurveTo(x,y+72,x-112,y+48);c.fill();
 for(const [a,b] of [[-52,-200],[-34,-120],[40,-190],[50,-90]])line(c,[[x+a,y+b],[x+a*.9,y+b+60],[x+a*1.1,y+b+110]],4,'#5b3a2880');
 const heart=(s,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(x,y-32+s*.6);c.bezierCurveTo(x-s*1.3,y-62-s*.2,x-s*.75,y-62-s*1.05,x,y-62-s*.45);c.bezierCurveTo(x+s*.75,y-62-s*1.05,x+s*1.3,y-62-s*.2,x,y-32+s*.6);c.fill();};const q=c.createRadialGradient(x,y-66,6,x,y-66,120);q.addColorStop(0,'#fff0a8c0');q.addColorStop(1,'#fff0a800');c.fillStyle=q;c.fillRect(x-120,y-186,240,240);heart(46,'#5b3a28');heart(38,'#ff9a5a');heart(28,'#ffd76a');heart(16,'#fff6c8');
 const cols=['#8a5a2e','#c47f34','#eaa53c','#ffc956','#ffe28a'];for(const [cx,cy,rad] of [[-190,-300,120],[190,-300,120],[-110,-390,130],[120,-395,130],[0,-330,150],[0,-450,120],[-260,-250,80],[262,-248,80]]){oval(c,x+cx,y+cy+10,rad,rad*.72,cols[0]);for(let i=0;i<rad*2.4;i++){const a=r()*TAU,k=Math.sqrt(r()),lx=Math.cos(a)*k,ly=Math.sin(a)*k;petal(c,x+cx+lx*rad,y+cy+ly*rad*.72,9+r()*8,r()*3,cols[Math.max(0,Math.min(4,Math.floor(2.3-ly*2+r()*1.3)))]);}}
 for(let i=0;i<34;i++){const a=r()*TAU,k=Math.sqrt(r());oval(c,x+Math.cos(a)*k*290,y-335+Math.sin(a)*k*150,5,5,'#fff8d6');}
}
function rock(c,x,y,w,h,r){oval(c,x,y+h*.42,w*.58,h*.36,'#2c3f2a50');for(const [dx,dy,s,col] of [[-.18,.06,.72,'#9c8f86'],[.2,.1,.62,'#8b7f7c'],[0,-.16,.6,'#b9ab9c']]){c.fillStyle=col;c.beginPath();const n=8,W=w*s*.62,H=h*s*.8;for(let i=0;i<n;i++){const a=i*TAU/n,k=.86+r()*.2;c.lineTo(x+dx*w+Math.cos(a)*W*k,y+dy*h+Math.sin(a)*H*k);}c.closePath();c.fill();}petal(c,x-w*.1,y-h*.34,w*.17,0,'#e6dccb90');for(let i=0;i<7;i++)petal(c,x-w*.4+r()*w*.8,y+h*.36+r()*10,8,r()*3,i%2?'#7fb36a':'#5f9f62');}
export function paintDawn(c,m){
 const W=m.width,H=m.height,r=random(31313);
 const g=c.createLinearGradient(0,H,W,0);g.addColorStop(0,'#6fa578');g.addColorStop(.5,'#94b96f');g.addColorStop(1,'#d9c36c');c.fillStyle=g;c.fillRect(0,0,W,H);
 const grass=tile(c,'grass');if(grass){c.globalAlpha=.24;c.fillStyle=grass;c.fillRect(0,0,W,H);c.globalAlpha=1;}
 for(let i=0;i<120;i++){const x=r()*W,y=r()*H,s=130+r()*200,k=c.createRadialGradient(x,y,8,x,y,s);k.addColorStop(0,i%3?'#fff0a026':'#3f7f5a30');k.addColorStop(1,'#00000000');c.fillStyle=k;c.fillRect(x-s,y-s,s*2,s*2);}
 for(let i=0;i<5200;i++){const x=r()*W,y=110+r()*(H-110);line(c,[[x,y],[x+(r()-.5)*7,y-7-r()*8]],2,['#5f9a63','#b7cf7e','#7fb070','#e0d684'][i%4]);}
 for(let i=0;i<900;i++){const x=r()*W,y=130+r()*(H-150);oval(c,x,y,2.6,2.2,['#fff6d0','#ffc6cf','#ffe28a'][i%3]);}
 // Morning sky and hills along the far edge.
 {const s=c.createLinearGradient(0,0,0,150);s.addColorStop(0,'#f7a58a');s.addColorStop(.6,'#ffd894');s.addColorStop(1,'#ffe9b0');c.fillStyle=s;c.fillRect(0,0,W,112);const sx=m.boss.x-90;const q=c.createRadialGradient(sx,96,30,sx,96,520);q.addColorStop(0,'#fffbe0');q.addColorStop(.2,'#ffe78ac0');q.addColorStop(1,'#ffe78a00');c.fillStyle=q;c.fillRect(sx-520,0,1000,420);oval(c,sx,100,82,82,'#fff3b8');for(const [amp,base,col,p] of [[26,66,'#c98f8a',.0021],[20,84,'#9d9a86',.0034],[13,100,'#7fae74',.0052]]){c.fillStyle=col;c.beginPath();c.moveTo(0,124);for(let x=0;x<=W;x+=24)c.lineTo(x,base+Math.sin(x*p+amp)*amp*.6+Math.sin(x*p*2.7)*amp*.4);c.lineTo(W,124);c.closePath();c.fill();}}
 // Roads: soft earth, then warm stones.
 for(const path of m.paths)line(c,path.map(a=>[a.x,a.y]),150,'#a9905c');for(const path of m.paths)line(c,path.map(a=>[a.x,a.y]),134,'#d9bf86');for(const path of m.paths)line(c,path.map(a=>[a.x,a.y]),104,'#e4cd98');
 for(const path of m.paths)for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],len=Math.hypot(b.x-a.x,b.y-a.y);for(let d=0;d<len;d+=27)for(let q=0;q<2;q++){const o=(r()-.5)*96,x=a.x+(b.x-a.x)*d/len-(b.y-a.y)/len*o,y=a.y+(b.y-a.y)*d/len+(b.x-a.x)/len*o;oval(c,x,y+2,13+r()*8,8+r()*4,'#b59a6480');oval(c,x,y,12+r()*8,7.5+r()*4,['#f1e0b4','#dcc48e','#ead6a6'][Math.floor(r()*3)]);}}
 const plaza=(x,y,rx,ry)=>{oval(c,x,y+7,rx,ry,'#9b7f4e');oval(c,x,y,rx,ry,'#f3e3b8');for(let j=0;j<20;j++){const a=j*TAU/20;c.fillStyle=j%2?'#ffe39a':'#eccf8a';c.beginPath();c.moveTo(x,y);c.ellipse(x,y,rx-6,ry-6,0,a,a+TAU/20);c.closePath();c.fill();}oval(c,x,y,rx*.5,ry*.5,'#fff3cc');for(let j=0;j<12;j++){const a=j*TAU/12;petal(c,x+Math.cos(a)*rx*.33,y+Math.sin(a)*ry*.33,ry*.17,a,'#f2a24a',.4);}oval(c,x,y,ry*.24,ry*.21,'#ffc94d');ring(c,x,y,rx-3,ry-3,'#fffbe6',4);};
 for(const a of [m.spawn,m.hub,...m.camps]){oval(c,a.x,a.y,190,140,'#d9bf8690');plaza(a.x,a.y,132,92);}
 // The king's meadow: a sun floor with one shining stone for every guardian.
 const b=m.boss,R=m.arenaRadius;oval(c,b.x,b.y+8,R-6,R-6,'#9b7f4e');oval(c,b.x,b.y,R-8,R-8,'#f6dc9c');
 for(let j=0;j<24;j++){const a=j*TAU/24;c.fillStyle=j%2?'#ffe6a6':'#f0cb82';c.beginPath();c.moveTo(b.x,b.y);c.arc(b.x,b.y,R-18,a,a+TAU/24);c.closePath();c.fill();}
 c.save();c.translate(b.x,b.y);rays(c,16,150,248,.1,'#f2a24a');rays(c,16,150,214,.07,'#ffd76a',TAU/32);c.restore();ring(c,b.x,b.y,R-14,R-14,'#fffbe6',7);ring(c,b.x,b.y,R-34,R-34,'#d99a45',3);
 oval(c,b.x,b.y,150,150,'#fff0bf');ring(c,b.x,b.y,150,150,'#d99a45',4);ring(c,b.x,b.y,124,124,'#ffffffb0',3);c.save();c.translate(b.x,b.y);rays(c,12,52,112,.15,'#ffc94d');c.restore();oval(c,b.x,b.y,56,56,'#ffdc74');oval(c,b.x-14,b.y-16,24,15,'#ffffff80');
 TEN.forEach((col,j)=>{const a=-Math.PI/2+j*TAU/10,x=b.x+Math.cos(a)*286,y=b.y+Math.sin(a)*286;oval(c,x,y+3,27,27,'#9b7f4e');oval(c,x,y,26,26,'#fff6d8');oval(c,x,y,20,20,col);oval(c,x-6,y-7,8,5,'#ffffff90');});
 // Closed flowers, blossom trees around the edge, and the ornaments that stand between the roads.
 for(const f of flowers(m))flower(c,f.x,f.y,f.r,false,f.k);
 const tree=(x,y,h,k)=>{oval(c,x,y+2,h*.34,h*.1,'#2c3f2a55');line(c,[[x,y],[x-2,y-h*.4]],h*.11,'#85593c');line(c,[[x,y-h*.3],[x+h*.16,y-h*.5]],h*.06,'#85593c');const cols=k%3===0?['#c9687e','#ee94a6','#ffc2cb','#ffe4e6']:k%3===1?['#c98a35','#eeb04a','#ffd36f','#fff0ae']:['#4f8f5c','#74b069','#a3cc78','#d6e59a'];for(const [dx,dy,s] of [[-.2,-.56,.25],[.22,-.58,.25],[0,-.74,.29],[0,-.55,.26]]){oval(c,x+dx*h,y+dy*h,s*h,s*h*.82,cols[0]);for(let i=0;i<h*.34;i++){const a=r()*TAU,q=Math.sqrt(r()),ly=Math.sin(a)*q;petal(c,x+(dx+Math.cos(a)*q*s)*h,y+(dy+ly*s*.82)*h,h*.045,r()*3,cols[Math.max(0,Math.min(3,Math.floor(1.8-ly*1.6+r())))]);}}};
 let n=0;for(let i=0;i<34;i++){tree(60+i*112+r()*30,150+(i%2)*14,118+r()*30,n++);}for(let i=0;i<34;i++)tree(50+i*114+r()*30,H-14-(i%2)*14,120+r()*34,n++);for(let i=2;i<18;i++){tree(42+(i%2)*10,i*115+40,118,n++);tree(W-32-(i%2)*8,i*115+40,118,n++);}
 for(const [x,y,w,h,k] of [...m.blocks].sort((p,q)=>p[1]-q[1])){if(k==='tree')continue;if(k===0){rock(c,x,y,w,h,r);continue;}if(k===1){const count=w>150?2:1;for(let j=0;j<count;j++)tree(x+(j-(count-1)/2)*w*.5,y+h*.46,Math.max(112,h+70),n++);continue;}oval(c,x,y+h*.36,w*.54,h*.3,'#2c3f2a50');for(let i=0;i<w*.42;i++){const a=r()*TAU,q=Math.sqrt(r()),ly=Math.sin(a)*q;petal(c,x+Math.cos(a)*q*w*.5,y+ly*h*.46,13,r()*3,['#4f8f5c','#69a663','#8fc06d'][Math.max(0,Math.min(2,Math.floor(1.3-ly*1.3+r()*.6)))]);}for(let i=0;i<w*.09;i++){const a=r()*TAU,q=Math.sqrt(r())*.86;flower(c,x+Math.cos(a)*q*w*.45,y+Math.sin(a)*q*h*.38-6,8+r()*3,true,i);}}
}
// ---- drawn in every frame ----
let treeArt=null;
// The Heart Tree is a separate picture, so heroes can walk behind it. It turns see-through while someone is there.
export function drawHeartTree(c,behind=false){
 if(!treeArt){treeArt=canvas(760,760);heartTree(treeArt.getContext('2d'),380,640,random(777));}
 c.save();if(behind)c.globalAlpha=.42;c.drawImage(treeArt,HEART_TREE.x-380,HEART_TREE.y-640);c.restore();
}
export const behindTree=h=>!!h&&h.y<HEART_TREE.y+20&&h.y>HEART_TREE.y-560&&Math.abs(h.x-HEART_TREE.x)<(h.y<HEART_TREE.y-130?360:140);
// How dark it still is: one step brighter for each finished camp, dark again when the king wakes, then bright for good.
export function dusk(s){const n=s.expedition.camps.filter(a=>a.done>=5).length;if(s.phase==='explore')return [.52,.36,.2,.1][n];if(s.phase==='approach')return .06;if(s.phase==='boss')return [.42,.3,.16,.04][s.boss.dawnPhase-(s.boss.shielded?1:0)]??.42;return 0;}
export function dawnLight(c,s,cam,t,view){
 const a=dusk(s);if(a>.01){c.fillStyle=`rgba(20,24,92,${a})`;c.fillRect(cam.x,cam.y,view.w,view.h);}
 for(const f of flowers(s.map)){if(s.expedition.camps[f.camp].done<5||f.x<cam.x-30||f.x>cam.x+view.w+30||f.y<cam.y-30||f.y>cam.y+view.h+30)continue;bloom(c,f,t);}
 for(let i=0;i<12;i++){const u=(t*(.03+i%4*.008)+i*.137)%1,x=cam.x+(i*197.3+Math.sin(t*.6+i)*30)%view.w,y=cam.y+view.h*(1-u);c.globalAlpha=Math.sin(u*Math.PI)*.75;oval(c,x,y,2.4+i%3,2.4+i%3,'#ffe9a0');}c.globalAlpha=1;
}
const blooms=[];function bloom(c,f,t){const k=f.k%4;if(!blooms[k]){const v=canvas(48,58),q=v.getContext('2d');flower(q,24,24,14,true,k);blooms[k]=v;}const s=f.r/14;c.save();c.translate(f.x,f.y+f.r*1.6);c.rotate(Math.sin(t*1.6+f.x)*.05);c.scale(s,s);c.drawImage(blooms[k],-24,-46);c.restore();}
// Sun stones, the dawn bowl and the sun circle: the three answers to the king's shadow.
export function sunStone(c,a,t){
 oval(c,a.x,a.y+3,44,18,'#1b173855');oval(c,a.x,a.y,42,17,a.lit?'#fff3c0':'#b9a27a');oval(c,a.x,a.y-3,36,13,a.lit?'#ffd95f':'#8d7a68');sunSeal(c,a.x,a.y-40,t,a.lit?25:20,a.lit||a.charge>0);if(!a.lit){c.lineWidth=4;ring(c,a.x,a.y-2,44+Math.sin(t*5)*3,18+Math.sin(t*5),'#fff1ad',3);c.strokeStyle='#ffd95f';c.lineWidth=7;c.lineCap='round';c.beginPath();c.arc(a.x,a.y-40,36,-Math.PI/2,-Math.PI/2+TAU*(a.charge||0));c.stroke();}
}
export function dawnBowl(c,x,y,t,filled,total){
 c.save();c.translate(x,y);oval(c,0,9,60,20,'#1b173855');ring(c,0,3,66+Math.sin(t*4)*5,26+Math.sin(t*4)*2,'#fff1ad',4);c.fillStyle='#d99a45';c.beginPath();c.moveTo(-46,-20);c.quadraticCurveTo(0,44,46,-20);c.closePath();c.fill();oval(c,0,-20,46,14,'#ffe9b0');oval(c,0,-19,38,10,'#a8682e');for(let i=0;i<total;i++){const px=(i-(total-1)/2)*27;sunSeal(c,px,-36,t,i<filled?13:10,i<filled);}c.restore();
}
export function sunCircle(c,a,t){
 c.save();c.translate(a.x,a.y);const p=1+Math.sin(t*4)*.02;c.scale(p,p);oval(c,0,0,a.r,a.r,'#ffe88a66');c.save();c.beginPath();c.arc(0,0,a.r,0,TAU);c.clip();c.globalAlpha=.75;oval(c,0,0,a.r*Math.sqrt(a.fill),a.r*Math.sqrt(a.fill),'#fff3b0');c.restore();rays(c,18,a.r+6,a.r+30,.07,'#ffd76a',t*.35);c.lineWidth=5;ring(c,0,0,a.r,a.r,'#fff6cf',5);c.strokeStyle='#ff9f3a';c.lineWidth=10;c.lineCap='round';c.beginPath();c.arc(0,0,a.r-9,-Math.PI/2,-Math.PI/2+TAU*a.fill);c.stroke();c.restore();
}
// Light from a stone, or from a friend, to the king.
export function lightBeam(c,x1,y1,x2,y2,t){const w=5+Math.sin(t*9+x1)*2;line(c,[[x1,y1],[x2,y2]],w*3,'#ffe88a3a');line(c,[[x1,y1],[x2,y2]],w,'#fff3b0c0');}
// Gloomy little visitors: a drop of shadow with a tiny crescent. Used with the monsters of the earlier chapters.
export function gloom(c,e,t,size,lunge=0){
 const k=size/68,hop=e.moving?Math.abs(Math.sin((e.walk||0)*11))*9:Math.sin(t*3+e.x*.03)*2,sq=1+Math.sin(t*4+e.x)*.03;c.save();c.translate(e.x+lunge,e.y-hop);c.scale(k*sq,k/sq);c.fillStyle='#3c3a78';c.beginPath();c.moveTo(0,-62);c.bezierCurveTo(8,-46,26,-34,26,-16);c.bezierCurveTo(26,2,-26,2,-26,-16);c.bezierCurveTo(-26,-34,-8,-46,0,-62);c.fill();oval(c,-9,-26,8,11,'#5a58a8');oval(c,0,-57,6,6,'#ffe9a0');oval(c,2.5,-59,5,5,'#3c3a78');for(const s of [-1,1]){oval(c,s*8,-18,5.5,6.5,'#fff');oval(c,s*8+1,-17,3,4,'#201d44');oval(c,s*8+2,-19,1.2,1.4,'#fff');oval(c,s*16,-10,3.5,2,'#ff9fb480');}line(c,[[-3,-8],[0,-7],[3,-8]],2,'#ffd9e8');
 if(e.elite){c.fillStyle='#ffd95f';c.beginPath();c.moveTo(-15,-40);c.lineTo(-17,-56);c.lineTo(-6,-48);c.lineTo(0,-60);c.lineTo(6,-48);c.lineTo(17,-56);c.lineTo(15,-40);c.closePath();c.fill();}c.restore();
}
// The Eclipse King: a big gentle sun lion. The shadow on his crown and in his mane gets smaller (light 0 to 1).
export function eclipseKing(c,e,bob,t,light=0){
 const L=(a,b)=>mix(a,b,light),up=e.shielded?12:0;c.save();c.translate(e.x,e.y-bob-up);
 // Tail, cape, body and paws.
 c.strokeStyle=L('#7d6a86','#e0a04a');c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(40,-26);c.quadraticCurveTo(92,-20,84,-66+Math.sin(t*2.4)*8);c.stroke();c.save();c.translate(84,-70+Math.sin(t*2.4)*8);rays(c,7,3,17,.4,L('#4d4478','#ffb53d'),t*.3);oval(c,0,0,8,8,L('#5d5488','#ffd95f'));c.restore();
 c.fillStyle=L('#3b3768','#c9525a');c.beginPath();c.moveTo(-38,-78);c.quadraticCurveTo(-74,-30,-62,-2);c.lineTo(62,-2);c.quadraticCurveTo(74,-30,38,-78);c.closePath();c.fill();oval(c,0,-34,46,36,L('#a08a92','#f2bd62'));oval(c,0,-28,29,26,L('#c9bcc4','#fff0c0'));for(const s of [-1,1]){oval(c,s*25,-4,19,11,L('#a08a92','#f2bd62'));for(let j=-1;j<2;j++)line(c,[[s*25+j*6,-6],[s*25+j*6,-1]],2,L('#6d5a68','#b0762e'));}
 // Mane: two rings of sun rays.
 c.save();c.translate(0,-88);const turn=Math.sin(t*1.1)*.05;rays(c,16,36,78+light*8,.2,L('#3d3a72','#f08a34'),turn);rays(c,16,34,66+light*6,.2,L('#5a5596','#ffc247'),turn+TAU/32);oval(c,0,0,46,45,L('#6d68a8','#ffdf7a'));c.restore();
 // Head.
 for(const s of [-1,1]){oval(c,s*33,-119,13,13,L('#a08a92','#f2bd62'));oval(c,s*33,-118,7,7,L('#c98f9c','#ff9f8a'));}oval(c,0,-88,42,38,L('#b39da4','#f7c86c'));oval(c,0,-74,24,17,L('#d6cad0','#fff3d0'));
 const blink=t%4.4<.14,sad=1-light;for(const s of [-1,1]){if(blink||light>=1&&t%3<.9&&e.happy)line(c,light>=1?[[s*17-7,-91],[s*17,-97],[s*17+7,-91]]:[[s*17-8,-92],[s*17+8,-92]],3.5,'#3b2a3c');else{oval(c,s*17,-93,9.5,11,'#fff');oval(c,s*17,-91,6.5,8.5,'#3b2a3c');oval(c,s*17+2.5,-95,2.8,3.3,'#fff');}line(c,[[s*9,-109-sad*3],[s*25,-108+sad*3]],3.5,L('#5d4b58','#b0762e'));oval(c,s*29,-79,6,3.5,'#ff8f8a80');}
 c.fillStyle='#5a3a44';c.beginPath();c.moveTo(-7,-81);c.lineTo(7,-81);c.lineTo(0,-73);c.closePath();c.fill();c.strokeStyle='#5a3a44';c.lineWidth=2.6;c.beginPath();if(light>.6){c.arc(-5,-72,5,0,Math.PI);c.moveTo(10,-72);c.arc(5,-72,5,0,Math.PI);}else c.arc(0,-60,7,Math.PI+.35,TAU-.35);c.stroke();
 // Crown with a sun; the dark moon slides away as the light returns.
 c.fillStyle='#e9b84c';c.beginPath();c.moveTo(-31,-120);c.lineTo(-36,-148);c.lineTo(-17,-136);c.lineTo(0,-156);c.lineTo(17,-136);c.lineTo(36,-148);c.lineTo(31,-120);c.closePath();c.fill();c.strokeStyle='#a8762c';c.lineWidth=3;c.stroke();const g=c.createRadialGradient(0,-160,4,0,-160,46);g.addColorStop(0,`rgba(255,236,150,${.35+light*.6})`);g.addColorStop(1,'rgba(255,236,150,0)');c.fillStyle=g;c.fillRect(-46,-206,92,92);oval(c,0,-160,20,20,'#ffe27a');if(light<1){oval(c,light*30,-160-light*7,19.5-light*4,19.5-light*4,'#2b2858');oval(c,light*30-5,-164-light*7,5,4,'#4a4688');}
 if(e.shielded){for(const [r,w,col] of [[112,7,'#2b2858d0'],[104,3,'#ffd76ac0']])ring(c,0,-78,r,r,col,w);oval(c,0,-78,101,101,'#2b285838');c.save();c.translate(0,-78);rays(c,20,113,126+Math.sin(t*4)*4,.05,'#ffd76ab0',t*.3);c.restore();}
 c.restore();
}

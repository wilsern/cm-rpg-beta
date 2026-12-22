// Original lightweight indoor scenes, using the same painted character and forest atlas.
// All touch targets are real HTML buttons positioned over the illustrated objects.
import {loadWorld2Art,artRevision,sprite,tile} from './world2-art.js';
import {drawHero} from './canvas-renderer.js';
import {activePet} from '../systems/cards.js';

export const ROOM_W=760, ROOM_H=340;
export const roomSlots=n=>Array.from({length:n},(_,i)=>({x:ROOM_W*(i+1)/(n+1),y:218}));
const W=ROOM_W,H=ROOM_H,pi=Math.PI;
const oval=(c,x,y,rx,ry,color)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*pi);c.fillStyle=color;c.fill();};
const path=(c,pts,color,stroke,width=2)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill();if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke();}};
const line=(c,pts,color,w=2)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineCap='round';c.lineJoin='round';c.strokeStyle=color;c.lineWidth=w;c.stroke();};
const rect=(c,x,y,w,h,r,fill,stroke)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}};
function grad(c,x,y,x2,y2,colors){const g=c.createLinearGradient(x,y,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;}
function glow(c,x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
function star(c,x,y,r,fill){path(c,Array.from({length:10},(_,i)=>{const a=i*pi/5-pi/2,v=i%2?r*.37:r;return[x+Math.cos(a)*v,y+Math.sin(a)*v]}),fill);}
function leaf(c,x,y,r,color='#9bda81'){c.save();c.translate(x,y);c.rotate(.4);c.beginPath();c.moveTo(0,r);c.quadraticCurveTo(-r,-r*.2,0,-r);c.quadraticCurveTo(r,-r*.2,0,r);c.fillStyle=color;c.fill();line(c,[[0,r],[0,-r*.7]],'#edf3b2',2);c.restore();}
function symbol(c,x,y,r,i,color){c.save();if(i===0){oval(c,x,y,r*.48,r*.48,color);for(let j=0;j<8;j++){const a=j*pi/4;line(c,[[x+Math.cos(a)*r*.63,y+Math.sin(a)*r*.63],[x+Math.cos(a)*r,y+Math.sin(a)*r]],color,3);}}else if(i===1){c.beginPath();c.arc(x,y,r*.82,-1.1,1.1,true);c.quadraticCurveTo(x-r*.68,y,x+r*.82*Math.cos(-1.1),y+r*.82*Math.sin(-1.1));c.closePath();c.fillStyle=color;c.fill();}else star(c,x,y,r,color);c.restore();}
function season(c,x,y,r,i){if(i===0){leaf(c,x-9,y,r*.72,'#76bc58');leaf(c,x+10,y+5,r*.6,'#b1df75');}
 else if(i===1)symbol(c,x,y,r,0,'#ffdc72');
 else if(i===2)leaf(c,x,y,r,'#ed9a54');
 else{for(let j=0;j<3;j++){const a=j*pi/3;line(c,[[x+Math.cos(a)*r,y+Math.sin(a)*r],[x-Math.cos(a)*r,y-Math.sin(a)*r]],'#c6f5ff',3);}oval(c,x,y,5,5,'#e8fbff');}}
function lantern(c,x,y,lit=true){line(c,[[x-9,y-33],[x-9,y-39],[x+9,y-39],[x+9,y-33]],'#6e4a2e',3);rect(c,x-15,y-34,30,42,5,'#654832','#bc9558');rect(c,x-10,y-28,20,29,4,lit?'#ffd77b':'#77785b');if(lit)glow(c,x,y-15,55,'#ffdc8275');line(c,[[x-17,y+8],[x+17,y+8]],'#dbb77a',4);}
function floor(c,palette){const y=180;c.fillStyle=grad(c,0,y,0,H,palette);c.fillRect(0,y,W,H-y);for(let i=-5;i<=5;i++)line(c,[[380+i*38,y],[380+i*125,H]],'#261c2828',2);for(let i=0;i<5;i++){const yy=y+Math.pow(i/4,1.7)*(H-y);line(c,[[0,yy],[W,yy]],'#241e223d',2);}}
function arch(c,x,y,w,h,outer,inner){c.save();c.translate(x,y);c.beginPath();c.moveTo(-w/2,h);c.lineTo(-w/2,w/2);c.arc(0,w/2,w/2,pi,0);c.lineTo(w/2,h);c.closePath();c.fillStyle=outer;c.fill();c.clip();c.fillStyle=inner;c.fillRect(-w/2+13,13,w-26,h);c.restore();}
function windowForest(c,x,y,w,h,night=false){arch(c,x,y,w,h,'#654b38',night?'#2a4661':'#9ac8aa');c.save();c.translate(x,y);c.beginPath();c.moveTo(-w/2+12,h);c.lineTo(-w/2+12,w/2);c.arc(0,w/2,w/2-12,pi,0);c.lineTo(w/2-12,h);c.closePath();c.clip();
 oval(c,w*.23,w*.30,23,23,night?'#e7e9c7':'#fff1b6');sprite(c,'scenery','pines',-w*.23,h+7,w*.62);sprite(c,'scenery','oak',w*.32,h+15,w*.65);c.restore();
 line(c,[[x,y+12],[x,y+h]],'#745233',6);line(c,[[x-w/2+8,y+h*.6],[x+w/2-8,y+h*.6]],'#745233',6);rect(c,x-w/2-7,y+h-5,w+14,11,3,'#a58150');}
function pillar(c,x,y,w,h,top,base){rect(c,x-w/2,y,w,h,9,grad(c,x-w/2,y,x+w/2,y,[base,top,base]),'#312e38');rect(c,x-w/2-8,y,w+16,14,4,top,base);rect(c,x-w/2-10,y+h-8,w+20,16,4,top,base);}
function cottage(c,id){c.fillStyle=grad(c,0,0,0,185,['#456756','#91aa79']);c.fillRect(0,0,W,190);
 for(let x=0;x<W;x+=42)line(c,[[x,0],[x,184]],'#30483d36',2);
 rect(c,0,0,W,23,0,'#704d37');rect(c,0,175,W,12,0,'#805c3d');
 for(const x of [23,737])rect(c,x-12,0,24,193,2,'#745136','#a4774f');
 windowForest(c,380,23,186,135,id==='fairy');
 for(const x of [75,685]){rect(c,x-34,80,68,10,3,'#64492e');lantern(c,x,66);sprite(c,'scenery','flowers',x,188,46);}
 floor(c,['#ac8d5d','#d3b181']);oval(c,380,268,265,52,'#667c60');oval(c,380,268,250,43,'#a0ab73');
 if(id==='entrance'){rect(c,254,109,251,89,7,'#835e3b','#b28d57');rect(c,263,115,233,71,5,'#eacb8e');line(c,[[275,163],[319,144],[362,160],[412,126],[480,146]],'#67875e',5);for(const [x,y] of [[275,163],[362,160],[480,146]]){oval(c,x,y,8,8,'#af7a3c');oval(c,x,y,4,4,'#f9e497');}}
 else{for(const x of [160,600]){rect(c,x-24,30,48,95,7,'#5b4935','#c49a61');symbol(c,x,78,16,1,'#e8d184');}rect(c,298,162,164,15,5,'#976843');}
}
function laboratory(c){c.fillStyle=grad(c,0,0,0,180,['#283d36','#5a7660']);c.fillRect(0,0,W,195);arch(c,380,19,194,163,'#453c2e','#497c5f');sprite(c,'scenery','mushrooms',380,180,123);
 for(const x of [100,660]){rect(c,x-77,39,154,119,6,'#584931','#ae9760');for(const yy of [84,138]){rect(c,x-72,yy,144,8,2,'#a88b55');for(let i=0;i<4;i++){const xx=x-55+i*34;rect(c,xx-8,yy-29,17,27,4,['#a9d49b','#d2938d','#c9bdf2','#d5c47c'][i]);rect(c,xx-5,yy-36,11,8,2,'#b89a68');}}}
 floor(c,['#576a50','#9aad7e']);for(const x of [45,715])sprite(c,'scenery','mushrooms',x,297,110);oval(c,380,251,275,63,'#3f625b');oval(c,380,250,260,55,'#799b73');
}
function lake(c){c.fillStyle=grad(c,0,0,0,H,['#345a77','#a2d1c8','#427d92']);c.fillRect(0,0,W,H);oval(c,570,67,33,33,'#d8e6c5');
 for(const [x,y,h] of [[65,167,130],[150,150,92],[600,153,100],[704,173,155]])sprite(c,'scenery','pines',x,y,h);
 c.fillStyle=tile(c,'water')||'#6bafb4';c.fillRect(0,161,W,179);c.fillStyle='#526faa25';c.fillRect(0,161,W,179);
 for(let i=0;i<20;i++){let x=(i*137)%W,y=182+(i*47)%150;line(c,[[x,y],[x+25,y-2],[x+50,y]],'#d9f7ef52',2);}
 for(const x of [28,732])pillar(c,x,5,37,211,'#a0a896','#4c6b65');
 path(c,[[50,230],[710,230],[760,340],[0,340]],'#7c9a8c','#395d5d');for(let i=0;i<7;i++)line(c,[[30+i*116,237],[i*128,340]],'#364e4b40',2);
 arch(c,380,6,180,132,'#8eaa98','#6c99ae');symbol(c,380,62,30,1,'#f1f2c7');
}
function stone(c,kind){const boss=kind==='heart',ruin=kind==='ruins';c.fillStyle=grad(c,0,0,0,220,boss?['#28293c','#63546d']:ruin?['#3c4b4b','#7e9276']:['#23394d','#506785']);c.fillRect(0,0,W,230);
 for(let row=0;row<4;row++)for(let x=-60+(row%2)*44;x<W;x+=93)rect(c,x+2,row*45+2,87,41,6, boss?'#b39bbe0f':'#b8e0cf14','#111f2c29');
 arch(c,380,8,224,185,boss?'#5b4066':'#60746b',boss?'#2b3141':'#334d50');
 if(boss){sprite(c,'scenery','heart',380,192,197);glow(c,380,105,116,'#e9bb8166');}
 else if(ruin){rect(c,326,47,108,88,13,'#3e5757','#8caa92');}
 else{sprite(c,'scenery','crystals',380,184,137);glow(c,380,120,125,'#94ccff55');}
 for(const x of [40,720])pillar(c,x,3,55,203,boss?'#8d6e8d':'#859b9f','#4a4e5d');
 for(const x of [117,643])sprite(c,'scenery',ruin?'ruin':'crystals',x,ruin?225:193,ruin?110:123);
 floor(c,boss?['#4e4864','#77708a']:['#536e72','#8296a0']);oval(c,380,260,260,68,boss?'#362f50':'#445d67');oval(c,380,260,244,59,boss?'#6c567e':'#718f91');
}
function canopy(c){c.fillStyle=grad(c,0,0,0,H,['#202b52','#4e6683','#a4b7a1']);c.fillRect(0,0,W,H);
 oval(c,604,65,39,39,'#eff1c7');for(let i=0;i<27;i++)oval(c,(i*131+19)%W,13+(i*31)%110,1.2,1.2,'#e8e9c6');
 for(const [x,y,h] of [[20,270,310],[137,290,206],[620,293,215],[740,275,310]])sprite(c,'scenery','moon-tree',x,y,h);
 oval(c,380,320,380,53,'#42655e');for(let i=0;i<9;i++){const x=44+i*84,y=244-Math.sin(i/8*pi)*27;path(c,[[x-42,y-25],[x+42,y-25],[x+46,y+25],[x-46,y+25]],'#b28c56','#755a40');line(c,[[x-36,y-20],[x+37,y-20]],'#d7bb80',3);}
 line(c,[[10,180],[190,156],[380,147],[570,156],[750,180]],'#a98f64',6);line(c,[[10,288],[190,270],[380,260],[570,270],[750,288]],'#8b7253',5);
 for(const x of [10,190,380,570,750])line(c,[[x,166],[x,278]],'#796043',6);
}
function clearing(c,theme){
 c.fillStyle=grad(c,0,0,0,H,['#aacdb1','#d9d6a1','#628c54']);c.fillRect(0,0,W,H);
 for(const [x,y,h] of [[40,190,186],[142,171,150],[258,145,126],[510,155,120],[625,176,150],[732,205,192]])sprite(c,'scenery',x%2?'oak':'pines',x,y,h);
 c.fillStyle=tile(c,'grass')||'#759f5c';c.fillRect(0,183,W,157);oval(c,380,268,315,71,'#b9b581');oval(c,380,268,294,62,'#c6bf8b');
 for(const x of [48,712]){sprite(c,'scenery','flowers',x,288,55);sprite(c,'scenery','rocks',x+20,243,43);}
 if(theme==='sanctuary'){sprite(c,'scenery','heart',380,188,188);glow(c,380,105,100,'#ecf3b166');}
 else if(theme==='wind'){sprite(c,'scenery','ruin',380,180,139);glow(c,380,95,85,'#f6edb955');}
 else{rect(c,306,91,148,82,8,'#805b3d','#b79c66');for(let i=0;i<3;i++)symbol(c,340+i*40,128,12,i,'#f5e09e');}
}
function cave(c,theme){
 c.fillStyle=grad(c,0,0,0,H,theme==='shadow'?['#241c38','#4b3a59','#735c76']:['#35454c','#647b7b','#a0aa8f']);c.fillRect(0,0,W,H);
 for(let i=0;i<11;i++){const x=i*78-20,y=20+(i*47)%60;path(c,[[x,0],[x+94,0],[x+48,y+40],[x+25,y+18]],'#243b425e','#394953',2);}
 floor(c,['#565e65','#7c8583']);for(const x of [80,680]){sprite(c,'scenery','rocks',x,246,100);sprite(c,'scenery','crystals',x+38,206,82);lantern(c,x,135);}
 arch(c,380,27,166,150,'#58666a','#34454f');glow(c,380,105,70,theme==='shadow'?'#d9a0e655':'#9cefc866');
}
function background(c,kind){if(kind==='clearing'||kind==='sanctuary'||kind==='wind')clearing(c,kind);else if(kind==='cave'||kind==='shadow')cave(c,kind);else if(kind==='market'||kind==='rest'){cottage(c,'entrance');
  // Real counter and shelves, or a cozy recovery bed.
  if(kind==='market'){rect(c,110,133,540,49,7,'#97693f','#bfa773');for(let x=145;x<650;x+=94){rect(c,x-31,111,63,23,4,'#b48149','#765039');}}
  else{rect(c,270,123,220,53,10,'#c3c1a4','#755a45');rect(c,278,125,70,30,9,'#f4edcf');rect(c,352,127,129,43,9,'#92b7a2','#748d73');}
 }else if(kind==='spring')lake(c);else if(kind==='core')stone(c,'crystal');else if(kind==='canopy')canopy(c);else if(kind==='entrance'||kind==='fairy')cottage(c,kind);else if(kind==='leaf1')laboratory(c);else if(kind==='leaf2')lake(c);else if(kind==='leaf4')canopy(c);else stone(c,kind==='shadow-king'?'heart':kind==='ruins'?'ruins':'crystal');
 const g=c.createRadialGradient(W/2,H*.48,W*.25,W/2,H*.48,W*.65);g.addColorStop(0,'#0000');g.addColorStop(1,'#10201f60');c.fillStyle=g;c.fillRect(0,0,W,H);}
function base(c,x,y,lit=false){oval(c,x,y+10,56,10,'#23312750');rect(c,x-48,y-13,96,28,10,lit?'#cedb95':'#607d75','#d0bd8b');rect(c,x-41,y-19,82,12,6,lit?'#e5efb6':'#91aa90');}
function bell(c,x,y,lit){base(c,x,y,lit);c.save();c.translate(x,y-24);c.fillStyle=grad(c,-34,-65,32,-3,['#98723a','#f5dc86','#805423']);c.beginPath();c.moveTo(-32,0);c.quadraticCurveTo(-21,-17,-21,-35);c.quadraticCurveTo(-19,-62,0,-62);c.quadraticCurveTo(19,-62,21,-35);c.quadraticCurveTo(21,-17,32,0);c.closePath();c.fill();oval(c,0,0,32,6,'#674f31');oval(c,0,3,7,7,'#e3bb69');if(lit)glow(c,0,-26,45,'#fff3aa75');c.restore();}
function mushroom(c,x,y,thorn){base(c,x,y,!thorn);sprite(c,'scenery','mushrooms',x,y-10,74);if(thorn){for(let j=0;j<5;j++){const a=j*pi/4;line(c,[[x-43+j*20,y-8],[x-31+j*17,y-44],[x-44+j*18,y-59]],'#502c4c',6);path(c,[[x-36+j*17,y-40],[x-19+j*17,y-48],[x-29+j*17,y-30]],'#a06580');}}else glow(c,x,y-35,46,'#c5f79d75');}
function runeStone(c,x,y,i,lit){base(c,x,y,lit);rect(c,x-35,y-82,70,66,14,grad(c,x-36,y-80,x+36,y-18,[lit?'#bcd994':'#a4babb','#567b82']), '#d1dac2');symbol(c,x,y-49,22,i,lit?'#ffffcb':'#e0f3e5');}
function firefly(c,x,y,lit,t){base(c,x,y,lit);if(lit){const yy=y-51+Math.sin(t*5)*5;glow(c,x,yy,55,'#ffe799aa');oval(c,x-9,yy-4,10,5,'#dbeed2');oval(c,x+9,yy-4,10,5,'#dbeed2');oval(c,x,yy,6,9,'#fff49a');}else{oval(c,x,y-41,23,19,'#5b788b77');}}
function showEnemy(c,q,t){const x=545,y=268,boss=q.id==='shadow-king',h=boss?190:124,attack=q.roomHitAt!=null?Math.max(0,1-(performance.now()-q.roomHitAt)/700):0;
 oval(c,x,y+3,h*.28,15,'#16202d77');c.save();if(q.hp<=0)c.globalAlpha=.28;const dx=q.hp>0?Math.sin(attack*12)*attack*12:0;
 sprite(c,'monsters',q.enemy.id,x+dx,y-Math.abs(Math.sin(t*3))*4,h,false,1+Math.sin(t*4)*.02);c.restore();
 rect(c,x-78,28,156,14,6,'#232636','#b9b9ab');rect(c,x-76,30,152*Math.max(0,q.hp/q.enemy.hp),10,4,'#e59a63');if(attack){c.save();c.globalAlpha=attack;c.strokeStyle='#ffedac';c.lineWidth=7;c.shadowColor='#fff0a4';c.shadowBlur=14;c.beginPath();c.arc(x,y-h*.55,42+35*(1-attack),-.9,2.4);c.stroke();c.restore();}
}
// The extra rooms reuse the painted forest but have purpose-built props.
const jewels=['#edc270','#8fdfdc','#b9a1f5','#a8e496'];
function crystal(c,x,y,i,lit=true){
 base(c,x,y,lit);path(c,[[x-26,y-36],[x-17,y-76],[x+5,y-94],[x+28,y-60],[x+22,y-18],[x-9,y-21]],jewels[i%4],'#cbe0cf',2);
 path(c,[[x-17,y-76],[x+5,y-94],[x+7,y-32],[x-9,y-21]],'#ffffff58');if(lit)glow(c,x,y-55,49,jewels[i%4]+'66');
}
function chest(c,x,y,i,lit=false){base(c,x,y,lit);rect(c,x-37,y-63,74,47,6,'#754a2c','#d7ad6e');rect(c,x-37,y-78,74,25,9,jewels[i],'#a58149');rect(c,x-7,y-56,14,17,3,'#e2b86b','#815a36');if(lit)glow(c,x,y-51,45,'#ffdf9e88');}
function target(c,x,y,i,lit){base(c,x,y,lit);rect(c,x-5,y-55,10,35,3,'#865f3b');oval(c,x,y-64,34,34,lit?'#f6d48d':'#b99a6d');oval(c,x,y-64,26,26,'#e6dac1');oval(c,x,y-64,18,18,'#a9674b');oval(c,x,y-64,9,9,lit?'#ffe28b':'#f2daac');if(lit)glow(c,x,y-64,58,'#ffe69488');}
function herb(c,x,y,i){base(c,x,y,false);rect(c,x-23,y-44,46,29,6,'#aa7852','#d2ab75');for(let j=0;j<3;j++)leaf(c,x+(j-1)*14,y-58-j*4,18,j===1?jewels[i]:'#97c77b');}
function crate(c,x,y,i){base(c,x,y,false);rect(c,x-35,y-61,70,43,4,'#b78252','#765036');line(c,[[x-33,y-59],[x+34,y-20]],'#89603b',4);for(let j=0;j<3;j++)oval(c,x-21+j*21,y-66,11,13,jewels[(i+j)%4]);}
function extraActor(c,q,t){
 const moving=q.roomMoveAt!=null?Math.min(1,Math.max(0,(performance.now()-q.roomMoveAt)/400)):1;
 const from=q.roomFrom??100,to=q.roomX??100,x=from+(to-from)*(1-(1-moving)**2);
 const y=(q.theme==='canopy'?254-Math.sin(x/W*pi)*27:293)-(q.theme==='canopy'?Math.sin(moving*pi)*39:0);
 if(q.player)drawHero(c,x,y,q.player,moving<1?t:0,1,1.03,moving<1?'front45':'front',{});
 if(q.player){const a=activePet(q.player);if(a){oval(c,x-49,y+2,16,5,'#243c3155');sprite(c,'pets',a.species.id,x-49,y-Math.sin(t*4)*2,43);}}
 if(q.peerPlayer)drawHero(c,660,293,q.peerPlayer,0,-1,1.03,'front',{});
}
function drawExtraScene(c,q,t){
 const v=q.view||{},slots=roomSlots(q.kind==='restore'?4:3),seq=v.sequence||[];
 if(q.kind==='memory'){
  slots.forEach(({x,y},i)=>q.theme==='cave'?chest(c,x,y,i,false):runeStone(c,x,y,i,false));
  for(let i=0;i<seq.length;i++){const x=380+(i-(seq.length-1)/2)*48;rect(c,x-20,42,40,36,8,'#294640','#d2d5ae');if(v.preview||i<q.step){if(q.theme==='cave')rect(c,x-11,51,22,17,4,jewels[seq[i]],'#eedfb0');else symbol(c,x,60,13,seq[i],'#eaf5d2');}else oval(c,x,60,3,3,'#d7e5db');}
 }else if(q.kind==='rotate'){
  slots.forEach(({x,y},i)=>{crystal(c,x,y,v.values[i],v.values[i]===v.target[i]);symbol(c,x,y-54,16,v.values[i],'#fff9dd');});
  v.target.forEach((v,i)=>{const x=380+(i-1)*50;rect(c,x-21,37,42,41,7,jewels[v],'#d5e3b9');symbol(c,x,58,13,v,'#fff9dd');});
 }else if(q.kind==='switch')slots.forEach(({x,y},i)=>{runeStone(c,x,y,i,!v.values[i]);if(v.values[i]){line(c,[[x-26,y-30],[x+22,y-69],[x-10,y-83]],'#44534d',6);}});
 else if(q.kind==='market')slots.forEach(({x,y},i)=>crate(c,x,y,i));
 else if(q.kind==='herbs'){herb(c,380,106,v.target);slots.forEach(({x,y},i)=>herb(c,x,y,i));}
 else if(q.kind==='restore'){slots.forEach(({x,y},i)=>{base(c,x,y,i<q.step);leaf(c,x,y-51,30,jewels[i]);if(i<q.step)glow(c,x,y-50,58,jewels[i]+'88');});leaf(c,380,65,24,jewels[v.target]);}
 else if(q.kind==='twin'){slots.forEach(({x,y},i)=>{runeStone(c,x,y,i,i===v.target&&q.step<10);});}
 else slots.forEach(({x,y},i)=>q.theme==='canopy'?firefly(c,x,y,i===v.target,t):target(c,x,y,i,i===v.target));
 extraActor(c,q,t);
 if(q.done){glow(c,380,82,75,'#e4faae88');star(c,380,82,24,'#fff0b6');}
 for(let i=0;i<10;i++){const x=(i*133+29)%W,y=28+(i*27)%130+Math.sin(t*2+i)*4;oval(c,x,y,1.6,1.6,'#faeab0aa');}
}
function drawScene(c,q,t){
 if(q.extraVisual){drawExtraScene(c,q,t);return;}
 const {id,step=0}=q,slots=roomSlots(id==='ruins'?4:3);
 if(id==='entrance'){lantern(c,180,206);lantern(c,580,206);}
 else if(q.enemy)showEnemy(c,q,t);
 else if(id==='fairy')slots.forEach(({x,y},i)=>bell(c,x,y,i<step));
 else if(id==='leaf1')slots.forEach(({x,y},i)=>mushroom(c,x,y,q.nests[i]));
 else if(id==='leaf4')slots.forEach(({x,y},i)=>firefly(c,x,y,i===q.sequence[step],t));
 else if(id==='ruins'){
  season(c,380,92,31,[3,0,1,2][step]??2);
  slots.forEach(({x,y},i)=>{base(c,x,y,false);rect(c,x-37,y-86,74,73,11,grad(c,x-34,y-80,x+34,y-20,['#abb6a0','#587668']),'#c9c1a1');season(c,x,y-49,27,i);});
 }else if(id==='leaf2'){
  slots.forEach(({x,y},i)=>runeStone(c,x,y,i,!q.preview&&q.sequence.slice(0,step).includes(i)));
  // Carved stones display the actual sequence during the memory phase.
  const n=q.sequence.length;for(let i=0;i<n;i++){const x=380+(i-(n-1)/2)*48;rect(c,x-20,91,40,35,8,'#284c60','#b6d9cb');if(q.preview||i<step)symbol(c,x,108,13,q.sequence[i],'#e9f8db');else oval(c,x,108,3,3,'#d7e5db');}
 }
 // A short movement/jump follows each physical object tap. No timers award progress.
 const moving=q.roomMoveAt!=null?Math.min(1,Math.max(0,(performance.now()-q.roomMoveAt)/360)):1;
 const baseX=q.enemy?202:id==='entrance'?380:100;
 const target=q.roomX??baseX,from=q.roomFrom??baseX,x=from+(target-from)*(1-Math.pow(1-moving,2));
 const jump=id==='leaf4'?Math.sin(moving*pi)*40:0,attack=q.enemy&&q.roomHitAt!=null?Math.max(0,1-(performance.now()-q.roomHitAt)/700):0;
 const hx=x+(attack&&q.player?.char==='luna'?Math.sin(attack*pi)*110:0),hy=(id==='leaf4'?254-Math.sin(x/W*pi)*27:293)-jump;
 if(q.player){drawHero(c,hx,hy,q.player,moving<1?t:0,1,1.05,moving<1||attack||q.enemy?'front45':'front',{motion:attack?{kind:0,elapsed:1-attack,duration:1}:null});
 const a=activePet(q.player);if(a){oval(c,hx-49,hy+2,18,5,'#203d3055');sprite(c,'pets',a.species.id,hx-49,hy-Math.sin(t*4)*2,46);}}
 if(attack&&q.player?.char!=='luna'){
 const f=1-attack,px=202+343*Math.min(1,f*1.7),py=224-Math.sin(f*pi)*55,coco=q.player?.char==='coco';
 glow(c,px,py,coco?36:20,coco?'#d8b0ffb0':'#b6ff9eb0');
 if(coco){oval(c,px,py,9,9,'#f1caff');star(c,px,py,17,'#f2dcff');}else line(c,[[px-22,py+1],[px+6,py]],'#e8ffc1',4);
 }
 if(q.completed){glow(c,380,62,85,'#e7ff9aaa');if(!q.side&&q.id.startsWith('leaf'))leaf(c,380,62,24,'#d5ff9a');else star(c,380,62,24,'#f8e0a1');}
 // Subtle motes add movement without changing the gameplay.
 for(let i=0;i<12;i++){const x=(i*103+43)%W,y=25+(i*23)%135+Math.sin(t*1.7+i)*5;oval(c,x,y,1.6,1.6,'#fbf3c390');}
}
export function mountWorld2Room(canvas,getState,valid){
 loadWorld2Art();const c=canvas.getContext('2d'),back=document.createElement('canvas');back.width=W;back.height=H;
 let rev=-1,last=-1;
 const frame=now=>{
  if(!canvas.isConnected||!valid())return;
  if(!document.hidden&&(last<0||now-last>=33)){
   last=now;const q=getState(),revision=artRevision();if(revision!==rev){background(back.getContext('2d'),q.theme||q.id);rev=revision;}
   c.drawImage(back,0,0);drawScene(c,q,now/1000);
  }
  requestAnimationFrame(frame);
 };requestAnimationFrame(frame);
}

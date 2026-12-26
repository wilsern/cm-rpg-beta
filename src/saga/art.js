import {W,H} from './engine.js';
import {cameraFor,nextObjective,doorOpen,friendSpots,cheerSpot,HEART_TREE,WORLD_W,WORLD_H} from './realm-map.js';
import {loadWorld2Art,sprite,tile,artRevision} from '../render-2d/world2-art.js';
import {loadHeroAnimations} from '../render-2d/hero-animation.js';
import {loadSprites} from '../render-2d/sprites.js';
import {merchants} from './economy.js';
import {drawHeroMotion,drawCombatFx} from './motion-art.js';
import {P} from '../app/game-state.js';
import {twinWear} from '../characters/outfits.js';
import {paintRuins,dressRuins,paintSanctuary,wading} from './ruins-art.js';
import {paintSky,skyLife,moonBowl,starSeed,starMoth,starwing} from './sky-art.js';
import {drawHeartTree,behindTree,paintDawn,dawnLight,sunSeal,sunStone,dawnBowl,sunCircle,lightBeam,gloom,eclipseKing} from './dawn-art.js';
import {paintMaze,mazeLight,mazeDoor,firefly,shadowPuff,weaver,goldenThread} from './maze-art.js';
const props={grove:['oak','flowers','spruce'],mushroom:['mushrooms','flowers','moon-tree'],river:['bridge','rocks','oak'],crystal:['crystals','rocks','crystals'],ember:['rocks','crystals','spruce'],frost:['pines','rocks','crystals'],ruins:['ruin','rocks','flowers'],sky:['moon-tree','flowers','bridge'],shadow:['spruce','mushrooms','moon-tree'],heart:['heart','crystals','ruin']};
const oval=(c,x,y,rx,ry,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();};
const diamond=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.65,y);c.lineTo(x,y+r);c.lineTo(x-r*.65,y);c.closePath();c.fill();};
function line(c,points,width,col){c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
let bg=null,last='',mini=null;
export function prepareArt(){loadWorld2Art();loadSprites();loadHeroAnimations();}
const circle=(c,x,y,r,fill,stroke)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}};
function waterNote(c,x,y,t,r=23){
 c.save();c.translate(x,y-Math.sin(t*4)*5);c.shadowColor='#63eaff';c.shadowBlur=16;
 circle(c,0,0,r,'#197d9b','#c7ffff');c.shadowBlur=0;
 oval(c,-3,7,r*.37,r*.26,'#eaffff');line(c,[[3,7],[3,-r*.60],[r*.55,-r*.30]],4,'#eaffff');c.restore();
}
function tideShell(c,e,bob,t){
 c.save();c.translate(e.x,e.y-53-bob);
 const closed=e.shielded,body=c.createLinearGradient(0,-75,0,37);
 body.addColorStop(0,'#e6ffec');body.addColorStop(.35,'#54bdd0');body.addColorStop(1,'#245273');
 for(const side of [-1,1])for(let j=0;j<3;j++){oval(c,side*(48+j*10),20-j*17,20,10,'#286c80');}
 c.fillStyle=body;c.strokeStyle='#154d68';c.lineWidth=5;c.beginPath();c.ellipse(0,-11,78,60,0,0,7);c.fill();c.stroke();
 for(let j=0;j<7;j++){const a=Math.PI+j*Math.PI/6;c.beginPath();c.moveTo(0,40);c.quadraticCurveTo(Math.cos(a)*42,Math.sin(a)*19,Math.cos(a)*73,Math.sin(a)*55-11);c.strokeStyle='#b3e8e3';c.lineWidth=3;c.stroke();}
 if(!closed){oval(c,0,29,42,19,'#1d4759');circle(c,-16,23,7,'#fff9d9');circle(c,16,23,7,'#fff9d9');circle(c,-15,23,3,'#112d40');circle(c,17,23,3,'#112d40');circle(c,0,35,6,'#8cf9df');}
 else{c.lineWidth=5;circle(c,0,-5,98,'#55cdec25','#91fff1');c.lineWidth=2;circle(c,0,-5,106+Math.sin(t*5)*4,null,'#e0ffff');}
 c.restore();
}
function potionMerchant(c,a,t,story=false){
 c.save();c.translate(a.x,a.y);oval(c,0,4,38,12,'#102b3470');
 const bob=Math.sin(t*2+a.id)*1.6;c.translate(0,bob);
 oval(c,-14,-4,11,7,'#483924');oval(c,14,-4,11,7,'#483924');
 c.fillStyle='#25565d';c.beginPath();c.moveTo(-18,-45);c.lineTo(18,-45);c.lineTo(24,-11);c.lineTo(-24,-11);c.closePath();c.fill();
 oval(c,0,-52,21,23,'#e6b68c');const eye=story&&t%3<.14?.6:3.8;oval(c,-7,-54,2.7,eye,'#23343b');oval(c,7,-54,2.7,eye,'#23343b');if(story&&Math.sin(t*9)>.45)oval(c,0,-43,5,3,'#9a6249');else line(c,[[-6,-44],[0,-42],[6,-44]],2,'#9a6249');
 oval(c,0,-69,32,7,'#9a713d');oval(c,0,-77,21,14,'#c39b57');line(c,[[-18,-70],[18,-70]],4,'#325f69');
 c.fillStyle='#b89756';c.fillRect(-19,-28,12,14);line(c,[[-10,-43],[10,-17]],5,'#e2c47b');
 for(const [x,col] of [[-35,'#f45c66'],[35,'#55b9fa']]){oval(c,x,-27,10,13,col);c.fillStyle='#efd19a';c.fillRect(x-4,-43,8,6);oval(c,x-3,-31,2,5,'#ffffffb0');}
 if(!story){c.lineWidth=3;circle(c,0,-105,13,'#183c47','#ffe0a2');c.fillStyle='#ffeaba';c.font='bold 18px sans-serif';c.textAlign='center';c.fillText('+',0,-99);}
 c.restore();
}
function prismGem(c,x,y,r,col){
 c.save();c.translate(x,y);c.shadowColor=col;c.shadowBlur=11;
 c.fillStyle=col;c.beginPath();c.moveTo(0,-r);c.lineTo(r*.66,-r*.3);c.lineTo(r*.48,r*.65);c.lineTo(0,r);c.lineTo(-r*.48,r*.65);c.lineTo(-r*.66,-r*.3);c.closePath();c.fill();
 c.shadowBlur=0;line(c,[[0,-r],[0,r],[-r*.66,-r*.3],[r*.66,-r*.3],[0,r]],2,'#effcff');c.restore();
}
function prismColossus(c,e,bob,t){
 c.save();c.translate(e.x,e.y-73-bob);
 const stance=Math.sin(t*3)*3;oval(c,-39,54,28,15,'#26365f');oval(c,39,54,28,15,'#26365f');
 for(const side of [-1,1]){prismGem(c,side*67,12+stance,35,'#8772b5');prismGem(c,side*44,42,31,'#5e76ad');}
 prismGem(c,0,9,69,'#706ab0');prismGem(c,0,-42,38,'#91d9ec');prismGem(c,0,6,24,'#b2f4ef');
 oval(c,-13,-44,5,7,'#243451');oval(c,13,-44,5,7,'#243451');line(c,[[-9,-31],[0,-29],[9,-31]],3,'#253551');
 if(e.shielded){c.lineWidth=5;circle(c,0,0,106,'#9f91ff29','#c5eaff');c.lineWidth=2;circle(c,0,0,116+Math.sin(t*4)*4,null,'#ebdfff');}
 c.restore();
}
function emberFlame(c,x,y,r,t){
 c.save();c.translate(x,y);c.shadowColor='#ffae49';c.shadowBlur=10;const g=c.createLinearGradient(0,-r,0,r);g.addColorStop(0,'#fff3ac');g.addColorStop(.45,'#ffac44');g.addColorStop(1,'#d54c2d');c.fillStyle=g;c.beginPath();c.moveTo(0,-r);c.quadraticCurveTo(r*.1,r*.05,r*.65,-r*.32);c.quadraticCurveTo(r*1.2,r*.8,0,r);c.quadraticCurveTo(-r,r*.65,-r*.58,-r*.1);c.quadraticCurveTo(-r*.1,r*.05,0,-r);c.fill();c.shadowBlur=0;oval(c,0,r*.4,r*.24,r*.38,'#fff0a5');c.restore();
}
function emberHorn(c,e,bob,t){
 c.save();c.translate(e.x,e.y-58-bob);
 for(const side of [-1,1]){oval(c,side*47,32,23,15,'#6b382f');oval(c,side*65,10,26,20,'#8b4c32');}
 const g=c.createLinearGradient(0,-70,0,56);g.addColorStop(0,'#f9bb68');g.addColorStop(.45,'#b86839');g.addColorStop(1,'#703c37');oval(c,0,9,70,52,g);
 for(const side of [-1,1]){c.fillStyle='#ffe2a0';c.beginPath();c.moveTo(side*32,-36);c.quadraticCurveTo(side*80,-41,side*79,-83);c.quadraticCurveTo(side*25,-62,side*19,-43);c.fill();}
 oval(c,0,-35,41,35,'#bc784a');oval(c,0,-15,30,20,'#e6a466');for(const side of [-1,1]){oval(c,side*15,-38,8,10,'#fff4be');oval(c,side*15,-37,4,6,'#4f3029');}oval(c,0,-16,11,5,'#603a2d');
 emberFlame(c,0,9,20,t);for(let k=0;k<3;k++)emberFlame(c,(k-1)*35,-70-Math.sin(t*5+k)*5,15+k%2*4,t);
 if(e.shielded){c.lineWidth=5;circle(c,0,0,105,'#ff7d3929','#ffdb86');c.lineWidth=2;circle(c,0,0,115+Math.sin(t*5)*4,null,'#fff1c2');}c.restore();
}
function snowflake(c,x,y,r,col='#e5faff'){
 c.save();c.translate(x,y);c.strokeStyle=col;c.lineWidth=2.5;c.lineCap='round';
 for(let j=0;j<6;j++){c.save();c.rotate(j*Math.PI/3);line(c,[[0,0],[0,-r]],2.5,col);line(c,[[-r*.22,-r*.55],[0,-r*.35],[r*.22,-r*.55]],2,col);c.restore();}c.restore();
}
function warmthCharm(c,x,y,t,r=23){
 c.save();c.translate(x,y-Math.sin(t*4)*4);c.shadowColor='#ffe1a3';c.shadowBlur=14;
 circle(c,0,0,r,'#c78345','#fff0b5');c.shadowBlur=0;emberFlame(c,0,0,r*.65,t);c.restore();
}
function frostFang(c,e,bob,t){
 c.save();c.translate(e.x,e.y-63-bob);
 const g=c.createLinearGradient(0,-70,0,66);g.addColorStop(0,'#effbff');g.addColorStop(.4,'#a5c8ea');g.addColorStop(1,'#4f78a6');
 for(const side of [-1,1]){oval(c,side*43,43,26,14,'#54779b');oval(c,side*52,14,25,35,'#82a8cb');}
 oval(c,0,9,66,52,g);
 for(const side of [-1,1]){c.fillStyle='#b9e1fa';c.beginPath();c.moveTo(side*42,-34);c.lineTo(side*55,-91);c.lineTo(side*13,-57);c.fill();c.fillStyle='#688fb9';c.beginPath();c.moveTo(side*38,-40);c.lineTo(side*46,-73);c.lineTo(side*23,-52);c.fill();}
 oval(c,0,-35,50,41,g);oval(c,0,-7,30,23,'#e3f4ff');for(const side of [-1,1]){oval(c,side*20,-40,8,11,'#f7fbff');oval(c,side*20,-39,4.5,7,'#244765');}
 oval(c,0,-20,11,7,'#294d70');line(c,[[-10,-5],[0,0],[10,-5]],3,'#526f8f');
 for(let j=0;j<3;j++){const q=(j-1)*34;prismGem(c,q,24,12,'#c7f5ff');}snowflake(c,0,-61,13,'#faffff');
 if(e.shielded){c.lineWidth=5;circle(c,0,0,105,'#76cafa30','#b4f4ff');for(let j=0;j<6;j++){const q=j*Math.PI/3+t*.25;snowflake(c,Math.cos(q)*106,Math.sin(q)*106,13);}}
 c.restore();
}
function runeStone(c,x,y,t,r=26,lit=false){
 c.save();c.translate(x,y-Math.sin(t*3)*3);c.shadowColor=lit?'#9df3b5':'#ffd98d';c.shadowBlur=13;
 c.fillStyle=lit?'#517e62':'#746e51';c.strokeStyle=lit?'#baffc9':'#ffdc91';c.lineWidth=3;c.beginPath();c.roundRect(-r*.8,-r,r*1.6,r*2,5);c.fill();c.stroke();c.shadowBlur=0;
 line(c,[[-r*.4,r*.4],[0,-r*.55],[r*.4,r*.4],[-r*.4,r*.4]],3,lit?'#d7ffe4':'#fff1bc');line(c,[[-r*.22,0],[r*.22,0]],3,'#fff1bc');c.restore();
}
function runeSentinel(c,e,bob,t){
 c.save();c.translate(e.x,e.y-76-bob);
 const g=c.createLinearGradient(0,-80,0,62);g.addColorStop(0,'#cbb991');g.addColorStop(.45,'#8d876b');g.addColorStop(1,'#485850');
 for(const side of [-1,1]){c.fillStyle='#5b6754';c.beginPath();c.roundRect(side*43-24,35,48,34,8);c.fill();c.fillStyle=g;c.beginPath();c.roundRect(side*61-20,-19,40,64,9);c.fill();line(c,[[side*54,0],[side*67,11],[side*60,23]],3,'#d0c493');}
 c.fillStyle=g;c.strokeStyle='#2f3b35';c.lineWidth=5;c.beginPath();c.roundRect(-51,-30,102,85,13);c.fill();c.stroke();line(c,[[-49,22],[-30,26],[-26,50]],2,'#4b554a');line(c,[[34,-26],[39,-8],[49,-3]],2,'#4b554a');
 c.beginPath();c.roundRect(-35,-75,70,56,8);c.fill();c.stroke();oval(c,-12,-50,6,8,'#ffe6a1');oval(c,12,-50,6,8,'#ffe6a1');line(c,[[-10,-30],[0,-28],[10,-30]],3,'#3c5348');for(const [x,y,r] of [[-28,-74,9],[-17,-77,7],[25,-75,8],[-60,-19,8],[63,-18,9],[53,-20,6],[-38,-29,6]])oval(c,x,y,r,r*.6,'#5f9a5c');
 runeStone(c,0,9,t,23,e.shielded);if(e.shielded){c.lineWidth=5;circle(c,0,0,105,'#e9c96b25','#ffe6a1');for(let j=0;j<6;j++){const q=j*Math.PI/3+t*.25;runeStone(c,Math.cos(q)*111,Math.sin(q)*111,t,10);}}
 c.restore();
}
export function backdrop(s){
 const key=s.index+':'+artRevision();if(last===key)return bg;
 last=key;bg=document.createElement('canvas');const m=s.map,bw=m.width,bh=m.height;bg.width=bw;bg.height=bh;const c=bg.getContext('2d'),[base,mid,light]=s.chapter.colors,pr=props[s.chapter.theme];
 if(s.index===9){paintDawn(c,m);return shrink(9);}
 if(s.index===8){paintMaze(c,m);return shrink();}
 if(s.index===7){paintSky(c,m);return shrink();}
 if(s.index===6){paintRuins(c,m,runeStone);paintSanctuary(c,m,runeStone);dressRuins(c,m,runeStone);return shrink();}
 c.fillStyle=base;c.fillRect(0,0,bw,bh);
 const tex=tile(c,'grass');if(tex){c.globalAlpha=.42;c.fillStyle=tex;c.fillRect(0,0,bw,bh);c.globalAlpha=1;c.fillStyle=base+'80';c.fillRect(0,0,bw,bh);}
 const edge=c.createRadialGradient(bw*.5,bh*.5,240,bw*.5,bh*.5,2270);edge.addColorStop(0,mid+'49');edge.addColorStop(1,'#08172baf');c.fillStyle=edge;c.fillRect(0,0,bw,bh);
 if(s.chapter.theme==='crystal'){c.strokeStyle=light+'1b';for(let x=120;x<bw-100;x+=125)for(let y=125;y<bh-100;y+=110)c.strokeRect(x,y,122,107);}
 if(['sky','frost'].includes(s.chapter.theme)){for(let i=0;i<28;i++)oval(c,180+(i*281)%3500,200+(i*197)%1720,90+(i%4)*30,35,'#e6f6fc20');}
 // Paths are comfortably wider than the hero, with a mossy shoulder and a stone ribbon.
 for(const path of m.paths){const points=path.map(a=>[a.x,a.y]);line(c,points,156,base+'da');line(c,points,117,mid+'c2');line(c,points,5,light+'40');}
 for(const a of [...m.camps,m.spawn,m.hub]){oval(c,a.x,a.y,156,121,mid+'a0');c.lineWidth=3;c.strokeStyle=light+'70';c.beginPath();c.ellipse(a.x,a.y,147,112,0,0,7);c.stroke();for(let k=0;k<8;k++){const q=k*Math.PI/4;diamond(c,a.x+Math.cos(q)*134,a.y+Math.sin(q)*102,6,light+'90');}}
 // River crossings are actual traversable bridges, while the water/lava is solid.
 if(m.channel){const ch=m.channel,river=s.chapter.theme==='river';c.fillStyle=river?'#286f93':'#ad572e';c.fillRect(ch.x-ch.width/2,0,ch.width,bh);for(let y=0;y<bh;y+=36){c.strokeStyle=river?'#8fdae551':'#ffcb6377';c.lineWidth=3;c.beginPath();c.moveTo(ch.x-ch.width/2+8,y);c.quadraticCurveTo(ch.x,y+24,ch.x+ch.width/2-8,y+3);c.stroke();}
  for(const y of ch.crossings){const x=ch.x-ch.width/2-20,w=ch.width+40,h=ch.gap; c.fillStyle=river?'#bd9568':'#9f8065';c.fillRect(x,y-h/2,w,h);c.strokeStyle='#675139';c.lineWidth=3;for(let j=0;j<h;j+=18){c.beginPath();c.moveTo(x,y-h/2+j);c.lineTo(x+w,y-h/2+j);c.stroke();}c.fillStyle='#e4c38a';c.fillRect(x,y-h/2,w,7);c.fillRect(x,y+h/2-7,w,7);}
 }
 // Landmark clusters and boundary vegetation are painted from the existing original atlases.
 for(let i=0;i<38;i++){const x=45+i*104;const prop=pr[(i+s.index)%pr.length];sprite(c,'scenery',prop,x,112+(i%2)*21,115+(i%3)*18);sprite(c,'scenery',pr[(i+1)%pr.length],x+22,bh-8-(i%2)*18,96+(i%3)*15);}
 for(let i=1;i<19;i++){sprite(c,'scenery',pr[(i+s.index)%3],45,i*115+45,110);sprite(c,'scenery',pr[(i+1)%3],bw-45,i*115+45,110);}
 for(const [x,y,w,h,k] of m.blocks){oval(c,x,y+8,w*.57,h*.57,'#0c18274f');if(!sprite(c,'scenery',pr[k%pr.length],x,y+h*.48,Math.max(105,h+65)))oval(c,x,y,w*.5,h*.5,mid);}
 for(let i=0;i<110;i++){const x=86+(i*149+s.index*47)%(bw-170),y=135+(i*91+s.index*22)%(bh-260);oval(c,x,y,2+(i%3),1.4,light+'6a');}
 // The boss sanctuary is a visibly separate circular clearing.
 const a=m.boss;circle(c,a.x,a.y,m.arenaRadius-15,base+'e8');circle(c,a.x,a.y,m.arenaRadius-35,mid+'60');c.lineWidth=13;circle(c,a.x,a.y,m.arenaRadius-12,null,light+'80');c.lineWidth=3;circle(c,a.x,a.y,220,null,light+'99');circle(c,a.x,a.y,95,null,light+'99');for(let j=0;j<12;j++){const q=j*Math.PI/6;diamond(c,a.x+Math.cos(q)*270,a.y+Math.sin(q)*270,14,light+'a0');}
 if(s.index===1){
  // Dream Bell sanctuary, a hand-drawn original landmark over the existing art.
  c.save();c.translate(a.x,a.y-205);line(c,[[-68,93],[-68,-48],[0,-88],[68,-48],[68,93]],16,'#392c52');
  line(c,[[-68,93],[-68,-48],[0,-88],[68,-48],[68,93]],6,'#ddabd4');
  c.fillStyle='#e7b878';c.beginPath();c.moveTo(-39,42);c.quadraticCurveTo(-25,26,-25,-9);c.quadraticCurveTo(0,-48,25,-9);c.quadraticCurveTo(25,26,39,42);c.closePath();c.fill();oval(c,0,43,39,8,'#a87158');circle(c,0,51,8,'#fff0b9');c.restore();
 }
 if(s.index===2){
  for(const p of m.camps){for(let j=0;j<5;j++){const x=p.x-83+j*41,y=p.y-105;line(c,[[x,y+24],[x+4,y-14]],4,'#a9d8a7');oval(c,x+4,y-18,5,13,'#e6cf89');}waterNote(c,p.x,p.y-106,0,25);}
  for(let j=0;j<4;j++){c.lineWidth=4;circle(c,a.x,a.y,145+j*30,null,'#92e5df70');}
 }
 if(s.index===3){
  for(const p of m.camps){for(let j=0;j<5;j++)prismGem(c,p.x-90+j*45,p.y-108,23+(j%2)*10,['#c0d9ff','#a98df3','#94e5e3'][j%3]);}
  for(let j=0;j<8;j++){const q=j*Math.PI/4;prismGem(c,a.x+Math.cos(q)*278,a.y+Math.sin(q)*278-23,20,'#a6b6ff');}
 }
 if(s.index===5){for(const p of m.camps){for(let j=0;j<3;j++)warmthCharm(c,p.x+(j-1)*55,p.y-105,0,18);}for(let j=0;j<12;j++){const q=j*Math.PI/6;snowflake(c,a.x+Math.cos(q)*278,a.y+Math.sin(q)*278,18);}}
 if(s.index===4){for(const p of m.camps){for(let j=0;j<3;j++)emberFlame(c,p.x+(j-1)*55,p.y-105,19,0);}for(let j=0;j<8;j++){const q=j*Math.PI/4;emberFlame(c,a.x+Math.cos(q)*278,a.y+Math.sin(q)*278-20,18,0);}}
 sprite(c,'scenery',pr[2],a.x+200,a.y-150,185);sprite(c,'scenery',pr[0],a.x-200,a.y-150,185);
 return shrink();
}
function shrink(index){mini=document.createElement('canvas');mini.width=640;mini.height=360;const c=mini.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(bg,0,0,640,360);if(index===9){c.scale(640/bg.width,360/bg.height);drawHeartTree(c);c.setTransform(1,0,0,1,0,0);}return bg;}
function drawMarkers(c,s,small=false){
 const m=s.map,scale=c.canvas.width/m.width,sy=c.canvas.height/m.height;
 c.save();c.scale(scale,sy);
 const r=small?42:30;
 for(const a of s.stones){const done=a.taken&&!s.foes.some(e=>e.camp===a.id&&e.hp>0);c.lineWidth=small?12:7;circle(c,a.x,a.y,r,done?'#78cf95':'#ffe7a5','#142b37');if(!small){c.font='bold 49px sans-serif';c.textAlign='center';c.fillStyle='#fef2cb';c.strokeStyle='#16282b';c.lineWidth=8;c.strokeText(String(a.id+1),a.x,a.y-70);c.fillText(String(a.id+1),a.x,a.y-70);}}
 for(const a of merchants(s)){circle(c,a.x,a.y,r*.65,'#7be4ed','#1d4d5c');}
 c.lineWidth=small?12:8;circle(c,m.boss.x,m.boss.y,r*1.3,s.phase==='explore'?'#ba9672':'#ff805e','#301b22');
 for(const d of m.doors||[])if(!doorOpen(s,d)){c.fillStyle='#c9a6ff';c.strokeStyle='#2a2148';c.lineWidth=small?10:6;c.beginPath();c.roundRect(d.x-d.w/2,d.y-24,d.w,48,14);c.fill();c.stroke();}
 for(const a of s.boss.prisms||[])if(s.boss.shielded)circle(c,a.x,a.y,r,a.lit?'#8cebd2':'#d4b3ff','#2b245a');
 if(s.boss.bowl)circle(c,s.boss.bowl.x,s.boss.bowl.y,r,'#ffe88f','#2b245a');
 for(const a of (m.lifts||[]).flat())circle(c,a.x,a.y,r*.6,'#ffeeb0','#4b4a94');
 if(s.boss.sun)circle(c,s.boss.sun.x,s.boss.sun.y,r*1.4,'#ffe88a','#7a5a20');
 if(s.boss.echo)circle(c,s.boss.echo.x,s.boss.echo.y,r,'#8ffff7','#1d637a');
 for(const e of s.foes)if(e.hp>0)circle(c,e.x,e.y,small?14:10,'#fa927a');
 const h=s.hero;circle(c,h.x,h.y,r*.75,'#fff','#1b5369');if(s.partner)circle(c,s.partner.x,s.partner.y,r*.75,'#a7caff','#1b5369');
 if(small){const cam=cameraFor(h);c.lineWidth=10;c.strokeStyle='#e3f8f3c0';c.strokeRect(cam.x,cam.y,W,H);}
 c.restore();
}
function guideTrail(c,s,g,route,small=false){
 if(!g?.target||!route?.length)return;
 c.save();c.strokeStyle='#ffe49a';c.fillStyle='#fff1bf';c.shadowColor='#ffcc68';c.shadowBlur=small?0:10;c.lineWidth=small?11:5;c.lineCap='round';c.setLineDash(small?[18,18]:[9,19]);c.beginPath();c.moveTo(s.hero.x,s.hero.y);for(const p of route)c.lineTo(p.x,p.y);c.stroke();c.setLineDash([]);
 const a=route.at(-1),r=small?45:24+Math.sin(s.time*4)*5;c.lineWidth=small?9:4;circle(c,a.x,a.y,r,null,'#fff3bd');c.restore();
}
export function drawOverview(c,s,small=false,g=null,route=[]){backdrop(s);c.clearRect(0,0,c.canvas.width,c.canvas.height);c.drawImage(mini,0,0,c.canvas.width,c.canvas.height);if(g?.target&&route.length){c.save();c.scale(c.canvas.width/s.map.width,c.canvas.height/s.map.height);guideTrail(c,s,g,route,true);c.restore();}drawMarkers(c,s,small);}
function bar(c,x,y,w,h,p,col){c.fillStyle='#111b26e6';c.fillRect(x-w/2,y,w,h);c.fillStyle=col;c.fillRect(x-w/2+2,y+2,Math.max(0,(w-4)*p),h-4);}
// The thing each chapter collects: the same picture on the map and in the story.
function charm(c,i,x,y,t,r=22){
 const bob=Math.sin(t*4)*5;
 if(i===9)sunSeal(c,x,y,t,r);else if(i===8)firefly(c,x,y,t,r);else if(i===7)starSeed(c,x,y,t,r);else if(i===6)runeStone(c,x,y,t,r);else if(i===5)warmthCharm(c,x,y,t);else if(i===4)emberFlame(c,x,y+bob,r,t);else if(i===3)prismGem(c,x,y+bob,r+2,'#aeeeff');else if(i===2)waterNote(c,x,y-1,t);
 else if(i===1){circle(c,x,y+bob,19,'#ead2ff','#fff4ff');circle(c,x+8,y+bob-5,14,'#a57cc5');for(let j=0;j<3;j++)diamond(c,x+(j-1)*15,y+bob-27,4,'#fff4ce');}
 else{diamond(c,x,y+1+bob,23,'#fff4ad');diamond(c,x-3,y,9,'#fff');}
}
// Actors for the story scenes (story-art.js): no life bars, no counters.
export function storyActors(c,s,t){return {
 merchant:a=>potionMerchant(c,a,t,true),friend:(i,x,y,awake,scale)=>friend(c,i,x,y,t,awake,scale),charm:(x,y,r)=>charm(c,s.index,x,y,t,r),
 boss:(x,y,happy)=>{const time=s.time;s.time=t;actor(c,{...s.boss,happy,x,y:y-(happy?Math.abs(Math.sin(t*2.6))*8:0),shielded:false,hitFlash:0,moving:false},s,true,false);s.time=time;}
};}
// Recoloured monsters are painted once and reused. A canvas filter on every monster in every frame cost about seven
// times the drawing time of the rest of the picture (Chapter 6).
const tints=new Map();
function tinted(c,id,filter,x,y,size){
 if(!filter||filter==='none')return sprite(c,'monsters',id,x,y,size);
 const key=[id,filter,size,artRevision()].join('|');let cv=tints.get(key);
 if(!cv){cv=document.createElement('canvas');cv.width=size*3;cv.height=Math.ceil(size*2.4);const k=cv.getContext('2d');k.scale(2,2);k.filter=filter;if(!sprite(k,'monsters',id,size*.75,size*1.1,size))return false;if(tints.size>24)tints.clear();tints.set(key,cv);}
 c.drawImage(cv,x-size*.75,y-size*1.1,size*1.5,cv.height/2);return true;
}
// Any of the ten guardians, standing at e. The last chapter also uses it for the nine friends who come back.
function guardian(c,i,e,bob,t){
 if(i<2)tinted(c,['forest-slime','mushroom-sprite'][i],['none','hue-rotate(20deg)'][i],e.x,e.y-bob,148);
 if(i===2)tideShell(c,e,bob,t);if(i===3)prismColossus(c,e,bob,t);if(i===4)emberHorn(c,e,bob,t);if(i===5)frostFang(c,e,bob,t);if(i===6)runeSentinel(c,e,bob,t);if(i===7)starwing(c,e,bob,t);if(i===8)weaver(c,e,bob,t);if(i===9)eclipseKing(c,e,bob,t,e.happy?1:(e.dawnPhase||0)*.26);
  if(i===1){
   // Crown silhouette, moon jewels and animated shield distinguish this guardian.
   c.save();c.translate(e.x,e.y-105-bob);c.fillStyle='#f4c879';c.strokeStyle='#704b85';c.lineWidth=4;c.beginPath();c.moveTo(-48,12);c.lineTo(-55,-26);c.lineTo(-24,-9);c.lineTo(0,-42);c.lineTo(24,-9);c.lineTo(55,-26);c.lineTo(48,12);c.closePath();c.fill();c.stroke();diamond(c,0,-10,13,'#ffe5f5');c.restore();
   if(e.shielded){c.save();c.globalAlpha=.58+Math.sin(t*4)*.12;c.lineWidth=8;circle(c,e.x,e.y-58,103,'#c99bff29','#e6b7ff');c.lineWidth=2;circle(c,e.x,e.y-58,113,null,'#ffe9ff');c.restore();}
  }
}
// Ready-made pictures of the rescued guardians, asleep (dark and blue) and awake, so nine of them cost almost nothing.
const friendArt=new Map();
function friend(c,i,x,y,t,awake,scale=.82){
 const key=i+(awake?'a':'s')+artRevision();let v=friendArt.get(key);
 if(!v){v=document.createElement('canvas');v.width=v.height=300;const k=v.getContext('2d');if(!awake)k.filter='brightness(.62) saturate(.55) hue-rotate(15deg)';const whole=document.createElement('canvas');whole.width=whole.height=300;guardian(whole.getContext('2d'),i,{x:150,y:272,hp:1,max:1,shielded:false,moving:false},0,1);k.drawImage(whole,0,0);if(friendArt.size>40)friendArt.clear();friendArt.set(key,v);}
 const hop=awake?Math.abs(Math.sin(t*3.2+i*1.3))*11:0,breath=awake?1:1+Math.sin(t*1.5+i)*.018;oval(c,x,y+3,52*scale,15*scale,'#050c1755');c.save();c.translate(x,y-hop);c.scale(scale,scale*breath);c.drawImage(v,-150,-272);c.restore();
 if(!awake)for(let j=0;j<2;j++){const u=(t*.4+i*.3+j*.5)%1;c.globalAlpha=Math.sin(u*Math.PI)*.9;c.fillStyle='#e6e4ff';c.font='bold '+Math.round(16+u*12)+'px sans-serif';c.textAlign='center';c.fillText('z',x+30+u*24,y-120*scale-u*42);c.globalAlpha=1;}
}
// Chapter 10: the shadows of all earlier chapters come together.
function lastShadow(c,e,t,size,lunge,bob){
 const k=(e.viewId||0)%6;if(k===0)return gloom(c,e,t,size,lunge);if(k===4)return shadowPuff(c,e,t,size,lunge);if(k===5)return starMoth(c,e,t,size,lunge);
 if(!tinted(c,['forest-slime','mushroom-sprite','thorn-beetle'][k-1],'brightness(.8) saturate(.75) hue-rotate(25deg)',e.x+lunge,e.y-bob,size))gloom(c,e,t,size,lunge);
}
function actor(c,e,s,boss=false,meter=true){const t=s.time,bob=e.moving?Math.abs(Math.sin((e.walk||0)*12))*9:Math.sin(t*(boss?2.7:5)+e.x*.02)*3,size=boss?148:e.elite?105:e.light?57:68,col=s.chapter.colors[2];oval(c,e.x,e.y+3,size*.31,size*.095,'#050c1770');
 if(boss){oval(c,e.x,e.y,72,25,col+'35');c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.ellipse(e.x,e.y,78,29,0,0,7);c.stroke();guardian(c,s.index,e,bob,t);
  if(s.index<8)for(let j=0;j<3+s.index%3;j++){const a=t*.5+j*Math.PI*2/(3+s.index%3);diamond(c,e.x+Math.cos(a)*68,e.y-77+Math.sin(a)*25,6+s.index%3,col);}
 }else{c.save();if(e.hitFlash>0)c.globalAlpha=.58+e.hitFlash*2;const lunge=e.wind>0?Math.sin(e.wind/.3*Math.PI)*7:0;if(s.index===9)lastShadow(c,e,t,size,Math.sign(s.hero.x-e.x)*lunge,bob);else if(s.index===8)shadowPuff(c,e,t,size,Math.sign(s.hero.x-e.x)*lunge);else if(s.index===7)starMoth(c,e,t,size,Math.sign(s.hero.x-e.x)*lunge);else if(!tinted(c,s.chapter.monster,s.index===5?'saturate(.55) hue-rotate(165deg)':'',e.x+Math.sign(s.hero.x-e.x)*lunge,e.y-bob,size))oval(c,e.x,e.y-25,22,30,col);c.restore();}
 if(meter)bar(c,e.x,e.y-size-9-(boss&&s.index===9?46:boss&&s.index===8?16:boss&&s.index===7?e.shielded?64:30:0),boss?125:56,boss?10:7,e.hp/e.max,boss?'#ffb259':'#a3dc83');
}
// Where the nine friends are: asleep beside a camp, awake when it is finished, and around the king when he is shielded.
function friendsNow(s){
 if(s.phase!=='boss'&&s.phase!=='won')return friendSpots(s.map).map(a=>({...a,awake:s.expedition.camps[a.camp].done>=5}));
 return Array.from({length:Math.min(9,s.boss.dawnPhase*3)},(_,k)=>({chapter:k,...cheerSpot(s.map,(k*4)%9),awake:true}));
}
export function drawRun(c,s,g=null,route=[]){
 const camera=cameraFor(s.hero),view=backdrop(s);c.drawImage(view,camera.x,camera.y,W,H,0,0,W,H);c.save();c.translate(-camera.x,-camera.y);const h=s.hero,t=s.time,col=s.chapter.colors[2];const visible=a=>a.x>camera.x-220&&a.x<camera.x+W+220&&a.y>camera.y-220&&a.y<camera.y+H+220;
 for(const a of s.springs){if(s.chapterOne||!visible(a)||a.used)continue;oval(c,a.x,a.y,68,32,'#a8eaf37a');circle(c,a.x,a.y-15,30,'#7bcddd88','#d4fffc');c.strokeStyle='#ddfff1';c.lineWidth=5;c.beginPath();c.moveTo(a.x-14,a.y-15);c.lineTo(a.x+14,a.y-15);c.moveTo(a.x,a.y-29);c.lineTo(a.x,a.y-1);c.stroke();}
 const gate=s.map.boss;if(s.phase==='explore'&&visible(gate)){c.lineWidth=8;circle(c,gate.x,gate.y,s.map.arenaRadius-28,null,'#ffe086a0');}
 for(const a of s.stones){if(a.taken||!visible(a))continue;c.save();c.lineWidth=4;c.setLineDash([12,14]);if(!s.map.islands)circle(c,a.x,a.y,395,null,'#ffe4a77b');c.restore();const g=c.createRadialGradient(a.x,a.y-18,4,a.x,a.y-18,64);g.addColorStop(0,col+'aa');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(a.x-65,a.y-83,130,130);oval(c,a.x,a.y,24,10,'#eef3c750');diamond(c,a.x,a.y-25+Math.sin(t*3)*5,24,col);diamond(c,a.x-3,a.y-27+Math.sin(t*3)*5,11,'#fff9db');}
 for(const camp of s.expedition.camps)for(const a of camp.runes){if(a.taken||!visible(a))continue;oval(c,a.x,a.y,24,10,'#fff6b64f');charm(c,s.index,a.x,a.y-25,t);}
 const dolls=s.index===8&&s.boss.shielded?s.boss.prisms.filter(a=>!a.lit):null;
 if(s.index===8)mazeLight(c,s,camera,t,{w:W,h:H});if(dolls?.length)goldenThread(c,s.map.boss,dolls.find(a=>a.real)||dolls[0],t);
 if(s.index===9)dawnLight(c,s,camera,t,{w:W,h:H});
 if(s.index===9&&s.boss.shielded){const b=s.boss;if(b.sun)sunCircle(c,b.sun,t);if(b.bowl){dawnBowl(c,b.bowl.x,b.bowl.y,t,b.prisms.filter(a=>a.lit).length,b.prisms.length);for(const a of b.prisms)if(!a.lit&&!a.by){c.lineWidth=4;circle(c,a.x,a.y,38+Math.sin(t*5)*5,null,'#fff1ad');sunSeal(c,a.x,a.y-24,t,24);}}else for(const a of b.prisms){if(a.lit)lightBeam(c,a.x,a.y-40,b.x,b.y-80,t);sunStone(c,a,t);}}
 else if(s.boss.shielded&&s.boss.bowl){const b=s.boss.bowl;moonBowl(c,b.x,b.y,t,s.boss.prisms.filter(a=>a.lit).length,s.boss.prisms.length);for(const a of s.boss.prisms)if(!a.lit&&!a.by){c.lineWidth=4;circle(c,a.x,a.y,38+Math.sin(t*5)*5,null,'#fff1ad');starSeed(c,a.x,a.y-24,t,24);}}
 else if(s.boss.shielded&&!dolls)for(const a of s.boss.prisms||[])if(visible(a)){
  const target=s.index===4||s.index===5||s.index===6?!a.lit:a===s.boss.prisms.find(v=>!v.lit);
  c.lineWidth=4;circle(c,a.x,a.y,target?38+Math.sin(t*5)*5:32,null,a.lit?'#a3ffd9':target?'#fff1ad':'#9b9cc9');
  if(s.index===6){runeStone(c,a.x,a.y-27,t,27,a.lit);c.strokeStyle='#fff4ab';c.lineWidth=5;c.beginPath();c.arc(a.x,a.y,43,-Math.PI/2,-Math.PI/2+Math.PI*2*(a.charge||0));c.stroke();}else if(s.index===5)warmthCharm(c,a.x,a.y-27,t,27);else if(s.index===4)waterNote(c,a.x,a.y-27,t,27);else prismGem(c,a.x,a.y-27,29,a.lit?'#5de7b9':target?'#d5d0ff':'#7777a8');c.font='bold 26px sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText(a.lit?'✓':s.index===4?'❄':s.index===5?'✦':s.index===6?'◇':String(a.id+1),a.x,a.y-65);
 }
 if(s.boss.echo&&visible(s.boss.echo)){const a=s.boss.echo;waterNote(c,a.x,a.y-26,t,30);c.lineWidth=4;circle(c,a.x,a.y,38+Math.sin(t*5)*7,null,'#bcffef');}
 guideTrail(c,s,g,route);
 for(const a of s.hazards){const spore=a.damage&&!a.ruin&&!a.star&&!a.thread&&!a.sun;c.save();c.fillStyle=spore?'#d478f66b':a.ruin?'#ed434370':'#ed61435c';c.strokeStyle=spore?'#f3c8ff':a.ruin?'#fff0b8':'#ffba80';c.lineWidth=3;c.setLineDash([9,6]);if(a.kind==='circle'){c.beginPath();c.arc(a.x,a.y,a.r,0,7);c.fill();c.stroke();}else{c.translate(a.x,a.y);c.rotate(Math.atan2(a.dy,a.dx));c.fillRect(0,-a.r,a.len,a.r*2);c.strokeRect(0,-a.r,a.len,a.r*2);if(a.water||a.prism||a.ember||a.frost||a.ruin||a.star||a.thread||a.sun){c.setLineDash([18,10]);c.strokeStyle=a.ruin||a.star||a.thread||a.sun?'#ffe7a1':a.frost?'#d9f9ff':a.ember?'#ffe4a2':a.prism?'#ead9ff':'#baf6ff';c.lineWidth=4;c.beginPath();c.moveTo(0,0);c.lineTo(a.len,0);c.stroke();}}c.restore();}
 if(s.index===7)skyLife(c,s.map,camera,t,{w:W,h:H});
 if(s.index===6){wading(c,s.map,h,t);if(s.partner&&visible(s.partner))wading(c,s.map,s.partner,t);}
 const objects=[...merchants(s).filter(visible).map(a=>({y:a.y,draw:()=>potionMerchant(c,a,t)})),...s.foes.filter(e=>e.hp>0&&visible(e)).map(e=>({y:e.y,draw:()=>actor(c,e,s)})),...(s.index===9&&Math.abs(HEART_TREE.x-h.x)<1100&&Math.abs(HEART_TREE.y-300-h.y)<800?[{y:HEART_TREE.y+30,draw:()=>drawHeartTree(c,behindTree(h)||behindTree(s.partner))}]:[]),...(s.index===9?friendsNow(s).filter(visible).map(a=>({y:a.y,draw:()=>friend(c,a.chapter,a.x,a.y,t,a.awake)})):[]),...(s.map.doors||[]).filter(visible).map(d=>({y:d.y+d.h/2,draw:()=>mazeDoor(c,d,s,t)})),...(dolls||[]).map(a=>({y:a.y,draw:()=>{oval(c,a.x,a.y+3,46,15,'#050c1770');weaver(c,{...a,moving:s.boss.weavePhase===2},Math.abs(Math.sin(t*3+a.id*1.7))*4,t,!a.real);}})),...(s.phase==='boss'&&!dolls&&visible(s.boss)?[{y:s.boss.y,draw:()=>actor(c,s.boss,s,true)}]:[]),{y:h.y,draw:()=>{drawHeroMotion(c,h,t,P()?.wear);
 }},...(s.partner&&visible(s.partner)?[{y:s.partner.y,draw:()=>{c.save();if(s.partner.hp<=0)c.globalAlpha=.45;drawHeroMotion(c,s.partner,t,twinWear());c.restore();bar(c,s.partner.x,s.partner.y-110,70,8,s.partner.hp/s.partner.maxHp,'#76bfff');}}]:[])];objects.sort((a,b)=>a.y-b.y).forEach(a=>a.draw());
 for(const a of s.bolts){c.save();c.translate(a.x,a.y-28);c.rotate(Math.atan2(a.vy,a.vx));c.shadowBlur=12;c.shadowColor=a.kind==='arrow'?'#ffe080':'#a3eaff';c.strokeStyle=c.shadowColor;c.lineWidth=a.kind==='arrow'?5:9;c.beginPath();c.moveTo(-19,0);c.lineTo(10,0);c.stroke();if(a.kind==='arrow'){c.fillStyle='#fff4ce';c.beginPath();c.moveTo(15,0);c.lineTo(4,-5);c.lineTo(4,5);c.closePath();c.fill();}else{oval(c,9,0,8,8,'#d4f5ff');}c.restore();}
 for(const h of [s.hero,s.partner])if(h&&h.carry!=null&&s.boss.shielded&&visible(h))(s.index===9?sunSeal:starSeed)(c,h.x,h.y-132,t,20);
 for(const a of s.fx)if(visible(a))drawCombatFx(c,a);
 // Trial counter under the camp centre: above everyone, clear of the merchant.
 for(const a of s.stones){if(a.taken||!visible(a))continue;c.fillStyle='#182b30dd';c.beginPath();c.roundRect(a.x-36,a.y+92,72,27,9);c.fill();c.font='bold 19px sans-serif';c.textAlign='center';c.fillStyle='#fff0c1';c.fillText((s.expedition.camps[a.id].done+1)+'/5',a.x,a.y+112);}
 c.restore();
 // Compass marker only when an objective lies beyond the current view. No automatic movement.
 const a=g?(route.find(p=>Math.hypot(p.x-s.hero.x,p.y-s.hero.y)>45)||null):nextObjective(s);if(a){const dx=a.x-camera.x-W/2,dy=a.y-camera.y-H/2;const x=a.x-camera.x,y=a.y-camera.y;if(x<95||x>W-95||y<112||y>H-130){const v=Math.max(Math.abs(dx)/(W/2-105),Math.abs(dy)/(H/2-130),1),px=W/2+dx/v,py=H/2+dy/v,angle=Math.atan2(dy,dx);c.save();c.translate(px,py);circle(c,0,0,21,'#18333cd9','#f7d998');c.rotate(angle);c.fillStyle='#ffe6a6';c.beginPath();c.moveTo(13,0);c.lineTo(-8,-8);c.lineTo(-5,0);c.lineTo(-8,8);c.closePath();c.fill();c.restore();}}
}

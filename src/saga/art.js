import {W,H} from './engine.js';
import {loadWorld2Art,sprite,tile,artRevision} from '../render-2d/world2-art.js';
import {loadSprites,SPRITES} from '../render-2d/sprites.js';
const props={grove:['oak','flowers','spruce'],mushroom:['mushrooms','flowers','moon-tree'],river:['bridge','rocks','oak'],crystal:['crystals','rocks','crystals'],ember:['rocks','crystals','spruce'],frost:['pines','rocks','crystals'],ruins:['ruin','rocks','oak'],sky:['moon-tree','flowers','bridge'],shadow:['spruce','mushrooms','moon-tree'],heart:['heart','crystals','ruin']};
const oval=(c,x,y,rx,ry,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();};
const diamond=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.65,y);c.lineTo(x,y+r);c.lineTo(x-r*.65,y);c.closePath();c.fill();};
function line(c,points,width,col){c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
let bg=null,last='';
export function prepareArt(){loadWorld2Art();loadSprites();}
function backdrop(s){
 const key=s.index+':'+artRevision();if(last===key)return bg;
 last=key;bg=document.createElement('canvas');bg.width=W;bg.height=H;const c=bg.getContext('2d'),[base,mid,light]=s.chapter.colors,pr=props[s.chapter.theme];
 c.fillStyle=base;c.fillRect(0,0,W,H);
 const tex=tile(c,'grass');if(tex){c.globalAlpha=.35;c.fillStyle=tex;c.fillRect(0,0,W,H);c.globalAlpha=1;c.fillStyle=base+'88';c.fillRect(0,0,W,H);}
 const edge=c.createRadialGradient(W*.5,H*.5,80,W*.5,H*.5,750);edge.addColorStop(0,mid+'65');edge.addColorStop(1,'#08172bc9');c.fillStyle=edge;c.fillRect(0,0,W,H);
 // The terrain silhouette and paths differ for each chapter; obstacles match collision geometry.
 if(s.chapter.theme==='river'){line(c,[[480,-20],[510,135],[460,310],[525,485],[485,740]],125,'#236d9d');line(c,[[890,-20],[860,130],[920,330],[855,580],[900,740]],100,'#226f9c');for(const [x,y] of [[470,195],[520,420],[870,190],[895,450]]){c.fillStyle='#bd9568';c.fillRect(x-64,y-26,128,52);for(let j=-60;j<65;j+=14){c.strokeStyle='#805e3d';c.beginPath();c.moveTo(x+j,y-26);c.lineTo(x+j,y+26);c.stroke();}}}
 else if(s.chapter.theme==='crystal'||s.chapter.theme==='ruins'){for(let x=100;x<1230;x+=94){for(let y=135;y<620;y+=75){c.strokeStyle=light+'15';c.strokeRect(x,y,92,73);}}}
 else if(s.chapter.theme==='ember'){line(c,[[310,0],[360,180],[320,330],[385,540],[420,720]],38,'#f7a24a77');line(c,[[910,0],[960,240],[920,380],[970,700]],32,'#e9964777');}
 else if(s.chapter.theme==='sky'||s.chapter.theme==='frost'){for(let i=0;i<8;i++)oval(c,100+i*160,100+(i%3)*190,70,28,'#e6f6fc24');}
 const route=[[105,340],...s.chapter.stones,[1160,340]];line(c,route,76,base+'e0');line(c,route,57,mid+'b0');line(c,route,3,light+'66');
 // Original painted environment sprites frame the arena.
 for(let i=0;i<13;i++){const x=40+i*100;const prop=pr[(i+s.index)%pr.length];sprite(c,'scenery',prop,x,111+(i%2)*21,100+(i%3)*18);sprite(c,'scenery',pr[(i+1)%pr.length],x+22,H-8-(i%2)*18,80+(i%3)*15);}
 for(const [x,y,w,h] of s.chapter.blocks){oval(c,x,y+8,w*.62,h*.6,'#101b2866');if(!sprite(c,'scenery',pr[s.chapter.blocks.indexOf(s.chapter.blocks.find(a=>a[0]===x))%pr.length],x,y+h*.48,Math.max(95,h+46)))oval(c,x,y,w*.5,h*.5,mid);}
 c.strokeStyle=light+'4a';c.lineWidth=3;c.beginPath();c.ellipse(1150,340,85,82,0,0,Math.PI*2);c.stroke();
 for(let i=0;i<36;i++){const x=48+(i*149+s.index*47)%1184,y=128+(i*91+s.index*22)%470;oval(c,x,y,2+(i%3),1.4,light+'6a');}
 return bg;
}
function bar(c,x,y,w,h,p,col){c.fillStyle='#111b26e6';c.fillRect(x-w/2,y,w,h);c.fillStyle=col;c.fillRect(x-w/2+2,y+2,Math.max(0,(w-4)*p),h-4);}
function actor(c,e,s,boss=false){const t=s.time,bob=Math.sin(t*(boss?2.7:5)+e.x*.02)*3,size=boss?148:68,col=s.chapter.colors[2];oval(c,e.x,e.y+3,size*.31,size*.095,'#050c1770');
 if(boss){oval(c,e.x,e.y,72,25,col+'35');c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.ellipse(e.x,e.y,78,29,0,0,7);c.stroke();c.save();c.filter=['none','hue-rotate(20deg)','hue-rotate(120deg)','hue-rotate(185deg)','hue-rotate(300deg)','hue-rotate(160deg)','sepia(.55)','hue-rotate(70deg)','brightness(.72)','hue-rotate(330deg)'][s.index];sprite(c,'monsters',s.chapter.monster,e.x,e.y-bob,size);c.restore();
  // The ten guardians have their own rune/crown motifs and aura.
  for(let j=0;j<3+s.index%3;j++){const a=t*.5+j*Math.PI*2/(3+s.index%3);diamond(c,e.x+Math.cos(a)*68,e.y-77+Math.sin(a)*25,6+s.index%3,col);}
 }else if(!sprite(c,'monsters',s.chapter.monster,e.x,e.y-bob,size))oval(c,e.x,e.y-25,22,30,col);
 bar(c,e.x,e.y-size-9,boss?125:56,boss?10:7,e.hp/e.max,boss?'#ffb259':'#a3dc83');
}
export function drawRun(c,s){
 c.drawImage(backdrop(s),0,0);const h=s.hero,t=s.time,col=s.chapter.colors[2];
 for(const a of s.stones){if(a.taken)continue;const g=c.createRadialGradient(a.x,a.y-18,4,a.x,a.y-18,64);g.addColorStop(0,col+'aa');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(a.x-65,a.y-83,130,130);oval(c,a.x,a.y,24,10,'#eef3c750');diamond(c,a.x,a.y-25+Math.sin(t*3)*5,24,col);diamond(c,a.x-3,a.y-27+Math.sin(t*3)*5,11,'#fff9db');}
 for(const a of s.hazards){c.save();c.fillStyle='#ed61435c';c.strokeStyle='#ffba80';c.lineWidth=3;c.setLineDash([9,6]);if(a.kind==='circle'){c.beginPath();c.arc(a.x,a.y,a.r,0,7);c.fill();c.stroke();}else{c.translate(a.x,a.y);c.rotate(Math.atan2(a.dy,a.dx));c.fillRect(0,-a.r,a.len,a.r*2);c.strokeRect(0,-a.r,a.len,a.r*2);}c.restore();}
 const objects=[...s.foes.filter(e=>e.hp>0).map(e=>({y:e.y,draw:()=>actor(c,e,s)})),...(s.phase==='boss'?[{y:s.boss.y,draw:()=>actor(c,s.boss,s,true)}]:[]),{y:h.y,draw:()=>{
  const bob=h.move?Math.sin(t*17)*4:Math.sin(t*3)*1.2;oval(c,h.x,h.y+4,30,10,'#02090d77');const img=SPRITES[h.char]?.[h.dir==='side'?(h.face<0?'sideL':'sideR'):h.dir]||SPRITES[h.char]?.front;
  c.save();if(h.inv>0)c.globalAlpha=.72+Math.abs(Math.sin(t*13))*.28;if(img){const height=105,w=height*img.width/img.height;c.drawImage(img,h.x-w/2,h.y-height-bob,w,height);}else oval(c,h.x,h.y-29,24,30,'#dce8f2');c.restore();if(h.shield>0){c.strokeStyle='#a0ebffbb';c.lineWidth=3;c.beginPath();c.arc(h.x,h.y-43,48,0,7);c.stroke();}
 }}];objects.sort((a,b)=>a.y-b.y).forEach(a=>a.draw());
 for(const a of s.bolts){c.save();c.translate(a.x,a.y-28);c.rotate(Math.atan2(a.vy,a.vx));c.shadowBlur=12;c.shadowColor=a.kind==='arrow'?'#ffe080':'#a3eaff';c.strokeStyle=c.shadowColor;c.lineWidth=a.kind==='arrow'?5:9;c.beginPath();c.moveTo(-19,0);c.lineTo(10,0);c.stroke();c.restore();}
 for(const a of s.fx){const p=a.t/a.max;const colors={strike:'#fff3bb',clear:'#bcffd8',slash:'#ffdf9e',frost:'#a5eaff',heal:'#8affbe',hurt:'#ff8069',ultimate:'#ffd470'};c.save();c.globalAlpha=p;c.strokeStyle=colors[a.kind]||'#fff';c.lineWidth=a.kind==='ultimate'?9:4;c.beginPath();c.ellipse(a.x,a.y-15,a.r*(1-p*.5),a.r*(1-p*.5)*.62,0,a.kind==='slash'?-.7:0,a.kind==='slash'?4:7);c.stroke();c.restore();}
}

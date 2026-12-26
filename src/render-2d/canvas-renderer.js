// 2D Canvas renderer: V1's drawing code, unchanged in look. Kept behind the renderer switch until Gate 5.
// Interface: initCanvas(el), resize(), draw(), drawPortrait(), screenToWorld(x, y), plus drawHero/drawMon for previews.
import { G, P, burst } from '../app/game-state.js';
import { $, clamp, shade } from '../app/util.js';
import { t } from '../i18n/index.js';
import { SMITH, HOUSES, COVE, FPIER, FBOAT, FDOCK } from '../world/map.js';
import { drawIsland, disposeIsland, drawIslandMon, IMON_KINDS, drawGemDrop } from './island-2d.js';
import { boatOpen } from '../world/areas.js';
import { followers } from '../world/companions.js';
import { compColor } from '../combat/abilities.js';
import { W, H, TOWN, FIRE, SHOP, LAIR, OBEL, FOR, PATHS, rnd, pk, inTown, onPath, trees, stakes, menhirs, torches } from '../world/map.js';
import { RAR_COLORS } from '../combat/loot.js';
import { stageNeed } from '../combat/combat-rules.js';
import { SPRITES, spritesReady, loadSprites, dressed } from './sprites.js';
import { drawWorld2 } from './world2-2d.js';
import { drawHeroFrame } from './hero-animation.js';

// The other tablet's hero, when one is connected and playing (set by the net session).
const partnerShown = () => { const pt = G.partner; return pt && pt.p && (pt.a || 'forest') === 'forest' && performance.now() - pt.at < 3000 ? pt : null; };

export const HERO_H = 96;   // drawn height of a hero sprite in world units (ears included)
// Draws Luna, Mimi or Coco from their sprites, facing the way they walk (dir: front | front45 | back45 | back | side).
// Falls back to V1's drawn hero until the sprites have loaded.
// act (World 2 only): {} or { motion } plays the animated sheets once they have loaded.
export function drawHero(c,x,y,p,walk,face,s=1,dir='front',act=null){
  if(!spritesReady(p.char)) return drawHeroV1(c,x,y,p,walk,face,s);
  const v=dir==='side'?(face>0?'sideR':'sideL'):dir;
  const img=SPRITES[dressed(p.char,p.wear)][v];
  const ph=walk*11,bob=walk?Math.abs(Math.sin(ph))*3.5:Math.sin(G.T*2.2)*.8,sq=walk?1-Math.abs(Math.cos(ph))*.035:1;
  const h=HERO_H*s,w=img.width/img.height*h;
  c.save();c.translate(x,y);
  ell(c,0,0,20*s,6.5*s,'rgba(0,0,0,.5)');
  const wpn=p.eq&&p.eq.weapon;
  const wl=wpn?Math.max(1,wpn.lv|0):1;   // M4: an upgraded weapon glows brighter with each level
  if(wpn&&(wpn.r>0||wl>1)){c.globalCompositeOperation='lighter';const a=Math.min(255,0x55+(wl-1)*0x22).toString(16).padStart(2,'0');ell(c,0,-1,(26+wl*2)*s,(8+wl)*s,(wl>1?'#ffb040':RAR_COLORS[wpn.r])+a);c.globalCompositeOperation='source-over'}
  if(act&&drawHeroFrame(c,{char:p.char,wear:p.wear,dir,face,hp:1,move:!!walk,motion:act.motion||null},0,2*s,h,G.T)){c.restore();return}
  const mirror=(dir==='front45'||dir==='back45')&&face<0;
  c.translate(0,-bob*s);c.scale(mirror?-1:1,sq);
  c.drawImage(img,-w/2,-h+2*s,w,h);
  c.restore()}


export function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
export function circ(c,x,y,r,f){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=f;c.fill()}
export function ell(c,x,y,rx,ry,f){c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fillStyle=f;c.fill()}
export function rgrad(c,x,y,r,a,b,d){const g=c.createRadialGradient(x-r*.35,y-r*.45,r*.08,x,y,r);g.addColorStop(0,a);g.addColorStop(.5,b);g.addColorStop(1,d);return g}

let bgC=null;
function paintBg(){bgC=document.createElement('canvas');bgC.width=W;bgC.height=H;const c=bgC.getContext('2d');c.fillStyle='#46512a';c.fillRect(0,0,W,H);
  const pal=['#56622f','#3c4720','#5e6a35','#4d4a2c','#42502a','#5a5832','#3a3e22'];
  for(let i=0;i<1800;i++){c.globalAlpha=.3+rnd()*.35;ell(c,rnd()*W,rnd()*H,10+rnd()*55,6+rnd()*28,pk(pal))}
  for(let i=0;i<110;i++){c.globalAlpha=.35;ell(c,rnd()*W,rnd()*H,30+rnd()*90,15+rnd()*40,pk(['#6a5838','#5a4a2e']))}
  c.globalAlpha=.65;c.lineWidth=1.3;for(let i=0;i<11000;i++){const x=rnd()*W,y=rnd()*H;c.strokeStyle=rnd()<.5?'#2c3616':'#6e7a3a';c.beginPath();c.moveTo(x,y);c.lineTo(x+(rnd()-.5)*4,y-3-rnd()*5);c.stroke()}
  c.globalAlpha=1;
  const fg=c.createRadialGradient(FOR.x,FOR.y,60,FOR.x,FOR.y,FOR.rx+80);fg.addColorStop(0,'rgba(8,16,10,.6)');fg.addColorStop(1,'rgba(8,16,10,0)');c.fillStyle=fg;c.fillRect(0,0,W,H);
  c.lineCap='round';c.lineJoin='round';
  for(const[w,col]of[[74,'#3a2e1c'],[60,'#5e4c32'],[42,'#73603f']])for(const pl of PATHS){c.beginPath();pl.forEach((pt,i)=>i?c.lineTo(pt[0],pt[1]):c.moveTo(pt[0],pt[1]));c.lineWidth=w;c.strokeStyle=col;c.stroke()}
  for(const pl of PATHS)for(let i=1;i<pl.length;i++){const[a,b]=[pl[i-1],pl[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let d=0;d<L;d+=9){const t=d/L,x=a[0]+(b[0]-a[0])*t+(rnd()-.5)*50,y=a[1]+(b[1]-a[1])*t+(rnd()-.5)*50;c.globalAlpha=.55;ell(c,x,y,2+rnd()*4,1.5+rnd()*2.5,pk(['#8a8274','#6a6458','#9a9080']))}}
  c.globalAlpha=1;
  c.save();c.beginPath();c.arc(TOWN.x,TOWN.y,TOWN.r+4,0,7);c.clip();c.fillStyle='#2e2a24';c.fillRect(TOWN.x-TOWN.r-10,TOWN.y-TOWN.r-10,TOWN.r*2+20,TOWN.r*2+20);
  for(let y=TOWN.y-TOWN.r,row=0;y<TOWN.y+TOWN.r;y+=26,row++)for(let x=TOWN.x-TOWN.r-(row%2)*13;x<TOWN.x+TOWN.r;x+=26){rr(c,x+1+rnd()*2,y+1+rnd()*2,22+rnd()*3,21+rnd()*3,4);const g=c.createLinearGradient(x,y,x+24,y+24);const base=pk(['#6e695c','#77715f','#645f52','#7f7866']);g.addColorStop(0,base);g.addColorStop(1,'#4a463c');c.fillStyle=g;c.fill()}
  const tg=c.createRadialGradient(TOWN.x,TOWN.y,TOWN.r*.5,TOWN.x,TOWN.y,TOWN.r+4);tg.addColorStop(0,'rgba(0,0,0,0)');tg.addColorStop(1,'rgba(0,0,0,.45)');c.fillStyle=tg;c.fillRect(0,0,W,H);c.restore();
  const lg=c.createRadialGradient(LAIR.x,LAIR.y,10,LAIR.x,LAIR.y,190);lg.addColorStop(0,'#1e0e0a');lg.addColorStop(.7,'rgba(36,16,10,.75)');lg.addColorStop(1,'rgba(36,16,10,0)');c.fillStyle=lg;c.fillRect(LAIR.x-200,LAIR.y-200,400,400);
  c.strokeStyle='rgba(190,40,18,.6)';c.lineWidth=4;c.beginPath();c.ellipse(LAIR.x,LAIR.y,105,76,0,0,7);c.stroke();c.lineWidth=2;c.beginPath();c.ellipse(LAIR.x,LAIR.y,88,63,0,0,7);c.stroke();
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;c.fillStyle='rgba(220,60,30,.6)';c.font='bold 14px Georgia,serif';c.textAlign='center';c.fillText('ᚱᚢᚾᛖᛋᚦᚨ'[i%7],LAIR.x+Math.cos(a)*96,LAIR.y+Math.sin(a)*70+5)}
  for(let i=0;i<80;i++){const x=rnd()*W,y=rnd()*H;if(inTown(x,y,40)||onPath(x,y))continue;const r=5+rnd()*12;ell(c,x+3,y+3,r,r*.6,'rgba(0,0,0,.4)');c.beginPath();c.ellipse(x,y,r,r*.7,0,0,7);c.fillStyle=rgrad(c,x,y,r,'#a59e8e','#6e685c','#38342c');c.fill()}
  paintCove(c);
}
// Island step I1: the sea cove with the pier on the forest's west edge (drawn without rnd()).
function paintCove(c){const{x,y,rx,ry}=COVE;ell(c,x,y,rx+26,ry+24,'#8a7a52');ell(c,x,y,rx+12,ry+10,'#2a5a6a');
  const g=c.createRadialGradient(x,y,10,x,y,rx);g.addColorStop(0,'#1e6a8a');g.addColorStop(1,'#184858');c.fillStyle=g;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();
  c.strokeStyle='rgba(180,230,255,.25)';c.lineWidth=2;for(const[wx,wy]of[[20,690],[60,800],[10,850],[80,700]]){c.beginPath();c.moveTo(wx,wy);c.quadraticCurveTo(wx+10,wy-4,wx+20,wy);c.stroke()}
  const L=Math.hypot(FPIER.x1-FPIER.x0,FPIER.y1-FPIER.y0),a=Math.atan2(FPIER.y1-FPIER.y0,FPIER.x1-FPIER.x0);c.save();c.translate(FPIER.x0,FPIER.y0);c.rotate(a);
  c.fillStyle='rgba(0,0,0,.35)';c.fillRect(4,-FPIER.hw+6,L,FPIER.hw*2);for(let d=0;d<L;d+=12){c.fillStyle=(d/12)%2?'#6a4a2a':'#7a5632';c.fillRect(d,-FPIER.hw,11,FPIER.hw*2)}
  c.fillStyle='#3a2414';c.fillRect(0,-FPIER.hw-4,L,5);c.fillRect(0,FPIER.hw-1,L,5);c.restore()}
function drawBoatF(c){const{x,y}=FBOAT,b=Math.sin(G.T*1.8)*2.5;ell(c,x,y+14,46,9,'rgba(0,0,0,.4)');c.save();c.translate(x,y+b);
  c.beginPath();c.moveTo(-46,-5);c.lineTo(46,-5);c.lineTo(34,13);c.lineTo(-34,13);c.closePath();c.fillStyle='#6a4420';c.fill();c.strokeStyle='#1e1008';c.lineWidth=2;c.stroke();
  c.fillStyle='#3a2414';c.fillRect(-2,-74,5,70);c.beginPath();c.moveTo(4,-70);c.lineTo(40,-12);c.lineTo(4,-12);c.closePath();c.fillStyle='#e8dcc0';c.fill();c.strokeStyle='#8a7a52';c.stroke();
  c.beginPath();c.moveTo(3,-80);c.lineTo(20,-75);c.lineTo(3,-70);c.closePath();c.fillStyle='#8a5ac8';c.fill();c.restore()}

function treeSprite(dark){const t=document.createElement('canvas');t.width=130;t.height=160;const c=t.getContext('2d');
  const g=c.createLinearGradient(56,0,76,0);g.addColorStop(0,'#5a3c22');g.addColorStop(1,'#1e1208');c.fillStyle=g;c.beginPath();c.moveTo(56,154);c.lineTo(60,92);c.lineTo(71,92);c.lineTo(76,154);c.closePath();c.fill();
  const pal=dark?['#0e1a10','#17291a','#223c25','#2f5032']:['#182c12','#25401a','#365a26','#4c7434'];
  for(const[x,y,r]of[[40,84,28],[92,82,28],[65,72,40],[48,58,26],[84,54,24],[63,40,28]]){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=rgrad(c,x,y,r,pal[3],pal[1],pal[0]);c.fill()}
  for(let i=0;i<90;i++){const a=rnd()*6.28,d=rnd()*46,x=65+Math.cos(a)*d,y=62+Math.sin(a)*d*.8;c.globalAlpha=.65;circ(c,x,y,2.5+rnd()*4,pal[(rnd()*4)|0])}
  c.globalAlpha=.35;const hg=c.createLinearGradient(20,20,110,110);hg.addColorStop(0,'rgba(255,240,180,.0)');hg.addColorStop(1,'rgba(0,0,0,.9)');c.fillStyle=hg;c.globalCompositeOperation='source-atop';c.fillRect(0,0,130,160);
  return t}
let TS=[];

function drawHeroV1(c,x,y,p,walk,face,s=1){c.save();c.translate(x,y);c.scale(face*s,s);
  const ph=walk*11,b=walk?Math.abs(Math.sin(ph))*2.5:0,lg=walk?Math.sin(ph)*5:0;
  ell(c,0,0,18,6,'rgba(0,0,0,.5)');
  c.fillStyle='#2a1e14';rr(c,-9+lg*.5,-16,7,16,2);c.fill();rr(c,2-lg*.5,-16,7,16,2);c.fill();
  c.translate(0,-b);c.lineWidth=1.5;c.strokeStyle='#0a0604';
  let g=c.createLinearGradient(-20,-42,4,-6);g.addColorStop(0,shade(p.color,.2));g.addColorStop(1,shade(p.color,-.6));
  c.fillStyle=g;c.beginPath();c.moveTo(-8,-42);c.quadraticCurveTo(-23,-24,-22,-5);c.lineTo(4,-10);c.closePath();c.fill();c.stroke();
  const ar=p.eq.armor,acol=ar?RAR_COLORS[ar.r]:'#7a5a3a';g=c.createLinearGradient(-12,-40,12,-12);g.addColorStop(0,shade(acol,.3));g.addColorStop(.45,acol);g.addColorStop(1,shade(acol,-.6));
  rr(c,-12,-40,24,27,7);c.fillStyle=g;c.fill();c.stroke();
  if(ar){c.strokeStyle=shade(acol,-.65);c.beginPath();c.moveTo(-7,-34);c.lineTo(7,-34);c.moveTo(-7,-28);c.lineTo(7,-28);c.stroke();c.strokeStyle='#0a0604'}
  c.fillStyle='#3a2616';c.fillRect(-12,-21,24,4);c.fillStyle='#c9a356';c.fillRect(-2,-21,4,4);
  const sh=p.eq.shield;if(sh){const sc=RAR_COLORS[sh.r];c.beginPath();c.moveTo(-14,-39);c.lineTo(-3,-35);c.lineTo(-3,-24);c.quadraticCurveTo(-5,-13,-14,-9);c.quadraticCurveTo(-23,-13,-25,-24);c.lineTo(-25,-35);c.closePath();g=c.createLinearGradient(-25,-39,-3,-9);g.addColorStop(0,shade(sc,.35));g.addColorStop(1,shade(sc,-.55));c.fillStyle=g;c.fill();c.stroke();circ(c,-14,-25,3,'#c9a356')}
  c.beginPath();c.arc(0,-52,12.5,0,7);c.fillStyle=rgrad(c,0,-52,13,'#ffe0c0','#e0a878','#8a5a38');c.fill();c.stroke();
  const hm=p.eq.helm;if(hm){const hc=RAR_COLORS[hm.r];c.beginPath();c.arc(0,-54,14.5,Math.PI,0);c.lineTo(14.5,-50);c.lineTo(-14.5,-50);c.closePath();g=c.createLinearGradient(-14,-68,14,-50);g.addColorStop(0,shade(hc,.45));g.addColorStop(1,shade(hc,-.55));c.fillStyle=g;c.fill();c.stroke();c.fillStyle='#0a0604';c.fillRect(2,-53,9,2.5);c.beginPath();c.moveTo(0,-68);c.quadraticCurveTo(-12,-78,-16,-64);c.strokeStyle=p.color;c.lineWidth=4;c.stroke();c.lineWidth=1.5;c.strokeStyle='#0a0604'}
  else{c.beginPath();c.arc(0,-54,13,Math.PI,0);c.closePath();c.fillStyle='#3a2414';c.fill();c.beginPath();c.moveTo(-13,-54);c.quadraticCurveTo(-16,-44,-11,-42);c.lineTo(-9,-52);c.fill()}
  circ(c,6,-50,2,'#120a06');circ(c,0,-50,2,'#120a06');
  const w=p.eq.weapon,wc=w?RAR_COLORS[w.r]:'#a8a8a0';c.save();c.translate(13,-27);c.rotate(.5);
  g=c.createLinearGradient(-3,0,3,0);g.addColorStop(0,'#ffffff');g.addColorStop(.5,wc);g.addColorStop(1,shade(wc,-.55));c.fillStyle=g;c.beginPath();c.moveTo(-3,-4);c.lineTo(-3,-30);c.lineTo(0,-35);c.lineTo(3,-30);c.lineTo(3,-4);c.closePath();c.fill();c.stroke();
  c.fillStyle='#8a6a2a';c.fillRect(-8,-6,16,4);c.fillStyle='#3a2616';c.fillRect(-2,-2,4,9);c.restore();
  c.restore()}
function crown(c,y){const g=c.createLinearGradient(0,y-14,0,y);g.addColorStop(0,'#fff2a0');g.addColorStop(1,'#a8740a');c.beginPath();c.moveTo(-12,y);c.lineTo(-13,y-12);c.lineTo(-6,y-6);c.lineTo(0,y-15);c.lineTo(6,y-6);c.lineTo(13,y-12);c.lineTo(12,y);c.closePath();c.fillStyle=g;c.fill();c.stroke();circ(c,0,y-4,2.5,'#e0302a')}
function eyes(c,x,y,g,r,glow){if(glow){c.shadowColor=glow;c.shadowBlur=8}circ(c,x-g,y,r,glow?'#ffe9a0':'#fff');circ(c,x+g,y,r,glow?'#ffe9a0':'#fff');c.shadowBlur=0;circ(c,x-g+1,y+1,r*.5,'#120a06');circ(c,x+g+1,y+1,r*.5,'#120a06')}
export function drawMon(c,m,x,y,s=1){if(IMON_KINDS.includes(m.k))return drawIslandMon(c,m,x,y,s);const t=m.ph;c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=1.6;c.strokeStyle='#0a0604';
  ell(c,0,0,22,7,'rgba(0,0,0,.5)');const glow=m.boss?'#ff4a1a':null;
  if(m.k==='slime'){const q=Math.sin(t*5)*3;c.beginPath();c.moveTo(-25-q,0);c.quadraticCurveTo(-27-q,-36+q,0,-37+q);c.quadraticCurveTo(27+q,-36+q,25+q,0);c.closePath();c.fillStyle=rgrad(c,0,-18+q,30,'#c8ffa0','#3fae30','#0e3a0a');c.globalAlpha=.94;c.fill();c.globalAlpha=1;c.stroke();ell(c,-9,-27+q,6,3.5,'rgba(255,255,255,.55)');eyes(c,2,-16+q,8,5,glow);c.beginPath();c.arc(2,-8+q,4,0,Math.PI);c.stroke();if(m.boss)crown(c,-36+q)}
  else if(m.k==='mush'){const b=Math.abs(Math.sin(t*5))*3;c.translate(0,-b);rr(c,-11,-25,22,25,7);let g=c.createLinearGradient(-11,0,11,0);g.addColorStop(0,'#f2e2c2');g.addColorStop(1,'#8a7458');c.fillStyle=g;c.fill();c.stroke();c.beginPath();c.ellipse(0,-25,27,20,0,Math.PI,0);c.closePath();c.fillStyle=rgrad(c,0,-34,28,'#ff8a6a','#b8281a','#4a0806');c.fill();c.stroke();circ(c,-10,-34,4,'#f2ead8');circ(c,7,-39,5,'#f2ead8');circ(c,16,-29,3,'#f2ead8');eyes(c,0,-14,5,3.5,glow);if(m.boss)crown(c,-44)}
  else if(m.k==='bat'){const h=-34+Math.sin(t*4)*4,f=Math.sin(t*16)*10;const wing=sg=>{c.beginPath();c.moveTo(8*sg,h);c.lineTo(36*sg,h-12+f);c.lineTo(28*sg,h+4);c.lineTo(19*sg,h+2+f*.3);c.lineTo(10*sg,h+8);c.closePath();c.fillStyle=c.createLinearGradient(0,h-12,0,h+8);c.fillStyle='#4a2a72';c.fill();c.stroke()};wing(-1);wing(1);c.beginPath();c.arc(0,h,13,0,7);c.fillStyle=rgrad(c,0,h,14,'#c49af0','#6a3aa8','#241040');c.fill();c.stroke();c.beginPath();c.moveTo(-9,h-9);c.lineTo(-6,h-21);c.lineTo(-2,h-11);c.moveTo(9,h-9);c.lineTo(6,h-21);c.lineTo(2,h-11);c.fillStyle='#4a2a72';c.fill();c.stroke();eyes(c,0,h-2,5,3.5,glow||'#ff6a3a');c.fillStyle='#fff';c.fillRect(-4,h+6,2.5,4);c.fillRect(1.5,h+6,2.5,4);if(m.boss)crown(c,h-16)}
  else if(m.k==='demon')drawDemon(c,t,glow);
  else{const h=Math.sin(t*3)*5;c.shadowColor='#9fd0ff';c.shadowBlur=16;c.globalAlpha=.9;c.beginPath();c.arc(0,-40+h,17,Math.PI,0);c.lineTo(17,-14+h);for(let i=0;i<4;i++){const x0=17-i*8.5;c.quadraticCurveTo(x0-4.25,-6+h+Math.sin(t*6+i)*3,x0-8.5,-14+h)}c.closePath();const g=c.createLinearGradient(0,-58+h,0,-8+h);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#7a9ac8');c.fillStyle=g;c.fill();c.shadowBlur=0;c.globalAlpha=1;c.stroke();ell(c,-6,-39+h,3,5,'#120a06');ell(c,6,-39+h,3,5,'#120a06');circ(c,-11,-31+h,3,'rgba(255,150,180,.6)');circ(c,11,-31+h,3,'rgba(255,150,180,.6)');if(m.boss)crown(c,-56+h)}
  if(m.flash>0){c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,m.flash*3);ell(c,0,-22,26,26,'rgba(255,240,200,.6)');c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  c.restore()}
function drawTree(c,t){ell(c,t.x+12*t.s,t.y+2,36*t.s,11*t.s,'rgba(0,0,0,.45)');c.drawImage(TS[t.v],t.x-65*t.s,t.y-154*t.s,130*t.s,160*t.s)}
function drawStake(c,s){ell(c,s.x+4,s.y+2,9,4,'rgba(0,0,0,.45)');const g=c.createLinearGradient(s.x-6,0,s.x+6,0);g.addColorStop(0,'#7a5a36');g.addColorStop(1,'#2a1a0c');c.fillStyle=g;c.beginPath();c.moveTo(s.x-6,s.y);c.lineTo(s.x-6,s.y-s.h);c.lineTo(s.x,s.y-s.h-9);c.lineTo(s.x+6,s.y-s.h);c.lineTo(s.x+6,s.y);c.closePath();c.fill();c.strokeStyle='#0a0604';c.lineWidth=1;c.stroke();c.fillStyle='#4a3420';c.fillRect(s.x-6,s.y-s.h*.6,12,3)}
function drawMenhir(c,m){ell(c,m.x+6,m.y+2,15,5,'rgba(0,0,0,.5)');rr(c,m.x-11,m.y-m.h,22,m.h,8);const g=c.createLinearGradient(m.x-11,0,m.x+11,0);g.addColorStop(0,'#8a847a');g.addColorStop(1,'#2e2a26');c.fillStyle=g;c.fill();c.strokeStyle='#0a0604';c.lineWidth=1.2;c.stroke();if(G.mons.some(x=>x.boss)){c.fillStyle=`rgba(255,${60+Math.sin(G.T*3)*30|0},30,.8)`;c.font='bold 12px Georgia,serif';c.textAlign='center';c.fillText('ᛟ',m.x,m.y-m.h*.5)}}
export function obelState(){const p=P();return p.seal?'done':p.skills>=stageNeed(p)?'ready':'locked'}
function drawObel(c){const{x,y}=OBEL,st=obelState();ell(c,x+8,y+3,22,7,'rgba(0,0,0,.55)');c.beginPath();c.moveTo(x-15,y);c.lineTo(x-10,y-70);c.lineTo(x,y-84);c.lineTo(x+10,y-70);c.lineTo(x+15,y);c.closePath();const g=c.createLinearGradient(x-15,0,x+15,0);g.addColorStop(0,'#5a5a66');g.addColorStop(1,'#16161c');c.fillStyle=g;c.fill();c.strokeStyle='#05050a';c.lineWidth=1.5;c.stroke();
  const col=st==='ready'?`rgba(120,190,255,${.7+Math.sin(G.T*4)*.3})`:st==='done'?'rgba(150,255,150,.8)':'rgba(120,110,130,.6)';c.fillStyle=col;c.font='bold 13px Georgia,serif';c.textAlign='center';['ᛉ','ᛟ','ᚨ','ᛞ'].forEach((r,i)=>c.fillText(r,x,y-58+i*14))}
function flame(c,x,y,s){for(const[col,w,h,o]of[['#c8300a',9,22,0],['#ff7a1a',7,17,1],['#ffd060',4,11,2]]){const f=Math.sin(G.T*14+o*2+x)*2;c.beginPath();c.moveTo(x-w*s,y);c.quadraticCurveTo(x-w*s,y-h*.6*s,x+f*s,y-(h+f)*s);c.quadraticCurveTo(x+w*s,y-h*.6*s,x+w*s,y);c.closePath();c.fillStyle=col;c.fill()}}
function drawTorch(c,t){ell(c,t.x+3,t.y+2,6,3,'rgba(0,0,0,.5)');c.fillStyle='#3a2616';c.fillRect(t.x-2.5,t.y-42,5,42);c.fillStyle='#5a4a3a';c.fillRect(t.x-6,t.y-46,12,6);flame(c,t.x,t.y-46,.8)}
function drawFire(c){const{x,y}=FIRE;for(let i=0;i<9;i++){const a=i/9*Math.PI*2;c.beginPath();c.ellipse(x+Math.cos(a)*24,y+Math.sin(a)*12,7,5,0,0,7);c.fillStyle=rgrad(c,x+Math.cos(a)*24,y+Math.sin(a)*12,7,'#a09a90','#5a5650','#2a2622');c.fill()}
  c.fillStyle='#3a2414';c.save();c.translate(x,y);c.rotate(.5);c.fillRect(-18,-3,36,6);c.rotate(-1);c.fillRect(-18,-3,36,6);c.restore();flame(c,x-6,y,1.1);flame(c,x+6,y,1);flame(c,x,y-2,1.5)}
function drawNPC(c,x,y){ell(c,x,y,12,4,'rgba(0,0,0,.5)');const g=c.createLinearGradient(x-12,0,x+12,0);g.addColorStop(0,'#6a3070');g.addColorStop(1,'#1e0a22');c.beginPath();c.moveTo(x-12,y);c.lineTo(x-9,y-34);c.quadraticCurveTo(x,y-52,x+9,y-34);c.lineTo(x+12,y);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle='#0a0604';c.lineWidth=1.2;c.stroke();circ(c,x+1,y-37,6.5,'#c89070');c.beginPath();c.arc(x,y-39,10,Math.PI*.95,Math.PI*2.05);c.lineTo(x+9,y-32);c.quadraticCurveTo(x,y-44,x-9,y-32);c.closePath();c.fillStyle='#3a1640';c.fill();circ(c,x+3,y-37,1.4,'#120a06')}
function drawShop(c){const{x,y}=SHOP;ell(c,x+8,y+54,84,16,'rgba(0,0,0,.5)');
  let g=c.createLinearGradient(x-60,0,x+60,0);g.addColorStop(0,'#6a5236');g.addColorStop(.5,'#8a7050');g.addColorStop(1,'#3a2a18');c.fillStyle=g;c.fillRect(x-58,y,116,54);
  for(let i=0;i<6;i++){c.beginPath();c.moveTo(x,y-58);c.lineTo(x-70+i*140/6,y+8);c.lineTo(x-70+(i+1)*140/6,y+8);c.closePath();c.fillStyle=i%2?'#8a7a5a':'#7a2216';c.fill()}
  g=c.createLinearGradient(x-70,0,x+70,0);g.addColorStop(0,'rgba(255,230,180,.15)');g.addColorStop(1,'rgba(0,0,0,.5)');c.beginPath();c.moveTo(x,y-58);c.lineTo(x-70,y+8);c.lineTo(x+70,y+8);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle='#0a0604';c.lineWidth=2;c.stroke();
  rr(c,x-17,y+16,34,38,12);c.fillStyle='#0a0604';c.fill();c.fillStyle='#3a2616';c.fillRect(x-60,y+4,5,50);c.fillRect(x+55,y+4,5,50);
  c.fillStyle='#3a2616';c.fillRect(x-2,y-72,4,16);rr(c,x-44,y-104,88,34,6);g=c.createLinearGradient(0,y-104,0,y-70);g.addColorStop(0,'#5a3e22');g.addColorStop(1,'#2a1a0c');c.fillStyle=g;c.fill();c.strokeStyle='#c9a356';c.lineWidth=2;c.stroke();
  c.fillStyle='#ecd38e';c.font='900 20px "Noto Serif CJK SC",Georgia,serif';c.textAlign='center';c.fillText(t('map.shop'),x,y-80);drawNPC(c,x+42,y+60)}

let cv=null,ctx=null,lightC=null,lc=null,cw=800,ch=500,dpr=1,scale=1,ro=null;
export function resize(){const r=cv.getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);cw=r.width||800;ch=r.height||500;cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr);lightC.width=cv.width;lightC.height=cv.height;scale=cw<640?cw/520:cw/880}
const DARK={dark:.62,mid:.45,bright:.18};
function label(c,txt,x,y,col,size=14){c.font=`800 ${size}px system-ui,"PingFang SC",sans-serif`;c.textAlign='center';c.lineWidth=3.5;c.strokeStyle='#000';c.strokeText(txt,x,y);c.fillStyle=col;c.fillText(txt,x,y)}
export function draw(){if(G.area==='world2')return drawWorld2(ctx,cw,ch,dpr,scale);if(G.area==='island')return drawIsland(ctx,cw,ch,dpr,scale);
  const c=ctx,vw=cw/scale,vh=ch/scale,p=P();G.camX=clamp(G.hero.x-vw/2,0,Math.max(0,W-vw));G.camY=clamp(G.hero.y-vh/2,0,Math.max(0,H-vh));
  c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle='#0b0908';c.fillRect(0,0,cw,ch);
  c.setTransform(dpr*scale,0,0,dpr*scale,-G.camX*dpr*scale,-G.camY*dpr*scale);
  c.drawImage(bgC,0,0);
  drawDrops(c,'forest');
  const ents=[],inV=(x,y,m=120)=>x>G.camX-m&&x<G.camX+vw+m&&y>G.camY-40&&y<G.camY+vh+180;
  for(const t of trees)if(inV(t.x,t.y))ents.push([t.y,()=>drawTree(c,t)]);
  for(const s of stakes)if(inV(s.x,s.y))ents.push([s.y,()=>drawStake(c,s)]);
  for(const m of menhirs)if(inV(m.x,m.y))ents.push([m.y,()=>drawMenhir(c,m)]);
  for(const t of torches)if(inV(t.x,t.y))ents.push([t.y,()=>drawTorch(c,t)]);
  if(inV(FIRE.x,FIRE.y))ents.push([FIRE.y,()=>drawFire(c)]);
  if(inV(OBEL.x,OBEL.y))ents.push([OBEL.y,()=>drawObel(c)]);
  if(inV(SHOP.x,SHOP.y,200))ents.push([SHOP.y+54,()=>drawShop(c)]);
  if(inV(SMITH.x,SMITH.y,160))ents.push([SMITH.y+20,()=>drawSmith(c)]);
  for(const h of HOUSES)if(inV(h.x,h.y,120))ents.push([h.y+10,()=>drawHouse(c,h)]);
  if(inV(FBOAT.x,FBOAT.y,160))ents.push([FBOAT.y,()=>drawBoatF(c)]);
  if(G.playing&&p.pet){petFollow(G.hero.x,G.hero.y,G.hero.face);ents.push([PET.y,()=>drawPet(c,PET.x,PET.y,G.T,1)])}
  for(const m of G.mons)if(inV(m.rx,m.ry,200))ents.push([m.ry,()=>{if(m.boss){c.globalCompositeOperation='lighter';ell(c,m.rx,m.ry,60+Math.sin(G.T*4)*6,22,'rgba(255,60,20,.25)');c.globalCompositeOperation='source-over'}drawMon(c,m,m.rx,m.ry,m.boss?2.2:1)}]);
  if(G.playing)for(const f of followers)if(inV(f.x,f.y))ents.push([f.y,()=>drawHero(c,f.x,f.y,{char:f.c,color:compColor(f.c)},f.walk,f.face,1,f.dir)]);   // companions (step I3)
  if(G.playing)ents.push([G.hero.y,()=>{c.globalAlpha=G.hero.inv>0&&Math.floor(G.T*10)%2?.55:1;drawHero(c,G.hero.x,G.hero.y-(G.hero.jz||0),p,G.hero.walk,G.hero.face,1,G.hero.dir||'front');c.globalAlpha=1}]);
  const pt=partnerShown();if(pt&&inV(pt.rx,pt.ry)){ents.push([pt.ry,()=>drawHero(c,pt.rx,pt.ry,{char:pt.ch,wear:pt.wr,color:pt.c},pt.walk,pt.f,1,pt.d)]);if(pt.pt)ents.push([pt.ry-1,()=>drawPet(c,pt.rx-38*pt.f,pt.ry-6,G.T+1.3,1)])}
  ents.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
  // lighting
  const fl=Math.sin(G.T*9)*12+Math.sin(G.T*23)*6,lights=[[FIRE.x,FIRE.y-10,330+fl],...torches.map(t=>[t.x,t.y-40,170+fl*.5])];if(G.playing)lights.push([G.hero.x,G.hero.y-30,330]);if(pt)lights.push([pt.rx,pt.ry-30,260]);
  if(G.mons.some(m=>m.boss))lights.push([LAIR.x,LAIR.y,200]);const ost=obelState();if(ost!=='locked')lights.push([OBEL.x,OBEL.y-40,150]);
  const S=dpr*scale;lc.setTransform(1,0,0,1,0,0);lc.globalCompositeOperation='source-over';lc.clearRect(0,0,lightC.width,lightC.height);lc.fillStyle=`rgba(6,4,14,${DARK[G.store.settings.bright]??.45})`;lc.fillRect(0,0,lightC.width,lightC.height);lc.globalCompositeOperation='destination-out';
  for(const[x,y,r]of lights){const sx=(x-G.camX)*S,sy=(y-G.camY)*S,R=r*S;if(sx<-R||sy<-R||sx>lightC.width+R||sy>lightC.height+R)continue;const g=lc.createRadialGradient(sx,sy,0,sx,sy,R);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.5,'rgba(0,0,0,.8)');g.addColorStop(1,'rgba(0,0,0,0)');lc.fillStyle=g;lc.fillRect(sx-R,sy-R,R*2,R*2)}
  c.setTransform(1,0,0,1,0,0);c.drawImage(lightC,0,0);
  c.setTransform(S,0,0,S,-G.camX*S,-G.camY*S);c.globalCompositeOperation='lighter';
  const glow=(x,y,r,col)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
  glow(FIRE.x,FIRE.y-10,200+fl,'rgba(255,130,40,.3)');for(const t of torches)glow(t.x,t.y-44,90,'rgba(255,130,40,.28)');if(G.mons.some(m=>m.boss))glow(LAIR.x,LAIR.y,170,'rgba(255,40,10,.22)');if(ost==='ready')glow(OBEL.x,OBEL.y-45,110,`rgba(80,150,255,${.25+Math.sin(G.T*4)*.1})`);
  if(!P().seal&&G.playing&&Math.hypot(G.hero.x-LAIR.x,G.hero.y-LAIR.y)<420){c.lineWidth=6;c.strokeStyle=`rgba(255,50,20,${.25+Math.sin(G.T*3)*.1})`;c.beginPath();c.ellipse(LAIR.x,LAIR.y,175,175,0,0,7);c.stroke()}
  for(const q of G.parts){const a=1-q.t/q.l;c.globalAlpha=Math.max(0,a);circ(c,q.x,q.y,Math.max(.5,q.s*a),q.c)}c.globalAlpha=1;c.globalCompositeOperation='source-over';
  if(G.hero.tx!=null&&G.playing){const r=10+Math.sin(G.T*8)*3;c.beginPath();c.ellipse(G.hero.tx,G.hero.ty,r*1.6,r*.7,0,0,7);c.lineWidth=2.5;c.strokeStyle='rgba(236,211,142,.8)';c.stroke()}
  for(const m of G.mons)if(inV(m.rx,m.ry,200)){const y=m.ry-(m.boss?150:66),w=m.boss?90:38;label(c,t((m.boss?'boss.':'mon.')+m.k)+' Lv'+m.lvl,m.rx,y-6,m.boss?'#ffcf6a':'#f2eadb',m.boss?18:13);c.fillStyle='#000';c.fillRect(m.rx-w/2-1,y-1,w+2,6);c.fillStyle='#b8180c';c.fillRect(m.rx-w/2,y,w*m.hp/m.max,4)}
  if(pt&&inV(pt.rx,pt.ry))label(c,`${pt.n} Lv${pt.l}`,pt.rx,pt.ry-(spritesReady(pt.ch)?HERO_H+12:82),shade(pt.c,.5),14);
  if(G.playing)label(c,`${p.name}`,G.hero.x,G.hero.y-(spritesReady(p.char)?HERO_H+12:82),shade(p.color,.5),14);
  if(inV(SMITH.x,SMITH.y,160))label(c,t('map.smith'),SMITH.x,SMITH.y-92,'#ffcf8a',14);
  if(inV(FDOCK.x,FDOCK.y,160))label(c,(boatOpen(p)?'⛵ ':'🔒 ')+t('map.boat'),FDOCK.x+20,FDOCK.y-74,'#bfeaff',14);
  if(inV(OBEL.x,OBEL.y))label(c,t(ost==='ready'?'map.obelReady':ost==='done'?'map.obelDone':'map.obel'),OBEL.x,OBEL.y-96,ost==='ready'?'#9fd0ff':'#cbbf9f',14);
  c.font='900 22px "Noto Serif CJK SC",Georgia,serif';for(const f of G.fx){c.globalAlpha=Math.max(0,1-f.t/1.4);label(c,f.txt,f.x,f.y-f.t*40,f.c,20)}c.globalAlpha=1;
  c.setTransform(dpr,0,0,dpr,0,0);const vg=c.createRadialGradient(cw/2,ch/2,Math.min(cw,ch)*.35,cw/2,ch/2,Math.max(cw,ch)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');c.fillStyle=vg;c.fillRect(0,0,cw,ch)}
// scene (3D mode only): { draw(c), at, beaten } puts the hero on the left and the monster on the right.
const HERO_X=62,FOE_X=184;
export function drawPortrait(scene=null){const el=$('fcv'),c=el?.getContext('2d');if(!c||!G.foe)return;const k=el.width/250;c.setTransform(k,0,0,k,0,0);const g=c.createRadialGradient(125,120,10,125,110,170);g.addColorStop(0,G.foe.boss?'#4a2216':'#3e4a26');g.addColorStop(1,'#080604');c.fillStyle=g;c.fillRect(0,0,250,190);const ms=G.foe.k==='demon'?1.5:G.foe.k==='cguard'?1.3:G.foe.boss?2.1:2.6;
  if(!scene){ell(c,125,160,90,20,'rgba(0,0,0,.35)');drawMon(c,G.foe,125,160,ms);drawSpFx(c);return}
  const a=scene.at,fx=FOE_X-a.lunge*46;
  if(a.left>0){c.save();c.globalAlpha=a.left;ell(c,fx,160,52*a.left,12,'rgba(0,0,0,.35)');if(a.flash>0)c.filter=`brightness(${(1+a.flash*2.6).toFixed(2)})`;   // the monster itself lights up when the blow lands
    drawMon(c,{...G.foe,flash:0},fx,160-(1-a.left)*18,ms*(G.foe.boss?.8:G.foe.k==='rockg'?.56:.68));c.restore()}
  ell(c,HERO_X+a.dash*66,161,34,8,'rgba(0,0,0,.4)');scene.draw(c);basicFx(c,scene.char,a);
  const own=G.spFx&&(G.spFx.k==='shield'||G.spFx.k==='heal');c.save();c.translate((own?HERO_X:FOE_X)-125,0);drawSpFx(c);c.restore()}
// The free attacks in the hero scene: a sword arc, an arrow spark or a magic bolt where the blow lands.
function basicFx(c,char,a){const s=a.sinceHit;if(a.clip==='special')return;c.save();c.globalCompositeOperation='lighter';
  if(char==='coco'&&s>-.24&&s<0){const q=(s+.24)/.24,x=104+q*(FOE_X-104),y=92+q*22;ell(c,x,y,13,13,'rgba(180,110,255,.45)');ell(c,x,y,7,7,'rgba(245,225,255,.95)')}
  if(s>=0&&s<.3){const q=s/.3,al=1-q;
    if(char==='luna'){c.strokeStyle=`rgba(255,240,200,${al})`;c.lineWidth=7*al+1;c.beginPath();c.arc(FOE_X-6,118,40,-1.9+q*.8,.5+q*.9);c.stroke()}
    else{const col=char==='coco'?'205,150,255':'255,225,110';for(let i=0;i<8;i++){const g=i/8*6.28,r=8+q*38;ell(c,FOE_X+Math.cos(g)*r,116+Math.sin(g)*r,4*al+1,4*al+1,`rgba(${col},${al})`)}}}
  c.restore()}

export function initCanvas(el) {
  if (cv) return;
  loadSprites();
  cv = el; ctx = cv.getContext('2d'); lightC = document.createElement('canvas'); lc = lightC.getContext('2d');
  paintBg();   // same rnd() order as V1: map, then ground, then tree sprites
  TS = [treeSprite(false), treeSprite(false), treeSprite(true), treeSprite(true)];
  ro = new ResizeObserver(resize); ro.observe(cv); resize();
}
export function screenToWorld(clientX, clientY) {
  const r = cv.getBoundingClientRect();
  return { x: clamp(G.camX + (clientX - r.left) / scale, 30, W - 30), y: clamp(G.camY + (clientY - r.top) / scale, 50, H - 20) };
}
export function dispose() { disposeIsland(); ro?.disconnect(); ro = null; cv = null; ctx = null; lightC = null; lc = null; bgC = null; TS = []; }

// ---- M4 drawings: demon king, blacksmith, pet, special attacks ----
// The demon king: a horned shadow lord in a red cape, with a crown and glowing eyes (stage 5 boss).
function drawDemon(c,t,glow){const b=Math.sin(t*2.4)*3;c.translate(0,-b);
  c.beginPath();c.moveTo(-30,0);c.quadraticCurveTo(-38,-40,-22,-70);c.lineTo(22,-70);c.quadraticCurveTo(38,-40,30,0);c.closePath();
  let g=c.createLinearGradient(0,-70,0,0);g.addColorStop(0,'#8a1010');g.addColorStop(1,'#2a0404');c.fillStyle=g;c.fill();c.stroke();
  c.beginPath();c.ellipse(0,-58,20,26,0,0,7);c.fillStyle=rgrad(c,0,-62,26,'#6a5a7a','#2a1c3a','#0a0610');c.fill();c.stroke();
  const horn=s=>{c.beginPath();c.moveTo(10*s,-76);c.quadraticCurveTo(30*s,-92,26*s,-112);c.quadraticCurveTo(20*s,-94,4*s,-82);c.closePath();c.fillStyle='#e8dcc0';c.fill();c.stroke()};horn(-1);horn(1);
  eyes(c,0,-60,8,4.5,'#ff3a1a');c.beginPath();c.moveTo(-8,-46);c.lineTo(-4,-42);c.lineTo(0,-46);c.lineTo(4,-42);c.lineTo(8,-46);c.strokeStyle='#ffd0a0';c.stroke();c.strokeStyle='#0a0604';
  c.fillStyle='#ffd27a';c.fillRect(-14,-28,28,4);crown(c,-84)}
// Blacksmith: a stone forge with a glowing mouth, an anvil and a hammer sign.
function drawSmith(c){const{x,y}=SMITH;ell(c,x+6,y+18,52,12,'rgba(0,0,0,.5)');
  rr(c,x-34,y-56,48,72,6);let g=c.createLinearGradient(x-34,0,x+14,0);g.addColorStop(0,'#7a726a');g.addColorStop(1,'#2e2a26');c.fillStyle=g;c.fill();c.strokeStyle='#0a0604';c.lineWidth=1.5;c.stroke();
  rr(c,x-26,y-64,32,10,3);c.fillStyle='#4a443e';c.fill();c.stroke();
  const fl=.6+Math.sin(G.T*9)*.2;c.beginPath();c.arc(x-10,y-14,13,Math.PI,0);c.lineTo(x+3,y+4);c.lineTo(x-23,y+4);c.closePath();c.fillStyle=`rgba(255,${120+fl*60|0},30,${.75+fl*.2})`;c.fill();c.stroke();
  c.beginPath();c.moveTo(x+22,y+14);c.lineTo(x+26,y-4);c.lineTo(x+16,y-8);c.lineTo(x+46,y-8);c.lineTo(x+40,y-2);c.lineTo(x+34,y-2);c.lineTo(x+38,y+14);c.closePath();c.fillStyle='#3a3a42';c.fill();c.stroke();
  c.save();c.translate(x+30,y-26);c.rotate(-.5+Math.sin(G.T*3)*.15);c.fillStyle='#6a4a2a';c.fillRect(-2,0,4,20);c.fillStyle='#8a8a92';c.fillRect(-8,-4,16,7);c.strokeRect(-8,-4,16,7);c.restore();
  if(Math.random()<.2)burst(x-10,y-20,1,'#ffb040',30,.6,2,40)}
// The pet: "Little Star", a small winged star sprite that bobs beside the hero.
export const PET={x:0,y:0,on:false};
export function petFollow(hx,hy,face){const tx=hx-40*face,ty=hy-8;if(!PET.on){PET.x=tx;PET.y=ty;PET.on=true}PET.x+=(tx-PET.x)*.08;PET.y+=(ty-PET.y)*.08}
export function drawPet(c,x,y,t,s=1){c.save();c.translate(x,y);c.scale(s,s);const b=Math.sin(t*4)*4,f=Math.sin(t*18)*.5;
  ell(c,0,0,12,4,'rgba(0,0,0,.4)');c.translate(0,-30+b);
  c.globalCompositeOperation='lighter';ell(c,0,0,22,22,'rgba(255,230,140,.25)');c.globalCompositeOperation='source-over';
  for(const sg of[-1,1]){c.save();c.scale(sg,1);c.rotate(f);c.beginPath();c.ellipse(14,-6,10,6,-.5,0,7);c.fillStyle='rgba(200,230,255,.8)';c.fill();c.strokeStyle='#4a6a8a';c.lineWidth=1;c.stroke();c.restore()}
  c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?6.5:14;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fillStyle=rgrad(c,0,-2,15,'#fffbe0','#ffd84a','#c88a10');c.fill();c.strokeStyle='#6a4a0a';c.lineWidth=1.2;c.stroke();
  circ(c,-4,-1,1.8,'#2a1a0a');circ(c,4,-1,1.8,'#2a1a0a');c.beginPath();c.arc(0,2,3,0,Math.PI);c.strokeStyle='#2a1a0a';c.stroke();circ(c,-7,3,1.6,'rgba(255,120,140,.6)');circ(c,7,3,1.6,'rgba(255,120,140,.6)');c.restore()}
// Special attacks and the two-tablet combo, drawn over the battle picture for 1.4 s (kind from G.spFx).
function drawSpFx(c){const f=G.spFx;if(!f)return;const s=(performance.now()-f.t)/1400;if(s>=1){G.spFx=null;return}
  c.save();c.globalCompositeOperation='lighter';const a=1-s;
  if(f.k==='storm'){for(let i=0;i<6;i++){const ang=s*9+i*Math.PI/3,r=30+s*60;c.save();c.translate(125+Math.cos(ang)*r,110+Math.sin(ang)*r*.6);c.rotate(ang+Math.PI/2);c.fillStyle=`rgba(220,235,255,${a})`;c.fillRect(-3,-22,6,34);c.fillStyle=`rgba(255,210,120,${a})`;c.fillRect(-8,10,16,4);c.restore()}}
  else if(f.k==='arrows'){for(let i=0;i<3;i++){const x=-40+s*1.6*260-i*30,y=60+i*30;c.strokeStyle=`rgba(180,255,190,${a})`;c.lineWidth=3;c.beginPath();c.moveTo(x-40,y);c.lineTo(x,y);c.stroke();c.fillStyle=`rgba(230,255,200,${a})`;c.beginPath();c.moveTo(x+10,y);c.lineTo(x-4,y-6);c.lineTo(x-4,y+6);c.closePath();c.fill()}}
  else if(f.k==='meteor'){const x=200-s*90,y=-20+s*150;const g=c.createRadialGradient(x,y,2,x,y,34);g.addColorStop(0,`rgba(255,250,220,${a})`);g.addColorStop(.4,`rgba(255,140,40,${a})`);g.addColorStop(1,'rgba(120,20,200,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,34,0,7);c.fill();c.strokeStyle=`rgba(200,120,255,${a*.7})`;c.lineWidth=8;c.beginPath();c.moveTo(x+20,y-30);c.lineTo(x+70,y-90);c.stroke()}
  else if(ABFX[f.k])ABFX[f.k](c,s,a);
  else{c.strokeStyle=`rgba(120,220,255,${a})`;c.lineWidth=6;for(let i=0;i<2;i++){c.beginPath();c.arc(125,110,20+s*120+i*18,0,7);c.stroke()}c.font='900 28px system-ui,sans-serif';c.textAlign='center';c.fillStyle=`rgba(255,255,255,${a})`;c.fillText('×3',125,40)}
  c.restore()}

export function drawDrops(c,area){for(const d of G.drops){if((d.a||'forest')!==area)continue;if(d.t==='gem'||d.t==='potion'){drawGemDrop(c,d);continue}if(d.t==='coin'){const b=Math.sin(G.T*5+d.x)*2;ell(c,d.x,d.y+4,10,4,'rgba(0,0,0,.5)');c.beginPath();c.arc(d.x,d.y-6+b,8,0,7);c.fillStyle=rgrad(c,d.x,d.y-6+b,9,'#fff4b0','#e8b030','#7a5008');c.fill()}
    else{const b=Math.abs(Math.sin(G.T*3+d.x))*3;ell(c,d.x,d.y+2,24,8,'rgba(0,0,0,.55)');c.lineWidth=1.5;c.strokeStyle='#0a0604';rr(c,d.x-20,d.y-24-b,40,24,3);let g=c.createLinearGradient(d.x-20,0,d.x+20,0);g.addColorStop(0,'#8a5226');g.addColorStop(1,'#3a1e0a');c.fillStyle=g;c.fill();c.stroke();c.beginPath();c.ellipse(d.x,d.y-24-b,20,10,0,Math.PI,0);c.closePath();c.fillStyle='#9a6030';c.fill();c.stroke();c.fillStyle='#c9a356';c.fillRect(d.x-20,d.y-16-b,40,3);c.fillRect(d.x-4,d.y-27-b,8,10)}}}
// Island step I3: each ability has its own colour and effect in the battle picture.
const arc=(c,col,w,r0,r1,a0,a1)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(125,120,r0,a0,a1);c.stroke()};
const ABFX={
  shield:(c,s,a)=>{c.fillStyle=`rgba(120,170,255,${a*.35})`;c.beginPath();c.arc(125,140,40+s*40,Math.PI,0);c.fill();arc(c,`rgba(180,210,255,${a})`,4,40+s*40,0,Math.PI,0)},
  heavy:(c,s,a)=>{arc(c,`rgba(255,150,60,${a})`,12,30+s*70,0,-2.6+s*3,-.4+s*3);c.font='900 30px system-ui,sans-serif';c.textAlign='center';c.fillStyle=`rgba(255,230,180,${a})`;c.fillText('×2',125,46)},
  multi:(c,s,a)=>{for(let i=0;i<3;i++){const x=-30+s*300,y=80+(i-1)*28+(i-1)*s*30;c.strokeStyle=`rgba(170,240,150,${a})`;c.lineWidth=3;c.beginPath();c.moveTo(x-34,y);c.lineTo(x,y);c.stroke();c.fillStyle=`rgba(220,255,200,${a})`;c.beginPath();c.moveTo(x+9,y);c.lineTo(x-4,y-6);c.lineTo(x-4,y+6);c.closePath();c.fill()}},
  critshot:(c,s,a)=>{const x=-20+s*240,y=100;c.strokeStyle=`rgba(255,220,80,${a})`;c.lineWidth=5;c.beginPath();c.moveTo(x-50,y);c.lineTo(x,y);c.stroke();c.fillStyle=`rgba(255,250,200,${a})`;c.font='900 30px system-ui,sans-serif';c.textAlign='center';c.fillText('★',125,50+s*10)},
  heal:(c,s,a)=>{c.fillStyle=`rgba(140,240,140,${a})`;c.font='900 26px system-ui,sans-serif';c.textAlign='center';for(let i=0;i<5;i++)c.fillText('+',50+i*38,160-s*110-(i%2)*20)},
  boom:(c,s,a)=>{for(let i=0;i<10;i++){const ang=i/10*6.28,r=10+s*110;c.save();c.translate(125+Math.cos(ang)*r,115+Math.sin(ang)*r*.7);c.rotate(ang);c.fillStyle=`rgba(220,170,255,${a})`;c.beginPath();c.moveTo(0,-10);c.lineTo(5,0);c.lineTo(0,10);c.lineTo(-5,0);c.closePath();c.fill();c.restore()}}
};

// Fairy Village cottage (M3): a mushroom house with a round door and a lit window.
function drawHouse(c,h){const{x,y,s}=h;c.save();c.translate(x,y);c.scale(s,s);ell(c,6,6,46,12,'rgba(0,0,0,.5)');
  rr(c,-26,-50,52,54,10);let g=c.createLinearGradient(-26,0,26,0);g.addColorStop(0,'#f2e2c2');g.addColorStop(1,'#a8906a');c.fillStyle=g;c.fill();c.strokeStyle='#0a0604';c.lineWidth=1.5;c.stroke();
  c.beginPath();c.arc(-6,4,11,Math.PI,0);c.lineTo(5,4);c.closePath();c.fillStyle='#6a3e1a';c.fill();c.stroke();
  circ(c,14,-24,6,`rgba(255,210,110,${.75+Math.sin(G.T*2+x)*.15})`);
  c.beginPath();c.ellipse(0,-50,46,32,0,Math.PI,0);c.closePath();c.fillStyle=rgrad(c,0,-64,46,'#ff8a6a','#c8281a','#4a0806');c.fill();c.stroke();
  circ(c,-22,-62,6,'#f2ead8');circ(c,4,-72,7,'#f2ead8');circ(c,24,-58,5,'#f2ead8');c.restore()}
// For the 3D renderer: the painted ground (used as its ground texture) and this canvas as its label overlay.
export const groundCanvas = () => bgC;
export function overlay() { return { c: ctx, cw, ch, dpr }; }
export { label };

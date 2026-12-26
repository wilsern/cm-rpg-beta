// World 2: a hand-painted, continuous forest. Ground is cached once and
// scenery/actors are frustum-culled and sorted by their foot position.
import { activePet, petEvolution } from '../systems/cards.js';
import { G, P } from '../app/game-state.js';
import { W2W,W2H,W2_PLACES,W2_PATHS,W2_SPIRIT_LEAVES,PET_VILLAGE,PET_STATIONS } from '../world/world2-map.js';
import { drawHero,label,ell } from './canvas-renderer.js';
import { world2Doors,world2ExtraDoors } from '../world/world2-mission.js';
import { getLang } from '../i18n/index.js';
import { wildMobs } from '../world/world2-wildlife.js';
import { world2Encounter } from '../world/world2-play.js';
import { RIVER_BANKS,BRIDGES,riverX } from '../world/world2-terrain.js';
import { loadWorld2Art,artRevision,artReady,tile,sprite } from './world2-art.js';

const PLACE_NAMES={
 entrance:{en:'Forest Entrance',ms:'Pintu Masuk Hutan',zh:'森林入口'},village:{en:'Fairy Village',ms:'Kampung Pari-pari',zh:'精灵村'},
 mushroom:{en:'Mushroom Grove',ms:'Rumpun Cendawan',zh:'蘑菇树林'},lake:{en:'Whispering Lake',ms:'Tasik Berbisik',zh:'低语湖'},
 crystal:{en:'Crystal Tree Hollow',ms:'Lurah Pokok Kristal',zh:'水晶树谷'},ruins:{en:'Ancient Tree Ruins',ms:'Runtuhan Pokok Purba',zh:'古树遗迹'},
 canopy:{en:'Moonlit Canopy',ms:'Kanopi Cahaya Bulan',zh:'月光树冠'},heart:{en:'Heart Tree',ms:'Pokok Hati',zh:'心之古树'}
};
const landmarks=[
 ['cottage',230,1442,153],['oak',310,1455,165],['cottage',680,1270,140],['cottage',835,1285,139],['moon-tree',755,1210,195],
 ['mushrooms',1130,1030,100],['mushrooms',1255,986,100],['mushrooms',1300,1150,110],
 ['oak',1830,630,186],['rocks',1920,782,92],['flowers',1880,690,68],
 ['crystals',2130,1100,128],['crystals',2320,1160,138],['moon-tree',2235,1080,215],
 ['ruin',1630,300,162],['rocks',1520,310,87],['ruin',1730,365,141],
 ['moon-tree',910,305,214],['pines',1050,340,150],['heart',420,270,250],['flowers',335,325,72]
].map(([id,x,y,h])=>({id,x,y,h}));
const random=(n)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
function segDist(x,y,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t);}
const paths=[...W2_PATHS,[[1450,350],[1450,400]],[[1130,1350],[1430,1340],[1740,1360],[2210,1180]]];
const nearPath=(x,y,d)=>paths.some(path=>path.some((b,i)=>i>0&&segDist(x,y,path[i-1],b)<d));
const scenery=[...landmarks];
for(let j=0;j<13;j++)for(let i=0;i<20;i++){
 const n=j*20+i,x=65+i*135+(random(n+8)-.5)*75,y=60+j*143+(random(n+200)-.5)*70;
 if(x>W2W-20||y>W2H-20||Math.abs(x-riverX(y))<105||nearPath(x,y,93)||
 W2_PLACES.some(p=>Math.hypot(x-p.x,y-p.y)<p.r*.63)||PET_STATIONS.some(p=>Math.hypot(x-p.x,y-p.y)<80)||
 landmarks.some(p=>Math.hypot(x-p.x,y-p.y)<80))continue;
 const id=['spruce','oak','pines'][n%3];scenery.push({id,x,y,h:125+random(n+500)*86});
}
for(let i=0;i<350;i++){
 const x=25+random(i+1000)*(W2W-50),y=30+random(i+2000)*(W2H-60);
 if(Math.abs(x-riverX(y))<75||nearPath(x,y,37)||W2_SPIRIT_LEAVES.some(p=>Math.hypot(x-p.x,y-p.y)<33))continue;
 const id=['flowers','rocks','mushrooms','flowers'][i%4];scenery.push({id,x,y,h:24+random(i+4000)*45});
}
let ground=null,groundRev=-1;
function traceRiver(c){c.beginPath();RIVER_BANKS.forEach(([y,x],i)=>i?c.lineTo(x,y):c.moveTo(x,y));}
function makeGround(){
 const revision=artRevision();if(ground&&groundRev===revision)return ground;
 const cv=ground||document.createElement('canvas');cv.width=W2W;cv.height=W2H;
 const c=cv.getContext('2d');c.fillStyle=tile(c,'grass')||'#4b934c';c.fillRect(0,0,W2W,W2H);
 // Soft lighting and clearings keep the painted texture cohesive.
 for(const p of W2_PLACES){const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*1.3);g.addColorStop(0,'rgba(250,226,143,.25)');g.addColorStop(1,'rgba(250,226,143,0)');c.fillStyle=g;c.fillRect(p.x-p.r*1.3,p.y-p.r*1.3,p.r*2.6,p.r*2.6);}
 c.lineCap='round';c.lineJoin='round';
 for(const [w,col] of [[92,'#748b45'],[78,'#b3a55e'],[66,tile(c,'path')||'#bf985c']]){
  c.strokeStyle=col;c.lineWidth=w;
  for(const path of paths){c.beginPath();path.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();}
 }
 // Painterly banks, water texture and an illustrated bridge at each crossing.
 for(const [w,col] of [[132,'#375e4e'],[118,'#728b63'],[105,'#2b817e'],[96,tile(c,'water')||'#52a9b2']]){
  traceRiver(c);c.strokeStyle=col;c.lineWidth=w;c.stroke();
 }
 for(let i=0;i<60;i++){const y=i*32+10,side=i%2?1:-1,x=riverX(y)+side*(58+random(i+432)*6);sprite(c,'scenery','rocks',x,y,20+random(i+84)*20,side<0);}
 for(const y of BRIDGES){sprite(c,'scenery','bridge',riverX(y),y+31,77);}
 // Off-trail lake nestles beside the named clearing (keeps progression markers accessible).
 const lx=2055,ly=655;
 for(const [rx,ry,fill] of [[125,91,'#637d59'],[116,82,'#2d8381'],[108,74,tile(c,'water')||'#64b7ba']]){
  c.fillStyle=fill;c.beginPath();c.ellipse(lx,ly,rx,ry,-.2,0,Math.PI*2);c.fill();
 }
 ground=cv;groundRev=revision;return cv;
}
function drawCreature(ctx,m,hp=null,max=null){
 const t=G.T,phase=m.phase||0,h=m.enemy.id==='shadow-thorn-king'?130:72;
 const bounce=Math.abs(Math.sin(t*4+phase))*3;
 ell(ctx,m.x,m.y+1,h*.29,h*.10,'rgba(14,49,36,.28)');
 sprite(ctx,'monsters',m.enemy.id,m.x,m.y-bounce,h,m.face<0,1+Math.sin(t*5+phase)*.025);
 if(hp!==null&&max){ctx.fillStyle='#193c32';ctx.fillRect(m.x-26,m.y-h-16,52,7);ctx.fillStyle='#8bea6d';ctx.fillRect(m.x-25,m.y-h-15,50*Math.max(0,hp/max),5);}
}
function strike(ctx,fx){const age=G.T-fx.start;if(age<0||age>.7)return;const alpha=1-age/.7;const x=fx.x,y=fx.y-35;
 ctx.save();ctx.globalAlpha=alpha;ctx.globalCompositeOperation='lighter';
 const hero=G.hero,dx=x-hero.x,dy=y-hero.y+35;
 if(fx.char==='luna'){ctx.strokeStyle='#fff7ba';ctx.lineWidth=9*alpha+2;ctx.shadowColor='#ffee9a';ctx.shadowBlur=12;ctx.beginPath();ctx.arc(x,y,39+age*44,-2.5+age*3,1.3+age*3);ctx.stroke();}
 else {const a=Math.min(1,age*4),px=hero.x+dx*a,py=hero.y-35+dy*a;ctx.strokeStyle=fx.char==='mimi'?'#c4ff92':'#dfbaff';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(hero.x,hero.y-35);ctx.lineTo(px,py);ctx.stroke();ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();ctx.arc(px,py,fx.char==='mimi'?5:11,0,7);ctx.fill();}
 ctx.restore();
}
export function drawWorld2(ctx,cw,ch,dpr,scale){
 loadWorld2Art();
 const vw=cw/scale,vh=ch/scale,p=P();
 G.camX=Math.max(0,Math.min(Math.max(0,W2W-vw),G.hero.x-vw/2));G.camY=Math.max(0,Math.min(Math.max(0,W2H-vh),G.hero.y-vh/2));
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#214936';ctx.fillRect(0,0,cw,ch);
 ctx.setTransform(dpr*scale,0,0,dpr*scale,-G.camX*dpr*scale,-G.camY*dpr*scale);
 const sx=G.camX,sy=G.camY,sw=Math.min(vw,W2W-sx),sh=Math.min(vh,W2H-sy);
 if(sw>0&&sh>0)ctx.drawImage(makeGround(),sx,sy,sw,sh,sx,sy,sw,sh);
 const visible=(x,y,pad=160)=>x>=sx-pad&&x<=sx+vw+pad&&y>=sy-pad&&y<=sy+vh+pad;
 const lang=getLang(),ents=[],labels=[],add=(y,draw)=>ents.push({y,draw});
 for(const a of scenery)if(visible(a.x,a.y,a.h+40))add(a.y,()=>sprite(ctx,'scenery',a.id,a.x,a.y,a.h));
 for(const place of W2_PLACES)if(visible(place.x,place.y,200))labels.push(()=>label(ctx,PLACE_NAMES[place.id]?.[lang]||place.name,place.x,place.y+24,(p.w2?.stage||0)>place.stage?'#d9ffbf':'#fff4cf',19));
 if((p.w2?.stage||0)>=PET_VILLAGE.stage)for(const st of PET_STATIONS){
  if(!visible(st.x,st.y))continue;const id=st.id.startsWith('hunt')?'rocks':st.id.startsWith('twin')?'crystals':st.id==='garden'?'flowers':st.id==='training'?'ruin':'cottage';
  add(st.y-14,()=>sprite(ctx,'scenery',id,st.x,st.y-14,72));labels.push(()=>label(ctx,st.name[lang]||st.name.en,st.x,st.y+20,'#fff4d5',14));
 }
 for(const d of world2Doors(p,W2_PLACES))if(visible(d.x,d.y)){add(d.y-14,()=>sprite(ctx,'scenery','ruin',d.x,d.y-14,73));labels.push(()=>label(ctx,d.room.name[lang]||d.room.name.en,d.x,d.y+16,'#ffe8b0',14));}
 for(const d of world2ExtraDoors(p))if(visible(d.x,d.y)){add(d.y-14,()=>sprite(ctx,'scenery',d.room.id==='item-shop'||d.room.id==='heal-house'?'cottage':'ruin',d.x,d.y-14,69));labels.push(()=>label(ctx,d.room.name[lang]||d.room.name.en,d.x,d.y+16,d.done?'#bce8b3':'#ffe3a1',14));}
 for(const leaf of W2_SPIRIT_LEAVES)if(visible(leaf.x,leaf.y)&&!p.w2?.leaves?.includes(leaf.id)){
  const y=leaf.y+Math.sin(G.T*3)*5;add(leaf.y,()=>{ctx.save();ctx.shadowColor='#edff95';ctx.shadowBlur=14;ctx.fillStyle='#b4f37a';ctx.beginPath();ctx.moveTo(leaf.x-12,y+8);ctx.quadraticCurveTo(leaf.x-20,y-20,leaf.x+14,y-28);ctx.quadraticCurveTo(leaf.x+23,y+4,leaf.x-12,y+8);ctx.fill();ctx.restore();});
 }
 const encounter=world2Encounter();
 if(G.playing&&artReady()){
  for(const mob of wildMobs())if(visible(mob.x,mob.y)&&mob.id!==encounter?.roam?.id)add(mob.y,()=>drawCreature(ctx,mob));
  if(encounter&&encounter.target){const m={enemy:encounter.enemy,...encounter.target};add(m.y,()=>drawCreature(ctx,m,encounter.hp,encounter.enemy.hp));}
 }
 if(G.playing){
  const h=G.hero,comp=activePet(p);
  if(comp){const x=h.x-(h.face||1)*48,y=h.y+12,hh=43+petEvolution(comp.pet)*8;add(y,()=>{ell(ctx,x,y,17,5,'rgba(20,40,25,.25)');sprite(ctx,'pets',comp.species.id,x,y-Math.abs(Math.sin(G.T*5))*4,hh,h.face<0,1+Math.sin(G.T*5)*.035);});labels.push(()=>label(ctx,comp.pet.name||comp.species.name[lang],x,y+17,'#eaffce',13));}
  const fx=G.w2Strike,age=fx?G.T-fx.start:10,lunge=age>=0&&age<.4&&fx.char==='luna'?Math.sin(age/.4*Math.PI)*18:0;
  const motion=age>=0&&age<.5?{kind:0,elapsed:age,duration:.5}:null;   // the strike's own move
  add(h.y,()=>drawHero(ctx,h.x+lunge,h.y-(h.jz||0),p,h.walk,h.face,1,h.dir||'front',{motion}));
  labels.push(()=>label(ctx,p.name,h.x,h.y-103,'#fff0c0',16));
 }
 const pt=G.partner&&G.partner.p&&G.partner.a==='world2'&&performance.now()-G.partner.at<3000?G.partner:null;
 if(pt&&visible(pt.rx,pt.ry)){add(pt.ry,()=>drawHero(ctx,pt.rx,pt.ry,{char:pt.ch,wear:pt.wr,color:pt.c,eq:{}},pt.walk||0,pt.f||1,1,pt.d||'front',{}));labels.push(()=>label(ctx,pt.n,pt.rx,pt.ry-103,'#c9e9ff',15));}
 ents.sort((a,b)=>a.y-b.y);for(const e of ents)e.draw();if(G.w2Strike)strike(ctx,G.w2Strike);
 for(const q of G.parts){if(!visible(q.x,q.y))continue;ctx.globalAlpha=Math.max(0,1-q.t/q.l);ctx.fillStyle=q.c;ctx.fillRect(q.x,q.y,q.s,q.s);}
 ctx.globalAlpha=1;for(const l of labels)l();
 for(const f of G.fx){if(!visible(f.x,f.y))continue;ctx.globalAlpha=Math.max(0,1-f.t/1.4);label(ctx,f.txt,f.x,f.y-f.t*40,f.c,20);}
 ctx.globalAlpha=1;ctx.setTransform(dpr,0,0,dpr,0,0);
 if(!artReady()){ctx.fillStyle='#153d33db';ctx.fillRect(0,0,cw,37);label(ctx,lang==='zh'?'正在加载魔法森林…':lang==='ms'?'Memuatkan hutan ajaib…':'Loading painted forest…',cw/2,25,'#fff4cc',17);}
}
export const world2GroundCanvas=makeGround;

// A true overview of the same painted geography, without moving enemies or the camera.
// Render once per atlas revision; the room journal overlays interactive HTML markers.
export function drawWorld2Overview(canvas){
 loadWorld2Art();
 const c=canvas.getContext('2d');c.setTransform(canvas.width/W2W,0,0,canvas.height/W2H,0,0);
 c.drawImage(makeGround(),0,0);
 const land=new Set(landmarks);
 // Thin out tiny decoration so trails remain clear at map scale.
 const mapScenery=scenery.filter((a,i)=>land.has(a)||(a.h>110&&i%2===0)).sort((a,b)=>a.y-b.y);
 for(const a of mapScenery)sprite(c,'scenery',a.id,a.x,a.y,land.has(a)?a.h*1.18:a.h*.83);
 c.setTransform(1,0,0,1,0,0);
}

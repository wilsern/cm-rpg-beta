// Illustrated story scenes for Guardian Saga (Chapters 2-10): a close camera on the chapter's own map, the player's
// hero, the travelling merchant and the guardian. Pictures only: nothing here moves a run, saves or talks to the twin.
import {backdrop,storyActors} from './art.js';
import {drawHeroMotion} from './motion-art.js';
import {merchants} from './economy.js';
import {P} from '../app/game-state.js';
import {friendSpots} from './realm-map.js';
const W=1280,H=720,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v);};
// Where the camera looks and how close it is. The boss needs more room than two small friends.
function shot(s,scene){
 const m=s.map;if(scene.kind==='camp'){const a=m.camps[scene.camp];return {x:a.x+16,y:a.y-52,z:2.15};}
 if(scene.kind==='boss'||scene.kind==='ending')return {x:m.boss.x-70,y:m.boss.y-50,z:1.75};
 return {x:m.spawn.x+60,y:m.spawn.y-56,z:2.05};
}
export function drawStory(c,s,scene,t){
 const f=shot(s,scene),z=f.z+.16*ease(t/9),w=W/z,h=H/z,bg=backdrop(s),m=s.map;
 const x=clamp(f.x-w/2+(1-ease(t/6))*34,0,m.width-w),y=clamp(f.y-h/2,0,m.height-h);
 c.clearRect(0,0,W,H);c.imageSmoothingQuality='high';c.drawImage(bg,x,y,w,h,0,0,W,H);
 const light=s.chapter.colors[2],boss=scene.kind==='boss'||scene.kind==='ending',won=scene.kind==='ending';
 c.save();c.scale(z,z);c.translate(-x,-y);
 const art=storyActors(c,s,t),hero={...s.hero,motion:null,move:0,shield:0,inv:0},list=[];
 // The hero walks into the scene, then listens.
 const walk=ease(t/1.5),in_=walk<1;
 // The last chapter: sleeping friends in the camps, and everybody at the sunrise.
 const last=s.index===9;
 if(last&&scene.kind==='camp')friendSpots(m).filter(a=>a.camp===scene.camp).forEach((a,j)=>{const x=m.camps[scene.camp].x+[-190,196,-116][j]+16,y=m.camps[scene.camp].y+[-52,-40,66][j];list.push({y,draw:()=>art.friend(a.chapter,x,y,t>3.4,.62)});});
 if(last&&won){for(let j=0;j<9;j++){const q=(j-4)/4,x=m.boss.x-45+q*300,y=m.boss.y-62+Math.abs(q)*58-(j%2)*26;list.push({y:y-60,draw:()=>art.friend(j,x,y,true,.6)});}['luna','mimi','coco'].filter(k=>k!==s.hero.char).forEach((k,j)=>{const x=m.boss.x-228+j*350,y=m.boss.y+78-Math.abs(Math.sin(t*4+j*1.4+1))*13;list.push({y:m.boss.y+78,draw:()=>drawHeroMotion(c,{...hero,char:k,x,y,dir:'front45',face:j?-1:1,move:0},t)});});}
 if(boss){
  const b=m.boss,target={x:b.x-165,y:b.y+62};hero.x=target.x-(1-walk)*120;hero.y=target.y;hero.dir='side';hero.face=1;hero.move=in_?1:0;hero.walk=t;
  if(won&&!in_)hero.y-=Math.abs(Math.sin(t*4))*13;
  list.push({y:b.y,draw:()=>art.boss(b.x,b.y,won)});
 }else{
  const a=scene.kind==='camp'?m.camps[scene.camp]:m.spawn,npc=merchants(s).reduce((p,q)=>Math.hypot(q.x-a.x,q.y-a.y)<Math.hypot(p.x-a.x,p.y-a.y)?q:p);
  hero.x=a.x-52-(1-walk)*110;hero.y=a.y+4;hero.dir=in_?'side':'front45';hero.face=1;hero.move=in_?1:0;hero.walk=t;
  list.push({y:npc.y+40,draw:()=>art.merchant({...npc,x:a.x+72,y:a.y-8})});
  // What this chapter is about floats between them. Camp by camp the lights come back.
  const lit=scene.kind==='camp'?scene.camp+1:0;
  for(let j=0;j<3;j++){const q=-Math.PI/2+(j-1)*.62,px=a.x+10+Math.cos(q)*92,py=a.y-92+Math.sin(q)*50+Math.sin(t*2+j)*4;list.push({y:a.y+60+j,draw:()=>{c.save();c.globalAlpha=(j<lit?1:.34)*ease((t-.5-j*.25)/.6);if(j<lit){const g=c.createRadialGradient(px,py,2,px,py,38);g.addColorStop(0,light+'b0');g.addColorStop(1,light+'00');c.fillStyle=g;c.fillRect(px-40,py-40,80,80);}art.charm(px,py,16);c.restore();}});}
 }
 list.push({y:hero.y,draw:()=>drawHeroMotion(c,hero,t,P()?.wear)});list.sort((a,b)=>a.y-b.y).forEach(a=>a.draw());c.restore();
 // Light: dusk while a guardian is sad, sunrise when it is free.
 c.save();
 if(won){c.globalCompositeOperation='screen';for(let j=0;j<9;j++){const a=-1.15+j*.29+Math.sin(t*.25+j)*.03;c.globalAlpha=.1+.06*Math.sin(t*1.3+j);c.fillStyle='#ffe9a8';c.beginPath();c.moveTo(W*.56,-60);c.lineTo(W*.56+Math.sin(a-.07)*1100,Math.cos(a-.07)*1100);c.lineTo(W*.56+Math.sin(a+.07)*1100,Math.cos(a+.07)*1100);c.closePath();c.fill();}c.globalCompositeOperation='source-over';c.globalAlpha=1;}
 else if(boss){c.fillStyle='#0b1c3a';c.globalAlpha=.26+.05*Math.sin(t*1.7);c.fillRect(0,0,W,H);c.globalAlpha=1;}
 const v=c.createRadialGradient(W/2,H*.52,H*.34,W/2,H*.52,W*.62);v.addColorStop(0,'#06121a00');v.addColorStop(1,won?'#3b2a1099':'#06121acc');c.fillStyle=v;c.fillRect(0,0,W,H);
 for(let j=0;j<(won?46:22);j++){const u=(j*.137+t*(.018+(j%5)*.006))%1,px=(j*197.3)%W+Math.sin(t*.7+j)*22,py=H*(1-u),r=1.6+(j%3)*1.1;c.globalAlpha=Math.sin(u*Math.PI)*(.45+.35*Math.sin(t*3+j*2));if(c.globalAlpha<=0)continue;c.fillStyle=light;c.beginPath();c.arc(px,py,r*(won?1.5:1),0,7);c.fill();}
 c.globalAlpha=1;c.fillStyle='#050d12';const bar=34*ease(t/.7);c.fillRect(0,0,W,bar);c.fillRect(0,H-bar,W,bar);
 const dark=1-ease(t/.6);if(dark>0){c.globalAlpha=dark;c.fillRect(0,0,W,H);}c.restore();
}

// Lightweight, original World 2 pet art. Only runs while its own modal is visible.
import { loadWorld2Art, sprite, artRevision } from './world2-art.js';

const W=640,H=264;
const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>n*n*(3-2*n);
const lerp=(a,b,t)=>a+(b-a)*t;
const oval=(c,x,y,rx,ry,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();};
const emoji=(c,value,x,y,size)=>{c.font=size+'px system-ui, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(value,x,y);};
function landscape(c,race){
 const sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#b5e9ca');sky.addColorStop(.46,'#f1e5ad');sky.addColorStop(.47,'#81b76a');sky.addColorStop(1,'#3e8453');c.fillStyle=sky;c.fillRect(0,0,W,H);
 oval(c,515,47,34,34,'#fff0b4');
 oval(c,150,122,240,55,'#8bbe93');oval(c,470,116,230,59,'#72ad88');
 for(const [x,y,h,id] of [[4,153,116,'spruce'],[107,128,82,'oak'],[205,121,65,'pines'],[454,125,76,'oak'],[566,145,105,'pines'],[639,147,116,'spruce']]) sprite(c,'scenery',id,x,y,h);
 if(race){
  c.fillStyle='#c6a66d';c.fillRect(0,150,W,91);
  c.fillStyle='#efd7a0';c.fillRect(0,154,W,3);c.fillRect(0,237,W,3);
  c.fillStyle='#f4e3bd';for(let x=30;x<W;x+=40)c.fillRect(x,196,20,3);
  for(let i=1;i<=5;i++){const x=raceX(i);c.fillStyle='#e9d8a6';c.fillRect(x,155,2,80);oval(c,x,238,9,5,'#f4dd92');}
  // Two little training logs, jumped over at checkpoints 2 and 4.
  for(const i of [2,4]){const x=(raceX(i-1)+raceX(i))/2;c.fillStyle='#795135';c.fillRect(x-8,210,16,25);oval(c,x,210,8,5,'#ad8052');}
  const x=593;for(let row=0;row<5;row++)for(let col=0;col<3;col++){c.fillStyle=(row+col)%2?'#583d33':'#fff4cf';c.fillRect(x+col*8,100+row*8,8,8);}c.fillStyle='#71513e';c.fillRect(x,98,3,53);
 }else{
  oval(c,320,210,305,53,'#a9c17c');oval(c,320,211,250,40,'#d8cb92');
  for(const [x,y] of [[35,205],[113,245],[543,245],[603,211]]) sprite(c,'scenery','flowers',x,y,35);
  sprite(c,'scenery','mushrooms',82,174,50);sprite(c,'scenery','crystals',558,172,60);
 }
}
export const raceX=step=>78+step*101;
function drawAnimal(c,id,x,y,h,t,action,progress,flip=false){
 const move=action==='fetch'||action==='run'||action==='jump';
 const bob=move?Math.abs(Math.sin(t*16))*8:Math.sin(t*3)*2;
 const happy=action==='happy'?Math.abs(Math.sin(t*4))*9:0;
 const jump=action==='jump'?Math.sin(progress*Math.PI)*46:0;
 const chew=action==='eat'&&progress>.35&&progress<.9?Math.sin(t*19)*.065:0;
 oval(c,x,y+2,32,7,'#31533955');
 if(!sprite(c,'pets',id,x,y-bob-happy-jump,h,flip,1+chew+(move?Math.sin(t*16)*.055:Math.sin(t*3)*.015))){
  emoji(c,({leaf:'🐇',aqua:'🐉',flame:'🐲',frost:'🦊',griffin:'🦅',unicorn:'🦄'})[id]||'🐾',x,y-h/2,Math.round(h*.75));
 }
}
function drawScene(c,state,t){
 const {id,kind,action='idle',progress=0,step=0,partner=null}=state;
 const p=clamp(progress),q=ease(p);
 if(kind==='race'){
  const x=raceX(step+(action==='run'||action==='jump'?q:0));
  if(Number.isInteger(partner)){oval(c,raceX(partner),175,17,4,'#674e3c55');emoji(c,'⭐',raceX(partner),159,26);}
  drawAnimal(c,id,x,231,80,t,action,p);
  if(action==='happy')emoji(c,'✨',x,113,35);
  return;
 }
 let x=kind==='fetch'?151:320;
 if(kind==='fetch'){
  const target=500;
  if(action==='fetch'){
   // Ball arcs out, pet runs toward it, then returns carrying the ball.
   if(p<.26){const b=p/.26;emoji(c,'🎾',lerp(185,target,b),177-Math.sin(b*Math.PI)*89,38);}
   else if(p<.60){x=lerp(151,target,ease((p-.26)/.34));emoji(c,'🎾',target,191,36);}
   else{x=lerp(target,151,ease((p-.60)/.40));}
  }else emoji(c,'🎾',188,194,37);
  drawAnimal(c,id,x,213,115,t,action,p,action==='fetch'&&p>.6);
  if(action==='fetch'&&p>=.6)emoji(c,'🎾',x-30,170,28);
  if(action==='happy')emoji(c,'♥',x,77,38);
 }else{
  if(action==='eat'){
   const foodX=lerp(450,355,ease(Math.min(1,p/.35)));
   if(p<.91)emoji(c,'🍎',foodX,185,Math.max(9,40*(1-Math.max(0,p-.35)/.65)));
   for(let i=0;i<4;i++) if(p>.35&&p<.9){const f=(p*4+i*.23)%1;oval(c,346+Math.cos(i*2)*f*28,160+f*28,3,3,'#f4c371');}
  }else if(kind==='feed'&&action!=='happy') emoji(c,'🍎',450,190,42);
  drawAnimal(c,id,x,218,142,t,action,p);
  if(action==='happy'||(action==='eat'&&p>.85))emoji(c,'💖',x+49,68,38);
 }
}

// getState and valid are supplied by the modal controller; completion cannot outlive its canvas.
export function mountPetScene(canvas,getState,valid,onFrame){
 loadWorld2Art();
 const c=canvas.getContext('2d'),back=document.createElement('canvas');back.width=W;back.height=H;
 let revision=-1,last=null,elapsed=0,paint=0;
 function tick(now){
  if(!canvas.isConnected||!valid())return;
  if(document.hidden){last=null;requestAnimationFrame(tick);return;}
  const delta=last===null?0:Math.min(50,now-last);last=now;elapsed+=delta;
  onFrame?.(delta);
  if(!canvas.isConnected||!valid())return;
  if(now-paint>=30||paint===0){
   paint=now;
   const state=getState(),rev=artRevision();
   if(rev!==revision){landscape(back.getContext('2d'),state.kind==='race');revision=rev;}
   c.drawImage(back,0,0);drawScene(c,state,elapsed/1000);
  }
  requestAnimationFrame(tick);
 }
 requestAnimationFrame(tick);
}

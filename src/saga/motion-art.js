// Pose animation uses the original six-direction painted heroes. Separate foot
// slices, weighted torso motion and class-specific anticipation/release/recovery
// keep character identity while using no extra large sprite downloads.
import {drawImportedHero} from '../render-2d/hero-animation.js';
import {SPRITES,dressed} from '../render-2d/sprites.js';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const tau=Math.PI*2;
const oval=(c,x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fill();};
function stroke(c,col,w){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';}
function segment(c,x,y,x2,y2,col,w){stroke(c,col,w);c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();}
function spark(c,x,y,r,col){c.fillStyle=col;c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,z=i%2?r*.34:r;const xx=x+Math.cos(a)*z,yy=y+Math.sin(a)*z;i?c.lineTo(xx,yy):c.moveTo(xx,yy);}c.closePath();c.fill();}
export function motionPose(h,time){
 const a=h.motion,walk=h.move&&!a,phase=h.walk*11,foot=walk?Math.sin(phase)*5:0;
 const p=a?clamp(a.elapsed/a.duration,0,1):0;
 const anticipation=a?clamp(a.elapsed/a.release,0,1):0,recovery=a?clamp((a.elapsed-a.release)/(a.duration-a.release),0,1):0;
 const thrust=a?(a.released?Math.sin((1-recovery)*Math.PI/2):-.3*anticipation):0;
 const dir=a?.aim||h.aim,sign=Math.abs(dir.x)>.15?Math.sign(dir.x):h.face;
 let lean=walk?sign*(.06+Math.sin(phase)*.04):Math.sin(time*2.9)*.012,bob=walk?Math.abs(Math.sin(phase))*6:Math.sin(time*3)*1.4,stretch=walk?1+Math.sin(phase*2)*.025:1,lift=0;
 if(a){const k=a.kind,style=h.char;lean=sign*(style==='luna'?(k===1?.24:.17):style==='mimi'?-.11:.06)*thrust;
 bob=k===3?14*Math.sin(Math.PI*p):4*Math.sin(Math.PI*p);stretch=k===3?1+.1*Math.sin(Math.PI*p):1+.06*thrust;lift=(k===2&&style!=='coco'?8:3)*Math.sin(Math.PI*p);}
 return {foot,lean,bob,stretch,dx:(dir.x||0)*thrust*20,dy:(dir.y||0)*thrust*10-lift,walk,phase,p,thrust};
}
// wear: the clothes (characters/outfits.js); the simulation knows nothing about them.
export function drawHeroMotion(c,h,time,wear=''){
 const pose=motionPose(h,time),a=h.motion,dir=h.dir,mirror=(dir==='front45'||dir==='back45')&&h.face<0,img=SPRITES[dressed(h.char,wear)]?.[dir==='side'?(h.face<0?'sideL':'sideR'):dir]||SPRITES[h.char]?.front;
 oval(c,h.x,h.y+4,32-pose.bob*.25,10,'#02090d77');
 if(pose.walk){for(let i=0;i<2;i++){const phase=(pose.phase+i*Math.PI)%(tau),alpha=Math.max(0,Math.sin(phase));if(alpha>.2)oval(c,h.x+(i?13:-13)-h.aim.x*12,h.y+4-h.aim.y*12,4+alpha*4,2,'#e9e6cd'+Math.floor(alpha*95).toString(16).padStart(2,'0'));}}
 if(a&&a.kind===3){c.save();c.globalAlpha=.35+.25*Math.sin(pose.p*Math.PI);stroke(c,h.char==='coco'?'#b8c0ff':h.char==='mimi'?'#c7f3aa':'#ffe0a0',3);for(let i=0;i<2;i++){c.beginPath();c.ellipse(h.x,h.y,45+i*13,17+i*5,0,time*3+i,time*3+i+4.6);c.stroke();}c.restore();}
 const imported=drawImportedHero(c,wear?{...h,wear}:h,time);
 if(!imported){
 c.save();c.translate(h.x+pose.dx,h.y+pose.dy-pose.bob);c.rotate(pose.lean);c.scale(mirror?-1:1,pose.stretch);
 if(h.inv>0)c.globalAlpha=.76+Math.abs(Math.sin(time*14))*.24;
 if(img){const height=105,w=height*img.width/img.height;
  if(pose.walk){const cut=Math.floor(img.height*.82),top=height*cut/img.height,lower=height-top,half=Math.floor(img.width/2),dl=w*half/img.width;
   // The original silhouette and equipment remain intact; only its feet step.
   c.drawImage(img,0,0,img.width,cut+2,-w/2,-height,w,top+height*2/img.height);
   c.drawImage(img,0,cut,half+1,img.height-cut,-w/2,-lower-pose.foot,dl+1,lower+pose.foot);
   c.drawImage(img,half,cut,img.width-half,img.height-cut,-w/2+dl,-lower+pose.foot,w-dl,lower-pose.foot);
  }else c.drawImage(img,-w/2,-height,w,height);
 }else oval(c,0,-29,24,30,'#dce8f2');
 c.restore();
 }
 // Anticipation: a directional weapon/charge trace follows the painted character.
 if(a&&!imported){const v=a.aim,angle=Math.atan2(v.y,v.x),p=pose.p,build=Math.min(1,a.elapsed/a.release);c.save();c.translate(h.x+pose.dx,h.y-40+pose.dy-pose.bob);c.rotate(angle);
  if(h.char==='luna'){const swing=a.kind===1?Math.PI*2*p:-1.1+2.8*p;const r=a.kind===3?76:56;c.rotate(swing);segment(c,12,0,r,0,'#f7dd8d',6);segment(c,21,0,r,0,'#fff3c9',2);segment(c,16,-8,16,8,'#c69c55',5);}
  else if(h.char==='mimi'){const draw=build*(a.released?Math.max(0,1-p):1);stroke(c,'#f6d991',4);c.beginPath();c.arc(14,0,27,-1.05,1.05);c.stroke();c.beginPath();c.moveTo(27,-23);c.lineTo(15-18*draw,0);c.lineTo(27,23);c.stroke();segment(c,-2-12*draw,0,48,0,'#fff6c3',2);}
  else{const r=8+9*build;oval(c,44,0,r,r,'#b7abff85');oval(c,44,0,r*.52,r*.52,'#fff2ff');for(let i=0;i<3;i++){const z=time*8+i*tau/3;spark(c,44+Math.cos(z)*22,Math.sin(z)*22,4,'#d9d0ff');}}
  c.restore();
 }
 if(h.shield>0){c.save();stroke(c,'#a0ebffc0',3);c.beginPath();c.arc(h.x,h.y-43,48,0,tau);c.stroke();c.restore();}
}
export function drawCombatFx(c,a){
 const p=clamp(1-a.t/a.max,0,1),alpha=1-p,r=a.r;
 c.save();c.translate(a.x,a.y-18);c.globalAlpha=Math.max(0,alpha);
 if(['slash','spin','dawn'].includes(a.kind)){
  c.rotate(a.angle||0);const begin=a.kind==='spin'?p*tau:-1.25+p*.8,end=begin+(a.kind==='slash'?2.1:a.kind==='spin'?4.9:tau);
  for(let i=0;i<3;i++){stroke(c,i===0?'#ffefbf':'#e9b75f',i===0?12:5);c.beginPath();c.ellipse(0,0,r*(.36+p*.64)-i*12,r*(.29+p*.43)-i*6,0,begin-i*.3,end-i*.15);c.stroke();}
  if(a.kind==='dawn')for(let i=0;i<10;i++){const z=i*tau/10;spark(c,Math.cos(z)*r*p,Math.sin(z)*r*p*.7,8+10*alpha,'#fff2ad');}
 }else if(a.kind==='star-rain'||a.kind==='meteor'){
  for(let i=0;i<9;i++){const z=i*2.399,rr=r*(.18+(i%4)*.18),x=Math.cos(z)*rr,y=Math.sin(z)*rr*.58,fall=(1-clamp(p*1.5-i*.025,0,1))*175;const col=a.kind==='meteor'?'#ffaa87':'#e9f7a9';segment(c,x+32,y-fall-54,x,y-fall,col,6);spark(c,x,y-fall,11,col);if(fall<15)oval(c,x,y,20+22*p,10+8*p,col+'70');}
 }else if(a.kind==='frost'){for(let i=0;i<8;i++){const z=i*tau/8;const x=Math.cos(z)*r*p,y=Math.sin(z)*r*p*.56;segment(c,x,y,x+Math.cos(z)*28,y+Math.sin(z)*28,'#b5ecff',6);spark(c,x,y,12,'#d8f9ff');}}
 else if(['charge','archer','heal','shield','wind'].includes(a.kind)){const col=a.kind==='heal'?'#9dffd2':a.kind==='wind'?'#d0f8ff':a.kind==='shield'?'#b1e9ff':'#f6e5ae';
  for(let i=0;i<2;i++){stroke(c,col,3+i);c.beginPath();c.ellipse(0,0,r*(.25+p*.75)-i*4,r*(.13+p*.37)-i*3,0,p*3+i,p*3+i+5.6);c.stroke();}
  for(let i=0;i<5;i++){const z=i*tau/5+p*2;spark(c,Math.cos(z)*r*p,Math.sin(z)*r*p*.6-p*35,5,col);}
  if(a.kind==='heal'){segment(c,0,-40-p*45,0,-17-p*45,col,5);segment(c,-12,-29-p*45,12,-29-p*45,col,5);}
 }else{const colors={strike:'#fff3bb',clear:'#bcffd8',hurt:'#ff8069',ultimate:'#ffd470'};const col=colors[a.kind]||'#fff';for(let i=0;i<7;i++){const z=i*tau/7;const d=r*p;spark(c,Math.cos(z)*d,Math.sin(z)*d*.66,5+5*alpha,col);}}
 c.restore();
}

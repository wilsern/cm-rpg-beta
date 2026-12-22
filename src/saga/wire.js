// Saga traffic is separate from the older island/forest protocol. Only the host
// simulates enemies, attacks, inventory and the shared journal.
export const sagaWire={receive:null};
import {RELEASED_CHAPTERS} from './chapters.js';
const chapter=v=>Number.isInteger(v)&&v>=0&&v<RELEASED_CHAPTERS;
const chars=['luna','mimi','coco'],actions=['red','blue','buy-red','buy-blue','0','1','2','3'];
const axis=v=>Number.isFinite(v)?Math.max(-1,Math.min(1,v)):0;
const id=v=>typeof v==='string'&&/^[a-z0-9-]{1,40}$/.test(v);
export function cleanSagaMessage(m){
 if(m.t==='saga-join')return chars.includes(m.char)&&chapter(m.chapter)?{t:m.t,char:m.char,chapter:m.chapter}:null;
 if(m.t==='saga-chapter')return chapter(m.chapter)?{t:m.t,chapter:m.chapter}:null;
 if(!id(m.run))return null;
 if(m.t==='saga-leave'||m.t==='saga-closed')return {t:m.t,run:m.run};
 if(m.t==='saga-vault'){if(['gold','red','blue','swap'].includes(m.offer))return {t:m.t,run:m.run,offer:m.offer};if(id(m.id)&&typeof m.accept==='boolean')return {t:m.t,run:m.run,id:m.id,accept:m.accept};return null;}
 if(m.t==='saga-input')return {t:m.t,run:m.run,x:axis(m.x),y:axis(m.y),attack:m.attack===true,action:actions.includes(m.action)?m.action:null};
 if(m.t==='saga-state'){
  if(!chapter(m.chapter)||typeof m.payload!=='string'||m.payload.length>120000)return null;
  try{const v=JSON.parse(m.payload);let nodes=0;
   function safe(a,depth=0){if(++nodes>16000||depth>12)return false;if(a===null||typeof a==='boolean')return true;if(typeof a==='string')return a.length<120;if(typeof a==='number')return Number.isFinite(a)&&Math.abs(a)<1e8;if(Array.isArray(a))return a.length<=250&&a.every(x=>safe(x,depth+1));return a&&typeof a==='object'&&Object.keys(a).length<=50&&Object.entries(a).every(([k,x])=>!['__proto__','constructor','prototype'].includes(k)&&safe(x,depth+1));}
   const hero=h=>h&&chars.includes(h.char)&&Number.isFinite(h.x)&&Number.isFinite(h.y)&&Number.isFinite(h.hp)&&Number.isFinite(h.mp)&&h.maxHp>0&&h.maxMp>0&&h.wallet&&Array.isArray(h.cool)&&h.cool.length===4&&h.aim;
   if(!safe(v)||Object.keys(v).some(k=>!['hero','partner','phase','boss','foes','fx','hazards','bolts','stones','springs','expedition','time','vault'].includes(k))||!hero(v.hero)||!hero(v.partner)||!['explore','approach','boss','won','lost'].includes(v.phase)||!v.boss||!Array.isArray(v.foes)||!Array.isArray(v.fx)||!Array.isArray(v.hazards)||!Array.isArray(v.bolts)||!Array.isArray(v.stones)||!Array.isArray(v.springs)||!Array.isArray(v.expedition?.camps)||v.expedition.camps.length!==3)return null;
   return {t:m.t,run:m.run,chapter:m.chapter,state:v};
  }catch{return null;}
 }
 return null;
}
export function snapshot(s,run){
 const {hero,partner,phase,boss,foes,fx,hazards,bolts,stones,springs,expedition,time,vault}=s;
 return {t:'saga-state',run,chapter:s.index,payload:JSON.stringify({hero,partner,phase,boss,foes,fx,hazards,bolts:bolts.map(({owner,target,...a})=>a),stones,springs,expedition,time,vault})};
}

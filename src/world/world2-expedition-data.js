// Extra forest missions are optional and never change the eight story stages or four leaves.
export const EXTRA_ROOMS = Object.freeze({
 'training-area': {kind:'target',theme:'clearing',count:8,reward:[20,12,0],xy:[150,1630]},
 'storage-cave': {kind:'memory',theme:'cave',lengths:[3,4],reward:[20,15,2],xy:[370,1630]},
 'item-shop': {kind:'market',theme:'market',count:6,reward:[25,18,0],xy:[665,1450]},
 'heal-house': {kind:'herbs',theme:'rest',count:4,reward:[15,10,0],xy:[855,1450],heal:true},
 'spirit-spring': {kind:'switch',theme:'spring',count:4,reward:[30,24,0],xy:[1875,880],heal:true},
 'energy-core': {kind:'rotate',theme:'core',count:4,reward:[40,30,0],xy:[2310,1300]},
 'canopy-dock': {kind:'target',theme:'canopy',count:6,reward:[30,25,0],xy:[860,520]},
 'wind-shrine': {kind:'memory',theme:'wind',lengths:[3,4,5],reward:[40,35,0],xy:[1060,520]},
 'shadow-nest': {kind:'battle',theme:'shadow',waves:['forest-wolf','thorn-beetle','shadow-sprout'],reward:[65,50,1],xy:[325,480]},
 'spirit-sanctuary': {kind:'restore',theme:'sanctuary',count:4,reward:[80,60,2],xy:[515,480],requiresBoss:true}
});
export const EXTRA_IDS=Object.keys(EXTRA_ROOMS);
export const TWIN_STEPS=10;
// Structured, deterministic target patterns; different rounds exercise observation,
// recall, arithmetic and planning without time penalties.
const choose=(n,rand)=>Math.floor(rand()*n);
const runes=(n,max,rand)=>Array.from({length:n},()=>choose(max,rand));
const toggle=(a,i)=>a.map((v,j)=>Math.abs(i-j)<=1?!v:v);
const patterns=[[true,false,true],[true,true,false],[true,true,true],[false,true,true]];
const market=[[2,3],[5,2],[8,-3],[4,4],[10,-4],[6,3]];
export function newExtraRun(id,rand=Math.random){
 const cfg=EXTRA_ROOMS[id];if(!cfg||cfg.kind==='battle')return null;
 const s={id,kind:cfg.kind,theme:cfg.theme,round:0,step:0,done:false,preview:false};
 if(cfg.kind==='memory'){s.sequences=cfg.lengths.map(n=>runes(n,3,rand));s.preview=true;}
 else if(cfg.kind==='switch')s.switches=[...patterns[0]];
 else if(cfg.kind==='rotate'){
  s.targets=Array.from({length:cfg.count},()=>runes(3,3,rand));
  s.rotations=Array.from({length:cfg.count},(_,i)=>s.targets[i].map((v,j)=>(v+1+(j+i)%2)%3));
  s.values=[...s.rotations[0]];
 }else if(cfg.kind==='market'){
  s.orders=market.map(([a,b],i)=>{const v=a+b,c=[Math.max(0,v-1),v,v+1],shift=i%3;return {a,b,v,choices:c.slice(shift).concat(c.slice(0,shift))};});
 }else s.targets=cfg.kind==='restore'?[0,1,2,3]:runes(cfg.count,3,rand);
 return s;
}
export function extraView(s){
 const cfg=EXTRA_ROOMS[s.id];if(!cfg)return null;
 if(s.kind==='memory')return {sequence:s.sequences[s.round],target:null,count:s.sequences.length,preview:s.preview};
 if(s.kind==='rotate')return {target:s.targets[s.round],count:cfg.count,values:s.values};
 if(s.kind==='switch')return {values:s.switches,count:cfg.count};
 if(s.kind==='market')return {order:s.orders[Math.min(s.step,cfg.count-1)],count:cfg.count};
 return {target:s.targets[Math.min(s.step,cfg.count-1)],count:cfg.count};
}
export function extraPick(s,i){
 if(!s||s.done||!Number.isInteger(i)||i<0||i>(s.kind==='restore'?3:2))return 'ignored';
 const cfg=EXTRA_ROOMS[s.id];if(!cfg)return 'ignored';
 const finish=()=>{s.done=true;return 'done';};
 if(s.kind==='memory'){
  if(s.preview){if(i!==0)return 'ignored';s.preview=false;return 'go';}
  if(i!==s.sequences[s.round][s.step]){s.preview=true;s.step=0;return 'retry';}
  if(++s.step<s.sequences[s.round].length)return 'go';
  if(s.round+1===s.sequences.length)return finish();
  s.round++;s.step=0;s.preview=true;return 'round';
 }
 if(s.kind==='switch'){
  s.switches=toggle(s.switches,i);if(s.switches.some(Boolean))return 'go';
  if(s.round+1===cfg.count)return finish();s.round++;s.switches=[...patterns[s.round]];return 'round';
 }
 if(s.kind==='rotate'){
  s.values[i]=(s.values[i]+1)%3;
  if(s.values.some((v,j)=>v!==s.targets[s.round][j]))return 'go';
  if(s.round+1===cfg.count)return finish();s.round++;s.values=[...s.rotations[s.round]];return 'round';
 }
 const correct=s.kind==='market'?s.orders[s.step].choices[i]===s.orders[s.step].v:s.targets[s.step]===i;
 if(!correct)return 'retry';
 if(++s.step>=cfg.count)return finish();return 'go';
}
export const twinTarget=step=>[0,2,1,0,1,2,2,0,1,2][step]??null;
export const twinTurn=step=>step%2===0?'host':'guest';
// Host is the only device that can advance a shared round; stale, invalid and
// duplicate attempts fail before touching progress.
export function advanceTwinStep(step,role,submittedStep,pick){
 if(!Number.isInteger(step)||step<0||step>=TWIN_STEPS||submittedStep!==step||role!==twinTurn(step)||pick!==twinTarget(step))return step;
 return step+1;
}

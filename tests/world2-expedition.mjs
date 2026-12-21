import assert from 'node:assert/strict';
import {EXTRA_IDS,EXTRA_ROOMS,newExtraRun,extraView,extraPick,advanceTwinStep,twinTurn,twinTarget,TWIN_STEPS} from '../src/world/world2-expedition-data.js';
globalThis.self={CM_BUILD:{betaDirectWorld2:true,version:'test'}};
const {newWorld2,cleanWorld2,extraRoomOpen,claimExtraRoom,claimTwinRoom,world2ExtraDoors}=await import('../src/world/world2-mission.js');
import {WORLD2_STORY,W2_MISSION_ROOMS} from '../src/world/world2-story.js';
import {W2_PLACES,W2_SPIRIT_LEAVES,PET_STATIONS} from '../src/world/world2-map.js';
import {waterAt} from '../src/world/world2-terrain.js';
import {cleanRoomTrial} from '../src/net/protocol.js';
const full=()=>({w2:cleanWorld2({claimed:WORLD2_STORY.chapters.map(c=>c.id),leaves:['leaf1','leaf2','leaf3','leaf4']})});
const p=full();assert.equal(p.w2.stage,8);
assert.equal(Object.keys(W2_MISSION_ROOMS).length+WORLD2_STORY.sideQuests.length+EXTRA_IDS.length,24);
for(const id of EXTRA_IDS){
 assert(extraRoomOpen(p,id));assert.deepEqual(claimExtraRoom(p,id),EXTRA_ROOMS[id].reward);assert.equal(claimExtraRoom(p,id),null);
}
assert.equal(p.w2.extraRooms.length,10);assert(claimTwinRoom(p));assert(!claimTwinRoom(p));
const cleaned=cleanWorld2({...p.w2,extraRooms:[...p.w2.extraRooms,'<bad>','training-area']});assert.deepEqual(cleaned.extraRooms,p.w2.extraRooms);assert(cleaned.twinRoom);
const old=cleanWorld2({claimed:['entrance','fairy'],leaves:[],rooms:['ranger-hut']});assert.equal(old.stage,2);assert.deepEqual(old.extraRooms,[]);assert.equal(old.twinRoom,false);
assert(!extraRoomOpen({w2:{...newWorld2(),stage:7}},'spirit-sanctuary'));
for(const d of world2ExtraDoors(p)){
 assert(!waterAt(d.x,d.y),d.room.id+' in water');
 for(const s of [...W2_PLACES,...W2_SPIRIT_LEAVES,...PET_STATIONS])assert(Math.hypot(d.x-s.x,d.y-s.y)>78,d.room.id+' conflicts with '+s.id);
}
for(const id of EXTRA_IDS.filter(x=>EXTRA_ROOMS[x].kind!=='battle')){
 const s=newExtraRun(id,()=>.41);let tries=0;
 while(!s.done&&tries++<150){
  const v=extraView(s);
  if(s.kind==='memory'){if(s.preview)extraPick(s,0);else extraPick(s,v.sequence[s.step]);}
  else if(s.kind==='switch'){
   // Solve the three-light toggles by trying all masks and taking the first correct tap.
   const mask=[0,1,2,3,4,5,6,7].find(m=>v.values.map((x,j)=>[0,1,2].reduce((y,i)=>m&(1<<i)&&Math.abs(i-j)<=1?!y:y,x)).every(x=>!x));
   const i=[0,1,2].find(i=>mask&(1<<i));assert.notEqual(i,undefined);extraPick(s,i);
  }else if(s.kind==='rotate'){extraPick(s,v.values.findIndex((x,i)=>x!==v.target[i]));}
  else if(s.kind==='market')extraPick(s,v.order.choices.indexOf(v.order.v));
  else extraPick(s,v.target);
 }
 assert(s.done,id+' did not terminate');assert.equal(extraPick(s,0),'ignored');
}
let step=0;
for(let i=0;i<TWIN_STEPS;i++){
 assert.equal(advanceTwinStep(step,twinTurn(step),step-1,twinTarget(step)),step);
 assert.equal(advanceTwinStep(step,twinTurn(step)==='host'?'guest':'host',step,twinTarget(step)),step);
 assert.equal(advanceTwinStep(step,twinTurn(step),step,(twinTarget(step)+1)%3),step);
 step=advanceTwinStep(step,twinTurn(step),step,twinTarget(step));
}
assert.equal(step,TWIN_STEPS);assert.equal(advanceTwinStep(step,'host',step,0),step);
assert.equal(cleanRoomTrial({id:'<evil>',step:2,pick:1}),null);assert.equal(cleanRoomTrial({id:'abc',step:999,pick:1}),null);assert.deepEqual(cleanRoomTrial({id:'abc',step:2,pick:100,claimed:false}),{id:'abc',step:2,pick:null,claimed:false});
console.log('PASS: all 24 room definitions, all optional puzzle engines, one-time claims, migration, safe map doors and host turn validation');

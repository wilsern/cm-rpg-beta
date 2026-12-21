// World 2 mission progression. State is stored per player, never shared between tablet profiles.
import { BUILD } from '../app/build.js';
import { complete as paradiseComplete } from './mission.js';
import { W2_SPIRIT_LEAVES } from './world2-map.js';
import { WORLD2_STORY } from './world2-story.js';
export const W2_STAGES = ['entrance','fairy','leaf1','leaf2','leaf3','ruins','leaf4','shadow-king'];
export const W2_REWARDS = {
  entrance:[10,10], fairy:[20,15], leaf1:[30,20], leaf2:[35,25], leaf3:[40,30],
  ruins:[45,35], leaf4:[50,40], 'shadow-king':[120,100]
};
export const newWorld2 = () => ({ stage:0, claimed:[], leaves:[], sideQuests:[], rooms:[], bossDefeated:false });
export function cleanWorld2(raw) {
  const s = newWorld2();
  if (!raw || typeof raw !== 'object') return s;
  const valid = new Set([...W2_STAGES,'side-mushroom','side-lake','side-wolf','side-grotto','side-sprite','side-ruins']);
  s.claimed = Array.isArray(raw.claimed) ? [...new Set(raw.claimed.filter(x=>valid.has(x)))] : [];
  s.leaves = Array.isArray(raw.leaves) ? [...new Set(raw.leaves.filter(x=>W2_SPIRIT_LEAVES.some(l=>l.id===x)))].slice(0,4) : [];
  s.sideQuests = Array.isArray(raw.sideQuests) ? [...new Set(raw.sideQuests.filter(x=>/^side-[a-z-]{2,24}$/.test(x)))].slice(0,6) : [];
  s.rooms = Array.isArray(raw.rooms) ? [...new Set(raw.rooms.filter(x=>/^[a-z-]{2,32}$/.test(x)))].slice(0,24) : [];
  let stage=0; while(stage<W2_STAGES.length && s.claimed.includes(W2_STAGES[stage]) && (!W2_STAGES[stage].startsWith('leaf') || s.leaves.includes(W2_STAGES[stage]))) stage++;
  s.claimed=s.claimed.filter(id=>!W2_STAGES.includes(id)||W2_STAGES.indexOf(id)<stage);
  s.stage=stage;
  s.bossDefeated=stage===W2_STAGES.length;
  return s;
}
// The preview flag is set only in the isolated beta build; the normal unlock remains strict.
export const world2Access = (p, preview = false) => !!p && (preview === true || paradiseComplete(p));
export const world2Unlocked = p => world2Access(p, BUILD.betaDirectWorld2);
export const world2State = p => (p.w2 && typeof p.w2==='object' ? p.w2 : (p.w2=newWorld2()));
export const world2Objective = p => W2_STAGES[world2State(p).stage] || null;
export const world2Complete = p => world2State(p).bossDefeated;
export function claimSpiritLeaf(p,id) {
  if (!world2Unlocked(p) || !W2_SPIRIT_LEAVES.some(x=>x.id===id)) return false;
  const s=world2State(p); if(s.leaves.includes(id)) return false;
  const required = W2_SPIRIT_LEAVES.findIndex(x=>x.id===id);
  if(required>0 && !s.leaves.includes(W2_SPIRIT_LEAVES[required-1].id)) return false;
  s.leaves.push(id); return true;
}
export function advanceWorld2(p,id) {
  if (!world2Unlocked(p)) return null;
  const s=world2State(p); if(W2_STAGES[s.stage]!==id || s.claimed.includes(id)) return null;
  if(id.startsWith('leaf') && !s.leaves.includes(id)) return null;
  if(id==='shadow-king' && s.leaves.length!==4) return null;
  s.claimed.push(id); s.stage++;
  if(id==='shadow-king') s.bossDefeated=true;
  return W2_REWARDS[id] || null;
}
export function world2RoomOpen(p,roomId) {
  if (!world2Unlocked(p)) return false;
  const room = WORLD2_STORY.rooms.find(r => r.id === roomId);
  if (!room) return false;
  const placeIndex = ['entrance','village','mushroom','lake','crystal','ruins','canopy','heart'].indexOf(room.place);
  return placeIndex >= 0 && world2State(p).stage >= Math.min(placeIndex, 7);
}
export function visitWorld2Room(p,roomId) {
  if (!world2RoomOpen(p,roomId)) return false;
  const s=world2State(p); if(s.rooms.includes(roomId)) return false;
  s.rooms.push(roomId); return true;
}
export function world2SideQuestAvailable(p,id) {
  const q = WORLD2_STORY.sideQuests.find(x => x.id === id);
  return !!q && world2RoomOpen(p,q.room) && !world2State(p).sideQuests.includes(id);
}
export function claimWorld2SideQuest(p,id) {
  if(!world2SideQuestAvailable(p,id)) return false;
  const s=world2State(p); if(s.sideQuests.includes(id)||s.sideQuests.length>=6) return false;
  s.sideQuests.push(id); return true;
}

// The map and the proximity trigger share the same room entrances.
export function world2Doors(p, places) {
  const doors=[];
  for (const quest of WORLD2_STORY.sideQuests) {
    if (!world2SideQuestAvailable(p,quest.id)) continue;
    const room=WORLD2_STORY.rooms.find(r=>r.id===quest.room);
    const place=places.find(v=>v.id===room.place);
    doors.push({quest,room,x:place.x+(room.id==='hidden-grotto'||room.id==='ancient-library'?95:-95),y:place.y+120});
  }
  return doors;
}

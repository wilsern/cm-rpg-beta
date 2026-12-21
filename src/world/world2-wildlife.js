// World 2 encounters are per hero, like its existing story quests. They do not
// join or alter the host's shared World 1/Island enemy protocol.
import { G, P } from '../app/game-state.js';
import { W2_ENEMIES } from './world2-map.js';
const nests=[
 [385,1420,0],[590,1370,0],[880,1210,1],[1110,1150,1],
 [1270,970,2],[1535,855,0],[1900,835,3],[2050,1060,2],
 [2295,1200,2],[1700,505,3],[1530,445,4],[1160,425,4],
 [850,460,1],[550,430,4],[650,1070,0],[1010,900,1],
 [325,660,3],[2370,730,3],[1950,300,4],[1200,1550,1]
];
let owner=null, defeated=new Map(), selected=null;
function scope(){const p=P();if(p!==owner){owner=p;defeated=new Map();selected=null;}}
export function wildMobs(){
 scope();if(!owner)return [];
 return nests.flatMap(([x,y,k],i)=>{
   if((defeated.get(i)||0)>G.T)return [];
   const angle=G.T*(.55+i%3*.14)+i*2.4;
   return [{id:i,x:x+Math.cos(angle)*28,y:y+Math.sin(angle)*19,face:Math.sin(angle)>0?-1:1,enemy:W2_ENEMIES[k],phase:angle}];
 });
}
export function selectWildMob(x,y){
 const candidates=wildMobs().filter(m=>Math.hypot(x-m.x,y-(m.y-25))<46).sort((a,b)=>Math.hypot(x-a.x,y-a.y)-Math.hypot(x-b.x,y-b.y));
 selected=candidates[0]?.id??null;return selected!==null;
}
export function nearbyWildMob(){
 if(selected===null)return null;
 const m=wildMobs().find(m=>m.id===selected);
 if(!m){selected=null;return null;}
 if(Math.hypot(G.hero.x-m.x,G.hero.y-m.y)>85)return null;
 selected=null;return m;
}
export function defeatWildMob(id){scope();defeated.set(id,G.T+45);selected=null;}
export function cancelWildTarget(){selected=null;}

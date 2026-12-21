// Shared river geometry: rendering and walking use the same crossing spans.
// Keep both existing main story paths open, and provide a southern shortcut.
export const RIVER_BANKS=[[0,1390],[240,1425],[350,1450],[535,1380],[760,1360],[960,1430],[1150,1480],[1340,1430],[1550,1490],[1800,1560]];
export const BRIDGES=[350,966,1340];
export function riverX(y){
 for(let i=1;i<RIVER_BANKS.length;i++){const a=RIVER_BANKS[i-1],b=RIVER_BANKS[i];if(y<=b[0])return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0]);}
 return RIVER_BANKS.at(-1)[1];
}
export const onBridge=y=>BRIDGES.some(by=>Math.abs(by-y)<42);
export const waterAt=(x,y)=>(Math.abs(x-riverX(y))<49&&!onBridge(y)) || ((x-2055)/106)**2+((y-655)/72)**2<1;
export function w2Move(x,y,dx,dy){
 if(!waterAt(x+dx,y+dy))return {x:x+dx,y:y+dy};
 if(!waterAt(x+dx,y))return {x:x+dx,y};
 if(!waterAt(x,y+dy))return {x,y:y+dy};
 return {x,y};
}

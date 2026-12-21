import assert from 'node:assert/strict';
import {riverX,BRIDGES,waterAt,w2Move} from '../src/world/world2-terrain.js';
import {G} from '../src/app/game-state.js';
import {W2_PLACES,W2_SPIRIT_LEAVES,PET_STATIONS} from '../src/world/world2-map.js';
import {wildMobs,selectWildMob,nearbyWildMob,defeatWildMob,cancelWildTarget} from '../src/world/world2-wildlife.js';
for(const y of BRIDGES)assert.equal(waterAt(riverX(y),y),false);
for(const y of [100,600,1200,1550]){
 assert.equal(waterAt(riverX(y),y),true);
 const x=riverX(y)-55;assert.equal(w2Move(x,y,25,0).x,x);
}
for(const p of [...W2_PLACES,...W2_SPIRIT_LEAVES,...PET_STATIONS]) assert.equal(waterAt(p.x,p.y),false,'Blocked landmark '+p.id);
G.store={players:[{},{}],cur:0};G.T=0;
const m=wildMobs()[0];assert.equal(wildMobs().length,20);
G.T=1;assert.notEqual(wildMobs()[0].x,m.x);
const target=wildMobs()[0];G.hero.x=target.x;G.hero.y=target.y;
assert(selectWildMob(target.x,target.y-25));assert.equal(nearbyWildMob().id,target.id);
assert.equal(nearbyWildMob(),null);
defeatWildMob(target.id);assert.equal(wildMobs().length,19);
G.store.cur=1;assert.equal(wildMobs().length,20);
assert(selectWildMob(wildMobs()[0].x,wildMobs()[0].y-25));cancelWildTarget();assert.equal(nearbyWildMob(),null);
G.store.cur=0;G.T=50;assert.equal(wildMobs().length,20);
console.log('PASS: river crossings, all mission markers reachable, animated wildlife movement, selection, cooldown, per-player isolation');

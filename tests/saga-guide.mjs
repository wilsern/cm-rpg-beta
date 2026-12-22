import assert from 'node:assert/strict';
import {createRun,step,joinRun} from '../src/saga/engine.js';
import {missionGuide,guideText,guideRoute} from '../src/saga/guide.js';
import {isBlocked} from '../src/saga/realm-map.js';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function routeValid(s,route,target){assert(route.length,'missing route for realm '+s.index);let a=s.hero;for(const b of route){const n=Math.ceil(dist(a,b)/12);for(let k=1;k<=n;k++){const t=k/n;assert(!isBlocked(s,a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,18,true),'guide crosses collision');}a=b;}assert(dist(route.at(-1),target)<65);}
for(let i=0;i<10;i++){
 const s=createRun(i,'luna',null,{chapterOne:true}),before=JSON.stringify(s);
 let g=missionGuide(s);assert.equal(g.kind,'camp');for(const lang of ['en','ms','zh'])assert(guideText(g,lang).length>4);
 routeValid(s,guideRoute(s,g.target),g.target);
 for(const camp of s.map.camps)routeValid(s,guideRoute(s,camp),camp);
 assert.equal(JSON.stringify(s),before,'guide mutated gameplay');
 // Route after journal completion, from every camp to the boss including rivers.
 s.phase='approach';for(const c of s.map.camps){s.hero.x=c.x;s.hero.y=c.y;g=missionGuide(s);assert.equal(g.kind,'boss');routeValid(s,guideRoute(s,g.target),g.target);}
}
let s=createRun(1,'luna',null,{chapterOne:true}),h=s.hero,c=s.expedition.camps[0];
assert.equal(missionGuide(s,false).kind,'wait');h.x=c.x;h.y=c.y;step(s,.05);
let g=missionGuide(s);assert(['monster','attack'].includes(g.kind));c.runes=[{x:c.x+30,y:c.y+30,taken:false}];assert.equal(missionGuide(s).kind,'spore');
c.runes[0].taken=true;for(const e of c.foes)e.hp=0;assert.equal(missionGuide(s).kind,'walk');
h.hp=30;assert.equal(missionGuide(s).kind,'red');assert.equal(missionGuide(s).button,'red');h.wallet.red=0;h.wallet.gold=20;assert.equal(missionGuide(s).kind,'buyRed');
h.hp=h.maxHp;h.mp=0;assert.equal(missionGuide(s).kind,'blue');h.wallet.blue=0;assert.equal(missionGuide(s).kind,'buyBlue');
h.mp=h.maxMp;const twin=joinRun(s,'mimi');twin.hp=0;assert.equal(missionGuide(s).kind,'revive');h.hp=0;assert.equal(missionGuide(s).kind,'down');h.hp=h.maxHp;twin.hp=twin.maxHp;
s.hazards=[{kind:'circle',x:h.x,y:h.y,r:100}];assert.equal(missionGuide(s).kind,'dodge');s.hazards=[];
s.phase='boss';s.boss.shielded=true;s.foes=[{x:h.x+20,y:h.y,hp:10,moonGuard:true}];assert.equal(missionGuide(s).kind,'shield');assert.equal(missionGuide(s).button,'attack');s.phase='won';assert.equal(missionGuide(s).kind,'complete');
console.log('PASS guide all ten maps, navigation around terrain and bridges, three languages, no gameplay mutation, smart missions, potions, hazards, shields and co-op');

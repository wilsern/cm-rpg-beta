// Deterministic interaction test of the real UI action registry and saved pet state.
// The small DOM/canvas stubs allow the controller to be tested without installing Chromium.
import assert from 'node:assert/strict';
globalThis.self=globalThis;
const frames=[];globalThis.requestAnimationFrame=fn=>{frames.push(fn);return frames.length;};
globalThis.Image=class {};
globalThis.localStorage={getItem:()=>null,setItem:()=>{}};
globalThis.window={};
const ctx=new Proxy({}, {get:(_o,k)=>k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});
const elements=new Map();
const canvas=()=>({isConnected:true,getContext:()=>ctx});
const modal={hidden:false,classList:{remove(){}}};
const card={scrollTop:0,set innerHTML(html){
 for(const el of elements.values())el.isConnected=false;
 elements.clear();
 for(const m of html.matchAll(/id="([^"]+)"/g))elements.set(m[1],['petActivityCanvas','petHomeCanvas'].includes(m[1])?canvas():{dataset:{},hidden:false,disabled:false,textContent:'',isConnected:true});
}};
globalThis.document={documentElement:{},querySelectorAll:()=>[],addEventListener(){},hidden:false,getElementById:id=>id==='modal'?modal:id==='card'?card:elements.get(id)||null,createElement:()=>canvas()};
const {G}=await import('../src/app/game-state.js');
const {adoptPet}=await import('../src/systems/cards.js');
const {actions}=await import('../src/ui/actions.js');
const {sanctuary}=await import('../src/ui/cards.js');
(await import("../src/i18n/index.js")).setLang("en");
G.store={cur:0,players:[{name:'Luna',w2:{stage:8}},{name:'Mimi',w2:{stage:8}}],settings:{lang:'en'}};
const p=G.store.players[0];adoptPet(p,'leaf');
const pet=p.sanctuary.pets.leaf;
const act=(name,arg)=>actions.get(name)(arg);
let now=0;
function advance(ms){const end=now+ms;while(now<end){now+=20;for(const fn of frames.splice(0))fn(now);}}
act('pet-feed','leaf');act('pet-activity-step');act('pet-activity-step');advance(1800);
assert.equal(pet.treats,2);assert.equal(pet.fed,1);
act('pet-activity-step');advance(2000);assert.equal(pet.fed,1);
act('pet-activity-again');act('pet-activity-step');advance(300);sanctuary();advance(3000);assert.equal(pet.fed,1);
act('pet-train','leaf');
for(let i=0;i<5;i++){act('pet-activity-step');advance(1800);}
assert.equal(pet.plays,1);assert.equal(pet.bond,1);assert.equal(pet.treats,3);
act('pet-race');act('pet-race-go');
for(let i=0;i<5;i++){assert.equal(elements.get('petActivityButton').textContent.includes('Jump'),i===1||i===3);act('pet-activity-step');advance(1000);}
assert.equal(pet.races,1);assert.equal(pet.treats,5);assert(pet.bestRace>0);assert.equal(elements.get('petRaceProgress').dataset.step,'5');
act('pet-activity-again');act('pet-activity-step');
card.innerHTML='<h2 id="sleepCard">Bedtime</h2>';advance(4000);assert.equal(pet.races,1);assert(elements.has('sleepCard'));
act('pet-feed','leaf');act('pet-activity-step');document.hidden=true;advance(4000);assert.equal(pet.fed,1);document.hidden=false;advance(1800);assert.equal(pet.fed,2);
act('pet-feed','leaf');act('pet-activity-step');G.store.cur=1;advance(3000);assert.equal(pet.fed,2);
console.log('PASS animated-session controller: one reward, cancel/bedtime/hero switch, background pause, five fetches and race checkpoints');

G.store.cur=0;act('pet-home');
const home=()=>p.sanctuary.home;
for(const key of ['bed','rug','toy']){
 const old=home()[key];act('pet-decor',key);assert.equal(home()[key],(old+1)%3);
}
assert.deepEqual(home(),{bed:1,rug:1,toy:1});act('pet-decor','invalid');assert.deepEqual(home(),{bed:1,rug:1,toy:1});
act('pet-home-rest');advance(1900);assert.equal(elements.get('petRest').textContent,'Wake up');
act('pet-home-play');assert(elements.get('petToyPlay').disabled);act('pet-home-rest');act('pet-home-play');advance(2600);
assert.equal(pet.plays,1); // Room play is cosmetic, does not farm training rewards.
act('pet-bath');act('pet-bath-step');act('pet-bath-step');advance(1800);assert.equal(pet.baths||0,0);
act('pet-bath-step');advance(1800);act('pet-bath-step');advance(1800);assert.equal(pet.baths,1);
act('pet-bath-step');advance(2000);assert.equal(pet.baths,1);
act('pet-home');act('pet-bath');act('pet-bath-step');advance(200);act('pet-home');advance(2000);assert.equal(pet.baths,1);
act('pet-bath');act('pet-bath-step');card.innerHTML='<h2 id="sleepCard">Bedtime</h2>';advance(2000);assert.equal(pet.baths,1);assert(elements.has('sleepCard'));
act('pet-home');act('pet-bath');act('pet-bath-step');document.hidden=true;advance(2000);assert.equal(pet.baths,1);document.hidden=false;advance(1800);
act('pet-bath-step');advance(1800);act('pet-bath-step');advance(1800);assert.equal(pet.baths,2);
console.log('PASS illustrated cottage decor, rest and play, bath completion once, cancellation, bedtime and background pause');

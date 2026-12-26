// World 2 hero sheets: every listed file exists with the right size, all states and directions are covered, frame choice.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {lookOf} from '../src/characters/outfits.js';
import {cleanPose} from '../src/net/protocol.js';
import {HERO_ANIMATION_ATLASES as A,atlasSpecValid,animationFrame,drawImportedHero,heroSheetsReady} from '../src/render-2d/hero-animation.js';
const root=new URL('../',import.meta.url),ids=Object.keys(A);assert.equal(ids.length,3*2*7*6);   // three heroes, the usual and the desert clothes
let bytes=0;for(const id of ids){
 const a=A[id];assert(atlasSpecValid(a),id);const b=readFileSync(new URL(a.path,root));bytes+=b.length;
 assert.equal(b.toString('latin1',0,4)+b.toString('latin1',8,12),'RIFFWEBP',id);assert.equal(b.toString('latin1',12,16),'VP8X',id);
 assert.equal(b.readUIntLE(24,3)+1,a.width*a.columns,id+' width');assert.equal(b.readUIntLE(27,3)+1,a.height*Math.ceil(a.frames/a.columns),id+' height');assert(b[20]&16,id+' transparent');
}
assert(bytes<7e6,'download stays modest: '+bytes);assert.equal(readdirSync(new URL('assets/characters/animated/',root)).length,ids.length,'no unused files');
const at=(e,s='luna/attack0/front')=>animationFrame({hp:1,motion:{elapsed:e,duration:.38}},0,A[s]);
assert.equal(at(0),0);assert.equal(at(.38),7);assert(at(.13)>=2,'the blow is shown when it counts');
const run=A['mimi/run/sideR'];assert.equal(animationFrame({hp:1},.6,run),7);assert.equal(animationFrame({hp:1},.61,run),0);
assert.equal(heroSheetsReady('luna'),false);assert.equal(drawImportedHero(null,{char:'luna',hp:1,dir:'front'},0),false,'painted hero until loaded');
// The clothes: every state exists in both, the six standing pictures too, and only known clothes come over the line.
for(const h of ['luna','mimi','coco']){assert.equal(ids.filter(i=>i.startsWith(h+'-desert/')).length,42);for(const v of ['front','front45','back45','back','sideL','sideR'])assert(readFileSync(new URL(`assets/characters/2d/${h}-desert-${v}.webp`,root)).length>3000,h+v);}
assert.equal(lookOf('luna','desert'),'luna-desert');assert.equal(lookOf('luna','x'),'luna');assert.equal(lookOf('luna'),'luna');
const pose=wr=>cleanPose({x:1,y:1,ch:'mimi',wr}).wr;assert.deepEqual(['desert','','<b>',undefined,{},'__proto__'].map(pose),['desert','','','','','']);
console.log('PASS hero sheets: 252 files in two sets of clothes, sizes and transparency, '+Math.round(bytes/1024)+' KB, attack and loop frames, fallback');

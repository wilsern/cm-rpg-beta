import assert from 'node:assert/strict';
import {createGuestRenderPolicy} from '../src/saga/render-policy.js';
function tick(p,from,to,hz){
 let draws=0;
 for(let t=from;t<to;t+=1000/hz)if(p.shouldDraw(t)){p.rendered(t);draws++;}
 return draws;
}
for(const hz of [60,90,120]){
 const p=createGuestRenderPolicy(),n=tick(p,0,10000,hz);
 assert(n>=590&&n<=610,`60 FPS target on ${hz} Hz: ${n}`);
 assert.equal(p.width,768);assert.equal(p.height,432);assert.equal(p.target,60);
}
const p=createGuestRenderPolicy();
assert.equal(p.target,60);
tick(p,0,4400,40);assert.equal(p.width,640);assert.equal(p.height,360);assert.equal(p.target,60);
tick(p,4400,9000,40);assert.equal(p.target,30);
const n=tick(p,9000,12000,60);assert(n>=88&&n<=92);
tick(p,12000,24000,60);assert.equal(p.target,60);assert.equal(p.width,640);
assert(tick(p,24000,26000,60)>=118);
const paused=createGuestRenderPolicy();tick(paused,0,2200,40);paused.reset(12000);tick(paused,12000,14400,40);
assert.equal(paused.width,768,'pause must discard previous low-FPS sample');
tick(paused,14400,16800,60);assert.equal(paused.width,768);
const gap=createGuestRenderPolicy();assert(gap.shouldDraw(0));gap.rendered(0);assert(gap.shouldDraw(10000));gap.rendered(10000);assert(!gap.shouldDraw(10001));
console.log('PASS Adaptive guest render: 60 FPS at 60/90/120 Hz, resolution-first degrade, 30 FPS fallback, automatic 60 FPS recovery, pause and no catch-up bursts');

// Animated picture sheets of Luna, Mimi and Coco for World 2, filmed in Blender from the same models as the GLB files
// (sources and settings: docs/hero-sheets.md). Only approved, packaged assets listed here are loaded.
import {OUTFITS,lookOf} from '../characters/outfits.js';
const CELL=160,FOOT=16;                          // square cells; the feet stand 16 px above the bottom edge
const STAND={luna:128,mimi:115,coco:121};        // height of the standing hero in the cell, in px
const DIRS=['front','front45','back45','back','sideL','sideR'];
const STATES={idle:[8,4],run:[8,13.33],attack0:[8,12],attack1:[8,12],attack2:[8,12],attack3:[10,12],down:[1,1]};   // frames, fps
export const HERO_ANIMATION_ATLASES=Object.freeze(Object.fromEntries(Object.keys(STAND).flatMap(char=>['',...OUTFITS].map(wear=>lookOf(char,wear))).flatMap(look=>Object.entries(STATES).flatMap(([state,[frames,fps]])=>DIRS.map(dir=>
 [`${look}/${state}/${dir}`,Object.freeze({path:`assets/characters/animated/${look}-${state}-${dir.toLowerCase()}.webp`,width:CELL,height:CELL,columns:frames,frames,fps})])))));
const loaded=new Map(),asked=new Set(),ready=new Set();
export function atlasSpecValid(a){
 return !!a&&typeof a.path==='string'&&/^assets\/characters\/animated\/[a-z0-9-]+\.webp$/.test(a.path)&&
 ['width','height','columns','frames'].every(k=>Number.isInteger(a[k])&&a[k]>0)&&
 a.width<=512&&a.height<=512&&a.frames<=32&&a.columns<=16&&a.width*a.columns<=4096&&
 a.height*Math.ceil(a.frames/a.columns)<=4096&&Number.isFinite(a.fps)&&a.fps>=1&&a.fps<=30;
}
const key=(h)=>h.hp<=0?'down':h.motion?'attack'+h.motion.kind:h.move?'run':'idle';
export function animationFrame(h,time,a){
 const t=h.motion&&h.hp>0?Math.max(0,Math.min(.999,h.motion.elapsed/h.motion.duration))*a.frames:
 Math.max(0,Number.isFinite(time)?time:0)*a.fps;
 return h.motion&&h.hp>0?Math.floor(t):Math.floor(t)%a.frames;
}
// Loads one hero's sheets the first time that hero is drawn. The painted hero stays until every sheet of that hero has
// arrived, so the look never changes in the middle of a move; if a file fails, the painted hero simply stays.
// Every set of clothes (look) is one such hero.
function ask(look){
 if(asked.has(look)||typeof Image==='undefined')return;
 const ids=Object.keys(HERO_ANIMATION_ATLASES).filter(id=>id.startsWith(look+'/'));let left=ids.length;if(!left)return;asked.add(look);
 for(const id of ids){
  const a=HERO_ANIMATION_ATLASES[id];if(!atlasSpecValid(a))continue;
  const img=new Image();
  img.onload=()=>{if(img.naturalWidth===a.width*a.columns&&img.naturalHeight===a.height*Math.ceil(a.frames/a.columns)){loaded.set(id,img);if(--left===0)ready.add(look);}};
  img.src=a.path;
 }
}
export function loadHeroAnimations(chars=[]){for(const c of chars)ask(c);}
export const heroSheetsReady=look=>ready.has(look);
// Other clothes that are still loading: the hero keeps the usual ones when those are there.
function lookNow(h){const look=lookOf(h.char,h.wear);if(ready.has(look))return look;ask(look);return ready.has(h.char)?h.char:null;}
// Draws one frame with the feet at x, y. height: the standing hero's height. h: {char, wear, dir, face, hp, motion, move}.
export function drawHeroFrame(c,h,x,y,height,time){
 const look=lookNow(h);if(!look)return false;
 const dir=h.dir==='side'?(h.face<0?'sideL':'sideR'):h.dir,id=look+'/'+key(h)+'/'+dir,a=HERO_ANIMATION_ATLASES[id],img=loaded.get(id);
 if(!img)return false;
 const i=animationFrame(h,time,a),k=height/STAND[h.char],w=a.width*k,hh=a.height*k;
 c.save();c.translate(x,y);if((dir==='front45'||dir==='back45')&&h.face<0)c.scale(-1,1);
 c.drawImage(img,i%a.columns*a.width,Math.floor(i/a.columns)*a.height,a.width,a.height,-w/2,-hh+FOOT*k,w,hh);c.restore();return true;
}
// Draw at exactly the current hero's foot anchor. Effects and damage are
// handled separately by the existing simulation, not by the imported frames.
export function drawImportedHero(c,h,time){
 if(!lookNow(h))return false;
 c.save();if(h.inv>0)c.globalAlpha*=.76+Math.abs(Math.sin(time*14))*.24;
 const done=drawHeroFrame(c,h,h.x,h.y,105,time);c.restore();return done;
}

// Blender-export adapter. Only approved, packaged assets listed here are loaded.
// Empty by design until the actual hero exports arrive; no missing-file requests.
export const HERO_ANIMATION_ATLASES=Object.freeze({});
const loaded=new Map();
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
export function loadHeroAnimations(){
 for(const [id,a] of Object.entries(HERO_ANIMATION_ATLASES)){
  if(loaded.has(id)||!atlasSpecValid(a))continue;
  const img=new Image();loaded.set(id,null);
  img.onload=()=>{if(img.naturalWidth===a.width*a.columns&&img.naturalHeight===a.height*Math.ceil(a.frames/a.columns))loaded.set(id,img);};
  img.src=a.path;
 }
}
// Draw at exactly the current hero's foot anchor. Effects and damage are
// handled separately by the existing simulation, not by the imported frames.
export function drawImportedHero(c,h,time){
 const dir=h.dir==='side'?(h.face<0?'sideL':'sideR'):h.dir,id=h.char+'/'+key(h)+'/'+dir,a=HERO_ANIMATION_ATLASES[id],img=loaded.get(id);
 if(!img||!atlasSpecValid(a))return false;
 const i=animationFrame(h,time,a),height=105,w=height*a.width/a.height;
 c.save();c.translate(h.x,h.y);if((dir==='front45'||dir==='back45')&&h.face<0)c.scale(-1,1);
 if(h.inv>0)c.globalAlpha*=.76+Math.abs(Math.sin(time*14))*.24;
 c.drawImage(img,i%a.columns*a.width,Math.floor(i/a.columns)*a.height,a.width,a.height,-w/2,-height,w,height);c.restore();return true;
}

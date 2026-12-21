// Original generated art atlases, packed as WebP to minimize PWA downloads.
const images = {};
let started=false;
let revision=0;
const files={scenery:'scenery',pets:'pets',monsters:'monsters',grass:'grass',terrain:'terrain'};
export const artImage=name=>images[name];
export const artRevision=()=>revision;
export const artReady=()=>Object.keys(files).every(k=>images[k]);
export function loadWorld2Art(){
 if(started)return;started=true;
 for(const [key,file] of Object.entries(files)){
   const img=new Image();img.onload=()=>{images[key]=img;revision++;};img.src=new URL('../../assets/world2/'+file+'.webp',import.meta.url).href;
 }
}
const scenery=['spruce','oak','pines','moon-tree','mushrooms','crystals','rocks','flowers','cottage','ruin','bridge','heart'];
const pets=['leaf','aqua','flame','frost','griffin','unicorn'];
const monsters=['forest-slime','mushroom-sprite','thorn-beetle','forest-wolf','shadow-sprout','shadow-thorn-king'];
const lists={scenery,pets,monsters};
const crops=new Map();
function spriteCrop(sheet,id){
 const img=images[sheet];if(!img)return null;
 const key=sheet+':'+id;if(crops.has(key))return crops.get(key);
 const index=lists[sheet].indexOf(id);if(index<0)return null;
 const cols=sheet==='scenery'?4:3, rows=sheet==='scenery'?3:2;
 const w=img.width/cols,h=img.height/rows;
 // Trim transparent margins once, preserving a narrow gutter and the painted shadow.
 const cv=document.createElement('canvas');cv.width=Math.floor(w);cv.height=Math.floor(h);
 const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(img,(index%cols)*w,Math.floor(index/cols)*h,w,h,0,0,cv.width,cv.height);
 const a=c.getImageData(0,0,cv.width,cv.height).data;
 let l=cv.width,t=cv.height,r=0,b=0;
 for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(a[(y*cv.width+x)*4+3]>45){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}
 if(r<=l||b<=t){l=t=0;r=cv.width-1;b=cv.height-1;}
 l=Math.max(0,l-3);t=Math.max(0,t-3);r=Math.min(cv.width-1,r+3);b=Math.min(cv.height-1,b+3);
 const out={img:cv,l,t,w:r-l+1,h:b-t+1};crops.set(key,out);return out;
}
export function sprite(ctx,sheet,id,x,y,height,flip=false,squash=1){
 const a=spriteCrop(sheet,id);if(!a)return false;
 const h=height*squash,w=height*a.w/a.h;
 ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);
 ctx.drawImage(a.img,a.l,a.t,a.w,a.h,-w/2,-h,w,h);ctx.restore();return true;
}
const tiles=new Map();
export function tile(ctx,id){
 if(tiles.has(id))return ctx.createPattern(tiles.get(id),'repeat');
 const img=images[id==='grass'?'grass':'terrain'];if(!img)return null;
 const cv=document.createElement('canvas');cv.width=id==='grass'?384:384;cv.height=id==='grass'?384:192;
 const s=img.height/(id==='grass'?1:2),top=id==='water'?s:0;
 cv.getContext('2d').drawImage(img,0,top,img.width,s,0,0,cv.width,cv.height);tiles.set(id,cv);return ctx.createPattern(cv,'repeat');
}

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
// Exact place of every picture on its sheet: x, y, width, height, and the height of the old grid cut-out.
// The pictures do not follow an even grid (the Heart Tree reaches into the row above), so cutting by grid left a slice
// of the next picture under the flowers, mushrooms, crystals and Thorn Beetle and took the top off the Heart Tree.
// The old height keeps every picture the same size on screen as before.
export const RECTS={
 scenery:{spruce:[50,9,213,282,282],oak:[303,12,290,275,275],pines:[625,31,230,251,251],'moon-tree':[893,9,303,283,283],
  mushrooms:[30,347,227,176,253],crystals:[318,327,237,201,273],rocks:[612,333,262,194,194],flowers:[908,326,278,199,274],
  cottage:[9,591,281,268,259],ruin:[303,587,290,271,258],bridge:[602,646,289,173,173],heart:[893,567,304,304,271]},
 pets:{leaf:[65,41,132,170,170],aqua:[293,41,164,168,168],flame:[544,43,159,169,169],frost:[43,287,172,173,173],griffin:[286,286,194,179,179],unicorn:[537,280,187,179,179]},
 monsters:{'forest-slime':[32,48,187,169,169],'mushroom-sprite':[274,31,195,197,197],'thorn-beetle':[529,29,209,201,227],'forest-wolf':[20,274,211,218,218],'shadow-sprout':[269,265,185,223,223],'shadow-thorn-king':[495,244,253,251,239]}
};
export function sprite(ctx,sheet,id,x,y,height,flip=false,squash=1){
 const img=images[sheet],a=RECTS[sheet]?.[id];if(!img||!a)return false;
 const h=height*squash*a[3]/a[4],w=height*a[2]/a[4];
 ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);
 ctx.drawImage(img,a[0],a[1],a[2],a[3],-w/2,-h,w,h);ctx.restore();return true;
}
const tiles=new Map();
export function tile(ctx,id){
 if(tiles.has(id))return ctx.createPattern(tiles.get(id),'repeat');
 const img=images[id==='grass'?'grass':'terrain'];if(!img)return null;
 const cv=document.createElement('canvas');cv.width=id==='grass'?384:384;cv.height=id==='grass'?384:192;
 const s=img.height/(id==='grass'?1:2),top=id==='water'?s:0;
 cv.getContext('2d').drawImage(img,0,top,img.width,s,0,0,cv.width,cv.height);tiles.set(id,cv);return ctx.createPattern(cv,'repeat');
}

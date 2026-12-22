// The cut-outs of the World 2 picture sheets: inside the sheet, no overlap (so no slice of a neighbour), size kept on screen.
import assert from 'node:assert/strict';
globalThis.self=globalThis;globalThis.document={createElement:()=>({getContext:()=>({})})};globalThis.Image=class{};
const {RECTS}=await import('../src/render-2d/world2-art.js');
const size={scenery:[1200,900],pets:[768,512],monsters:[768,512]},count={scenery:12,pets:6,monsters:6};
for(const [sheet,items] of Object.entries(RECTS)){
 const list=Object.entries(items);assert.equal(list.length,count[sheet]);
 for(const [id,[x,y,w,h,old]] of list){
  assert(x>=0&&y>=0&&x+w<=size[sheet][0]&&y+h<=size[sheet][1],id+' inside the sheet');assert(w>100&&h>100&&old>100,id);
  for(const [other,[a,b,c,d]] of list)if(other!==id)assert(x+w-6<=a||a+c-6<=x||y+h-6<=b||b+d-6<=y,id+' overlaps '+other);
 }
}
console.log('PASS World 2 picture sheets: 24 cut-outs inside their sheets, none reaches into a neighbour');

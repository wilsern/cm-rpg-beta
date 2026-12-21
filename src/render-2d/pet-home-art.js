// The pet cottage is illustrated in Canvas with the original painted World 2 pets.
// Furniture is drawn in layers so the existing three choices can be changed independently.
import { loadWorld2Art, artRevision, sprite } from './world2-art.js';
export const HOME_W=800,HOME_H=420;
const W=HOME_W,H=HOME_H;
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>{v=clamp(v);return v*v*(3-2*v);};
const mix=(a,b,v)=>a+(b-a)*v;
function grad(c,x,y,x1,y1,stops){const g=c.createLinearGradient(x,y,x1,y1);stops.forEach(([at,col])=>g.addColorStop(at,col));return g;}
function rect(c,x,y,w,h,fill,r=0,stroke=null,lw=2){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
function ell(c,x,y,rx,ry,fill,stroke=null,lw=2){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
function line(c,x,y,X,Y,color,lw=2){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=lw;c.lineCap='round';c.stroke();}
function poly(c,points,fill,stroke=null,lw=2){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
function star(c,x,y,r,fill,stroke=null){const pts=Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5;return[x+Math.cos(a)*r*(i%2?.45:1),y+Math.sin(a)*r*(i%2?.45:1)];});poly(c,pts,fill,stroke);}
function leaf(c,x,y,angle,r,color){c.save();c.translate(x,y);c.rotate(angle);ell(c,0,-r/2,r*.36,r*.65,color);line(c,0,2,0,-r*.9,'#e0f2b586',1);c.restore();}
function flower(c,x,y,r,color,center){for(let i=0;i<5;i++){const a=i*2*Math.PI/5;ell(c,x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6,r*.53,r*.46,color);}ell(c,x,y,r*.35,r*.35,center);}
function plant(c,x,y,scale=1){
 c.save();c.translate(x,y);c.scale(scale,scale);ell(c,0,1,31,7,'#4b36264d');
 for(const [a,h] of [[-.9,58],[.9,65],[-.4,86],[.25,90],[1.3,48]]){line(c,0,-32,Math.sin(a)*h*.7,-32-Math.cos(a)*h*.7,'#476a43',3);leaf(c,Math.sin(a)*h*.7,-32-Math.cos(a)*h*.7,a,h*.47,a<0?'#609454':'#8ab267');}
 poly(c,[[-25,-32],[25,-32],[18,-2],[-18,-2]],grad(c,-25,-32,25,0,[[0,'#e2a777'],[1,'#ab6348']]),'#805340');ell(c,0,-33,25,8,'#8e6648','#f7c99b');ell(c,0,-33,19,5,'#584635');c.restore();
}
function windowScene(c){
 const x=308,y=24,w=184,h=151;
 rect(c,x-8,y-7,w+16,h+16,'#72533d',53);rect(c,x,y,w,h,'#e4d5a5',45);
 c.save();c.beginPath();c.roundRect(x+8,y+8,w-16,h-16,41);c.clip();
 c.fillStyle=grad(c,0,y,0,y+h,[[0,'#b5e6df'],[.6,'#e9efb4'],[1,'#6da46b']]);c.fillRect(x,y,w,h);
 ell(c,453,57,24,24,'#fff4c2');ell(c,354,147,90,39,'#8bbd93');ell(c,455,150,100,48,'#78a982');
 for(const [X,Y,s,id] of [[314,174,100,'spruce'],[367,169,73,'oak'],[472,176,100,'pines']])sprite(c,'scenery',id,X,Y,s);
 line(c,x+w/2,y+5,x+w/2,y+h,'#b2875b',7);line(c,x+3,y+81,x+w-3,y+81,'#b2875b',6);c.restore();
 rect(c,x-15,y+h-3,w+30,13,'#8e6246',4);rect(c,x-18,y+h-5,w+36,7,'#c79869',3);
 // Soft linen curtains and ties.
 for(const side of [-1,1]){const cx=400+side*103;poly(c,[[cx-21,25],[cx+21,25],[cx+side*12,88],[cx+side*23,169],[cx-23,169],[cx-side*17,88]],grad(c,cx-24,0,cx+24,0,[[0,'#d08a68'],[.44,'#f3c091'],[1,'#b96e57']]),'#9f6750');line(c,cx-18,98,cx+18,98,'#eee0ae',5);}
 line(c,278,20,522,20,'#855d3c',5);ell(c,278,20,5,5,'#edc58a');ell(c,522,20,5,5,'#edc58a');
}
function cottage(c){
 c.fillStyle=grad(c,0,0,0,245,[[0,'#7daca0'],[.62,'#a3c5aa'],[1,'#d0d7b6']]);c.fillRect(0,0,W,H);
 // Wall panelling and wooden flooring: lines converge behind the room.
 for(let x=0;x<W;x+=54)line(c,x,0,x,200,'#527e7017',2);
 rect(c,0,198,W,9,'#815a3d');rect(c,0,195,W,5,'#e3b67c');
 c.fillStyle=grad(c,0,205,0,H,[[0,'#ba8b5b'],[.50,'#d2a673'],[1,'#9c6d45']]);c.fillRect(0,207,W,H-207);
 for(let x=-420;x<1260;x+=100)line(c,400+(x-400)*.40,207,x,H,'#80563866',2);
 for(const y of [228,258,296,342,399])line(c,0,y,W,y,'#95674070',2);
 // Timber ceiling and uprights frame the illustration like a dollhouse.
 rect(c,0,0,800,13,'#775638');rect(c,0,9,800,5,'#b88d5d');rect(c,0,0,16,205,'#886043');rect(c,784,0,16,205,'#886043');
 windowScene(c);
 // Little arched shelf, storybooks, potion bottles and painted wall art.
 rect(c,42,40,166,87,'#7a573c',14);rect(c,49,46,152,71,'#b58c61',10);
 for(const [x,w,h,col] of [[59,18,43,'#b85e57'],[80,13,54,'#618d9d'],[96,19,38,'#e8ce83'],[118,14,48,'#789264']]){rect(c,x,114-h,w,h,col,3,'#77513e',1);line(c,x+3,111-h+11,x+w-3,111-h+11,'#e5d7a7',2);}
 rect(c,150,82,28,29,'#a6d2c8',9,'#568b82');rect(c,157,72,14,12,'#b8a080',3);rect(c,39,119,174,9,'#674a36',3);
 rect(c,602,40,117,92,'#75523a',12,'#a97848',3);rect(c,609,48,103,76,'#f4e1ae',7);ell(c,683,67,13,13,'#e9b95e');poly(c,[[614,116],[647,75],[672,105],[690,86],[706,116]],'#7ba173');line(c,614,116,706,116,'#5e8767',3);
 // Lantern and plants.
 line(c,752,14,752,52,'#674f36',3);rect(c,738,49,28,46,'#79543b',8);rect(c,742,55,20,32,'#f9d68a',5);rect(c,737,90,30,7,'#674731',3);ell(c,752,72,9,13,'#fff0b5');
 plant(c,54,241,.9);plant(c,743,272,1.12);
}
function rug(c,id){
 c.save();c.translate(410,348);c.scale(1,.47);
 ell(c,0,9,205,86,'#63482d36');const color=['#779768','#c68296','#7287ac'][id];
 ell(c,0,0,194,82,color,'#efd4a0',5);ell(c,0,0,179,69,null,'#e8d5a5',2);
 if(id===0){for(let i=0;i<10;i++){const a=i*Math.PI/5;leaf(c,Math.cos(a)*148,Math.sin(a)*52,a+Math.PI/2,23,'#d8e2a0');}leaf(c,-12,9,-.7,49,'#b9d589');leaf(c,13,9,.7,46,'#e4ddb0');}
 if(id===1){for(let i=0;i<8;i++){const a=i*Math.PI/4;flower(c,Math.cos(a)*142,Math.sin(a)*51,11,'#f3cfb4','#ba8662');}flower(c,0,0,32,'#ebc5b6','#f4da8e');}
 if(id===2){for(let r=0;r<5;r++){c.beginPath();c.arc(0,20,55-r*9,Math.PI,Math.PI*2);c.strokeStyle=['#f6d5a1','#df9b91','#e3c88c','#a5cc9f','#b8d6e4'][r];c.lineWidth=10;c.stroke();}for(const x of [-125,125])star(c,x,0,19,'#f9de9a');}
 for(let x=-105;x<=105;x+=12){line(c,x,-77,x,-85,'#f1deb3',2);line(c,x,77,x,85,'#f1deb3',2);}c.restore();
}
function bed(c,id){
 c.save();c.translate(176,308);ell(c,0,15,99,27,'#59412c49');
 if(id===0){
  rect(c,-91,-81,182,65,grad(c,0,-81,0,-16,[[0,'#bd8a5f'],[1,'#785139']]),20,'#68452d',3);
  rect(c,-83,-72,166,44,'#d1a673',18,'#e8c18d');for(let x=-64;x<75;x+=32)line(c,x,-67,x,-42,'#b98a5f',2);
  ell(c,0,-10,93,34,'#825d40','#674832');ell(c,0,-16,85,27,'#f5debd','#b18365');ell(c,-47,-23,29,15,'#f6edda','#c9b79b');
  c.beginPath();c.ellipse(22,-10,60,25,0,0,Math.PI*2);c.fillStyle='#8ab4a9';c.fill();line(c,-8,-27,40,12,'#d4e3d0',3);line(c,13,-28,60,5,'#d4e3d0',3);rect(c,-80,4,15,18,'#72503a',4);rect(c,65,4,15,18,'#72503a',4);
 }else if(id===1){
  ell(c,0,-13,93,42,'#a77946','#725036',3);ell(c,0,-28,87,28,'#edc38a','#987045',3);ell(c,0,-27,73,21,'#d5a9a5','#9a7657');
  for(let x=-77;x<80;x+=12)line(c,x,-9,x*.82,15,'#e2b877',4);for(let y=0;y<15;y+=5){c.beginPath();c.ellipse(0,-11+y,86-y*.6,27,0,0,Math.PI);c.strokeStyle='#795439';c.lineWidth=2;c.stroke();}
 }else{
  for(const [x,y,r] of [[-63,-15,30],[-31,-32,41],[12,-38,45],[51,-25,36],[70,-7,28],[-10,3,48]])ell(c,x,y,r,r*.68,'#dbe8e7','#9cbabe');
  ell(c,0,-10,90,23,'#f8f6e5');ell(c,-42,-29,26,17,'#b8d5d5');for(const x of [-42,11,55])star(c,x,-10,8,'#e9c96e');
 }
 c.restore();
}
function toy(c,id,x=628,y=342,motion=0){
 c.save();c.translate(x,y-Math.abs(Math.sin(motion))*13);ell(c,0,18,35,10,'#89634144');
 if(id===0){ell(c,0,0,26,26,grad(c,-24,-24,24,24,[[0,'#e5e58a'],[.65,'#aabf52'],[1,'#6a9749']]),'#8b984b',2);c.beginPath();c.arc(-14,-6,25,-.9,1.07);c.strokeStyle='#f9f4cc';c.lineWidth=4;c.stroke();c.beginPath();c.arc(14,6,25,2.25,4.21);c.stroke();}
 else if(id===1){for(const x of [-20,20])ell(c,x,-28,13,13,'#bb895d','#79543e');ell(c,0,7,21,23,'#bc8e67');ell(c,0,-15,25,23,'#c79870','#805d44');for(const x of [-9,9])ell(c,x,-18,3,4,'#523d32');ell(c,0,-6,11,8,'#e7bd91');ell(c,0,-9,4,3,'#6e4b39');for(const x of [-17,17])ell(c,x,22,10,8,'#d3a77d');poly(c,[[-12,-1],[0,5],[12,-1],[9,13],[0,8],[-9,13]],'#9d6158');}
 else{star(c,0,-2,33,'#e9c66e','#ab8043');star(c,-4,-6,21,'#f8df92');}
 c.restore();
}
function pet(c,id,x,y,h,t,squash=1){
 ell(c,x,y+2,h*.28,9,'#614b3944');
 if(!sprite(c,'pets',id,x,y-Math.sin(t*3)*1.6,h,false,squash)){
  // Nothing emoji-shaped during loading: the pet's shadow remains until its artwork decodes.
  ell(c,x,y-16,h*.20,12,'#d4dbbd77');
 }
}
function bathTub(c,front=false){
 if(!front){
  ell(c,400,365,160,26,'#57452e44');rect(c,267,273,266,91,'#9fbaaf',48,'#6e968d',3);
  ell(c,400,275,134,41,'#e6eee2','#7caea5',4);ell(c,400,278,119,29,'#82c3c5','#569c9f',3);
  // Copper faucet.
  c.beginPath();c.moveTo(508,264);c.lineTo(508,224);c.quadraticCurveTo(508,194,482,201);c.quadraticCurveTo(469,202,469,219);c.strokeStyle='#9b744a';c.lineWidth=12;c.stroke();line(c,506,220,506,256,'#ecd1a5',3);
  rect(c,494,239,29,7,'#b48b56',3);rect(c,262,358,24,16,'#795b43',6);rect(c,514,358,24,16,'#795b43',6);
 }else{
  c.beginPath();c.moveTo(266,279);c.quadraticCurveTo(274,362,310,365);c.lineTo(490,365);c.quadraticCurveTo(526,362,534,279);c.quadraticCurveTo(398,326,266,279);c.closePath();c.fillStyle=grad(c,0,279,0,365,[[0,'#e7efdf'],[.45,'#aecfc2'],[1,'#779c97']]);c.fill();c.strokeStyle='#6e968d';c.lineWidth=3;c.stroke();
  c.beginPath();c.moveTo(268,280);c.quadraticCurveTo(400,340,532,280);c.strokeStyle='#f5f5e4';c.lineWidth=7;c.stroke();flower(c,400,338,12,'#e8d7ac','#b99758');
 }
}
function bubbles(c,t,n,alpha=1){
 c.save();c.globalAlpha=alpha;for(let i=0;i<n;i++){const s=10+(i*7%16),phase=(t*.34+i*.137)%1,x=325+(i*37%151)+Math.sin(t*2+i)*9,y=281-phase*143;ell(c,x,y,s,s,'#ebffff48','#f4ffef',1.5);ell(c,x-s*.25,y-s*.25,s*.25,s*.18,'#fffceeaa');}c.restore();
}
function bathView(c,state,t){
 const {id,step=0,busy=false,progress=0,done=false}=state;
 bathTub(c);pet(c,id,400,307,165,t,busy&&step===0?1+Math.sin(t*16)*.025:1);
 if(step===0&&busy)bubbles(c,t,18,Math.min(1,progress*4));
 if(step===1){bubbles(c,t,13,busy?1-progress:1);if(busy)for(let i=0;i<13;i++){const f=(t*3+i*.12)%1;ell(c,470-f*(60+i*5),222+f*88,3,8,'#b5e7ec','#d9ffff',1);}}
 if(step===2&&busy){const x=400+Math.sin(progress*Math.PI*4)*47;rect(c,x-50,226,100,69,'#e9b8a5',17,'#bd8877',3);for(let k=0;k<3;k++)line(c,x-40,240+k*15,x+40,240+k*15,'#f6d2be',3);}
 bathTub(c,true);
 // Soap, towel and bowl (not emoji).
 rect(c,579,289,89,65,'#ab825e',7,'#785637',3);rect(c,574,282,99,12,'#d6a575',5);
 rect(c,591,261,40,18,'#dfa994',7,'#ae7b6b');rect(c,633,257,26,25,'#92beae',7,'#71998c');rect(c,639,251,14,7,'#e2d3af',2);
 if(done)for(const [x,y,s] of [[331,154,14],[473,168,17],[504,214,10]])star(c,x,y+Math.sin(t*3)*4,s,'#fff3b2','#e3ba63');
}
function roomView(c,state,t){
 const h=state.home; rug(c,h.rug);bed(c,h.bed);
 const q=state.progress||0,action=state.action||'idle';
 let x=405,y=337,scale=1;
 if(action==='rest'){x=mix(405,176,ease(q*2));y=mix(337,301,ease(q*2));scale=mix(1,.76,ease((q-.5)*2));}
 if(action==='play'){const travel=q<.28?ease(q/.28):q>.73?1-ease((q-.73)/.27):1;x=mix(405,566,travel);y=337-Math.abs(Math.sin(q*18))*10*travel;}
 toy(c,h.toy,636,342,action==='play'&&q>.28&&q<.73?t*9:0);
 pet(c,state.id,x,y,151,t,scale);
 if(action==='rest'&&q>.75){c.fillStyle='#f8f2d7';c.font='bold 24px Georgia, serif';c.fillText('z',x+48,166+Math.sin(t*3)*3);c.font='bold 19px Georgia, serif';c.fillText('z',x+63,147+Math.sin(t*3+1)*3);}
}
export function mountPetHome(canvas,state,valid,onFrame){
 loadWorld2Art();const c=canvas.getContext('2d'),back=document.createElement('canvas');back.width=W;back.height=H;
 let oldRev=-1,last=null,elapsed=0,paint=-Infinity;
 function tick(now){
  if(!canvas.isConnected||!valid())return;
  if(document.hidden){last=null;requestAnimationFrame(tick);return;}
  const dt=last===null?0:Math.min(50,now-last);last=now;elapsed+=dt;onFrame?.(dt);
  if(!canvas.isConnected||!valid())return;
  if(now-paint>=30){
   paint=now;const rev=artRevision();if(rev!==oldRev){cottage(back.getContext('2d'));oldRev=rev;}
   c.drawImage(back,0,0);const q=state();if(q.kind==='bath')bathView(c,q,elapsed/1000);else roomView(c,q,elapsed/1000);
  }requestAnimationFrame(tick);
 }
 requestAnimationFrame(tick);
}

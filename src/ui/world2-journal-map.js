// Forest map uses the exact gameplay coordinates, existing painted assets and native touch controls.
import {G,P} from '../app/game-state.js';
import {esc,clamp} from '../app/util.js';
import {getLang} from '../i18n/index.js';
import {W2W,W2H,W2_PLACES} from '../world/world2-map.js';
import {WORLD2_STORY,W2_MISSION_ROOMS,world2Text} from '../world/world2-story.js';
import {world2State,world2RoomOpen,extraRoomOpen} from '../world/world2-mission.js';
import {drawWorld2Overview} from '../render-2d/world2-2d.js';
import {artRevision,artReady} from '../render-2d/world2-art.js';

const names={
 entrance:{en:'Forest Entrance',ms:'Pintu Masuk Hutan',zh:'森林入口'},
 village:{en:'Fairy Village',ms:'Kampung Pari-pari',zh:'精灵村'},
 mushroom:{en:'Mushroom Grove',ms:'Rumpun Cendawan',zh:'蘑菇树林'},
 lake:{en:'Whispering Lake',ms:'Tasik Berbisik',zh:'低语湖'},
 crystal:{en:'Crystal Tree Hollow',ms:'Lurah Pokok Kristal',zh:'水晶树谷'},
 ruins:{en:'Ancient Tree Ruins',ms:'Runtuhan Pokok Purba',zh:'古树遗迹'},
 canopy:{en:'Moonlit Canopy',ms:'Kanopi Cahaya Bulan',zh:'月光树冠'},
 heart:{en:'Heart Tree',ms:'Pokok Hati',zh:'心之古树'}
};
// Positions in the existing painted scenery atlas (four columns, three rows).
const icons={entrance:8,village:8,mushroom:4,lake:10,crystal:5,ruins:9,canopy:3,heart:11};
const loc=(en,ms,zh)=>world2Text({en,ms,zh},getLang());
const txt=v=>world2Text(v,getLang());
const text=(en,ms,zh)=>esc(loc(en,ms,zh));
const name=id=>txt(names[id]);
const xy=(x,y)=>'left:'+clamp(x/W2W*100,0,100)+'%;top:'+clamp(y/W2H*100,0,100)+'%';
const state=()=>world2State(P());
const storyFor=room=>Object.keys(W2_MISSION_ROOMS).find(id=>W2_MISSION_ROOMS[id]===room.id);
const sideFor=room=>WORLD2_STORY.sideQuests.find(s=>s.room===room.id);
export function mapRoomState(room,p=P()){
 const s=world2State(p),story=storyFor(room),side=sideFor(room);
 if(story)return s.claimed.includes(story)?'done':WORLD2_STORY.chapters[s.stage]?.id===story?'current':'locked';
 const done=side?s.sideQuests.includes(side.id):s.extraRooms.includes(room.id);
 const open=side?world2RoomOpen(p,room.id):extraRoomOpen(p,room.id);
 return done?'done':open?'open':'locked';
}
export function canMapTravel(id,p=P()){
 const place=W2_PLACES.find(v=>v.id===id);
 if(!place)return false;
 const room=WORLD2_STORY.rooms.find(r=>r.place===id&&storyFor(r));
 return !!room&&world2RoomOpen(p,room.id)&&(world2State(p).stage>place.stage||world2State(p).rooms.includes(room.id));
}
const stateLabel=s=>s==='done'?loc('Completed','Selesai','已完成'):s==='current'?loc('Current mission','Misi semasa','当前任务'):s==='open'?loc('Available','Tersedia','可进入'):loc('Locked','Terkunci','未解锁');
let selected=null,owner=null,view=null;
export function defaultMapSelection(p=P()){
 if(owner!==p){owner=p;selected=null;}
 return selected||W2_PLACES[Math.min(world2State(p).stage,7)].id;
}
function regionHtml(id){
 const rooms=WORLD2_STORY.rooms.filter(r=>r.place===id);
 const current=rooms.find(r=>mapRoomState(r)==='current');
 const roomButtons=rooms.map(r=>{
  const status=mapRoomState(r),action=storyFor(r)?status==='done'?loc('Replay','Ulang','重玩'):stateLabel(status):status==='done'?loc('Replay','Ulang','重玩'):status==='open'?loc('Visit','Lawat','参观'):stateLabel(status);
  const enabled=status==='done'||status==='open';
  return `<button type="button" class="w2-region-room ${status}" data-act="w2RegionRoom" data-arg="${r.id}" ${enabled?'':'disabled'}><span class="w2-status-mark">${status==='done'?'✓':status==='current'?'▶':status==='open'?'●':'–'}</span><span><b>${esc(txt(r.name))}</b><small>${esc(action)}</small></span></button>`;
 }).join('');
 const hint=current?loc('Follow the forest trail to start the current mission.','Ikut laluan hutan untuk memulakan misi semasa.','沿着森林小径前往当前任务。'):rooms.every(r=>mapRoomState(r)==='locked')?loc('Complete earlier missions to unlock this area.','Selesaikan misi terdahulu untuk membuka kawasan ini.','完成前面的任务以解锁此区域。'):'';
 return `<div class="w2-region-heading"><h3>${esc(name(id))}</h3>${canMapTravel(id)?`<button type="button" class="btn2 small w2-travel" data-act="w2MapTravel" data-arg="${id}">${text('Travel here','Pergi ke sini','前往此处')}</button>`:''}</div><div class="w2-region-rooms">${roomButtons}</div>${hint?`<p class="w2-map-hint">${esc(hint)}</p>`:''}`;
}
function markers(){
 const n=state().stage;
 return W2_PLACES.map(p=>{
  const status=p.stage<n?'done':p.stage===n?'current':'locked',icon=icons[p.id],count=WORLD2_STORY.rooms.filter(r=>r.place===p.id&&mapRoomState(r)==='done').length;
  return `<button type="button" class="w2-marker ${status}" data-act="w2MapPick" data-arg="${p.id}" style="${xy(p.x,p.y)};--icon-x:${icon%4*100/3}%;--icon-y:${Math.floor(icon/4)*50}%" aria-label="${esc(name(p.id)+', '+stateLabel(status)+', '+count+'/3')}" aria-pressed="false"><i aria-hidden="true"></i><span>${esc(name(p.id))}</span><small>${status==='done'?'✓ ':status==='current'?'▶ ':''}${count}/3</small></button>`;
 }).join('');
}
export function mapJournalHtml(tab,tabs,storyRows,extraRows,doneCount){
 const n=state().stage,leaves=state().leaves.length,pt=G.partner?.p&&G.partner.a==='world2'?G.partner:null;
 const dot=(x,y,cls,label)=>Number.isFinite(x)&&Number.isFinite(y)?`<span class="w2-map-dot ${cls}" style="${xy(x,y)}" title="${esc(label)}" aria-label="${esc(label)}"></span>`:'';
 return `<h2>${text('Enchanted Forest map','Peta Hutan Ajaib','魔法森林地图')}</h2><div id="w2Journal">${tabs}<div class="w2-map-layout"><div class="w2-map-main"><div id="w2MapWrap" class="w2-map-wrap"><div id="w2MapIn" class="w2-map-in"><canvas id="w2MapCanvas" width="1040" height="720" aria-hidden="true"></canvas>${markers()}${dot(G.hero.x,G.hero.y,'me',loc('You','Anda','你'))}${pt?dot(pt.rx??pt.x,pt.ry??pt.y,'friend',loc('Twin','Kembar','姐妹')):''}</div><div class="w2-map-zoom"><button type="button" data-act="w2MapZoom" data-arg="1" aria-label="${text('Zoom in','Zum masuk','放大')}">+</button><button type="button" data-act="w2MapZoom" data-arg="-1" aria-label="${text('Zoom out','Zum keluar','缩小')}">−</button></div></div><div class="w2-map-legend"><span><i class="me"></i>${text('You','Anda','你')}</span>${pt?`<span><i class="friend"></i>${text('Twin','Kembar','姐妹')}</span>`:''}<span class="done">✓ ${text('Completed','Selesai','已完成')}</span><span class="current">▶ ${text('Current','Semasa','当前')}</span><span>${text('Tap a location','Ketik lokasi','点击地点')}</span></div><div id="w2MapRegion" class="w2-map-region"></div></div><aside class="w2-map-side"><h3>${tab==='story'?text('Mission','Misi','任务'):text('Explore','Teroka','探索')} · ${tab==='story'?n+'/8':doneCount+'/16'}</h3><p class="w2-map-leaves">${text('Spirit Leaves','Daun Roh','灵叶')} <b>${leaves}/4</b></p><div class="w2-map-checklist">${tab==='story'?storyRows:extraRows}</div><p class="w2-map-foot">${text('Rewards are collected only once.','Ganjaran dikutip sekali sahaja.','奖励只能领取一次。')}</p></aside></div><div class="row"><button type="button" class="btn" data-act="close">${text('Back to the game','Kembali ke permainan','返回游戏')}</button></div></div>`;
}
export function selectMapRegion(id){
 if(!W2_PLACES.some(p=>p.id===id))return;
 const region=document.getElementById('w2MapRegion');if(!region)return;
 owner=P();selected=id;region.innerHTML=regionHtml(id);
 document.querySelectorAll('#w2MapIn .w2-marker').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.arg===id)));
}
function apply(){
 if(!view?.wrap.isConnected)return;
 const {wrap,inner}=view,w=wrap.clientWidth,h=wrap.clientHeight;
 view.z=clamp(view.z,1,2.5);view.x=clamp(view.x,w-w*view.z,0);view.y=clamp(view.y,h-h*view.z,0);
 inner.style.transform=`translate(${view.x}px,${view.y}px) scale(${view.z})`;inner.style.setProperty('--map-inv',1/view.z);
}
function zoom(f,cx,cy){
 if(!view?.wrap.isConnected)return;
 const z=clamp(view.z*f,1,2.5),r=z/view.z;
 view.x=cx-(cx-view.x)*r;view.y=cy-(cy-view.y)*r;view.z=z;apply();
}
export function zoomRoomMap(dir){
 if(view?.wrap.isConnected)zoom(dir>0?1.35:1/1.35,view.wrap.clientWidth/2,view.wrap.clientHeight/2);
}
export function mapDragSuppressed(){return !!view?.suppress;}
export function mountRoomMap(){
 const wrap=document.getElementById('w2MapWrap'),inner=document.getElementById('w2MapIn'),cv=document.getElementById('w2MapCanvas');if(!wrap||!inner||!cv)return;
 view={wrap,inner,z:1,x:0,y:0,suppress:false};apply();selectMapRegion(defaultMapSelection());
 let rev=-1,tries=0;
 const render=()=>{if(!cv.isConnected)return;if(rev!==artRevision()){drawWorld2Overview(cv);rev=artRevision();}if(!artReady()&&tries++<100)setTimeout(render,100);};render();
 const points=new Map();let distance=0,moved=0;
 wrap.addEventListener('pointerdown',e=>{if(e.target.closest('.w2-map-zoom'))return;if(!points.size){view.suppress=false;moved=0;}points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size===2){const [a,b]=[...points.values()];distance=Math.hypot(a.x-b.x,a.y-b.y);view.suppress=true;}});
 wrap.addEventListener('pointermove',e=>{
  if(!points.has(e.pointerId))return;
  const old=points.get(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(points.size===1){const dx=e.clientX-old.x,dy=e.clientY-old.y;moved+=Math.abs(dx)+Math.abs(dy);if(moved>8){view.suppress=true;view.x+=dx;view.y+=dy;apply();}}
  if(points.size===2){const [a,b]=[...points.values()],d=Math.hypot(a.x-b.x,a.y-b.y),r=wrap.getBoundingClientRect();if(distance>0)zoom(d/distance,(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top);distance=d;view.suppress=true;}
 });
 const up=e=>{points.delete(e.pointerId);if(points.size<2)distance=0;};
 for(const ev of ['pointerup','pointercancel','pointerleave'])wrap.addEventListener(ev,up);
 wrap.addEventListener('wheel',e=>{e.preventDefault();const r=wrap.getBoundingClientRect();zoom(e.deltaY<0?1.2:1/1.2,e.clientX-r.left,e.clientY-r.top);},{passive:false});
 if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(()=>{if(wrap.isConnected)apply();else observer.disconnect();});observer.observe(wrap);}
}

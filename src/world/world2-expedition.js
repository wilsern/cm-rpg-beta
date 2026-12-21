// Optional indoor activities. The story/leaf states are deliberately untouched.
import {G,P} from '../app/game-state.js';
import {esc} from '../app/util.js';
import {getLang} from '../i18n/index.js';
import {world2Room,world2Text} from './world2-story.js';
import {extraRoomOpen,claimExtraRoom,visitWorld2Room,world2State} from './world2-mission.js';
import {EXTRA_ROOMS,newExtraRun,extraPick,extraView} from './world2-expedition-data.js';
import {mountWorld2Room,roomSlots,ROOM_W,ROOM_H} from '../render-2d/world2-room-art.js';
import {openModal,closeModal} from '../ui/dialogs.js';
import {onAct} from '../ui/actions.js';
import {isSleeping,bedNow} from '../systems/bedtime.js';
import {save} from '../systems/save-manager.js';
import {gainXp} from '../combat/rewards.js';
import {maxHp} from '../combat/combat-rules.js';
import {hud,questHud,toast} from '../ui/hud.js';
import {beep,fanfare} from '../systems/audio.js';
import {openShop} from '../ui/shop.js';

export const localRoom=(en,ms,zh)=>world2Text({en,ms,zh},getLang());
const L=localRoom;
const colors=()=>[L('Gold','Emas','金色'),L('Aqua','Biru','青色'),L('Violet','Ungu','紫色'),L('Green','Hijau','绿色')];
const runes=()=>[L('Sun','Matahari','太阳'),L('Moon','Bulan','月亮'),L('Star','Bintang','星星')];
let current=null;
const valid=q=>G.area==='world2'&&G.mode==='modal'&&G.playing&&!G.menu&&!isSleeping()&&!bedNow().active&&q?.player===P()&&!document.hidden;
const inRoom=q=>current===q&&valid(q)&&document.querySelector('#w2ExtraCanvas')?.dataset.room===q.id;
export function extraScene(q,labels=null,act='w2ExtraPick',enabled=true,canvasId='w2ExtraCanvas'){
 const spots=labels?roomSlots(labels.length):[];
 return `<div class="w2-room-scene"><canvas id="${canvasId}" data-room="${esc(q.id)}" width="${ROOM_W}" height="${ROOM_H}" aria-label="${esc(q.title||world2Text(world2Room(q.id)?.name,getLang()))}"></canvas>${spots.map(({x,y},i)=>`<button type="button" class="w2-object" style="--obj-x:${x/ROOM_W*100}%;--obj-y:${(y-94)/ROOM_H*100}%;--obj-w:${Math.min(24,86/labels.length)}%" data-act="${act}" data-arg="${i}" ${enabled?'':'disabled'} aria-label="${esc(String(labels[i]))}"><span>${esc(String(labels[i]))}</span></button>`).join('')}</div>`;
}
function ui(q,feedback=''){
 const cfg=EXTRA_ROOMS[q.id],v=extraView(q),names=cfg.theme==='cave'?colors():runes();q.view=v;
 let prompt,labels=null,progress='';
 if(q.done)prompt=L('Challenge complete!','Cabaran selesai!','挑战完成！');
 else if(q.kind==='memory'){
  progress=(q.round+1)+'/'+v.count;
  prompt=q.preview?L('Remember the sequence','Ingat urutan','记住顺序')+': '+v.sequence.map(i=>names[i]).join(' → '):
    L('Tap in the same order','Ketik mengikut urutan','按相同顺序点击')+': '+v.sequence.map((i,j)=>j<q.step?names[i]:'?').join(' → ');
  if(!q.preview)labels=names.slice(0,3);
 }else if(q.kind==='switch'){
  progress=(q.round+1)+'/'+v.count;prompt=L('Clean all the stones. Tap one to change it and its neighbours.','Bersihkan semua batu. Ketik satu untuk mengubahnya dan batu bersebelahan.','净化所有石头，点击会改变它和相邻石头。');
  labels=v.values.map((dirty,i)=>(i+1)+' · '+(dirty?L('Dark','Gelap','暗'):L('Clean','Bersih','净')));
 }else if(q.kind==='rotate'){
  progress=(q.round+1)+'/'+v.count;prompt=L('Rotate the crystals to match the three symbols above.','Putar kristal agar sepadan dengan tiga simbol di atas.','旋转水晶，使它们与上方三个符号一致。');
  prompt+=' · '+v.target.map(i=>runes()[i]).join(' → ');labels=v.values.map(i=>runes()[i]);
 }else if(q.kind==='market'){
  progress=(q.step+1)+'/'+v.count;const {a,b,choices}=v.order;prompt=L('Prepare the merchant’s order','Sediakan pesanan peniaga','准备商人的订单')+' · '+a+(b<0?' − '+(-b):' + '+b)+' = ?';labels=choices;
 }else if(q.kind==='herbs'){
  progress=(q.step+1)+'/'+v.count;prompt=L('Pick the herb matching the sample','Pilih herba sepadan dengan contoh','选择与样品相同的草药')+' · '+colors()[v.target];labels=colors().slice(0,3);
 }else if(q.kind==='restore'){
  progress=(q.step+1)+'/'+v.count;prompt=L('Restore each glowing Spirit Leaf','Pulihkan setiap Daun Roh bercahaya','恢复每片发光的灵叶')+' · '+colors()[v.target];labels=colors();
 }else {
  progress=(q.step+1)+'/'+v.count;prompt=cfg.theme==='canopy'?L('Jump to the glowing platform','Lompat ke pelantar bercahaya','跳向发光的平台'):L('Tap the glowing training target','Ketik sasaran latihan bercahaya','点击发光的训练靶');
  labels=[0,1,2].map(i=>(i+1)+' · '+(i===v.target?L('Glowing','Bercahaya','发光'):L('Target','Sasaran','目标')));
 }
 const title=world2Text(world2Room(q.id)?.name,getLang()),complete=world2State(P()).extraRooms.includes(q.id);
 const rewardLabel=complete?L('Reward already collected','Ganjaran sudah dikutip','奖励已领取'):`+${cfg.reward[0]} XP · +${cfg.reward[1]} ${L('gold','emas','金币')}${cfg.reward[2]?' · +'+cfg.reward[2]+' '+L('potions','ubat','药水'):''}`;
 const special=q.id==='item-shop'?`<button class="btn2" data-act="w2ExtraShop">${L('Buy / Sell','Beli / Jual','买卖物品')}</button>`:cfg.heal?`<button class="btn2" data-act="w2ExtraHeal">${L('Rest and heal','Rehat dan pulih','休息治疗')}</button>`:'';
 openModal(`<h2>${esc(title)}</h2><p class="w2-room-kicker">${esc(L('Forest expedition','Ekspedisi hutan','森林探索'))} ${progress?'· '+progress:''}</p><p id="extraPrompt" class="w2-room-prompt">${esc(prompt)}</p>${extraScene(q,labels)}<p role="status" id="extraFeedback" class="w2-room-feedback">${esc(feedback||rewardLabel)}</p><div class="row">${q.done?`<button class="btn" data-act="w2ExtraClaim">${esc(complete?L('Finish practice','Tamat latihan','完成练习'):L('Collect reward','Kutip ganjaran','领取奖励'))}</button>`:q.preview?`<button class="btn" data-act="w2ExtraPick" data-arg="0">${L('Hide and repeat','Sembunyikan dan ulang','隐藏并复述')}</button>`:''}${special}<button class="btn2" data-act="w2ExtraExit">${L('Leave room','Keluar bilik','离开房间')}</button></div>`);
 document.getElementById('modal').classList.add('world2-room');
 const cv=document.getElementById('w2ExtraCanvas');
 mountWorld2Room(cv,()=>q,()=>cv.isConnected&&current===q&&q.player===P()&&G.area==='world2'&&G.playing&&G.mode==='modal'&&!isSleeping());
}
export function openExtraRoom(id){
 if(G.area!=='world2'||!G.playing||isSleeping()||bedNow().active||!extraRoomOpen(P(),id))return false;
 const q=newExtraRun(id);if(!q)return false;
 visitWorld2Room(P(),id);save();
 current=Object.assign(q,{player:P(),extraVisual:true});ui(current);return true;
}
// A single claim is shared by the illustrated puzzles and the Shadow Nest waves.
export function payExtraRoom(id){
 const p=P(),cfg=EXTRA_ROOMS[id];if(!cfg||!extraRoomOpen(p,id))return false;
 const paid=claimExtraRoom(p,id);
 if(paid){
  p.gold+=paid[1];p.potions+=paid[2];gainXp(paid[0]);fanfare();
 }
 if(cfg.heal)p.hp=maxHp(p);
 const saved=save();hud();questHud();
 toast(saved?(paid?L('Room completed — progress saved','Bilik selesai — kemajuan disimpan','房间完成，已保存'):L('Practice complete','Latihan selesai','练习完成')):L('Save failed — tell a parent','Gagal menyimpan — beritahu ibu bapa','保存失败，请告诉家长'));
 return true;
}
onAct('w2ExtraPick',arg=>{
 const q=current,i=Number(arg);if(!inRoom(q)||!extraRoomOpen(P(),q.id)||q.done)return;
 const before=q.preview,res=extraPick(q,i);
 if(res==='ignored')return;
 if(!before&&res!=='retry'){
  q.roomFrom=q.roomX??100;q.roomX=roomSlots(q.kind==='restore'?4:3)[i]?.x??100;q.roomMoveAt=performance.now();beep(660,.1);
 }
 const msg=res==='retry'?L('Try again — you can do it!','Cuba lagi — kamu boleh!','再试一次，你可以的！'):res==='round'?L('Well done! Next round.','Bagus! Pusingan seterusnya.','做得好！下一轮。'):'';
 ui(q,msg);
});
onAct('w2ExtraClaim',()=>{
 const q=current;if(!inRoom(q)||!q.done||!extraRoomOpen(P(),q.id))return;
 current=null;if(payExtraRoom(q.id))closeModal();
});
onAct('w2ExtraHeal',()=>{
 const q=current;if(!inRoom(q)||!EXTRA_ROOMS[q.id]?.heal)return;P().hp=maxHp(P());const ok=save();hud();ui(q,ok?L('Fully healed and saved!','Pulih sepenuhnya dan disimpan!','完全恢复并保存！'):L('Save failed','Gagal menyimpan','保存失败'));
});
onAct('w2ExtraShop',()=>{if(inRoom(current)&&current.id==='item-shop'){current=null;openShop();}});
onAct('w2ExtraExit',()=>{if(inRoom(current)){current=null;closeModal();}});

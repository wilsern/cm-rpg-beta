// Host-authoritative turn-taking puzzle using the existing PeerJS pose channel.
// Each tablet saves its own one-time reward; the host alone advances the shared step.
import {G,P} from '../app/game-state.js';
import {esc} from '../app/util.js';
import {net,partnerHere} from '../net/session.js';
import {twinRoomOpen,claimTwinRoom,world2State} from './world2-mission.js';
import {TWIN_STEPS,twinTarget,twinTurn,advanceTwinStep} from './world2-expedition-data.js';
import {localRoom as L,extraScene} from './world2-expedition.js';
import {mountWorld2Room,roomSlots} from '../render-2d/world2-room-art.js';
import {isSleeping,bedNow} from '../systems/bedtime.js';
import {onAct} from '../ui/actions.js';
import {openModal,closeModal} from '../ui/dialogs.js';
import {save} from '../systems/save-manager.js';
import {gainXp} from '../combat/rewards.js';
import {hud,toast} from '../ui/hud.js';
import {beep,fanfare} from '../systems/audio.js';

let run=null,timer=0;
const names=()=>[L('Sun','Matahari','太阳'),L('Moon','Bulan','月亮'),L('Star','Bintang','星星')];
const baseValid=()=>G.area==='world2'&&G.playing&&G.mode==='modal'&&!G.menu&&!isSleeping()&&!bedNow().active&&twinRoomOpen(P())&&!document.hidden;
const connected=()=>net.role!=='solo'&&net.pm.status==='connected'&&partnerHere()&&net.partner.a==='world2';
const remote=()=>connected()?net.partner.roomTrial:null;
const same=q=>remote()?.id===q.token;
const valid=q=>run===q&&baseValid()&&P()===q.player&&net.role===q.role&&document.getElementById('roomTrialWire')?.dataset.token===q.token;
const clearTimer=()=>{if(timer)clearInterval(timer);timer=0;};
function peerArt(){const pt=net.partner;return pt?{char:pt.ch,wear:pt.wr,color:pt.c,eq:{}}:null;}
function mark(q){return `<div id="roomTrialWire" hidden data-token="${esc(q.token)}" data-step="${q.step}" data-pick="${q.pending??''}" data-claimed="${q.claimed===true}"></div>`;}
export function openTwinRoom(){
 clearTimer();run=null;
 if(G.area!=='world2'||!G.playing||!twinRoomOpen(P())||isSleeping()||bedNow().active)return;
 const join=net.role==='guest',live=net.role!=='solo';
 openModal(`<h2>${L('Twin Rune Trial','Ujian Rune Kembar','姐妹符文挑战')}</h2><p class="lead">${L('Together, light ten magical stones. Take turns — one hero lights a stone, then the other. Both tablets see the same progress.','Bersama-sama, nyalakan sepuluh batu ajaib. Bergilir-gilir — satu wira menyalakan batu, kemudian seorang lagi. Kedua-dua tablet melihat kemajuan yang sama.','一起点亮十块魔法石，姐妹轮流操作，两台平板显示同一进度。')}</p><p id="roomTrialLobby">${esc(live?L('Both tablets must open this trial. The host starts first.','Kedua-dua tablet mesti membuka ujian ini. Hos bermula dahulu.','两台平板都需打开挑战，由主机开始。'):L('Connect both tablets first using your family code.','Sambungkan kedua-dua tablet menggunakan kod keluarga dahulu.','请先用家庭代码连接两台平板。'))}</p><div class="row">${live?`<button class="btn" data-act="${join?'w2TwinJoin':'w2TwinStart'}">${esc(join?L('Join host','Sertai hos','加入主机'):L('Start shared trial','Mulakan ujian','开始共同挑战'))}</button>`:''}<button class="btn2" data-act="close">${L('Back','Kembali','返回')}</button></div>`);
 document.getElementById('modal').classList.add('world2-room');
}
function init(token,step=0){
 run={id:'twin-rune-trial',title:L('Twin Rune Trial','Ujian Rune Kembar','姐妹符文挑战'),token,step,role:net.role,player:P(),theme:'ruins',kind:'twin',extraVisual:true,pending:null,claimed:false,done:step===TWIN_STEPS};
 render(run);clearTimer();timer=setInterval(()=>tick(run),150);
}
function render(q,feedback=''){
 q.view={target:twinTarget(q.step)};q.done=q.step===TWIN_STEPS;
 const peer=same(q);q.peerPlayer=peer?peerArt():null;
 const ownTurn=!q.done&&twinTurn(q.step)===q.role&&peer&&q.pending===null;
 const line=q.done?L('The shared gate is restored!','Pintu bersama dipulihkan!','姐妹之门恢复了！'):
 !peer?L('Waiting for your twin. Progress is paused.','Menunggu kembar. Kemajuan dijeda.','等待姐妹加入，进度已暂停。'):
 ownTurn?L('Your turn! Tap the glowing rune.','Giliran kamu! Ketik rune bercahaya.','轮到你了！点击发光符文。'):
 q.pending!==null?L('Sending your rune…','Menghantar rune…','正在同步符文…'):L('Your twin’s turn.','Giliran kembar kamu.','轮到姐妹了。');
 const already=world2State(P()).twinRoom;
 openModal(`${mark(q)}<h2>${esc(q.title)}</h2><p id="twinTrialProgress" class="w2-room-kicker">${q.step}/${TWIN_STEPS} · ${L('shared stones','batu bersama','共同符文石')}</p><p class="w2-room-prompt" id="twinTrialStatus">${esc(line)}</p>${extraScene(q,q.done?null:names(),'w2TwinPick',ownTurn,'w2TwinCanvas')}<p id="twinTrialFeedback" class="w2-room-feedback" role="status">${esc(feedback||(q.done?L('Keep this room open until both have collected their reward.','Kekal di bilik ini sehingga kedua-dua menuntut ganjaran.','请等两人都领取奖励后再离开。'):''))}</p><div class="row">${q.done&&!q.claimed?`<button class="btn" data-act="w2TwinClaim">${esc(already?L('Finish replay','Tamat ulang','完成重玩'):L('Collect reward','Kutip ganjaran','领取奖励'))}</button>`:''}<button class="btn2" data-act="w2TwinExit">${L('Leave trial','Keluar ujian','离开挑战')}</button></div>`);
 document.getElementById('modal').classList.add('world2-room');
 const canvas=document.getElementById('w2TwinCanvas');mountWorld2Room(canvas,()=>q,()=>canvas.isConnected&&run===q&&q.player===P()&&G.playing&&G.mode==='modal'&&!isSleeping());
 q.lastPeer=peer;
}
function tick(q){
 if(!q||run!==q||q.player!==P()||G.area!=='world2'||G.mode!=='modal'||!G.playing||isSleeping()||!document.getElementById('roomTrialWire')){clearTimer();return;}
 if(document.hidden||bedNow().active)return;
 const peer=remote(),present=peer?.id===q.token;
 if(q.role!==net.role){clearTimer();return;}
 if(present){
  q.peerPlayer=peerArt();
  if(q.role==='host'){
   const step=advanceTwinStep(q.step,'guest',peer.step,peer.pick);
   if(step!==q.step){q.step=step;q.pending=null;beep(784,.1);return render(q);}
  }else if(peer.step>q.step&&peer.step<=TWIN_STEPS){
   q.step=peer.step;q.pending=null;beep(784,.1);return render(q);
  }
 }
 if(present!==q.lastPeer)render(q);
}
onAct('w2TwinStart',()=>{
 if(!baseValid()||net.role!=='host'||!connected()||!document.getElementById('roomTrialLobby'))return;
 init('twin-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,11));
});
onAct('w2TwinJoin',()=>{
 if(!baseValid()||net.role!=='guest'||!document.getElementById('roomTrialLobby'))return;
 const p=remote();if(!p||p.step>=TWIN_STEPS){document.getElementById('roomTrialLobby').textContent=L('Ask the host to start the trial, then tap Join again.','Minta hos bermula, kemudian ketik Sertai semula.','请主机先开始挑战，再点加入。');return;}
 init(p.id,p.step);
});
onAct('w2TwinPick',arg=>{
 const q=run,i=Number(arg);if(!valid(q)||q.done||!same(q)||q.pending!==null||twinTurn(q.step)!==q.role||!Number.isInteger(i)||i<0||i>2)return;
 if(i!==twinTarget(q.step)){document.getElementById('twinTrialFeedback').textContent=L('Try the glowing stone!','Cuba batu bercahaya!','试试发光的石头！');return;}
 q.roomFrom=q.roomX??100;q.roomX=roomSlots(3)[i].x;q.roomMoveAt=performance.now();
 if(q.role==='host'){q.step=advanceTwinStep(q.step,'host',q.step,i);beep(784,.1);}else q.pending=i;
 render(q);
});
onAct('w2TwinClaim',()=>{
 const q=run;if(!valid(q)||q.step!==TWIN_STEPS||q.claimed)return;
 q.claimed=true;
 const won=claimTwinRoom(P());if(won){P().gold+=40;P().potions++;gainXp(45);fanfare();}
 const saved=save();hud();
 render(q,saved?(won?L('Reward saved: 45 XP, 40 gold and one potion.','Ganjaran disimpan: 45 XP, 40 emas dan satu ubat.','奖励已保存：45经验、40金币及一瓶药水。'):L('Practice complete — reward already collected.','Latihan selesai — ganjaran sudah dikutip.','练习完成，奖励已领取。')):L('Save failed — tell a parent.','Gagal menyimpan — beritahu ibu bapa.','保存失败，请告诉家长。'));
});
onAct('w2TwinExit',()=>{if(valid(run)){clearTimer();run=null;closeModal();}});

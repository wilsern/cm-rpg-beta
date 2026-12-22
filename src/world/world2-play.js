import { nearbyWildMob, defeatWildMob } from './world2-wildlife.js';
import { petBattleEffect, activePet, PET_POWERS } from '../systems/cards.js';
import { G, P, float, burst } from '../app/game-state.js';
import { W2_PLACES, W2_SPIRIT_LEAVES, W2_ENEMIES, W2_BOSS, PET_VILLAGE, PET_STATIONS } from './world2-map.js';
import { WORLD2_STORY, world2Text, world2Chapter, W2_MISSION_ROOMS } from './world2-story.js';
import { world2Doors, world2SideQuestAvailable, claimWorld2SideQuest, world2Objective, world2RoomOpen, visitWorld2Room, claimSpiritLeaf, advanceWorld2, world2ExtraDoors, extraRoomOpen, world2State, twinRoomOpen } from './world2-mission.js';
import { getLang, t } from '../i18n/index.js';
import { clsOf, legendarySpecialDamage, legendaryEquipped, POWER_MAX } from '../characters/classes.js';
import { makeItem, itemName } from '../combat/loot.js';
import { atk } from '../combat/combat-rules.js';
import { makeQ } from '../learning/questions.js';
import { showQ, setMsg, later } from '../ui/quiz.js';
import { save } from '../systems/save-manager.js';
import { gainXp } from '../combat/rewards.js';
import { hud, questHud, toast } from '../ui/hud.js';
import { openModal, closeModal } from '../ui/dialogs.js';
import { onAct } from '../ui/actions.js';
import { esc } from '../app/util.js';
import { beep, fanfare } from '../systems/audio.js';
import { mountWorld2Room, roomSlots, ROOM_W, ROOM_H } from '../render-2d/world2-room-art.js';
import { isSleeping, bedNow } from '../systems/bedtime.js';
import { EXTRA_ROOMS } from './world2-expedition-data.js';
import { openExtraRoom, payExtraRoom } from './world2-expedition.js';
import { openTwinRoom } from './world2-twin-room.js';
import { mapJournalHtml, mountRoomMap, selectMapRegion, zoomRoomMap, mapDragSuppressed, canMapTravel } from '../ui/world2-journal-map.js';

import { openSaga } from '../saga/ui.js';
import { sagaProgress } from '../saga/chapters.js';

const ROOM_BY_STAGE = W2_MISSION_ROOMS;
const STORY_ROOM_ORDER = ['entrance','fairy','leaf1','leaf2','leaf3','ruins','leaf4','shadow-king'];
const PLACE_BY_STAGE = { entrance:'entrance', fairy:'village', ruins:'ruins', 'shadow-king':'heart' };
let active = null;
let roomToken=0;
const lang = () => getLang();
const txt = v => world2Text(v, lang());
function reward(id,side) {
  const pay = side ? (claimWorld2SideQuest(P(),side.id) && side.reward) : advanceWorld2(P(), id); if (!pay) return false;
  const [xp,gold] = pay; P().gold += gold; gainXp(xp);
  // Milestone treasure is awarded once, with the same saved quest claim.
  const rarity=side ? 1 : id==='shadow-king' ? 3 : id==='leaf3'||id==='leaf4' ? 2 : null;
  let treasure='';
  if(rarity!==null){
    const p=P(), item=makeItem(Math.min(25,Math.max(15,p.lvl)),rarity);
    if(p.bag.length<12){
      p.bag.push(item);
      treasure=local('Treasure: ','Harta: ','宝藏：')+itemName(item);
    }else{
      p.gold+=item.price;
      treasure=local('Bag full — treasure converted to gold: ','Beg penuh — harta ditukar kepada emas: ','背包已满，宝藏兑换金币：')+item.price;
    }
  }
  const saved=save(); hud(); questHud(); fanfare();
  float(G.hero.x,G.hero.y-130,'+'+xp+' XP  +'+gold+' gold','#ffe27a');
  toast(saved ? (treasure||local('World 2 progress saved','Kemajuan Dunia 2 disimpan','世界二进度已保存')) : local('Save failed — progress is not stored. Tell a parent.','Gagal menyimpan — beritahu ibu bapa.','保存失败，请告诉家长。'));
  return true;
}
function openChapter(id,replay=false) {
  const chapter = world2Chapter(id), roomId = ROOM_BY_STAGE[id];
  if (!chapter || !roomId || !world2RoomOpen(P(),roomId)) return;
  if(!replay){visitWorld2Room(P(),roomId); save();}
  active={id,player:P(),replay};
  const room = WORLD2_STORY.rooms.find(r=>r.id===roomId);
  const intro = id==='entrance' ? txt(WORLD2_STORY.guide.intro) : txt(chapter.dialogue);
  const action=({entrance:{en:'Begin journey',ms:'Mulakan perjalanan',zh:'开始旅程'},fairy:{en:'Tune the Moon Bell',ms:'Laraskan Loceng Bulan',zh:'调校月亮钟'},ruins:{en:'Restore the runes',ms:'Pulihkan rune',zh:'修复符文'}}[id]||{});
  const q={id,player:P(),intro:true,replay};
  roomModal(q,`<h2>${esc(txt(room.name))}</h2>${missionLine(q)}<p class="lead">${esc(intro)}</p>${roomScene(q)}<p>${esc(txt(chapter.goal))}</p><div class="row"><button type="button" class="btn" data-act="w2Continue">${esc(action[lang()]||action.en)}</button>${id==='entrance' ? `<button type="button" class="btn2" data-act="close">${local('Later','Nanti','稍后')}</button>` : exitButton()}</div>`);
}
onAct('w2Continue',()=>{
  if(!active||active.player!==P()||G.area!=='world2'||G.mode!=='modal'||!G.playing||isSleeping()||bedNow().active||(active.replay?!canReplay(active.id):world2Objective(P())!==active.id))return;
  const {id,replay}=active; active=null;
  if(id==='fairy' || id==='ruins') return startPuzzle(id,null,null,replay);
  if(replay)return openRoomJournal();
  if(reward(id)){burst(G.hero.x,G.hero.y-35,35,'#c9f4a0',120,.9,3);beep(880,.12);closeModal();}
});
// Only completed challenges persist, through the normal stage reward.
const notes = [
  ['3 + 4', [6, 7, 8], 7],
  ['12 − 5', [7, 8, 9], 7],
  ['2, 4, 6, ?', [7, 9, 8], 8]
];
const runes = [
  {en:'Sun',ms:'Matahari',zh:'太阳'},
  {en:'Moon',ms:'Bulan',zh:'月亮'},
  {en:'Star',ms:'Bintang',zh:'星星'}
];
const runeSequence=n=>Array.from({length:n},()=>Math.floor(Math.random()*3));
const nestRounds=[[true,false,true],[true,true,false],[true,true,true]];
const roomTitle=q=>q.extraBattle?WORLD2_STORY.rooms.find(r=>r.id===q.extraBattle.room)?.name:q.side?WORLD2_STORY.rooms.find(r=>r.id===q.side.room)?.name:WORLD2_STORY.rooms.find(r=>r.id===ROOM_BY_STAGE[q.id])?.name;
const roomValid=q=>G.area==='world2'&&G.mode==='modal'&&G.playing&&!isSleeping()&&q.player===P()&&!document.getElementById('modal')?.hidden;
function missionLine(q){
  const i=STORY_ROOM_ORDER.indexOf(q.id);
  if(q.extraBattle)return `<p class="w2-room-kicker">${esc(local('Shadow wave','Gelombang bayang','暗影波次'))} ${q.extraBattle.wave+1}/${EXTRA_ROOMS[q.extraBattle.room].waves.length}</p>`;
  return q.side?`<p class="w2-room-kicker">${esc(local('Side mission','Misi sampingan','支线任务'))}</p>`:`<p class="w2-room-kicker">${q.replay?esc(local('Replay · ','Ulang · ','重玩 · ')):''}${esc(local('Mission','Misi','任务'))} ${i+1}/8 · ${esc(txt(world2Chapter(q.id)?.title))}</p>`;
}
function roomScene(q,labels=null){
  const spots=labels?roomSlots(labels.length):[];
  const targets=spots.map(({x,y},i)=>`<button type="button" class="w2-object" style="--obj-x:${x/ROOM_W*100}%;--obj-y:${(y-94)/ROOM_H*100}%;--obj-w:${Math.min(24,86/labels.length)}%" data-act="w2Pick" data-arg="${i}" aria-label="${esc(String(labels[i]))}"><span>${esc(String(labels[i]))}</span></button>`).join('');
  return `<div class="w2-room-scene"><canvas id="w2RoomCanvas" width="${ROOM_W}" height="${ROOM_H}" aria-label="${esc(txt(roomTitle(q)))}"></canvas>${targets}</div>`;
}
function roomModal(q,html){
  openModal(html);const modal=document.getElementById('modal');modal?.classList.add('world2-room');
  const cv=document.getElementById('w2RoomCanvas'),token=++roomToken;
  if(cv)mountWorld2Room(cv,()=>q,()=>roomToken===token&&roomValid(q)&&cv.isConnected);
}
function moveInRoom(q,i,n){
  if(q.roam||q.enemy)return;
  q.roomFrom=q.roomX??100;q.roomX=roomSlots(n)[i]?.x??q.roomFrom;
  q.roomMoveAt=performance.now();
}
const local = (en,ms,zh) => txt({en,ms,zh});
let puzzle = null;
function exitButton() {
  return (G.store.settings.world2RunAway === true || active?.replay || puzzle?.replay)
    ? `<button type="button" class="btn2" data-act="w2Run">${esc(t('battle.run'))}</button>` : '';
}
onAct('w2Run', () => {
  if (G.area!=='world2' || G.mode!=='modal' || (G.store.settings.world2RunAway!==true && !active?.replay && !puzzle?.replay) || (!active && !puzzle)) return;
  const replay=active?.replay||puzzle?.replay;
  active=null;puzzle=null;
  if(replay)openRoomJournal();else closeModal();
});
const sideChallenge = {
  'side-mushroom':'mushroom-sprite', 'side-wolf':'forest-wolf',
  'side-grotto':'leaf1', 'side-ruins':'leaf2',
  'side-lake':'leaf4', 'side-sprite':'fairy'
};
let lastDoor=null;
onAct('w2Enter',id=>{
  if(G.area!=='world2'||G.mode!=='modal'||id!==lastDoor) return;
  const door=world2Doors(P(),W2_PLACES).find(d=>d.quest.id===id);
  if(!door) return;
  visitWorld2Room(P(),door.room.id);
  save();
  startPuzzle(sideChallenge[id],door.quest);
});
function startPuzzle(id,side=null,roam=null,replay=false,extraBattle=null) {
  const sequence = runeSequence(id==='leaf4'?5:3);
  const enemy = id==='leaf3' ? W2_ENEMIES.find(e=>e.id==='thorn-beetle')
    : id==='shadow-king' ? W2_BOSS : W2_ENEMIES.find(e=>e.id===id);
  const target=enemy ? (roam||{x:Math.min(2510,G.hero.x+105),y:Math.max(90,G.hero.y-28)}) : null;
  const roomId=extraBattle?.room||side?.room||ROOM_BY_STAGE[id];
  if(!roam&&roomId&&!replay){visitWorld2Room(P(),roomId);save();}
  puzzle = { roam, target, side, replay, extraBattle, theme:extraBattle?'shadow':undefined, enemy, hp:enemy?.hp, hearts:enemy ? enemy.attack*(3+clsOf(P()).hp) : undefined, charged:false, power:0, armed:false, firstDone:false, id, player:P(), step:0, round:0, nests:[...nestRounds[0]], sequence, preview:true };

  showPuzzle();
}
function attackName(p, special=false) {
  if(special&&legendaryEquipped(p))return {
    luna:local('Celestial Slash','Libasan Langit','天星斩'),
    mimi:local('Moonlight Arrow','Anak Panah Cahaya Bulan','月光箭'),
    coco:local('Starlight Explosion','Letupan Cahaya Bintang','星光爆破')
  }[p.char];
  const names={
    luna: special?local('Sword Storm','Ribut Pedang','剑刃风暴'):local('Sword Slash','Libasan Pedang','剑斩'),
    mimi: special?local('Triple Arrow','Tiga Anak Panah','三重箭'):local('Arrow Shot','Tembakan Anak Panah','弓箭射击'),
    coco: special?local('Meteor Spell','Mantera Meteor','流星魔法'):local('Magic Bolt','Panahan Sihir','魔法弹')
  };
  return names[p.char]||names.luna;
}
const enemyNames={
 'forest-slime':{en:'Forest Slime',ms:'Slaim Hutan',zh:'森林史莱姆'},
 'mushroom-sprite':{en:'Mushroom Sprite',ms:'Semangat Cendawan',zh:'蘑菇精灵'},
 'thorn-beetle':{en:'Thorn Beetle',ms:'Kumbang Duri',zh:'荆棘甲虫'},
 'forest-wolf':{en:'Forest Wolf',ms:'Serigala Hutan',zh:'森林狼'},
 'shadow-sprout':{en:'Shadow Sprout',ms:'Pucuk Bayang',zh:'暗影嫩芽'},
 'shadow-thorn-king':{en:'Shadow Thorn King',ms:'Raja Duri Bayang',zh:'暗影荆棘王'}
};
export function world2Encounter(){
 return G.area==='world2'&&G.mode==='modal'&&puzzle?.enemy&&puzzle.player===P()?puzzle:null;
}
function combatModal(html){openModal(html);document.getElementById('modal')?.classList.add('world2-combat');}
function showPuzzle(feedback='') {
  const {id,step,nests,sequence,preview} = puzzle;
  let prompt, labels;
  if (puzzle.enemy) {
    const {hp,hearts,enemy,charged} = puzzle;
    const danger = step%2===1;
    prompt = txt(enemyNames[enemy.id])+' · HP '+hp+'/'+enemy.hp+' · '+local('Energy','Tenaga','体力')+' '+Math.ceil(hearts/enemy.attack);
    feedback = !hearts ? local('Rest and try again!','Berehat dan cuba lagi!','休息一下，再试一次！')
      : danger ? local('Thorns incoming! Guard to power up.','Duri menyerang! Bertahan untuk menambah kuasa.','荆棘来袭！防御可蓄力。')
      : local('The roots are open. Strike!','Akar terdedah. Serang!','树根露出来了，快进攻！');
    labels = !hearts ? [local('Retry','Cuba lagi','重试')] :
      [attackName(puzzle.player) + (charged?' ×2':''),local('Guard','Bertahan','防御')];
    if(hearts && puzzle.power>=POWER_MAX) labels.push(attackName(puzzle.player,true));
    prompt += ' · '+local('Power','Kuasa','能量')+' '+puzzle.power+'/'+POWER_MAX;
  } else if (id==='ruins') {
    prompt = local('Match the season on the ancient gate','Padankan musim pada pintu purba','匹配古代大门上的季节') + ' · ' + (step+1) + '/4';
    labels = [local('Spring','Musim bunga','春'),local('Summer','Musim panas','夏'),
      local('Autumn','Musim luruh','秋'),local('Winter','Musim sejuk','冬')];
  } else if (id==='leaf4') {
    prompt = local('Jump to the glowing firefly','Lompat ke kelip-kelip bercahaya','跳到发光的萤火虫处') + ' · ' + (step+1) + '/'+sequence.length;
    labels = [0,1,2].map(i=>i===sequence[step]?local('Firefly','Kelip-kelip','萤火虫'):local('Platform','Pelantar','平台')+' '+(i+1));
  } else if (id==='fairy') {
    prompt = local('Ring the bell with the right answer','Bunyikan loceng dengan jawapan betul','敲响正确答案的钟')+' · '+(step+1)+'/3 · '+notes[step][0];
    labels = notes[step][1];
  } else if (id==='leaf1') {
    prompt = local('Clear the thorn vines. Tapping a mushroom changes it and its neighbours.',
      'Bersihkan sulur duri. Ketik cendawan untuk mengubahnya dan cendawan bersebelahan.',
      '清除荆棘藤。点击蘑菇会改变它和相邻蘑菇的状态。')+' · '+(puzzle.round+1)+'/'+(puzzle.side?2:3);
    labels = nests.map((thorn,i) => (i+1)+' · '+(thorn?local('Thorn','Duri','荆棘'):local('Clear','Bersih','已清除')));
  } else if (preview) {
    prompt = local('Remember the carved runes','Ingat rune yang diukir','记住石刻符文')+': '+sequence.map(i=>txt(runes[i])).join(' → ');
    labels = [local('Hide and repeat','Sembunyikan dan ulang','隐藏并复述')];
  } else {
    prompt = local('Tap the stones in order','Ketik batu mengikut urutan','按顺序点击石头')+' · '+sequence.map((v,i)=>i<step?txt(runes[v]):'?').join(' → ');
    labels = runes.map(txt);
  }
  const q=puzzle;
  const chapter = q.roam ? {title:enemyNames[q.enemy.id],dialogue:{en:'Answer a learning question to attack!',ms:'Jawab soalan untuk menyerang!',zh:'答对问题即可攻击！'}} : world2Chapter(id);
  const buttons = labels.map((label,i)=>
    `<button type="button" class="btn" data-act="w2Pick" data-arg="${i}">${esc(String(label))}</button>`).join('');
  if(q.roam){combatModal(`<h2>${esc(txt(chapter.title))}</h2><p>${esc(txt(chapter.dialogue))}</p><h2>${esc(prompt)}</h2><p role="status">${esc(feedback)}</p><div class="row">${buttons}</div><div class="row">${exitButton()}</div>`);return;}
  const overlay=!q.enemy&&!(id==='leaf2'&&preview);
  roomModal(q,`<h2>${esc(txt(roomTitle(q)))}</h2>${missionLine(q)}
    <p class="w2-room-prompt">${esc(prompt)}</p>${roomScene(q,overlay?labels:null)}
    <p class="w2-room-feedback" role="status">${esc(feedback|| (overlay?local('Tap an object in the room','Ketik objek di dalam bilik','点击房间里的物品'):''))}</p>
    ${overlay?'':`<div class="row">${buttons}</div>`}<div class="row">${exitButton()}</div>`);
}
onAct('w2Pick', arg => {
  const q = puzzle, i = Number(arg);
  if (!q || q.completed || G.area!=='world2' || G.mode!=='modal' || !G.playing || isSleeping() || bedNow().active || q.player!==P() ||
      (!q.roam && (q.extraBattle ? !extraRoomOpen(P(),q.extraBattle.room) : q.side ? (q.replay?!world2State(P()).sideQuests.includes(q.side.id):!world2SideQuestAvailable(P(),q.side.id)) : q.replay ? !canReplay(q.id) : world2Objective(P())!==q.id)) || !Number.isInteger(i) || i<0 || i>(q.id==='ruins'?3:2)) return;
  const retry = local('Try again','Cuba lagi','再试一次');
  if (q.enemy) {
    if (q.answering) return;
    if (!q.hearts) return startPuzzle(q.id,q.side,q.roam,q.replay,q.extraBattle);
    if (i>2 || (i===2 && q.power<POWER_MAX)) return;
    const danger = q.step%2===1;
    if (i===0 || i===2) {
      q.armed=i===2;
      q.answering=true;
      const questionHTML=`<h2>${esc(local('Answer to attack','Jawab untuk menyerang','答对才能攻击'))}</h2><p>HP ${q.hp}/${q.enemy.hp}</p>${q.roam?'':roomScene(q)}<div id="qbox"></div><div class="row">${exitButton()}</div>`;
      if(q.roam)combatModal(questionHTML);else roomModal(q,questionHTML);
      showQ(makeQ(), ok => {
        if (puzzle!==q || q.player!==P() || G.area!=='world2' || !G.playing || isSleeping() || bedNow().active) return;
        if (ok) {
          const damage=legendarySpecialDamage(q.player,(q.id==='shadow-king'?20:8)+Math.min(8,Math.max(0,atk(q.player)-1)),q);
          q.firstDone=true;
          if(q.armed&&legendaryEquipped(q.player))float(G.hero.x,G.hero.y-120,attackName(q.player,true),'#ffe58c');
          q.power=q.armed?0:Math.min(POWER_MAX,q.power+1);
          q.petCorrect=(q.petCorrect||0)+1;
          const effect=petBattleEffect(q.player,q.petCorrect,danger);
          const impact=damage*(q.charged?2:1)+effect.damage;
          q.hp=Math.max(0,q.hp-impact);q.roomHitAt=performance.now();
          G.w2Strike={x:q.target.x,y:q.target.y,char:q.player.char,start:G.T};
          float(q.target.x,q.target.y-60,'−'+impact,'#ff6854');
          burst(q.target.x,q.target.y-25,24,'#ffdb91',100,.65,3);
          if(effect.heal)q.hearts=Math.min(q.enemy.attack*(3+clsOf(q.player).hp),q.hearts+effect.heal);
          if(effect.trigger){const a=activePet(q.player);float(G.hero.x,G.hero.y-95,a.species.emoji+' '+txt(PET_POWERS[a.species.id]),'#c9f4a0');}
          q.armed=false;
          burst(G.hero.x,G.hero.y-45,28,q.player.char==='coco'?'#d8a0ff':q.player.char==='mimi'?'#9fe38a':'#ffd27a',140,.7,3);
          q.charged=false;
          if (danger && q.hp && !effect.freeze) q.hearts=Math.max(0,q.hearts-Math.max(0,q.enemy.attack-effect.shield));
        } else {q.hearts=Math.max(0,q.hearts-q.enemy.attack);float(G.hero.x,G.hero.y-75,'−'+q.enemy.attack,'#ff9b75');}
        q.step++;
        save();
        setMsg(ok?local('Attack successful!','Serangan berjaya!','攻击成功！'):local('Try again!','Cuba lagi!','再试一次！'),ok?'good':'bad');
        later(()=>{
          if(puzzle!==q || q.player!==P() || G.area!=='world2') return;
          q.answering=false;
          if(q.hp) showPuzzle();
          else finishPuzzle(q);
        },1000);
      });
      return;
    } else if (danger) q.charged=true;
    q.step++;
    if (q.hp) return showPuzzle();
  } else if (q.id==='ruins') {
    if (i!==[3,0,1,2][q.step]) return showPuzzle(retry);
    moveInRoom(q,i,4);if (++q.step<4) return showPuzzle();
  } else if (q.id==='leaf4') {
    if (i!==q.sequence[q.step]) return showPuzzle(retry);
    moveInRoom(q,i,3);if (++q.step<q.sequence.length) return showPuzzle();
  } else if (q.id==='leaf1') {
    moveInRoom(q,i,3);q.nests = q.nests.map((v,j)=>Math.abs(i-j)<=1 ? !v : v);
    if (q.nests.some(Boolean)) return showPuzzle();
    if(++q.round<(q.side?2:nestRounds.length)){q.nests=[...nestRounds[q.round]];return showPuzzle(local('Nest cleared! Next nest.','Sarang dibersihkan! Sarang seterusnya.','巢穴已清理！下一个。'));}
  } else {
    if (q.id==='leaf2' && q.preview) {
      if(i!==0)return;
      q.preview=false;
      return showPuzzle();
    }
    if (q.id==='fairy') {
      const [,choices,answer] = notes[q.step];
      if (choices[i]!==answer) return showPuzzle(retry);
    } else if (q.sequence[q.step]!==i) {
      q.step=0;
      q.preview=true;
      return showPuzzle(retry);
    }
    moveInRoom(q,i,3);beep([523,659,784][q.step%3],.14);
    const length=q.id==='fairy'?notes.length:q.sequence.length;
    if (++q.step<length) return showPuzzle();
    if(q.id==='leaf2'&&q.round===0){q.round=1;q.step=0;q.sequence=runeSequence(4);q.preview=true;return showPuzzle(local('Well done! Try four runes.','Bagus! Cuba empat rune.','做得好！试试四个符文。'));}
  }
  if(!q.roam&&!q.enemy){
    q.completed=true;
    roomModal(q,`<h2>${esc(txt(roomTitle(q)))}</h2>${missionLine(q)}${roomScene(q)}<p class="w2-room-prompt" role="status">${esc(local('Challenge complete!','Cabaran selesai!','挑战完成！'))}</p><div class="row"><button type="button" class="btn" data-act="w2Claim">${esc(q.replay?local('Finish replay','Selesai ulang','完成重玩'):local('Collect reward','Kutip ganjaran','领取奖励'))}</button>${exitButton()}</div>`);
    return;
  }
  finishPuzzle(q);
});
onAct('w2Claim',()=>{const q=puzzle;if(q?.completed&&roomValid(q)&&!document.hidden&&!bedNow().active&&document.getElementById('w2RoomCanvas'))finishPuzzle(q);});
function finishPuzzle(q) {
  if(puzzle!==q || q.player!==P()||G.area!=='world2'||G.mode!=='modal'||!G.playing||isSleeping()||bedNow().active) return;
  puzzle=null;
  closeModal();
  if(q.extraBattle){
    const {room,wave}=q.extraBattle,cfg=EXTRA_ROOMS[room];
    if(wave+1<cfg.waves.length){toast(local('Wave cleared!','Gelombang selesai!','波次已清除！'));return startPuzzle(cfg.waves[wave+1],null,null,false,{room,wave:wave+1});}
    return payExtraRoom(room);
  }
  if(q.replay){toast(local('Practice complete — rewards already collected.','Latihan selesai — ganjaran sudah dikutip.','练习完成，奖励已经领取。'));return openRoomJournal();}
  if(q.roam){defeatWildMob(q.roam.id);P().gold+=2;gainXp(3);save();hud();float(G.hero.x,G.hero.y-90,'+3 XP  +2 gold','#ffe27a');return;}
  if(q.side) return reward(q.id,q.side);
  const leaf = W2_SPIRIT_LEAVES.find(l=>l.id===q.id);
  if (leaf) collectLeaf(leaf);
  else if (reward(q.id) && q.id==='shadow-king' && G.mode==='play') {
    burst(G.hero.x,G.hero.y,70,'#ffe27a',180,1,3);
    openModal(`<h2>★ ${esc(txt(WORLD2_STORY.title))} ★</h2>
      <p class="lead">${esc(txt(WORLD2_STORY.guide.complete))}</p>
      <button class="btn" data-act="close">${local('Continue','Teruskan','继续')}</button>`);
  }
}

// Completed rooms can be revisited for practice; the real mission can only be
// started at its original landmark. No reward calls are made during replay.
const canReplay=id=>STORY_ROOM_ORDER.includes(id)&&P().w2?.claimed?.includes(id)&&(P().w2?.stage||0)>STORY_ROOM_ORDER.indexOf(id);
function openRoomJournal(tab='story'){
  if(G.area!=='world2'||!G.playing||isSleeping()||bedNow().active)return;
  active=null;puzzle=null;
  const n=world2State(P()).stage;
  const storyRows=STORY_ROOM_ORDER.map((id,i)=>{
    const room=WORLD2_STORY.rooms.find(r=>r.id===ROOM_BY_STAGE[id]),done=canReplay(id),current=i===n;
    const status=done?'done':current?'current':'locked';
    return `<div class="w2-map-check ${status}"><span class="w2-check-icon" aria-hidden="true">${done?'✓':current?'▶':i+1}</span><div><button type="button" class="w2-check-name" data-act="w2MapListPick" data-arg="${room.place}">${esc(txt(world2Chapter(id).title))}</button><small>${esc(txt(world2Chapter(id).goal))}</small>${done?`<button type="button" class="w2-map-room-action" data-act="w2Replay" data-arg="${id}">${esc(local('Replay','Ulang','重玩'))}</button>`:''}</div></div>`;
  }).join('');
  const extras=WORLD2_STORY.rooms.filter(r=>!Object.values(ROOM_BY_STAGE).includes(r.id));
  const doneCount=extras.filter(r=>world2State(P()).extraRooms.includes(r.id)||WORLD2_STORY.sideQuests.some(q=>q.room===r.id&&world2State(P()).sideQuests.includes(q.id))).length;
  const extraRows=extras.map(r=>{
    const side=WORLD2_STORY.sideQuests.find(s=>s.room===r.id),done=side?world2State(P()).sideQuests.includes(side.id):world2State(P()).extraRooms.includes(r.id);
    const unlocked=side?world2RoomOpen(P(),r.id):extraRoomOpen(P(),r.id);
    const status=done?'done':unlocked?'available':'locked';
    return `<div class="w2-map-check ${status}"><span class="w2-check-icon" aria-hidden="true">${done?'✓':unlocked?'●':'–'}</span><div><button type="button" class="w2-check-name" data-act="w2MapListPick" data-arg="${r.place}">${esc(txt(r.name))}</button><small>${esc(unlocked?txt(r.feature):local('Locked','Terkunci','未解锁'))}</small>${unlocked?`<button type="button" class="w2-map-room-action" data-act="w2Optional" data-arg="${r.id}">${esc(done?local('Replay','Ulang','重玩'):local('Visit','Lawat','参观'))}</button>`:''}</div></div>`;
  }).join('');
  const twinUnlocked=twinRoomOpen(P());
  const tabs=`<div class="w2-journal-tabs" role="group"><button class="btn saga-entry" data-act="w2Saga">${local('Guardian Saga','Saga Penjaga','守护者传奇')} · ${sagaProgress(P())}/10</button><button class="btn2 ${tab==='story'?'selected':''}" data-act="w2JournalTab" data-arg="story" aria-pressed="${tab==='story'}">${local('Story','Cerita','主线')} · ${n}/8</button><button class="btn2 ${tab==='extra'?'selected':''}" data-act="w2JournalTab" data-arg="extra" aria-pressed="${tab==='extra'}">${local('Explore','Teroka','探索')} · ${doneCount}/16</button><button class="btn2" data-act="w2TwinLaunch" ${twinUnlocked?'':'disabled'}>${local('Twin Trial','Ujian Kembar','姐妹挑战')}${world2State(P()).twinRoom?' ✓':''}</button></div>`;
  openModal(mapJournalHtml(tab,tabs,storyRows,extraRows,doneCount));
  document.getElementById('modal')?.classList.add('world2-room','world2-map');
  mountRoomMap();
}
if(typeof document!=='undefined')document.getElementById('brooms')?.addEventListener('click',()=>{if(G.mode==='play')openRoomJournal();});
onAct('w2Replay',id=>{
  if(G.area!=='world2'||G.mode!=='modal'||!G.playing||isSleeping()||bedNow().active||!document.getElementById('w2Journal')||!canReplay(id))return;
  if(id==='entrance'||id==='fairy'||id==='ruins')openChapter(id,true);else startPuzzle(id,null,null,true);
});

function fromJournal(){return G.area==='world2'&&G.mode==='modal'&&G.playing&&!isSleeping()&&!bedNow().active&&!!document.getElementById('w2Journal');}
function enterOptionalRoom(id){
 const side=WORLD2_STORY.sideQuests.find(s=>s.room===id);
 if(side&&world2RoomOpen(P(),id)){
  const replay=world2State(P()).sideQuests.includes(side.id);
  if(replay||world2SideQuestAvailable(P(),side.id))startPuzzle(sideChallenge[side.id],side,null,replay);
  return;
 }
 if(!extraRoomOpen(P(),id))return;
 const cfg=EXTRA_ROOMS[id];
 if(cfg.kind==='battle')startPuzzle(cfg.waves[0],null,null,false,{room:id,wave:0});else openExtraRoom(id);
}
onAct('w2Saga',()=>{if(fromJournal())openSaga(openRoomJournal);});
onAct('w2JournalTab',tab=>{if(fromJournal()&&['story','extra'].includes(tab))openRoomJournal(tab);});
onAct('w2Optional',id=>{if(fromJournal())enterOptionalRoom(id);});
onAct('w2TwinLaunch',()=>{if(fromJournal()&&twinRoomOpen(P()))openTwinRoom();});
onAct('w2MapPick',id=>{if(fromJournal()&&!mapDragSuppressed())selectMapRegion(id);});
onAct('w2MapListPick',id=>{if(fromJournal())selectMapRegion(id);});
onAct('w2MapZoom',dir=>{if(fromJournal())zoomRoomMap(+dir);});
onAct('w2RegionRoom',id=>{
 if(!fromJournal())return;
 const story=STORY_ROOM_ORDER.find(s=>ROOM_BY_STAGE[s]===id);
 if(!story)return enterOptionalRoom(id);
 if(!canReplay(story))return;
 if(['entrance','fairy','ruins'].includes(story))openChapter(story,true);else startPuzzle(story,null,null,true);
});
// Like the Island map, only already visited places allow fast travel. No story or leaf reward is granted.
onAct('w2MapTravel',id=>{
 if(!fromJournal()||!canMapTravel(id))return;
 const target=W2_PLACES.find(p=>p.id===id);if(!target)return;
 closeModal();Object.assign(G.hero,{x:target.x,y:target.y,tx:null,ty:null,tk:null,inv:1.5,atDock:true});
 lastPlace=lastLeaf=lastDoor=lastExtraDoor=lastPetStation=null;
 burst(target.x,target.y-25,25,'#b7ed98',110,.8,3);
});

let lastExtraDoor=null;
onAct('w2ExtraDoor',id=>{if(G.area==='world2'&&G.mode==='modal'&&G.playing&&!isSleeping()&&!bedNow().active&&id===lastExtraDoor&&extraRoomOpen(P(),id))enterOptionalRoom(id);});
let lastPlace=null, lastLeaf=null, lastPetStation=null, lastPlayer=null;
onAct('w2PetStation',id=>{if(G.area==='world2'&&G.mode==='modal'&&id===lastPetStation&&(P().w2?.stage||0)>=PET_VILLAGE.stage)import('../ui/cards.js').then(m=>{if(G.area==='world2'&&G.mode==='modal'&&id===lastPetStation)m.openPetStation(id);});});
function collectLeaf(leaf) {
  if(claimSpiritLeaf(P(),leaf.id) && reward(leaf.id)) {
    burst(leaf.x,leaf.y,55,'#b7f58a',150,1,3);
    float(leaf.x,leaf.y-70,local('Spirit Leaf recovered!','Daun Roh diperoleh!','获得灵叶！'),'#d7ff9e');
  }
}
export function world2Tick() {
  if(G.area!=='world2'||G.mode!=='play'||!G.playing)return false;
  const p=P(), hero=G.hero, objective=world2Objective(p);
  if(lastPlayer!==p){lastPlayer=p;lastPlace=lastLeaf=lastDoor=lastPetStation=lastExtraDoor=null;}
  // Collect the Spirit Leaves by walking close to their glowing markers, in story order.
  puzzle=null;
  active=null;
  const station=(p.w2?.stage||0)>=PET_VILLAGE.stage&&PET_STATIONS.find(s=>Math.hypot(hero.x-s.x,hero.y-s.y)<42);
  if(!station)lastPetStation=null;
  else if(lastPetStation!==station.id){
    lastPetStation=station.id;
    openModal(`<h2>${station.emoji} ${esc(txt(station.name))}</h2><div class="row"><button class="btn" data-act="w2PetStation" data-arg="${station.id}">${local('Visit','Lawat','参观')}</button><button class="btn2" data-act="close">${local('Later','Nanti','稍后')}</button></div>`);
    return true;
  }
  const extraDoor=world2ExtraDoors(p).find(d=>Math.hypot(hero.x-d.x,hero.y-d.y)<36);
  if(!extraDoor)lastExtraDoor=null;
  else if(lastExtraDoor!==extraDoor.room.id){
    const {room}=extraDoor;lastExtraDoor=room.id;
    openModal(`<h2>${esc(txt(room.name))}</h2><p>${esc(txt(room.feature))}</p><div class="row"><button class="btn" data-act="w2ExtraDoor" data-arg="${room.id}">${local('Enter','Masuk','进入')}</button><button class="btn2" data-act="close">${local('Later','Nanti','稍后')}</button></div>`);
    return true;
  }
  const door=world2Doors(p,W2_PLACES).find(d=>Math.hypot(hero.x-d.x,hero.y-d.y)<38);
  if(!door) lastDoor=null;
  else if(lastDoor!==door.quest.id) {
    const {quest,room}=door;
    lastDoor=quest.id;
    openModal(`<h2>★ ${esc(txt(room.name))}</h2><p>${esc(txt(room.feature))}</p>
      <p>+${quest.reward[0]} XP · 🪙 ${quest.reward[1]}</p>
      <div class="row"><button class="btn" data-act="w2Enter" data-arg="${quest.id}">${local('Enter','Masuk','进入')}</button>
      <button class="btn2" data-act="close">${local('Later','Nanti','稍后')}</button></div>`);
    return true;
  }
  const leaf=W2_SPIRIT_LEAVES.find(l=>Math.hypot(hero.x-l.x,hero.y-l.y)<42&&!p.w2?.leaves?.includes(l.id));
  if (!leaf || leaf.id!==objective) lastLeaf=null;
  else {
    if (lastLeaf!==leaf.id) {
      lastLeaf=leaf.id;
      startPuzzle(leaf.id);
      return true;
    }
  }
  const place=PLACE_BY_STAGE[objective];
  if(place && place!==lastPlace) {
    const target=W2_PLACES.find(x=>x.id===place);
    if(target&&Math.hypot(hero.x-target.x,hero.y-target.y)<target.r*.42) {
      lastPlace=place;
      if (objective==='shadow-king') startPuzzle(objective);
      else openChapter(objective);
      return true;
    }
  }
  const mob=nearbyWildMob();if(mob){startPuzzle(mob.enemy.id,null,mob);return true;}
  if(!place)lastPlace=null;
  // Room/landmark hints when approaching the next objective.
  const target=place&&W2_PLACES.find(x=>x.id===place);
  if(target&&Math.hypot(hero.x-target.x,hero.y-target.y)>target.r*.65)lastPlace=null;
  return false;
}

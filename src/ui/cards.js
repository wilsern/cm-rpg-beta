import { makeLegendaryWeapon, itemName } from '../combat/loot.js';
// Card album and the pet screen (M4). Each card shows the monster and its name in Chinese, Malay and English,
// each with a read-aloud button, whatever the interface language.
import { G, P } from '../app/game-state.js';
import { esc } from '../app/util.js';
import { t, LANGS, LANG_NAMES, getLang } from '../i18n/index.js';
import { ALL_CARDS, MONSTER_CARDS, petReady, PET_SPECIES, adoptPet, trainPet, petEvolution, earnTreat, feedPet, playPet, renamePet, activePet, HOME_OPTIONS, cleanPetHome, decoratePetHome, bathePet, finishPetRace, PET_TREASURES, claimPetTreasure, PET_POWERS, petTreasureGold, claimTwinGate, claimTwinRescue, claimTwinGuardian, claimTwinLegendary } from '../systems/cards.js';
import { save } from '../systems/save-manager.js';
import { makeQ } from '../learning/questions.js';
import { showQ, later, setMsg } from './quiz.js';
import { speak } from '../systems/voice.js';
import { drawMon, drawPet } from '../render-2d/canvas-renderer.js';
import { fanfare } from '../systems/audio.js';
import { openModal, closeModal } from './dialogs.js';
import { onAct } from './actions.js';
import { toast } from './hud.js';
import { net, partnerHere } from '../net/session.js';
import { mountPetScene } from '../render-2d/pet-activity.js';
import { HOME_W, HOME_H, mountPetHome } from '../render-2d/pet-home-art.js';

const VOICES = { zh: 'zh-CN', ms: 'ms-MY', en: 'en-US' };
const key = id => (id.startsWith('boss-') ? 'boss.' + id.slice(5) : 'mon.' + id);
export const cardName = (id, lang) => (lang ? LANGS[lang][key(id)] : t(key(id)));
const monOf = id => ({ k: id.startsWith('boss-') ? id.slice(5) : id, boss: id.startsWith('boss-'), ph: 0, flash: 0 });

function cardHtml(id, owned) {
  if (!owned) return `<div class="mcard none" aria-label="${esc(t('cards.unknown'))}"><div class="q">?</div></div>`;
  const names = ['zh', 'ms', 'en'].map(l => `<button type="button" class="nm" data-act="say-card" data-arg="${id}|${l}"><b>${esc(cardName(id, l))}</b><small>${esc(LANG_NAMES[l])}</small></button>`).join('');
  return `<div class="mcard${id.startsWith('boss-') ? ' boss' : ''}"><canvas data-card="${id}" width="120" height="100" aria-hidden="true"></canvas>${names}</div>`;
}
function paintCards() {
  document.querySelectorAll('[data-card]').forEach(cn => {
    const c = cn.getContext('2d'), m = monOf(cn.dataset.card), g = c.createRadialGradient(60, 60, 5, 60, 50, 80);
    g.addColorStop(0, m.boss ? '#5a2a1a' : '#3a4a2a'); g.addColorStop(1, '#0c0907'); c.fillStyle = g; c.fillRect(0, 0, 120, 100);
    drawMon(c, m, 60, 92, m.k === 'demon' ? .9 : m.boss ? 1.2 : 1.5);
  });
}

export function openCards() {
  const p = P(), have = new Set(p.cards || []), n = MONSTER_CARDS.filter(k => have.has(k)).length;
  const pet = p.pet ? `<p class="okmsg">${esc(t('cards.petHave'))}</p>` : `<p class="tip">${esc(t('cards.petHow', { n, m: MONSTER_CARDS.length }))}</p>`;
  openModal(`<h2>${esc(t('cards.title'))}</h2><p class="lead">${esc(t('cards.lead', { n: have.size, m: ALL_CARDS.length }))}</p>${pet}<div class="row"><button class="btn" data-act="sanctuary">🐾 ${esc(pl('Pet Sanctuary','Santuari Haiwan','宠物乐园'))}</button></div><div class="album">${ALL_CARDS.map(id => cardHtml(id, have.has(id))).join('')}</div><div class="row"><button type="button" class="btn2" data-act="bag">${esc(t('cards.back'))}</button><button type="button" class="btn" data-act="close">${esc(t('btn.close'))}</button></div>`);
  paintCards();
}

export function openPetNew() {
  const p = P(); if (!p.pet && !petReady(p)) return;
  openModal(`<h2 class="big">${esc(t('pet.title'))}</h2><canvas id="petCv" width="220" height="160" class="petcv" aria-hidden="true"></canvas><p class="lead">${esc(t('pet.lead', { name: p.name }))}</p><div class="row"><button type="button" class="btn" data-act="close">${esc(t('pet.ok'))}</button></div>`);
  fanfare();
  const cn = document.getElementById('petCv'); if (!cn) return;
  const c = cn.getContext('2d'); let start = performance.now();
  const tick = now => { if (!document.getElementById('petCv')) return; c.clearRect(0, 0, 220, 160); drawPet(c, 110, 120, (now - start) / 1000, 2.4); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}

onAct('say-card', arg => { const [id, l] = String(arg).split('|'); if (ALL_CARDS.includes(id) && VOICES[l] && !speak({ say: cardName(id, l), lang: VOICES[l] })) toast(t('voice.none')); });
onAct('cards', () => openCards());
onAct('bag', () => import('./inventory.js').then(m => m.openBag()));
export { closeModal, G };

const pl=(en,ms,zh)=>({en,ms,zh})[getLang()]||en;
export function sanctuary(){
 activity=null;
 const p=P();
 openModal(`<h2>🐾 ${esc(pl('Pet Sanctuary','Santuari Haiwan','宠物乐园'))}</h2><p>${esc(pl('Complete forest missions to meet new pets. Feed and play with them to build your bond.','Selesaikan misi hutan untuk bertemu haiwan. Beri makan dan bermain bersama.','完成森林任务遇见宠物，喂食和玩耍培养亲密度。'))}</p>${PET_SPECIES.map(s=>{
 const pet=p.sanctuary?.pets?.[s.id], ready=(p.w2?.stage||0)>=s.stage;
 return `<div class="li"><b>${s.emoji} ${esc(pet?.name||s.name[getLang()]||s.name.en)}</b><small>${esc(PET_POWERS[s.id][getLang()]||PET_POWERS[s.id].en)}</small><span>${pet?'★ '+petEvolution(pet)+' · ♥ '+pet.bond+'/30 · 🍎 '+(pet.treats||0)+' · 🏁 '+(pet.races||0):ready?esc(pl('Ready to adopt','Sedia diambil','可以领养')):'🔒 '+s.stage}</span></div><div class="row">${pet?`<button class="btn2" data-act="pet-rename" data-arg="${s.id}">${esc(pl('Name','Nama','取名'))}</button><button class="btn2" data-act="pet-select" data-arg="${s.id}">${p.sanctuary.active===s.id?'✓ ':''}${esc(pl('Choose','Pilih','选择'))}</button><button class="btn" data-act="pet-train" data-arg="${s.id}" >${esc(pl('Play & train','Main & latih','玩耍与训练'))}</button><button class="btn2" data-act="pet-feed" data-arg="${s.id}" ${!pet.treats?'disabled':''}>🍎 ${esc(pl('Feed','Beri makan','喂食'))} (${pet.treats||0})</button><button class="btn2" data-act="pet-play" data-arg="${s.id}">🎾 ${esc(pl('Playground','Taman permainan','游乐场'))}</button>`:ready?`<button class="btn" data-act="pet-rescue" data-arg="${s.id}">${esc(pl('Rescue & adopt','Selamatkan & ambil','救援并领养'))}</button>`:''}</div>`;
 }).join('')}<button class="btn" data-act="pet-race">🏁 ${esc(pl('Pet Race','Lumba Haiwan','宠物赛跑'))}</button><button class="btn" data-act="pet-home">🏡 ${esc(pl('Pet Home','Rumah Haiwan','宠物之家'))}</button><button class="btn2" data-act="cards">${esc(t('cards.back'))}</button>`);
}
onAct('sanctuary',sanctuary);
onAct('pet-rescue',id=>{
 const p=P(), species=PET_SPECIES.find(s=>s.id===id);
 if(!species||(p.w2?.stage||0)<species.stage||p.sanctuary?.pets?.[id])return;
 let count=0;
 const next=()=>{
 openModal(`<h2>${species.emoji} ${esc(pl('Rescue mission','Misi menyelamat','救援任务'))} ${count+1}/3</h2><p>${esc(pl('Answer to open the magical cage!','Jawab untuk membuka sangkar ajaib!','答题打开魔法笼！'))}</p><div id="qbox"></div><button class="btn2" data-act="sanctuary">${esc(t('btn.cancel'))}</button>`);
 showQ(makeQ(),ok=>{
 if(P()!==p)return;
 if(ok)count++;
 if(count===3){if(adoptPet(p,id)){save();fanfare();}setMsg(pl('Pet rescued and adopted!','Haiwan diselamatkan!','救援成功，已领养！'),'good');later(sanctuary,1000);}
 else {setMsg(ok?pl('Great job!','Bagus!','真棒！'):pl('Try again','Cuba lagi','再试一次'),ok?'good':'bad');later(next,900);}
 });
 };next();
});
onAct('pet-select',id=>{if(P().sanctuary?.pets?.[id]){P().sanctuary.active=id;save();}sanctuary();});
// One independent activity per open modal. No delayed callback can reward another hero,
// reopen a closed modal or run through a bedtime screen.
let activity=null;
const petLabel=(p,id)=>p.sanctuary.pets[id].name||PET_SPECIES.find(s=>s.id===id).name[getLang()]||PET_SPECIES.find(s=>s.id===id).name.en;
const current=q=>activity===q&&P()===q.p&&G.mode==='modal'&&!document.getElementById('modal').hidden&&q.canvas===document.getElementById('petActivityCanvas');
const local=(en,ms,zh)=>esc(pl(en,ms,zh));
function activityScreen(id,kind,training=false){
 const p=P(),pet=p.sanctuary?.pets?.[id];if(!pet)return sanctuary();
 const q=activity={p,id,kind,training,step:0,action:'idle',progress:0,remaining:0,busy:false,done:false,elapsed:0};
 const title=kind==='feed'?pl('Snack time','Masa snek','宠物喂食'):kind==='fetch'?pl('Fetch & train','Ambil bola','接球训练'):pl('Forest pet race','Lumba haiwan hutan','森林宠物赛跑');
 openModal(`<div class="pet-activity"><h2>${esc(title)}</h2><p class="pet-name">${esc(petLabel(p,id))}</p><canvas id="petActivityCanvas" width="640" height="264" aria-hidden="true"></canvas><div class="pet-activity-status" id="petActivityStats"></div><p class="pet-activity-message" id="petActivityMessage" role="status" aria-live="polite"></p>${kind==='race'?'<p id="petRaceProgress" data-step="0"></p>':''}<div class="row"><button class="btn pet-primary" data-act="pet-activity-step" id="petActivityButton"></button><button class="btn2 pet-repeat" data-act="pet-activity-again" id="petAgain" hidden>${local('Play again','Main lagi','再玩一次')}</button><button class="btn2" data-act="sanctuary">${local('Back to pets','Kembali','返回宠物乐园')}</button></div></div>`);
 q.canvas=document.getElementById('petActivityCanvas');
 updateActivity(q);
 mountPetScene(q.canvas,()=>({id,kind,step:q.step,action:q.action,progress:q.progress,partner:kind==='race'&&partnerHere()?net.partner?.race:null}),()=>current(q),delta=>{
  if(q.kind==='race'&&!q.done)q.elapsed+=delta;
  if(q.kind==='race'){const node=document.getElementById('petRaceProgress');const status=twinRaceStatus();if(node.textContent!==status)node.textContent=status;}
  if(!q.busy)return;
  q.remaining=Math.max(0,q.remaining-delta);q.progress=1-q.remaining/q.duration;
  if(q.remaining===0)completeActivityStep(q);
 });
}
function updateActivity(q){
 if(!current(q))return;
 const pet=q.p.sanctuary.pets[q.id],stats=document.getElementById('petActivityStats'),button=document.getElementById('petActivityButton'),msg=document.getElementById('petActivityMessage');
 stats.textContent='🍎 '+(pet.treats||0)+'   ·   ♥ '+pet.bond+'/30'+(q.kind==='feed'?'   ·   '+pl('Fed','Diberi makan','喂食')+' '+(pet.fed||0):'   ·   '+q.step+'/5');
 button.hidden=q.done;button.disabled=q.busy||(q.kind==='feed'&&!pet.treats);
 document.getElementById('petAgain').hidden=!q.done;
 if(q.kind==='race')document.getElementById('petRaceProgress').dataset.step=String(q.step);
 if(q.done){msg.textContent=q.result;return;}
 if(q.busy){
  msg.textContent=q.action==='eat'?pl('Munch, munch!','Nyam, nyam!','吧唧吧唧！'):q.action==='fetch'?pl('Watch your pet fetch the ball!','Lihat haiwan mengambil bola!','看宠物把球捡回来！'):pl('Go, go, go!','Ayuh!','加油，跑起来！');
  return;
 }
 if(q.kind==='feed'){
  button.textContent=pl('🍎 Give apple','🍎 Beri epal','🍎 喂苹果');
  msg.textContent=pet.treats?pl('Tap to give your pet a snack.','Ketik untuk beri snek.','点击给宠物吃苹果。'):pl('No snacks left. Play fetch to earn more.','Tiada snek. Main bola untuk mendapat snek.','零食吃完了，玩接球可以获得更多。');
 }else if(q.kind==='fetch'){
  button.textContent=pl('🎾 Throw ball','🎾 Baling bola','🎾 扔球');
  msg.textContent=pl('Throw the ball five times. Your pet will bring it back!','Baling bola lima kali. Haiwan akan membawanya kembali!','扔五次球，看宠物跑过去捡回来！');
 }else{
  const jump=q.step===1||q.step===3;
  button.textContent=jump?pl('⬆ Jump over log','⬆ Lompat kayu','⬆ 跳过木头'):pl('▶ Run!','▶ Lari!','▶ 快跑！');
  msg.textContent=jump?pl('A little log ahead. Jump!','Ada kayu di depan. Lompat!','前面有小木头，跳过去！'):pl('Cheer your pet to the next checkpoint.','Galakkan haiwan ke hentian seterusnya.','给宠物加油，跑到下一个关卡。');
 }
}
onAct('pet-activity-step',()=>{
 const q=activity;
 if(!q||!current(q)||q.busy||q.done)return;
 if(q.kind==='feed'&&!q.p.sanctuary.pets[q.id].treats)return;
 q.action=q.kind==='feed'?'eat':q.kind==='fetch'?'fetch':q.step===1||q.step===3?'jump':'run';
 q.duration=q.action==='eat'?1550:q.action==='fetch'?1650:850;
 q.remaining=q.duration;q.progress=0;q.busy=true;updateActivity(q);
});
function completeActivityStep(q){
 if(!current(q)||!q.busy||q.done)return;
 q.busy=false;q.action='idle';q.progress=0;
 if(q.kind==='feed'){
  if(feedPet(q.p,q.id)){save();fanfare();q.done=true;q.result=pl('Yummy! Your pet enjoyed the apple.','Sedap! Haiwan suka epal.','真好吃！宠物吃得很开心。');}
 }else if(++q.step===5){
  q.done=true;
  const pet=q.p.sanctuary.pets[q.id],before=pet.treats||0,bond=pet.bond;
  if(q.kind==='race'){
   const seconds=Math.max(1,Math.ceil(q.elapsed/1000));finishPetRace(q.p,q.id,seconds);
   q.result=pl('Race complete!','Lumba selesai!','比赛完成！')+' 🏆 '+seconds+' s · 🍎 +'+((pet.treats||0)-before);
  }else{
   playPet(q.p,q.id);
   if(q.training)trainPet(q.p,q.id);
   q.result=pl('Great teamwork!','Kerjasama hebat!','合作真棒！')+' 🍎 +'+((pet.treats||0)-before)+' · ♥ +'+(pet.bond-bond);
  }
  save();fanfare();
 }
 if(q.done){q.action='happy';q.progress=.6;}
 updateActivity(q);
}
onAct('pet-activity-again',()=>{const q=activity;if(q&&current(q)&&q.done)activityScreen(q.id,q.kind,q.training);});
onAct('pet-train',id=>activityScreen(id,'fetch',true));
onAct('pet-feed',id=>activityScreen(id,'feed'));
onAct('pet-play',id=>activityScreen(id,'fetch',true));

export function openPetStation(id){
 const pet=P().sanctuary?.active;
 if(id==='nursery')return petHome();
 if(id==='race')return raceStart();
 if(id==='twin-gate')return twinGate();
 if(id==='twin-rescue')return twinRescue();
 if(id==='twin-combo')return twinCombo();
 if(id==='twin-guardian')return twinGuardian();
 if(id==='twin-legendary')return twinLegendary();
 if(id.startsWith('hunt-'))return treasureHunt(id.slice(5));
 if(!pet||!P().sanctuary?.pets?.[pet]||id==='adoption')return sanctuary();
 if(id==='garden')return activityScreen(pet,'feed');
 if(id==='playground')return activityScreen(pet,'fetch',true);
 return sanctuary();
}

onAct('pet-rename',id=>{
 const pet=P().sanctuary?.pets?.[id];if(!pet)return;
 openModal(`<h2>${esc(pl('Name your pet','Namakan haiwan','给宠物取名'))}</h2><input id="petNameInput" maxlength="16" value="${esc(pet.name||'')}" autocomplete="off"><div class="row"><button class="btn" data-act="pet-name-save" data-arg="${id}">${esc(pl('Save','Simpan','保存'))}</button><button class="btn2" data-act="sanctuary">${esc(t('btn.cancel'))}</button></div>`);
});
onAct('pet-name-save',id=>{const input=document.getElementById('petNameInput');if(input&&renamePet(P(),id,input.value))save();sanctuary();});

// The illustrated house and bath share a guarded animation controller. The existing
// bed/rug/toy choice indices and bath count remain compatible with earlier saves.
const homeNames={
 bed:[['Wooden bed','Katil kayu','木床'],['Woven basket','Bakul anyaman','藤编篮'],['Cloud bed','Katil awan','云朵床']],
 rug:[['Leaf rug','Permaidani daun','叶子地毯'],['Flower rug','Permaidani bunga','花朵地毯'],['Rainbow rug','Permaidani pelangi','彩虹地毯']],
 toy:[['Tennis ball','Bola tenis','网球'],['Teddy bear','Beruang mainan','泰迪熊'],['Golden star','Bintang emas','金色星星']]
};
let homeScene=null;
const homeCurrent=q=>homeScene===q&&P()===q.p&&activePet(q.p)?.species.id===q.id&&G.mode==='modal'&&!document.getElementById('modal').hidden&&q.canvas===document.getElementById('petHomeCanvas');
const homeTitle=(q)=>q.kind==='bath'?local('Bath time','Masa mandi','洗澡时间'):local('My Pet House','Rumah Haiwan Saya','我的宠物之家');
function petHome(){return openHomeScene('house');}
function openHomeScene(kind){
 const p=P(),a=activePet(p);if(!a)return sanctuary();
 const q=homeScene={kind,p,id:a.species.id,home:cleanPetHome(p.sanctuary.home),action:'idle',progress:0,step:0,busy:false,done:false};
 const word={bed:local('Bed','Katil','床'),rug:local('Rug','Permaidani','地毯'),toy:local('Toy','Mainan','玩具')};
 const furniture=kind==='house'?'<div class="pet-house-decor">'+Object.keys(HOME_OPTIONS).map(key=>`<button type="button" class="btn2" data-act="pet-decor" data-arg="${key}" id="petDecor-${key}"><small>${word[key]}</small><b id="petChoice-${key}"></b></button>`).join('')+'</div>':'';
 openModal(`<section class="pet-house"><div class="pet-house-heading"><div><h2>${homeTitle(q)}</h2><p class="pet-name">${esc(petLabel(p,q.id))}</p></div><span class="pet-house-count" id="petBathCount"></span></div><canvas id="petHomeCanvas" width="${HOME_W}" height="${HOME_H}" role="img" aria-label="${kind==='bath'?local('Your pet in an illustrated bath','Haiwan dalam tab mandi','宠物在浴缸中'):local('Your pet in its decorated forest cottage','Haiwan di rumah hutan','宠物在装饰好的森林小屋')}"></canvas>${furniture}<p class="pet-house-message" id="petHomeMessage" role="status" aria-live="polite"></p><div class="pet-house-actions">${kind==='house'?'<button class="btn2" data-act="pet-home-rest" id="petRest"></button><button class="btn2" data-act="pet-home-play" id="petToyPlay">'+local('Play with toy','Main dengan mainan','玩玩具')+'</button><button class="btn pet-primary" data-act="pet-bath" id="petBath">'+local('Give a bath','Mandikan haiwan','给宠物洗澡')+'</button>':'<button class="btn pet-primary" data-act="pet-bath-step" id="petBathStep"></button>'}<button class="btn2" data-act="${kind==='house'?'sanctuary':'pet-home'}">${kind==='house'?local('Back to pets','Kembali ke haiwan','返回宠物乐园'):local('Back to room','Kembali ke bilik','返回房间')}</button></div></section>`);
 q.canvas=document.getElementById('petHomeCanvas');updateHome(q);
 mountPetHome(q.canvas,()=>q,()=>homeCurrent(q),dt=>{
  if(!q.busy)return;
  q.progress=Math.min(1,q.progress+dt/q.duration);
  if(q.progress<1)return;
  q.busy=false;
  if(q.kind==='bath'){
   if(++q.step===3){
    q.done=true;
    if(bathePet(q.p,q.id)){save();fanfare();}
   }
   q.progress=0;
  }else if(q.action==='play'){q.action='idle';q.progress=0;q.played=true;}
  updateHome(q);
 });
}
function updateHome(q){
 if(!homeCurrent(q))return;
 const pet=q.p.sanctuary.pets[q.id],msg=document.getElementById('petHomeMessage');
 document.getElementById('petBathCount').textContent=pl('Baths: ','Mandian: ','洗澡次数：')+(pet.baths||0);
 if(q.kind==='house'){
  for(const key of Object.keys(HOME_OPTIONS)){
   document.getElementById('petChoice-'+key).textContent=pl(...homeNames[key][q.home[key]])+'  ›';
   document.getElementById('petDecor-'+key).disabled=q.busy;
  }
  const rest=document.getElementById('petRest'),play=document.getElementById('petToyPlay');
  rest.disabled=q.busy;rest.textContent=q.action==='rest'?pl('Wake up','Bangun','起床'):pl('Rest on bed','Rehat di katil','在床上休息');
  play.disabled=q.busy||q.action==='rest';document.getElementById('petBath').disabled=q.busy;
  msg.textContent=q.action==='rest'?pl('Your pet is resting on its bed.','Haiwan sedang berehat di katil.','宠物正在床上休息。'):q.action==='play'?pl('Watch your pet play with its toy!','Lihat haiwan bermain!','看看宠物玩玩具！'):q.played?pl('Your pet enjoyed its toy.','Haiwan seronok bermain.','宠物玩得很开心。'):pl('Tap the furniture controls to decorate your cottage.','Ketik perabot untuk menghias rumah.','点击家具按钮，装饰你的森林小屋。');
 }else{
  const b=document.getElementById('petBathStep');b.disabled=q.busy;b.hidden=q.done;
  const steps=[pl('Add soap','Tambah sabun','涂肥皂'),pl('Rinse with water','Bilas dengan air','用水冲洗'),pl('Dry with towel','Lap dengan tuala','用毛巾擦干')];
  const feedback=[pl('Making lots of bubbles…','Membuat buih…','好多泡泡…'),pl('Rinsing the bubbles away…','Membilas buih…','把泡泡冲洗干净…'),pl('Drying your pet gently…','Mengeringkan haiwan…','轻轻擦干宠物…')];
  b.textContent=steps[q.step]||'';
  msg.textContent=q.done?pl('All clean! Bath complete.','Dah bersih! Mandian selesai.','洗干净啦！完成洗澡。'):q.busy?feedback[q.step]:pl('Step ','Langkah ','步骤 ')+(q.step+1)+'/3 · '+steps[q.step];
 }
}
onAct('pet-home',petHome);
onAct('pet-decor',key=>{
 const q=homeScene;if(!q||q.kind!=='house'||!homeCurrent(q)||q.busy||!Object.hasOwn(HOME_OPTIONS,key))return;
 if(decoratePetHome(q.p,key)){save();q.home=cleanPetHome(q.p.sanctuary.home);updateHome(q);}
});
onAct('pet-home-rest',()=>{
 const q=homeScene;if(!q||q.kind!=='house'||!homeCurrent(q)||q.busy)return;
 if(q.action==='rest'){q.action='idle';q.progress=0;q.played=false;updateHome(q);return;}
 q.action='rest';q.progress=0;q.duration=1700;q.busy=true;updateHome(q);
});
onAct('pet-home-play',()=>{
 const q=homeScene;if(!q||q.kind!=='house'||!homeCurrent(q)||q.busy||q.action==='rest')return;
 q.action='play';q.progress=0;q.duration=2400;q.busy=true;updateHome(q);
});
onAct('pet-bath',()=>{
 const q=homeScene;if(q&&q.kind==='house'&&homeCurrent(q)&&!q.busy)openHomeScene('bath');
});
onAct('pet-bath-step',()=>{
 const q=homeScene;if(!q||q.kind!=='bath'||!homeCurrent(q)||q.busy||q.done)return;
 q.progress=0;q.duration=[1500,1600,1600][q.step];q.busy=true;updateHome(q);
});

function twinRaceStatus(){
 const pt=net.partner;
 return partnerHere()&&Number.isInteger(pt?.race)?pl('Twin checkpoint: ','Pusat pemeriksaan kembar: ','姐妹关卡：')+pt.race+'/5':pl('Twin not racing — solo practice','Kembar belum berlumba — latihan solo','姐妹尚未参赛 — 单人练习');
}
function raceStart(){
 const p=P(),a=activePet(p);if(!a)return sanctuary();
 openModal(`<h2>🏁 ${local('Magical Pet Race','Lumba Haiwan Ajaib','魔法宠物赛跑')}</h2><p>${esc(petLabel(p,a.species.id))}</p><p>${local('Run across five checkpoints and jump over two logs. No elimination!','Lari melalui lima hentian dan lompat dua kayu. Tiada penyingkiran!','跑过五个关卡，跳过两根木头，不淘汰！')}</p><p>${local('Completed races','Lumba selesai','完成比赛')}: ${a.pet.races||0} · ${local('Best time','Masa terbaik','最佳时间')}: ${a.pet.bestRace?a.pet.bestRace+' s':'—'}</p><button class="btn" data-act="pet-race-go">${local('Start','Mula','开始')}</button><button class="btn2" data-act="sanctuary">${esc(t('btn.cancel'))}</button>`);
}
onAct('pet-race',raceStart);
onAct('pet-race-go',()=>{const a=activePet(P());if(a)activityScreen(a.species.id,'race');});

function treasureHunt(id){
 const p=P(),a=activePet(p),tgt=PET_TREASURES.find(t=>t.id===id);
 if(!a||!tgt||(p.w2?.stage||0)<tgt.stage||p.sanctuary.treasures?.includes(id)){
 openModal(`<h2>🔎 ${esc(pl('Pet treasure hunt','Mencari harta','宠物寻宝'))}</h2><p>${esc(pl(!a?'Choose an adopted pet first.':'Treasure already found or still locked.',!a?'Pilih haiwan dahulu.':'Harta sudah ditemui atau dikunci.',!a?'请先选择已领养的宠物。':'宝藏已找到或尚未解锁。'))}</p><button class="btn2" data-act="close">${esc(t('btn.close'))}</button>`);return;
 }
 let step=0,done=false;
 function next(){
 if(done||P()!==p||G.area!=='world2')return;
 openModal(`<h2>🔎 ${esc(tgt.name[getLang()]||tgt.name.en)}</h2><p>${a.species.emoji} ${esc(pl('Your pet found a locked chest!','Haiwan menemui peti berkunci!','宠物发现了上锁的宝箱！'))} ${step+1}/3</p><div id="qbox"></div><button class="btn2" data-act="close">${esc(t('btn.cancel'))}</button>`);
 showQ(makeQ(),ok=>{
 if(done||P()!==p||G.area!=='world2')return;
 if(ok)step++;
 if(step===3){done=true;const gold=petTreasureGold(p,tgt.gold);const claimed=claimPetTreasure(p,id);if(claimed){save();fanfare();}
 openModal(`<h2>🎁 ${esc(pl(claimed?'Treasure found!':'Already claimed',claimed?'Harta ditemui!':'Sudah dituntut',claimed?'找到宝藏！':'已领取'))}</h2><p>${claimed?'🪙 +'+gold+' · 🍎 +1':''}</p><button class="btn" data-act="close">${esc(t('btn.close'))}</button>`);
 }else{setMsg(ok?pl('Lock opened!','Kunci dibuka!','解锁成功！'):pl('Try again','Cuba lagi','再试一次'),ok?'good':'bad');later(next,800);}
 });
 }next();
}

let gateRun=null;
function twinGate(){
 const p=P(),a=activePet(p);
 gateRun=null;
 if(!a||(p.w2?.stage||0)<2)return sanctuary();
 openModal(`<h2>💎 ${esc(pl('Twin Crystal Gate','Pintu Kristal Kembar','姐妹水晶门'))}</h2><p>${esc(pl('Both tablets must connect and each player must answer three questions.','Kedua-dua tablet mesti bersambung dan setiap pemain menjawab tiga soalan.','两台平板连接后，每人答对三题。'))}</p><p>${p.sanctuary.gateClaimed?'✓ '+esc(pl('Reward already collected','Ganjaran sudah dituntut','奖励已领取')):''}</p><button class="btn" data-act="twin-gate-start">${esc(pl('Activate crystal','Aktifkan kristal','激活水晶'))}</button><button class="btn2" data-act="close">${esc(t('btn.close'))}</button>`);
}
onAct('twin-gate-start',()=>{
 const p=P();if(!activePet(p)||(p.w2?.stage||0)<2||G.area!=='world2')return;
 if(!rescueConnected()||G.area!=='world2'){twinGate();return;}
 const q=gateRun={p,step:0,conn:net.pm.conn};
 function next(){
 if(gateRun!==q||P()!==p||G.area!=='world2')return;
 if(!rescueConnected()||q.conn!==net.pm.conn)return twinGate();
 if(q.step===3){gateReady(q);return;}
 openModal(`<h2>💎 ${esc(pl('Crystal challenge','Cabaran kristal','水晶挑战'))} ${q.step+1}/3</h2><div id="qbox"></div><button class="btn2" data-act="close">${esc(t('btn.cancel'))}</button>`);
 showQ(makeQ(),ok=>{if(gateRun!==q||P()!==p)return;if(ok)q.step++;setMsg(ok?pl('Crystal charging!','Kristal dicas!','水晶充能！'):pl('Try again','Cuba lagi','再试一次'),ok?'good':'bad');later(next,800);});
 }next();
});
function gateReady(q){
 openModal(`<h2>💎 ${esc(pl('Your crystal is ready!','Kristal anda sedia!','你的水晶已激活！'))}</h2><p id="twinGateReady">💎 + 💎</p><p>${esc(pl('Wait for your twin, then check the gate. Stay on this screen until both have collected their rewards.','Tunggu kembar, kemudian semak pintu. Kekal di skrin sehingga kedua-duanya menuntut ganjaran.','等待姐妹完成，再检查大门。双方领取奖励前请留在此页面。'))}</p><button class="btn" data-act="twin-gate-check">${esc(pl('Check gate','Semak pintu','检查大门'))}</button><button class="btn2" data-act="close">${esc(t('btn.close'))}</button>`);
}
onAct('twin-gate-check',()=>{
 const q=gateRun;if(!q||q.p!==P()||q.step!==3||G.area!=='world2'||!document.getElementById('twinGateReady'))return;
 if(q.conn!==net.pm.conn||!rescueConnected())return twinGate();
 if(!net.partner.gate)return gateReady(q);
 const oldGold=q.p.gold,pet=activePet(q.p)?.pet,oldTreats=pet?.treats;
 const won=claimTwinGate(q.p);if(won){if(!save()){q.p.gold=oldGold;if(pet)pet.treats=oldTreats;q.p.sanctuary.gateClaimed=false;return gateReady(q);}fanfare();}
 openModal(`<h2>🏆 ${esc(pl('Twin gate opened!','Pintu kembar dibuka!','姐妹之门开启！'))}</h2><p id="twinGateReady">💎 💎</p><p>${won?'🪙 +30 · 🍎 +1':esc(pl('Reward already collected','Ganjaran sudah dituntut','奖励已领取'))}</p><p>${esc(pl('Stay here until your twin collects her reward.','Tunggu sehingga kembar menuntut ganjaran.','请等待姐妹领取奖励。'))}</p><button class="btn" data-act="close">${esc(t('btn.close'))}</button>`);
});

let rescueRun=null;
function rescueConnected(){return !!net.pm.conn&&net.pm.connected&&partnerHere()&&net.partner.a==='world2';}
function twinRescue(){
 rescueRun=null;const p=P(),eligible=!!activePet(p)&&p.sanctuary.gateClaimed&&(p.w2?.stage||0)>=2;
 openModal(`<h2>🐣 ${esc(pl('Twin Pet Rescue','Misi Selamat Haiwan','姐妹宠物救援'))}</h2><p>${esc(eligible?pl('A baby forest bird needs your help! Each twin must unlock three magical locks.','Anak burung hutan memerlukan bantuan! Setiap kembar membuka tiga kunci.','森林小鸟需要帮助！姐妹各解开三道魔法锁。'):pl('Complete the Twin Crystal Gate first.','Selesaikan Pintu Kristal Kembar dahulu.','请先完成姐妹水晶门。'))}</p><p>${esc(rescueConnected()?pl('Twin connected','Kembar bersambung','姐妹已连接'):pl('Connect both tablets in World 2 first.','Sambungkan kedua-dua tablet di Dunia 2 dahulu.','请先连接两台平板并进入世界二。'))}</p>${eligible&&rescueConnected()?'<button class="btn" data-act="twin-rescue-start">'+esc(pl('Rescue','Selamatkan','救援'))+'</button>':''}<button class="btn2" data-act="close">${esc(t('btn.close'))}</button></div>`);
}
onAct('twin-rescue-start',()=>{
 const p=P();if(!activePet(p)||!p.sanctuary.gateClaimed||G.area!=='world2'||!rescueConnected())return twinRescue();
 const q=rescueRun={p,step:0,conn:net.pm.conn};
 function next(){
 if(rescueRun!==q||P()!==p||G.area!=='world2')return;
 if(!rescueConnected()||q.conn!==net.pm.conn)return twinRescue();
 if(q.step===3)return rescueReady(q);
 openModal(`<h2>🐣 ${esc(pl('Rescue the forest bird','Selamatkan burung hutan','救援森林小鸟'))} ${q.step+1}/3</h2><p>🔒 ${'⭐'.repeat(q.step)}</p><div id="qbox"></div><button class="btn2" data-act="close">${esc(t('btn.cancel'))}</button>`);
 showQ(makeQ(),ok=>{if(rescueRun!==q||P()!==p)return;if(ok)q.step++;setMsg(ok?pl('Lock opened!','Kunci dibuka!','解锁成功！'):pl('Try again','Cuba lagi','再试一次'),ok?'good':'bad');later(next,800);});
 }next();
});
function rescueReady(q){
 openModal(`<h2>🐣 ${esc(pl('Your locks are open!','Kunci anda terbuka!','你的锁已打开！'))}</h2><p id="twinRescueReady">⭐⭐⭐</p><p>${esc(pl('Wait for your twin and check together.','Tunggu kembar dan semak bersama.','等待姐妹一起确认。'))}</p><button class="btn" data-act="twin-rescue-check">${esc(pl('Check rescue','Semak penyelamatan','确认救援'))}</button><button class="btn2" data-act="close">${esc(t('btn.close'))}</button>`);
}
onAct('twin-rescue-check',()=>{
 const q=rescueRun;if(!q||q.p!==P()||q.step!==3||G.area!=='world2'||!document.getElementById('twinRescueReady'))return;
 if(!rescueConnected()||q.conn!==net.pm.conn)return twinRescue();
 if(!net.partner.rescue)return rescueReady(q);
 const oldGold=q.p.gold,pet=activePet(q.p)?.pet,oldTreats=pet?.treats;
 const won=claimTwinRescue(q.p),saved=won?save():true;
 if(!saved){q.p.gold=oldGold;if(pet)pet.treats=oldTreats;q.p.sanctuary.rescueClaimed=false;
 rescueReady(q);const marker=document.getElementById('twinRescueReady');
 if(marker){const warning=document.createElement('p');warning.textContent=pl('Save failed. Please retry or tell a parent.','Gagal menyimpan. Cuba lagi atau beritahu ibu bapa.','保存失败，请重试或告诉家长。');marker.after(warning);}return;}
 if(won)fanfare();
 openModal(`<h2>🐦 ${esc(pl('Forest bird rescued!','Burung hutan diselamatkan!','森林小鸟获救！'))}</h2><p id="twinRescueReady">💚 💚</p><p>${won?'🪙 +40 · 🍎 +2':esc(pl('Reward already collected','Ganjaran sudah dituntut','奖励已领取'))}</p><p>${esc(saved?pl('Stay here until your twin collects her reward.','Tunggu kembar menuntut ganjaran.','请等待姐妹领取奖励。'):pl('Save failed. Tell a parent.','Gagal menyimpan. Beritahu ibu bapa.','保存失败，请告诉家长。'))}</p><button class="btn" data-act="close">${esc(t('btn.close'))}</button>`);
});

const COMBO_NAMES={
 'flame|frost':['Elemental Storm','Ribut Elemen','元素风暴'],
 'aqua|leaf':['Forest Restoration','Pemulihan Hutan','森林复苏'],
 'griffin|unicorn':['Celestial Blessing','Berkat Langit','星空祝福'],
 'flame|unicorn':['Phoenix Guardian','Penjaga Phoenix','凤凰守护']
};
let comboRun=null;
function twinCombo(){
 comboRun=null;
 const p=P(),a=activePet(p),ready=!!a&&p.sanctuary.rescueClaimed&&rescueConnected()&&G.area==='world2';
 openModal(`<h2>✨ ${esc(pl('Twin Magic Training','Latihan Sihir Kembar','姐妹魔法训练'))}</h2><p>${esc(pl('Complete Twin Pet Rescue, connect both tablets and answer three questions each to combine your magic.','Selesaikan misi penyelamatan, sambungkan tablet dan jawab tiga soalan setiap seorang.','完成姐妹救援，连接平板，每人答对三题即可合体施法。'))}</p>${ready?'<button class="btn" data-act="twin-combo-start">'+esc(pl('Train together','Berlatih bersama','一起训练'))+'</button>':''}<button class="btn2" data-act="close">${esc(t('btn.close'))}</button>`);
}
onAct('twin-combo-start',()=>{
 const p=P(),a=activePet(p);if(!a||!p.sanctuary.rescueClaimed||!rescueConnected()||G.area!=='world2')return twinCombo();
 const q=comboRun={p,id:a.species.id,conn:net.pm.conn,step:0};
 function next(){
 if(comboRun!==q||P()!==p||G.area!=='world2')return;
 if(!rescueConnected()||q.conn!==net.pm.conn)return twinCombo();
 if(q.step===3)return comboReady(q);
 openModal(`<h2>✨ ${esc(pl('Charge magic','Cas sihir','魔法充能'))} ${q.step+1}/3</h2><div id="qbox"></div><button class="btn2" data-act="close">${esc(t('btn.cancel'))}</button>`);
 showQ(makeQ(),ok=>{if(comboRun!==q||P()!==p)return;if(ok)q.step++;setMsg(ok?pl('Magic charged!','Sihir dicas!','充能成功！'):pl('Try again','Cuba lagi','再试一次'),ok?'good':'bad');later(next,800);});
 }next();
});
function comboReady(q){
 openModal(`<h2>✨ ${esc(pl('Magic ready!','Sihir sedia!','魔法就绪！'))}</h2><p id="twinComboReady" data-pet="${q.id}">⭐⭐⭐</p><button class="btn" data-act="twin-combo-cast">${esc(pl('Combine magic','Gabungkan sihir','合体施法'))}</button><button class="btn2" data-act="close">${esc(t('btn.close'))}</button>`);
}
onAct('twin-combo-cast',()=>{
 const q=comboRun;if(!q||q.p!==P()||q.step!==3||G.area!=='world2'||!document.getElementById('twinComboReady'))return;
 if(!rescueConnected()||q.conn!==net.pm.conn)return twinCombo();
 const other=net.partner.comboPet;if(!PET_SPECIES.some(s=>s.id===other))return comboReady(q);
 const names=COMBO_NAMES[[q.id,other].sort().join('|')]||['Friendship Burst','Letupan Persahabatan','友谊爆发'];
 fanfare();
 openModal(`<h2>✨ ${esc(pl(...names))}</h2><p id="twinComboReady" data-pet="${q.id}">🌟 💫 🌟</p><p>${esc(pl('Combined magic successful! Stay until your twin casts too.','Gabungan sihir berjaya! Tunggu kembar anda.','合体魔法成功！请等待姐妹施法。'))}</p><button class="btn" data-act="close">${esc(t('btn.close'))}</button>`);
});

let guardianRun=null,guardianTimer=null;
function stopGuardianRefresh(){if(guardianTimer!==null){clearInterval(guardianTimer);guardianTimer=null;}}
function twinGuardian(){
 stopGuardianRefresh();guardianRun=null;const p=P(),a=activePet(p);
 const ready=!!a&&p.sanctuary.rescueClaimed&&rescueConnected()&&G.area==='world2';
 openModal(`<h2>🌳 ${esc(pl('Twin Forest Guardian','Penjaga Hutan Kembar','姐妹森林守护者'))}</h2><p>${esc(pl('Complete the rescue and connect both tablets. Each hero must land five correct-answer attacks.','Selesaikan penyelamatan dan sambungkan tablet. Setiap wira perlu lima jawapan betul.','完成救援并连接平板，每位勇士答对五题发动攻击。'))}</p>${ready?'<button class="btn" data-act="guardian-start">'+esc(pl('Challenge guardian','Cabar penjaga','挑战守护者'))+'</button>':''}<button class="btn2" data-act="close">${esc(t('btn.close'))}</button>`);
}
function guardianValid(q){return guardianRun===q&&P()===q.p&&G.area==='world2'&&rescueConnected()&&q.conn===net.pm.conn;}
function guardianPause(q){
 stopGuardianRefresh();if(guardianRun!==q||P()!==q.p||G.area!=='world2')return;
 openModal(`<h2>🌳 ${esc(pl('Battle paused','Pertempuran dijeda','战斗暂停'))}</h2><p>${esc(pl('Waiting for your twin to reconnect. Your progress is kept.','Menunggu kembar menyambung semula. Kemajuan disimpan.','等待姐妹重新连接，当前进度保留。'))}</p><p id="twinGuardianProgress" data-battle="${q.id}" data-step="${q.step}" data-pet="${q.pet}" data-hp="${q.lastHP??100}" data-life="${q.life}" data-shield="${q.shield}">${q.step}/5</p><button class="btn2" data-act="close">${esc(t('btn.close'))}</button>`);
 guardianTimer=setInterval(()=>{const el=document.getElementById('twinGuardianProgress');if(!el||el.dataset.battle!==q.id||G.mode!=='modal'||guardianRun!==q||P()!==q.p||G.area!=='world2'){stopGuardianRefresh();return;}if(!rescueConnected())return;if(net.partner.guardianId!==q.id)return;q.conn=net.pm.conn;stopGuardianRefresh();guardianScreen(q);},300);
}
function guardianPeer(q){return net.partner?.guardianId===q.id?net.partner:null;}
function guardianCombo(q){
 const peer=guardianPeer(q),other=peer?.guardianPet;
 if(q.step<3||!Number.isInteger(peer?.guardian)||peer.guardian<3||!PET_SPECIES.some(s=>s.id===other))return null;
 const key=[q.pet,other].sort().join('|');
 return {key,names:COMBO_NAMES[key]||['Friendship Burst','Letupan Persahabatan','友谊爆发'],damage:({'flame|frost':20,'aqua|leaf':10,'griffin|unicorn':15,'flame|unicorn':20})[key]||10};
}
function guardianHP(q){const other=guardianPeer(q)?.guardian;const combo=guardianCombo(q);return Math.max(q.step===5&&other===5?0:1,100-10*(q.step+(Number.isInteger(other)?other:0))-(combo?.damage||0));}
function guardianEffect(kind,character){
 const arena=document.getElementById('guardianEffects');if(!arena)return;
 const symbols={luna:'⚔️',mimi:'🏹',coco:'✨',heal:'💚',shield:'🛡️',combo:'🌟',hit:'💥'};
 const el=document.createElement('span');el.textContent=symbols[kind==='attack'?character:kind]||'✨';
 el.style.cssText='position:absolute;left:12%;top:30%;font-size:32px;pointer-events:none;z-index:1';
 arena.append(el);
 if(typeof el.animate!=='function'||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){setTimeout(()=>el.remove(),450);return;}
 const frames=kind==='attack'?[{left:'12%',opacity:1,transform:'scale(.7)'},{left:'78%',opacity:1,transform:'scale(1.3)'},{left:'82%',opacity:0,transform:'scale(.6)'}]:[{left:'48%',opacity:0,transform:'translateY(12px) scale(.5)'},{left:'48%',opacity:1,transform:'translateY(-8px) scale(1.4)'},{left:'48%',opacity:0,transform:'translateY(-30px) scale(1)'}];
 const animation=el.animate(frames,{duration:650,easing:'ease-out'});animation.onfinish=()=>el.remove();animation.oncancel=()=>el.remove();setTimeout(()=>el.remove(),800);
}
function guardianText(el,value){if(el&&el.textContent!==value)el.textContent=value;}
function refreshGuardian(q){
 const el=document.getElementById('twinGuardianProgress');
 if(!el||el.dataset.battle!==q.id||G.mode!=='modal'||guardianRun!==q){stopGuardianRefresh();return;}
 if(!guardianValid(q))return guardianPause(q);
 if(q.finished)return;
 const hp=net.role==='host'?guardianHP(q):(guardianPeer(q)?.guardianHP??100);
 q.lastHP=hp;if(el.dataset.hp!==String(hp))el.dataset.hp=String(hp);guardianText(el,'❤️ '+hp+'/100 · '+q.step+'/5');
 const bar=document.getElementById('guardianBossBar');if(bar&&bar.value!==hp)bar.value=hp;
 const combo=guardianCombo(q);
 if(combo&&!q.blessed){q.blessed=true;guardianEffect('combo');if(combo.key==='aqua|leaf'){q.life=Math.min(5,q.life+2);guardianEffect('heal');}if(combo.key==='griffin|unicorn'||combo.key==='flame|unicorn'){q.shield=2;guardianEffect('shield');}}
 if(el.dataset.life!==String(q.life))el.dataset.life=String(q.life);if(el.dataset.shield!==String(q.shield))el.dataset.shield=String(q.shield);
 const info=document.getElementById('guardianLife');guardianText(info,q.p.name+' · 💚 '+q.life+'/5 · 🛡️ '+q.shield);
 const peer=guardianPeer(q),remote=document.getElementById('guardianRemote');guardianText(remote,peer&&Number.isInteger(peer.guardianLife)?peer.n+' · 💚 '+peer.guardianLife+'/5 · 🛡️ '+(peer.guardianShield??0)+' · '+peer.guardian+'/5':pl('Waiting for twin…','Menunggu kembar…','等待姐妹加入…'));
 const magic=document.getElementById('guardianMagic');guardianText(magic,combo?'✨ '+pl(...combo.names)+' · −'+combo.damage+' HP':'');
 if(q.step===5&&peer?.guardian===5&&hp===0&&!q.autoAttempted&&!q.transitioning){q.autoAttempted=true;queueMicrotask(()=>{if(guardianRun===q&&guardianValid(q)&&document.getElementById('twinGuardianProgress')?.dataset.battle===q.id)guardianCollect();});}
}
function guardianScreen(q){
 if(guardianRun!==q||P()!==q.p||G.area!=='world2')return;
 if(!guardianValid(q))return guardianPause(q);
 const hp=net.role==='guest'?(guardianPeer(q)?.guardianHP??100):guardianHP(q);
 openModal(`<h2>🌳 ${esc(pl('Forest Guardian','Penjaga Hutan','森林守护者'))}</h2><p id="twinGuardianProgress" data-step="${q.step}" data-pet="${q.pet}" data-battle="${q.id}" data-hp="${hp}" data-life="${q.life}" data-shield="${q.shield}">❤️ ${hp}/100 · ${q.step}/5</p><div id="guardianEffects" aria-hidden="true" style="position:relative;height:76px;overflow:hidden;display:flex;align-items:center;justify-content:space-between;padding:0 12%;font-size:32px"><span>${q.p.char==='mimi'?'🏹':q.p.char==='coco'?'🪄':'⚔️'}</span><span>🌳</span></div><p id="guardianMagic"></p><p id="guardianLife">💚 ${q.life}/5 · 🛡️ ${q.shield}</p><p id="guardianRemote"></p><progress id="guardianBossBar" max="100" value="${hp}"></progress>${q.step<5?'<div id="qbox"></div>':'<button class="btn" data-act="guardian-check">'+esc(pl('Check victory','Semak kemenangan','确认胜利'))+'</button>'}<button class="btn2" data-act="close">${esc(t('btn.cancel'))}</button>`);
 stopGuardianRefresh();guardianTimer=setInterval(()=>refreshGuardian(q),200);refreshGuardian(q);
 if(q.step<5)showQ(makeQ(),ok=>{
 if(!guardianValid(q))return guardianPause(q);
 if(ok){q.step++;guardianEffect('attack',q.p.char);}else if(q.shield>0){q.shield--;guardianEffect('shield');}else{q.life=Math.max(1,q.life-1);guardianEffect('hit');}
 refreshGuardian(q);
 setMsg(ok?pl('Attack!','Serang!','攻击！'):pl('Try again','Cuba lagi','再试一次'),ok?'good':'bad');later(()=>guardianScreen(q),800);
 });
}
onAct('guardian-start',()=>{
 const p=P();if(!activePet(p)||!p.sanctuary.rescueClaimed||!rescueConnected()||G.area!=='world2')return twinGuardian();
 const id=net.role==='host'?'g-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9):net.partner?.guardianId;
 if(!id){twinGuardian();const note=document.createElement('p');note.textContent=pl('Ask the host to start the guardian first.','Minta hos memulakan penjaga dahulu.','请主机先开启守护者挑战。');document.querySelector('[data-act="guardian-start"]')?.before(note);return;}
 guardianRun={p,id,step:0,life:5,shield:0,blessed:false,pet:activePet(p).species.id,conn:net.pm.conn};guardianScreen(guardianRun);
});
function guardianCollect(){
 const q=guardianRun;if(!q||q.finished||!document.getElementById('twinGuardianProgress')||q.step!==5)return;
 if(!guardianValid(q))return guardianPause(q);
 if(guardianPeer(q)?.guardian!==5||(net.role==='guest'&&guardianPeer(q)?.guardianHP!==0))return guardianScreen(q);
 const oldGold=q.p.gold,pet=activePet(q.p)?.pet,oldTreats=pet?.treats;
 const won=claimTwinGuardian(q.p),saved=won?save():true;
 if(!saved){q.autoAttempted=true;q.p.gold=oldGold;if(pet)pet.treats=oldTreats;q.p.sanctuary.guardianClaimed=false;
 guardianScreen(q);const marker=document.getElementById('twinGuardianProgress');
 if(marker){const warning=document.createElement('p');warning.textContent=pl('Save failed. Please retry or tell a parent.','Gagal menyimpan. Cuba lagi atau beritahu ibu bapa.','保存失败，请重试或告诉家长。');marker.after(warning);}return;}
 if(won)fanfare();q.finished=true;stopGuardianRefresh();
 openModal(`<h2>🏆 ${esc(pl('Guardian defeated!','Penjaga ditewaskan!','守护者已击败！'))}</h2><p id="twinGuardianProgress" data-step="5" data-pet="${q.pet}" data-battle="${q.id}" data-hp="0" data-life="${q.life}" data-shield="${q.shield}">❤️ 0/100</p><p>${won?'🪙 +80 · 🍎 +3':esc(pl('Reward already collected','Ganjaran sudah dituntut','奖励已领取'))}</p><p>${esc(saved?pl('Wait here until your twin collects her reward.','Tunggu kembar menuntut ganjaran.','请等待姐妹领取奖励。'):pl('Save failed. Tell a parent.','Gagal menyimpan. Beritahu ibu bapa.','保存失败，请告诉家长。'))}</p><button class="btn" data-act="close">${esc(t('btn.close'))}</button>`);
}
onAct('guardian-check',guardianCollect);

function twinLegendary(){
 const p=P(),eligible=!!activePet(p)&&p.sanctuary.guardianClaimed&&(p.w2?.stage||0)>=2,claimed=eligible&&p.sanctuary.legendaryClaimed,full=p.bag.length>=12;
 openModal(`<h2>🏆 ${esc(pl('Twin Legendary Vault','Peti Legenda Kembar','姐妹传奇宝库'))}</h2><p>${esc(!eligible?pl('Defeat the Twin Guardian first.','Tewaskan Penjaga Kembar dahulu.','请先击败姐妹守护者。'):claimed?pl('Legendary adventure completed!','Pengembaraan legenda selesai!','传奇冒险已完成！'):full?pl('Your bag is full. Free one slot and return.','Beg penuh. Kosongkan satu ruang dan kembali.','背包已满，请腾出一格后返回。'):pl('Claim a legendary weapon, 100 gold and three pet treats.','Tuntut senjata legenda, 100 emas dan tiga makanan haiwan.','领取传奇武器、100金币和三个宠物零食。'))}</p>${eligible&&!claimed&&!full?'<button class="btn" data-act="twin-legendary-claim">'+esc(pl('Open treasure','Buka harta','开启宝藏'))+'</button>':''}<button class="btn2" data-act="close">${esc(t('btn.close'))}</button>`);
}
onAct('twin-legendary-claim',()=>{
 const p=P();if(G.area!=='world2'||!activePet(p)||!p.sanctuary.guardianClaimed||p.sanctuary.legendaryClaimed||p.bag.length>=12)return twinLegendary();
 const item=makeLegendaryWeapon(p);
 const oldGold=p.gold,oldTreats=p.sanctuary.pets[p.sanctuary.active].treats;
 if(!claimTwinLegendary(p,item))return twinLegendary();
 if(!save()){p.bag=p.bag.filter(x=>x!==item);p.gold=oldGold;p.sanctuary.pets[p.sanctuary.active].treats=oldTreats;p.sanctuary.legendaryClaimed=false;openModal(`<h2>${esc(pl('Save failed','Gagal menyimpan','保存失败'))}</h2><p>${esc(pl('Try again or tell a parent.','Cuba lagi atau beritahu ibu bapa.','请重试或告诉家长。'))}</p><button class="btn" data-act="twin-legendary-retry">${esc(pl('Retry','Cuba lagi','重试'))}</button></div>`);return;}
 fanfare();openModal(`<h2>🏆 ${esc(pl('Legendary adventure completed!','Pengembaraan legenda selesai!','传奇冒险已完成！'))}</h2><p>⚔️ ${esc(itemName(item))}</p><p>🪙 +100 · 🍎 +3</p><button class="btn" data-act="close">${esc(t('btn.close'))}</button>`);
});
onAct('twin-legendary-retry',twinLegendary);

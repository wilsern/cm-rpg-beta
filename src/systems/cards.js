// Monster cards (M4). Each card shows a monster's name in Chinese, Malay and English and can be read aloud.
// Beaten monsters sometimes drop a card the hero does not have yet; a stage boss always drops its card the first time.
// Collecting the four monster cards unlocks the pet, which follows the hero and gives back 1 heart after each battle won.
export const MONSTER_CARDS = ['slime', 'mush', 'bat', 'ghost'];
export const BOSS_CARDS = ['boss-slime', 'boss-mush', 'boss-bat', 'boss-ghost', 'boss-demon'];
// Paradise Island's six enemies (step I3); they don't count towards the pet.
export const ISLAND_CARDS = ['bslime', 'ccrab', 'goblin', 'rockg', 'cbat', 'boss-cguard'];
export const ALL_CARDS = [...MONSTER_CARDS, ...BOSS_CARDS, ...ISLAND_CARDS];
export const CARD_CHANCE = 0.3;
export const PET_ID = 'star';

export const cardFor = info => (info.b ? 'boss-' + info.k : info.k);

// Returns the new card id, or null. rand is injectable for tests.
export function dropCard(p, info, rand = Math.random) {
  const id = cardFor(info);
  if (!ALL_CARDS.includes(id) || (p.cards || []).includes(id)) return null;
  if (!info.b && rand() >= CARD_CHANCE) return null;
  (p.cards || (p.cards = [])).push(id);
  return id;
}
export const petReady = p => MONSTER_CARDS.every(k => (p.cards || []).includes(k));
// Unlocks the pet when the set is complete. Returns true the first time.
export function checkPet(p) { if (!p.pet && petReady(p)) { p.pet = PET_ID; return true; } return false; }
export const cleanCards = list => (Array.isArray(list) ? [...new Set(list.filter(c => ALL_CARDS.includes(c)))] : []);

 // World 2 sanctuary: adoption is earned through story milestones, not purchases.
export const PET_SPECIES=[
 {id:'leaf',stage:2,emoji:'🐇',name:{en:'Leaf Bunny',ms:'Arnab Daun',zh:'叶子兔'}},
 {id:'aqua',stage:4,emoji:'🐉',name:{en:'Aqua Dragon',ms:'Naga Air',zh:'水龙'}},
 {id:'flame',stage:5,emoji:'🐲',name:{en:'Flame Dragon',ms:'Naga Api',zh:'火龙'}},
 {id:'frost',stage:6,emoji:'🦊',name:{en:'Frost Fox',ms:'Rubah Ais',zh:'冰狐'}},
 {id:'griffin',stage:7,emoji:'🦅',name:{en:'Golden Griffin',ms:'Grifin Emas',zh:'金狮鹫'}},
 {id:'unicorn',stage:8,emoji:'🦄',name:{en:'Starlight Unicorn',ms:'Unicorn Bintang',zh:'星光独角兽'}}
];
export function cleanSanctuary(raw){
 const pets={};
 for(const s of PET_SPECIES) if(raw?.pets?.[s.id]) pets[s.id]={name:cleanPetName(raw.pets[s.id].name), races:Math.min(999,Math.max(0,raw.pets[s.id].races|0)),bestRace:Math.min(3600,Math.max(0,raw.pets[s.id].bestRace|0)), baths:Math.min(999,Math.max(0,raw.pets[s.id].baths|0)),bond:Math.min(30,Math.max(0,raw.pets[s.id].bond|0)), treats:Math.min(20,Math.max(0,raw.pets[s.id].treats|0)), fed:Math.min(999,Math.max(0,raw.pets[s.id].fed|0)), plays:Math.min(999,Math.max(0,raw.pets[s.id].plays|0))};
 return {pets,gateClaimed:raw?.gateClaimed===true,rescueClaimed:raw?.rescueClaimed===true,guardianClaimed:raw?.guardianClaimed===true,legendaryClaimed:raw?.legendaryClaimed===true,treasures:cleanTreasures(raw?.treasures),home:cleanPetHome(raw?.home),active:Object.hasOwn(pets,raw?.active)?raw.active:null};
}
export function adoptPet(p,id){
 const s=PET_SPECIES.find(x=>x.id===id);
 if(!s || (p.w2?.stage||0)<s.stage) return false;
 p.sanctuary=cleanSanctuary(p.sanctuary);
 if(p.sanctuary.pets[id]) return false;
 p.sanctuary.pets[id]={bond:0,treats:3,fed:0,plays:0};p.sanctuary.active=id;return true;
}
export function trainPet(p,id){
 const pet=PET_SPECIES.some(s=>s.id===id)?p.sanctuary?.pets?.[id]:null;
 if(!pet||pet.bond>=30)return false;
 pet.bond++;return true;
}
export const petEvolution=pet=>pet.bond>=30?3:pet.bond>=10?2:1;

export function earnTreat(p,id){
 const pet=PET_SPECIES.some(s=>s.id===id)?p.sanctuary?.pets?.[id]:null;if(!pet)return false;
 pet.treats=Math.min(20,(pet.treats||0)+1);return true;
}
export function feedPet(p,id){
 const pet=PET_SPECIES.some(s=>s.id===id)?p.sanctuary?.pets?.[id]:null;if(!pet||!pet.treats)return false;
 pet.treats--;pet.fed=Math.min(999,(pet.fed||0)+1);return true;
}
export function playPet(p,id){
 const pet=PET_SPECIES.some(s=>s.id===id)?p.sanctuary?.pets?.[id]:null;if(!pet)return false;
 pet.plays=Math.min(999,(pet.plays||0)+1);earnTreat(p,id);return true;
}

export function cleanPetName(value){return typeof value==='string'?Array.from(value.replace(/[\u0000-\u001f\u007f]/g,'').trim()).slice(0,16).join(''):'';}
export function renamePet(p,id,value){const pet=PET_SPECIES.some(s=>s.id===id)?p.sanctuary?.pets?.[id]:null;if(!pet)return false;pet.name=cleanPetName(value);return true;}
export function activePet(p){const id=p.sanctuary?.active,species=PET_SPECIES.find(s=>s.id===id),pet=p.sanctuary?.pets?.[id];return species&&pet?{species,pet}:null;}
export function petAssist(p){const a=activePet(p);if(!a)return 0;return petEvolution(a.pet);}

// Stable legacy choice indices: artwork lives in the pet house renderer.
export const HOME_OPTIONS={bed:['wood','basket','cloud'],rug:['leaf','flower','rainbow'],toy:['ball','bear','star']};
export function cleanPetHome(raw){return Object.fromEntries(Object.keys(HOME_OPTIONS).map(k=>[k,Number.isInteger(raw?.[k])&&raw[k]>=0&&raw[k]<3?raw[k]:0]));}
export function decoratePetHome(p,key){if(!Object.hasOwn(HOME_OPTIONS,key)||!p.sanctuary||!Object.keys(p.sanctuary.pets||{}).length)return false;p.sanctuary.home=cleanPetHome(p.sanctuary.home);p.sanctuary.home[key]=(p.sanctuary.home[key]+1)%3;return true;}
export function bathePet(p,id){const pet=PET_SPECIES.some(s=>s.id===id)?p.sanctuary?.pets?.[id]:null;if(!pet)return false;pet.baths=Math.min(999,(pet.baths||0)+1);return true;}

export function finishPetRace(p,id,seconds){
 const pet=PET_SPECIES.some(s=>s.id===id)?p.sanctuary?.pets?.[id]:null;if(!pet||!Number.isFinite(seconds)||seconds<0)return false;
 const time=Math.max(1,Math.min(3600,Math.ceil(seconds)));
 pet.races=Math.min(999,(pet.races||0)+1);
 pet.bestRace=pet.bestRace?Math.min(pet.bestRace,time):time;
 earnTreat(p,id);earnTreat(p,id);return true;
}

export const PET_TREASURES=[
 {id:'moss',stage:2,gold:15,name:{en:'Mossy Hollow',ms:'Lurah Lumut',zh:'苔藓洞'}},
 {id:'lake',stage:4,gold:25,name:{en:'Moonlit Cove',ms:'Teluk Bulan',zh:'月光湾'}},
 {id:'crystal',stage:5,gold:35,name:{en:'Crystal Cache',ms:'Harta Kristal',zh:'水晶宝藏'}},
 {id:'star',stage:8,gold:60,name:{en:'Starlight Vault',ms:'Peti Bintang',zh:'星光宝库'}}
];
export function cleanTreasures(raw){return Array.isArray(raw)?[...new Set(raw.filter(id=>PET_TREASURES.some(t=>t.id===id)))]:[];}
export function claimPetTreasure(p,id){
 const t=PET_TREASURES.find(t=>t.id===id),a=activePet(p);
 if(!t||!a||(p.w2?.stage||0)<t.stage)return false;
 const found=cleanTreasures(p.sanctuary.treasures);
 if(found.includes(id))return false;
 p.sanctuary.treasures=[...found,id];p.gold+=petTreasureGold(p,t.gold);earnTreat(p,a.species.id);return true;
}

export const PET_POWERS={
 leaf:{en:'Nature Healing',ms:'Penyembuhan Alam',zh:'自然治愈'},
 aqua:{en:'Water Shield',ms:'Perisai Air',zh:'水之护盾'},
 flame:{en:'Fire Blast',ms:'Letupan Api',zh:'火焰爆发'},
 frost:{en:'Ice Freeze',ms:'Pembekuan Ais',zh:'冰冻术'},
 griffin:{en:'Treasure Sense',ms:'Deria Harta',zh:'寻宝感应'},
 unicorn:{en:'Starlight Protection',ms:'Perlindungan Bintang',zh:'星光守护'}
};
export function petBattleEffect(p,correctCount,danger){
 const a=activePet(p),e={damage:0,heal:0,shield:0,freeze:false,trigger:false};
 if(!a)return e;
 const n=petEvolution(a.pet),id=a.species.id;
 e.damage=n;
 if(!Number.isInteger(correctCount)||correctCount<1||correctCount%3!==0)return e;
 e.trigger=true;
 if(id==='leaf')e.heal=n*2;
 if(id==='aqua')e.shield=n*2;
 if(id==='flame')e.damage+=n*2;
 if(id==='frost')e.freeze=!!danger;
 if(id==='unicorn'){e.heal=n;e.shield=n;}
 if(id==='griffin')e.trigger=false;
 return e;
}
export function petTreasureGold(p,base){const a=activePet(p);return base+(a?.species.id==='griffin'?petEvolution(a.pet)*5:0);}

export function claimTwinGate(p){
 if(!activePet(p)||(p.w2?.stage||0)<2||p.sanctuary.gateClaimed)return false;
 p.sanctuary.gateClaimed=true;p.gold+=30;earnTreat(p,p.sanctuary.active);return true;
}

export function claimTwinRescue(p){
 const a=activePet(p);if(!a||(p.w2?.stage||0)<2||!p.sanctuary.gateClaimed||p.sanctuary.rescueClaimed)return false;
 p.sanctuary.rescueClaimed=true;p.gold+=40;earnTreat(p,a.species.id);earnTreat(p,a.species.id);return true;
}

export function claimTwinGuardian(p){
 const a=activePet(p);if(!a||!p.sanctuary.rescueClaimed||p.sanctuary.guardianClaimed||(p.w2?.stage||0)<2)return false;
 p.sanctuary.guardianClaimed=true;p.gold+=80;for(let i=0;i<3;i++)earnTreat(p,a.species.id);return true;
}

export function claimTwinLegendary(p,item){
 if(!activePet(p)||!p.sanctuary.guardianClaimed||p.sanctuary.legendaryClaimed||(p.w2?.stage||0)<2||!Array.isArray(p.bag)||p.bag.length>=12||item?.s!=='weapon'||item.r!==3)return false;
 p.bag.push(item);p.gold+=100;p.sanctuary.legendaryClaimed=true;
 for(let i=0;i<3;i++)earnTreat(p,p.sanctuary.active);
 return true;
}

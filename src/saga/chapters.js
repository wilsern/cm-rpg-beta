import {cleanWallet} from './economy.js';
// The original forest quest stays intact. Guardian Saga is a separate, replayable campaign.
const chapter=(name,boss,story,theme,colors,monster,pattern,stones,blocks)=>({name,boss,story,theme,colors,monster,pattern,stones,blocks});
export const CHAPTERS=[
 chapter(['The Lost Lantern','Lentera Hilang','遗失的灯笼'],['Mossback Guardian','Penjaga Lumut','苔甲守卫'],['A fairy’s lantern has broken. Recover three sparks and calm the giant moss guardian.','Lentera pari-pari pecah. Kumpulkan tiga cahaya dan tenangkan penjaga lumut.','精灵的灯笼碎了。找回三颗光芒，平息苔甲守卫。'],'grove',['#285841','#72964b','#c8d88a'],'forest-slime','pulse',[[260,225],[630,360],[1060,230]],[[450,280,95,50],[840,470,110,58]]),
 chapter(['Mushroom Moon','Bulan Cendawan','蘑菇之月'],['Spore Crown','Mahkota Spora','孢子王冠'],['The mushroom village cannot sleep. Gather moon spores and restore its dream bell.','Kampung cendawan tidak dapat tidur. Kumpulkan spora bulan dan pulihkan loceng mimpi.','蘑菇村无法入睡。收集月光孢子，恢复梦境之钟。'],'mushroom',['#543b68','#916891','#f5bdce'],'mushroom-sprite','cross',[[225,410],[650,180],[1060,410]],[[400,400,130,55],[845,155,90,55]]),
 chapter(['River of Echoes','Sungai Gema','回声之河'],['Tide Shell','Cangkerang Pasang','潮汐甲灵'],['The river has lost its song. Carry three water notes across the bridges to the shell guardian.','Sungai kehilangan lagunya. Bawa tiga nota air merentasi jambatan.','河流失去了歌声。带着三枚水音穿过桥梁，寻找潮汐守卫。'],'river',['#286d86','#4f9bac','#b4f2df'],'thorn-beetle','line',[[200,190],[625,440],[1080,220]],[[390,265,110,65],[915,420,100,55]]),
 chapter(['Crystal Cavern','Gua Kristal','水晶洞窟'],['Prism Colossus','Gergasi Prisma','棱镜巨像'],['A dark mist divides the crystal cavern. Light three prisms to free the guardian.','Kabus gelap memisahkan gua kristal. Nyalakan tiga prisma.','黑雾笼罩洞窟。点亮三个棱镜，解救晶石守卫。'],'crystal',['#25336b','#6258a5','#93e8ed'],'thorn-beetle','cross',[[240,450],[620,170],[1080,410]],[[360,155,90,65],[700,385,120,80],[1020,150,65,50]]),
 chapter(['The Ember Trail','Laluan Bara','余烬之径'],['Ember Horn','Tanduk Bara','烈焰之角'],['Warmth has vanished from the campfire. Relight three ember stones and soothe the fire spirit.','Haba api unggun hilang. Nyalakan tiga batu bara dan tenangkan roh api.','篝火失去温暖。点燃三颗余烬石，安抚火焰之灵。'],'ember',['#6b3c35','#bc7544','#ffe0a0'],'forest-wolf','dash',[[270,220],[640,450],[1050,200]],[[450,450,120,65],[805,210,100,65]]),
 chapter(['Frostwind Pass','Laluan Angin Ais','霜风山口'],['Frost Fang','Taring Ais','冰霜之牙'],['An icy wind has trapped the forest birds. Find three warmth charms and open the pass.','Angin ais memerangkap burung hutan. Cari tiga azimat haba.','寒风困住了森林鸟儿。找回三枚暖符，打开山道。'],'frost',['#426e91','#9ebbd6','#effbff'],'forest-wolf','line',[[210,440],[610,200],[1080,450]],[[390,250,95,100],[790,370,115,70]]),
 chapter(['The Sunken Ruins','Runtuhan Tenggelam','沉没遗迹'],['Rune Sentinel','Pengawal Rune','符文哨兵'],['An ancient gate is closing. Wake the three rune pillars before challenging its sentinel.','Pintu purba semakin tertutup. Bangunkan tiga tiang rune.','古老的大门正在关闭。唤醒三座符文柱，挑战遗迹哨兵。'],'ruins',['#565344','#a69b73','#f4d38b'],'shadow-sprout','cross',[[220,220],[650,460],[1070,230]],[[350,420,70,90],[850,180,70,90],[970,460,85,60]]),
 chapter(['Moonlit Heights','Puncak Cahaya Bulan','月光高地'],['Starwing Warden','Penjaga Sayap Bintang','星翼守望者'],['Stars are falling from the canopy. Catch three star seeds and return them to the sky guardian.','Bintang jatuh daripada kanopi. Tangkap tiga benih bintang.','星星从树冠坠落。收集三颗星种，交还天空守卫。'],'sky',['#254565','#657dad','#ffe7a6'],'shadow-sprout','dash',[[250,440],[620,150],[1100,450]],[[360,170,110,55],[850,430,140,60]]),
 chapter(['Shadow Labyrinth','Labirin Bayang','暗影迷宫'],['Midnight Weaver','Penenun Tengah Malam','午夜织影者'],['The forest paths are tangled in shadows. Restore three guiding lights to unravel the maze.','Laluan hutan dipenuhi bayang. Pulihkan tiga cahaya penunjuk.','森林小径被阴影缠绕。恢复三盏指引之光，解开迷宫。'],'shadow',['#302947','#675575','#f2a3ce'],'shadow-sprout','pulse',[[260,180],[630,470],[1040,180]],[[400,315,120,115],[805,315,120,115]]),
 chapter(['Heart of Dawn','Hati Fajar','黎明之心'],['Eclipse King','Raja Gerhana','蚀月之王'],['The ten realms are calling for help. Gather the final dawn seals and free the Eclipse King from his shadow.','Sepuluh alam memanggil bantuan. Kumpulkan meterai fajar dan bebaskan Raja Gerhana.','十个世界在呼唤帮助。集齐最后的黎明印记，解救被暗影束缚的蚀月之王。'],'heart',['#394442','#9b7c59','#fff2b9'],'shadow-thorn-king','final',[[230,420],[620,180],[1060,420]],[[415,200,100,80],[790,425,130,75]])
];
export const RELEASED_CHAPTERS=4;
export const playableChapter=(p,i)=>i<RELEASED_CHAPTERS&&canChapter(p,i);
export const tr=(v,lang='en')=>v[lang==='ms'?1:lang==='zh'?2:0];
export function cleanSaga(v){
 const cleared=Math.max(0,Math.min(10,Number.isInteger(v?.cleared)?v.cleared:0)),j=v?.journey;
 const journey=j&&Number.isInteger(j.chapter)&&j.chapter===cleared&&cleared<10&&['luna','mimi','coco'].includes(j.char)&&Array.isArray(j.trials)&&j.trials.length===3&&j.trials.every(n=>Number.isInteger(n)&&n>=0&&n<=5)?{chapter:j.chapter,char:j.char,trials:[...j.trials],...(j.wallet?{wallet:cleanWallet(j.wallet)}:{}),...(j.twinWallet&&typeof j.twinWallet==='object'?{twinWallet:cleanWallet(j.twinWallet)}:{})}:null;
 return journey?{cleared,journey}:{cleared};
}
export function readJourney(p,i){const j=cleanSaga(p.saga).journey;return j&&j.chapter===i?j:null;}
export function saveJourney(p,checkpoint){const n=sagaProgress(p);if(checkpoint.chapter!==n||n>=10||checkpoint.char!==p.char)return false;const v=cleanSaga({cleared:n,journey:checkpoint});if(!v.journey)return false;p.saga=v;return true;}
export function sagaProgress(p){return cleanSaga(p.saga).cleared;}
export function canChapter(p,i){return Number.isInteger(i)&&i>=0&&i<CHAPTERS.length&&i<=sagaProgress(p);}
export const rewardFor=i=>({gold:35+15*i,xp:25+15*i});
export function claimChapter(p,i){if(!canChapter(p,i)||i!==sagaProgress(p))return null;p.saga={cleared:i+1};return rewardFor(i);}
export const HEROES={
 luna:{hp:130,mp:100,speed:235,range:120,damage:14,skills:[['Blade Arc','Libasan Pedang','剑刃弧光'],['Shield Dash','Pecut Perisai','护盾突进'],['Dawn Burst','Ledakan Fajar','黎明爆发']]},
 mimi:{hp:105,mp:110,speed:255,range:330,damage:11,skills:[['Triple Shot','Tiga Panahan','三连箭'],['Wind Step','Langkah Angin','疾风步'],['Star Rain','Hujan Bintang','星雨']]},
 coco:{hp:100,mp:130,speed:225,range:300,damage:12,skills:[['Frost Spell','Mantera Ais','冰霜术'],['Healing Light','Cahaya Penyembuh','治愈之光'],['Meteor Bloom','Mekar Meteor','流星绽放']]}
};
export const MANA_COST=[18,25,45],COOLDOWN=[3,6,11];

import {earn} from './economy.js';
// A chapter has three camps and five journal pages per camp. Each page requires 60
// seconds of active participation and four combat waves, with reinforcements while the trial remains active. Pausing, sleeping,
// being outside the camp and idle time do not advance a page.
export const TRIAL_SECONDS=60,TRIALS_PER_CAMP=5,CAMP_RADIUS=395,MIN_JOURNEY=3*TRIALS_PER_CAMP*TRIAL_SECONDS;
export const EVENTS=['scout','rune','defend','final'];
export const WAVE_DELAY=.75;
export const PAGE_NAMES=[
 ['Scout the trail','Tinjau laluan','侦察小径'],
 ['Recover the lost light','Cari cahaya hilang','找回遗失光芒'],
 ['Protect the shrine','Lindungi kuil','守护神殿'],
 ['Break the enchantment','Pecahkan sihir','破除魔咒'],
 ['Camp guardian trial','Ujian penjaga kem','营地守卫试炼']
];
export const MOON_PAGE_NAMES=[
 ['Wake the dreamcaps','Bangunkan cendawan mimpi','唤醒梦菇'],
 ['Gather moon spores','Kumpul spora bulan','收集月光孢子'],
 ['Protect the bell keepers','Lindungi penjaga loceng','保护守钟精灵'],
 ['Dispel the sleepy mist','Hapuskan kabus mengantuk','驱散沉睡迷雾'],
 ['Ring the dream bell','Bunyikan loceng mimpi','敲响梦境之钟']
];
export const RIVER_PAGE_NAMES=[
 ['Scout the reedbank','Tinjau tebing buluh','侦察芦苇河岸'],
 ['Recover the water notes','Cari nota air','找回水音'],
 ['Protect the river crossing','Lindungi lintasan sungai','守护渡河桥梁'],
 ['Quiet the rushing waters','Tenangkan arus deras','平息湍急水流'],
 ['Restore the river song','Pulihkan lagu sungai','恢复河流之歌']
];
export const PRISM_PAGE_NAMES=[
 ['Explore the prism grotto','Terokai gua prisma','探索棱镜石窟'],
 ['Recover the crystal shards','Cari serpihan kristal','找回水晶碎片'],
 ['Protect the glitter pass','Lindungi laluan berkilau','守护闪光通道'],
 ['Clear the crystal mist','Hapuskan kabus kristal','驱散水晶迷雾'],
 ['Light the crystal vault','Nyalakan peti kristal','点亮水晶宝库']
];
export const EMBER_PAGE_NAMES=[
 ['Scout the cinder pines','Tinjau pokok bara','侦察余烬松林'],
 ['Recover the lost embers','Cari bara hilang','找回遗失余烬'],
 ['Protect the lava crossing','Lindungi lintasan lava','守护熔岩渡口'],
 ['Calm the fire spirits','Tenangkan roh api','安抚火焰精灵'],
 ['Relight the sunstone','Nyalakan batu matahari','点亮太阳石']
];
export const FROST_PAGE_NAMES=[
 ['Scout the snowy woods','Tinjau hutan bersalji','侦察雪林'],
 ['Recover warmth charms','Cari azimat haba','找回暖符'],
 ['Protect the mountain pass','Lindungi laluan gunung','守护山道'],
 ['Clear the ice spirits','Hapuskan roh ais','驱散冰霜精灵'],
 ['Free the forest birds','Bebaskan burung hutan','解救森林鸟儿']
];
export const RUIN_PAGE_NAMES=[
 ['Enter the flooded ruins','Masuk ke runtuhan yang ditenggelami air','走进淹水的遗迹'],
 ['Recover ancient inscriptions','Cari tulisan purba','找回古老铭文'],
 ['Protect the stone lanterns','Lindungi lentera batu','守护石灯'],
 ['Chase away the ruin shadows','Halau bayang di runtuhan','赶走遗迹里的暗影'],
 ['Awaken the memory seal','Bangunkan meterai ingatan','唤醒记忆印记']
];
export const SKY_PAGE_NAMES=[
 ['Cross the moonlight bridges','Lintasi jambatan cahaya bulan','走过月光桥'],
 ['Catch the fallen star seeds','Tangkap benih bintang yang jatuh','接住掉下来的星种'],
 ['Protect the star lamps','Lindungi lampu bintang','保护星星灯'],
 ['Calm the star moths','Tenangkan rama-rama bintang','安抚星星飞蛾'],
 ['Send the starlight up','Hantar cahaya bintang ke langit','把星光送上天空']
];
export const MAZE_PAGE_NAMES=[
 ['Find a way through the hedges','Cari jalan melalui pagar pokok','找到穿过树篱的路'],
 ['Catch the lost fireflies','Tangkap kelip-kelip yang tersesat','接住迷路的萤火虫'],
 ['Protect the garden lamps','Lindungi lampu taman','保护花园的灯'],
 ['Calm the shadow puffs','Tenangkan gumpalan bayang','安抚影子团团'],
 ['Light up the garden','Terangi seluruh taman','点亮整座花园']
];
export const DAWN_PAGE_NAMES=[
 ['Walk through the dark meadow','Berjalan melalui padang gelap','走过黑暗的草地'],
 ['Collect the dawn seals','Kumpul meterai fajar','收集黎明印记'],
 ['Protect the sleeping guardians','Lindungi penjaga yang tidur','保护睡着的守卫'],
 ['Calm the last shadows','Tenangkan bayang terakhir','安抚最后的影子'],
 ['Wake the guardians','Bangunkan para penjaga','唤醒守卫们']
];
export const pageNames=i=>i===9?DAWN_PAGE_NAMES:i===8?MAZE_PAGE_NAMES:i===7?SKY_PAGE_NAMES:i===6?RUIN_PAGE_NAMES:i===5?FROST_PAGE_NAMES:i===4?EMBER_PAGE_NAMES:i===3?PRISM_PAGE_NAMES:i===2?RIVER_PAGE_NAMES:i===1?MOON_PAGE_NAMES:PAGE_NAMES;
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function makeExpedition(map,checkpoint){return {camps:map.camps.map((c,i)=>({...c,done:Math.min(5,Math.max(0,checkpoint?.trials?.[i]||0)),elapsed:0,spawned:0,runes:[],foes:[],started:false,waveWait:0,extraWaves:0})),active:-1,credit:0,revision:0};}
export function expeditionCheckpoint(s){return {chapter:s.index,char:s.hero.char,trials:s.expedition.camps.map(c=>c.done),...(s.hero.wallet?{wallet:{...s.hero.wallet}}:{}),...((s.partner?.wallet||s.twinWallet)?{twinWallet:{...(s.partner?.wallet||s.twinWallet)}}:{})};}
export function completedPages(s){return s.expedition.camps.reduce((n,c)=>n+c.done,0);}
export function activeJourneySeconds(s){return s.expedition.camps.reduce((n,c)=>n+c.done*TRIAL_SECONDS+c.elapsed,0);}
export function journeyComplete(s){return s.expedition.camps.every(c=>c.done===TRIALS_PER_CAMP);}
export function currentCamp(s){const c=s.expedition.camps[s.expedition.active];return c&&c.done<5?c:null;}
// Spawn in the hero's vicinity, toward the camp interior, with a short
// approach distance. The host owns all group creation and enemy motion.
function eventSpawn(s,c,number,spawn,extra=false){
 const h=s.hero,page=c.done,angle=Math.atan2(c.y-h.y,c.x-h.x)+(number*1.8+page*.83+s.index*.36+c.id*1.27)%.9-.45;
 const duo=s.partner?.hp>0&&s.primary?.hp>0,count=extra?(duo?2:1):(duo?3:2);
 for(let n=0;n<count;n++){
  const a=angle+(n-(count-1)/2)*1.25,dist=155+n*30,px=h.x+Math.cos(a)*dist,py=h.y+Math.sin(a)*dist;
  const r=Math.hypot(px-c.x,py-c.y),scale=Math.min(1,310/(r||1));
  const e=spawn(c.x+(px-c.x)*scale,c.y+(py-c.y)*scale,s.index,!extra&&n===0&&number===3&&page===4,c.id,page);
  // Extra enemies are lighter than mandatory guards: frequent combat without
  // overwhelming young players or inflating the existing progression economy.
  if(extra||n>0){e.light=true;e.hp=e.max=Math.max(18,Math.round(e.max*.60));e.attack*=.55;e.clock=2.0;e.spore=false;e.bonus=extra&&c.extraWaves>=3?0:1;}
  c.foes.push(e);s.foes.push(e);
 }
 if(!extra&&(number===1||number===3)){
  const a=number*1.8+page*.83+s.index*.36+c.id*1.27+1.4;
  c.runes.push({x:c.x+Math.cos(a)*198,y:c.y+Math.sin(a)*198,taken:false,id:number});
 }
}
export function updateExpedition(s,dt,{moved=false,acted=false,spawn,effect}){
 const j=s.expedition,h=s.hero;
 j.credit=Math.max(0,j.credit-dt);
 if(moved||acted)j.credit=6;
 const cands=j.camps.filter(c=>c.done<TRIALS_PER_CAMP&&d(c,h)<CAMP_RADIUS).sort((a,b)=>d(a,h)-d(b,h));
 const c=cands[0];j.active=c?c.id:-1;if(!c)return;
 if(!c.started){c.started=true;eventSpawn(s,c,0,spawn);c.spawned=1;}
 // Time is credited only while actively exploring/fighting at the camp.
 if(j.credit>0)c.elapsed=Math.min(TRIAL_SECONDS,c.elapsed+dt);
 // Clear-to-spawn pacing instead of a 15-second timer. Additional light
 // reinforcements fill the active-time requirement, not the post-trial period.
 if(c.foes.every(e=>e.hp<=0)){
  const mandatory=c.spawned<EVENTS.length,extra=!mandatory&&c.elapsed<TRIAL_SECONDS-1e-7;
  if((mandatory||extra)&&j.credit>0){
   c.waveWait+=dt;
   if(c.waveWait>=WAVE_DELAY-1e-7){
    c.foes=[];s.foes=s.foes.filter(e=>e.hp>0);c.waveWait=0;
    if(mandatory){eventSpawn(s,c,c.spawned,spawn);c.spawned++;}
    else{eventSpawn(s,c,c.extraWaves+4,spawn,true);c.extraWaves++;}
   }
  }
 }else c.waveWait=0;
 for(const a of c.runes){if(!a.taken&&d(a,h)<48){a.taken=true;if(s.chapterOne){earn(h,2,2);}else{h.hp=Math.min(h.maxHp,h.hp+12);h.mp=Math.min(h.maxMp,h.mp+18);}j.credit=6;effect(s,a.x,a.y,'heal',75);}}
 if(c.elapsed>=TRIAL_SECONDS-1e-7&&c.spawned===EVENTS.length&&c.foes.every(e=>e.hp<=0)&&c.runes.length===2&&c.runes.every(a=>a.taken)){
  c.done++;j.revision++;c.elapsed=0;c.spawned=0;c.runes=[];c.foes=[];c.started=false;c.extraWaves=0;c.waveWait=0;
  // Remove defeated entities so memory and per-frame cost remain bounded.
  s.foes=s.foes.filter(e=>e.hp>0);
  if(s.chapterOne){earn(h,10,12);if(h.hp<h.maxHp*.45&&h.wallet.red===0)h.wallet.red=1;if(h.mp<25&&h.wallet.blue===0)h.wallet.blue=1;}else{h.hp=h.maxHp;h.mp=h.maxMp;}effect(s,c.x,c.y,'heal',125);
  if(c.done===TRIALS_PER_CAMP){s.stones[c.id].taken=true;effect(s,c.x,c.y,'ultimate',165);}
 }
}

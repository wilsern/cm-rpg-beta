import {earn} from './economy.js';
// A chapter has three camps and five journal pages per camp. Each page requires 60
// seconds of active participation and four staged encounters. Pausing, sleeping,
// being outside the camp and idle time do not advance a page.
export const TRIAL_SECONDS=60,TRIALS_PER_CAMP=5,CAMP_RADIUS=395,MIN_JOURNEY=3*TRIALS_PER_CAMP*TRIAL_SECONDS;
export const EVENTS=[
 {at:0,kind:'scout'}, {at:15,kind:'rune'}, {at:30,kind:'defend'}, {at:45,kind:'final'}
];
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
export const pageNames=i=>i===1?MOON_PAGE_NAMES:PAGE_NAMES;
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function makeExpedition(map,checkpoint){return {camps:map.camps.map((c,i)=>({...c,done:Math.min(5,Math.max(0,checkpoint?.trials?.[i]||0)),elapsed:0,spawned:0,runes:[],foes:[],started:false})),active:-1,credit:0,revision:0};}
export function expeditionCheckpoint(s){return {chapter:s.index,char:s.hero.char,trials:s.expedition.camps.map(c=>c.done),...(s.hero.wallet?{wallet:{...s.hero.wallet}}:{}),...((s.partner?.wallet||s.twinWallet)?{twinWallet:{...(s.partner?.wallet||s.twinWallet)}}:{})};}
export function completedPages(s){return s.expedition.camps.reduce((n,c)=>n+c.done,0);}
export function activeJourneySeconds(s){return s.expedition.camps.reduce((n,c)=>n+c.done*TRIAL_SECONDS+c.elapsed,0);}
export function journeyComplete(s){return s.expedition.camps.every(c=>c.done===TRIALS_PER_CAMP);}
export function currentCamp(s){const c=s.expedition.camps[s.expedition.active];return c&&c.done<5?c:null;}
function eventSpawn(s,c,number,spawn){
 // Distinct local encounter patterns by page and chapter. Only one or two enemies
 // are introduced at once, so the tablet stays light and children are not swarmed.
 const page=c.done,angle=(number*1.8+page*.83+s.index*.36+c.id*1.27);
 const r=number===0?115:145; const x=c.x+Math.cos(angle)*r,y=c.y+Math.sin(angle)*r;
 const elite=number===3&&page===4;
 const enemy=spawn(x,y,s.index,elite,c.id,page);c.foes.push(enemy);s.foes.push(enemy);
 if((page===2&&number===2)||(page===4&&number===1)||(s.index===1&&s.chapterOne&&page===3&&number===3)){
  const f=spawn(c.x-Math.cos(angle)*r,c.y-Math.sin(angle)*r,s.index,false,c.id,page);c.foes.push(f);s.foes.push(f);
 }
 // A crystal or rune appears on moving between stages, not as a timed idle wait.
 if(number===1||number===3){
  const a=angle+1.4;c.runes.push({x:c.x+Math.cos(a)*198,y:c.y+Math.sin(a)*198,taken:false,id:number});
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
 while(c.spawned<EVENTS.length&&c.elapsed>=EVENTS[c.spawned].at){
  eventSpawn(s,c,c.spawned,spawn);c.spawned++;
 }
 for(const a of c.runes){if(!a.taken&&d(a,h)<48){a.taken=true;if(s.chapterOne){earn(h,2,2);}else{h.hp=Math.min(h.maxHp,h.hp+12);h.mp=Math.min(h.maxMp,h.mp+18);}j.credit=6;effect(s,a.x,a.y,'heal',75);}}
 if(c.elapsed>=TRIAL_SECONDS-1e-7&&c.spawned===EVENTS.length&&c.foes.every(e=>e.hp<=0)&&c.runes.length===2&&c.runes.every(a=>a.taken)){
  c.done++;j.revision++;c.elapsed=0;c.spawned=0;c.runes=[];c.foes=[];c.started=false;
  // Remove defeated entities so memory and per-frame cost remain bounded.
  s.foes=s.foes.filter(e=>e.hp>0);
  if(s.chapterOne){earn(h,10,12);if(h.hp<h.maxHp*.45&&h.wallet.red===0)h.wallet.red=1;if(h.mp<25&&h.wallet.blue===0)h.wallet.blue=1;}else{h.hp=h.maxHp;h.mp=h.maxMp;}effect(s,c.x,c.y,'heal',125);
  if(c.done===TRIALS_PER_CAMP){s.stones[c.id].taken=true;effect(s,c.x,c.y,'ultimate',165);}
 }
}

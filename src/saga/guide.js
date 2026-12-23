// Read-only, device-local guidance. Nothing here moves a hero, changes a save,
// consumes supplies, advances a trial, or sends a multiplayer command.
import {HEROES} from './chapters.js';
import {isBlocked,doorOpen} from './realm-map.js';
import {merchantNear,merchants,POTIONS} from './economy.js';
import {CAMP_RADIUS,TRIALS_PER_CAMP} from './expedition.js';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const nearest=(h,items)=>items.reduce((a,b)=>!a||distance(h,b)<distance(h,a)?b:a,null);
const words={
 wait:['Wait for your twin','Tunggu kembar','等待伙伴'],
 revive:['Go to your twin to help!','Pergi bantu kembar!','去帮助伙伴！'],
 down:['Wait for your twin to revive you','Tunggu kembar membantu anda','等待伙伴救援'],
 dodge:['Move out of the warning zone!','Keluar dari zon amaran!','快离开预警区域！'],
 red:['Tap the red life potion','Tekan ramuan nyawa merah','点击红色生命药水'],
 blue:['Tap the blue mana potion','Tekan ramuan mana biru','点击蓝色法力药水'],
 buyRed:['Buy a red life potion','Beli ramuan nyawa merah','购买红色生命药水'],
 buyBlue:['Buy a blue mana potion','Beli ramuan mana biru','购买蓝色法力药水'],
 shop:['Follow the lights to the potion merchant','Ikut cahaya ke pedagang ramuan','跟随光点寻找药水商人'],
 camp:['Follow the lights to Camp','Ikut cahaya ke Kem','跟随光点前往营地'],
 rune:['Walk onto the glowing rune','Berjalan ke rune bercahaya','走到发光的符文上'],
 inscription:['Collect the glowing inscription','Kumpul tulisan bercahaya','收集发光铭文'],
 chargeRune:['Stand on the glowing rune stone until its ring fills!','Berdiri di batu rune sehingga cincinnya penuh!','站在发光符文石上，直到圆环充满！'],
 star:['Catch the glowing star seed','Tangkap benih bintang bercahaya','接住发光的星种'],
 pickStar:['Pick up a fallen star!','Ambil bintang yang jatuh!','捡起掉落的星星！'],
 carryStar:['Carry the star to the moon bowl!','Bawa bintang ke mangkuk bulan!','把星星带到月亮碗里！'],
 helpStar:['Your twin has the last star. Keep safe!','Kembar membawa bintang terakhir. Jaga diri!','伙伴拿着最后一颗星星。注意安全！'],
 firefly:['Catch the glowing firefly','Tangkap kelip-kelip bercahaya','接住发光的萤火虫'],
 findWeaver:['Which one is real? Follow the golden thread!','Yang mana satu sebenar? Ikut benang emas!','哪一个是真的？跟着金色的线找！'],
 seal:['Collect the shining dawn seal','Kumpul meterai fajar bersinar','收集发光的黎明印记'],
 chargeSun:['Stand on a sun stone until its ring fills!','Berdiri di batu matahari sehingga cincinnya penuh!','站在太阳石上，直到圆环充满！'],
 pickLight:['Pick up a dawn light!','Ambil cahaya fajar!','捡起黎明之光！'],
 carryLight:['Carry the light to the dawn bowl!','Bawa cahaya ke mangkuk fajar!','把光带到黎明碗里！'],
 helpLight:['Your twin has the last light. Keep safe!','Kembar membawa cahaya terakhir. Jaga diri!','伙伴拿着最后一道光。注意安全！'],
 sunTogether:['Stand in the sun circle, together!','Berdiri di bulatan matahari, bersama-sama!','一起站进太阳圆圈里！'],
 warmth:['Collect the glowing warmth charm','Kumpul azimat haba bercahaya','收集发光的暖符'],
 iceGuard:['Defeat the ice guards to reveal warmth charms!','Kalahkan pengawal ais untuk dedahkan azimat haba!','击败冰霜守卫，找出暖符！'],
 thaw:['Collect all warmth charms to melt the ice shield!','Kumpul semua azimat haba untuk cairkan perisai ais!','收集全部暖符，融化冰盾！'],
 ember:['Collect the glowing ember','Kumpul bara bercahaya','收集发光的余烬'],
 vent:['Step on every cooling seal to break the fire shield!','Pijak semua meterai penyejuk untuk pecahkan perisai api!','踩亮所有冷却印记，破解火焰护盾！'],
 crystal:['Collect the shining crystal shard','Kumpul serpihan kristal','收集发光水晶碎片'],
 prism:['Step onto the next numbered prism!','Pijak prisma bernombor seterusnya!','踩亮下一个编号棱镜！'],
 water:['Collect the glowing water note','Kumpul nota air bercahaya','收集发光水音'],
 echo:['Collect the shining echo to open the shell!','Kumpul gema bercahaya untuk membuka cangkerang!','收集发光回声，打开巨贝护盾！'],
 spore:['Collect the glowing moon spore','Kumpul spora bulan bercahaya','收集发光的月光孢子'],
 monster:['Go to the monster, then hold Attack','Dekati raksasa dan tahan Serang','靠近怪物，然后长按攻击'],
 attack:['Hold Attack!','Tahan Serang!','长按攻击！'],
 walk:['Keep moving around the camp','Terus bergerak di sekitar kem','继续在营地周围移动'],
 wave:['More monsters are coming!','Raksasa lain datang!','更多怪物来了！'],
 boss:['Follow the lights to the boss','Ikut cahaya ke penjaga','跟随光点前往守卫'],
 shield:['Defeat the moon guards first!','Kalahkan pengawal bulan dahulu!','先击败月光守卫！'],
 bossAttack:['Attack the boss! Move out of red zones.','Serang penjaga! Elakkan zon merah.','攻击守卫！躲开红色区域。'],
 complete:['Great job! Chapter complete!','Bagus! Bab selesai!','太棒了！章节完成！'],
 retry:['Try again from your saved trial','Cuba lagi dari ujian tersimpan','从已保存的试炼再试一次']
};
export const guideText=(g,lang='en')=>words[g.kind][lang==='ms'?1:lang==='zh'?2:0]+(g.kind==='camp'?' '+(g.target.id+1):'');
function danger(a,h){if(a.kind==='circle')return distance(a,h)<a.r+24;const x=h.x-a.x,y=h.y-a.y,d=x*a.dx+y*a.dy;return d>=-24&&d<=a.len+24&&Math.abs(x*a.dy-y*a.dx)<a.r+24;}
function patrol(s,c,h){const n=Math.floor(c.elapsed/4)%8;for(let j=0;j<8;j++){const a=(n+j)*Math.PI/4,p={x:c.x+Math.cos(a)*145,y:c.y+Math.sin(a)*145};if(distance(h,p)>65&&!isBlocked(s,p.x,p.y,24,true))return p;}return c;}
export function missionGuide(s,ready=true){
 const h=s.hero,g=(kind,target=null,button=null)=>({kind,target,button});
 if(s.phase==='won')return g('complete');if(s.phase==='lost')return g('retry');
 if(!ready)return g('wait');
 if(h.hp<=0)return g('down');
 if(s.hazards.some(a=>danger(a,h)))return g('dodge');
 if(s.partner?.hp<=0)return g('revive',s.partner);
 if(h.wallet&&h.potionCd<=0){
  if(h.hp<h.maxHp*.45&&h.wallet.red)return g('red',null,'red');
  if(h.mp<18&&h.wallet.blue)return g('blue',null,'blue');
  const need=h.hp<h.maxHp*.5&&!h.wallet.red&&h.wallet.gold>=POTIONS.red.price?'red':h.mp<18&&!h.wallet.blue&&h.wallet.gold>=POTIONS.blue.price?'blue':null;
  if(need&&s.phase!=='boss')return merchantNear(s,h)?g(need==='red'?'buyRed':'buyBlue',null,'buy-'+need):g('shop',nearest(h,merchants(s)));
 }
 if(s.phase==='approach')return g('boss',s.map.boss);
 if(s.phase==='boss'){
  // The thread shows the answer. Only a hero who is still looking after a while also gets the guide lights.
  if(s.index===8&&s.boss.shielded&&s.boss.prisms?.length)return g('findWeaver',s.time-(s.boss.since||0)>9?s.boss.prisms.find(a=>a.real):null);
  if(s.index===9&&s.boss.shielded&&s.boss.sun)return g('sunTogether',s.boss.sun);
  if((s.index===7||s.index===9)&&s.boss.shielded&&s.boss.bowl){const w=s.index===9?'Light':'Star';if(h.carry!=null)return g('carry'+w,s.boss.bowl);const a=nearest(h,s.boss.prisms.filter(a=>!a.lit&&!a.by));return a?g('pick'+w,a):g('help'+w,s.boss.bowl);}
  if((s.index===6||s.index===9)&&s.boss.shielded){const a=nearest(h,s.boss.prisms.filter(a=>!a.lit));if(a)return g(s.index===9?'chargeSun':'chargeRune',a);}
  if(s.index===5&&s.boss.shielded){const e=nearest(h,s.foes.filter(e=>e.frostGuard&&e.hp>0));if(e)return g('iceGuard',e,distance(h,e)<HEROES[h.char].range+15?'attack':null);const a=nearest(h,s.boss.prisms.filter(a=>!a.lit));if(a)return g('thaw',a);}
  if(s.boss.shielded&&s.boss.prisms?.some(a=>!a.lit))return s.index===4?g('vent',nearest(h,s.boss.prisms.filter(a=>!a.lit))):g('prism',s.boss.prisms.find(a=>!a.lit));
  if(s.boss.shielded&&s.boss.echo)return g('echo',s.boss.echo);
  const e=s.boss.shielded?nearest(h,s.foes.filter(e=>e.moonGuard&&e.hp>0)):s.boss;
  if(!e)return g('bossAttack',s.boss,'attack');
  const close=distance(h,e)<HEROES[h.char].range+15;return g(s.boss.shielded?'shield':close?'bossAttack':'boss',e,close?'attack':null);
 }
 const camps=s.expedition.camps.filter(c=>c.done<TRIALS_PER_CAMP);
 const local=nearest(h,camps),shared=s.expedition.camps[s.expedition.active];
 // Co-op uses the shared active camp when a player is not already in one.
 const c=local&&distance(h,local)<CAMP_RADIUS?local:shared&&shared.done<TRIALS_PER_CAMP?shared:local;
 if(!c)return g('boss',s.map.boss);
 if(distance(h,c)>=CAMP_RADIUS||!c.started)return g('camp',c);
 const rune=nearest(h,c.runes.filter(a=>!a.taken));if(rune)return g(s.index===9?'seal':s.index===8?'firefly':s.index===7?'star':s.index===6?'inscription':s.index===5?'warmth':s.index===4?'ember':s.index===3?'crystal':s.index===2?'water':s.index===1?'spore':'rune',rune);
 const e=nearest(h,c.foes.filter(e=>e.hp>0));if(e)return distance(h,e)<HEROES[h.char].range?g('attack',e,'attack'):g('monster',e);
 if(c.elapsed<60&&c.started&&s.expedition.credit>0)return g('wave');
 return g('walk',patrol(s,c,h));
}
const GRID=48;
const clearLine=(s,a,b)=>{const n=Math.ceil(distance(a,b)/16);for(let i=1;i<=n;i++){const t=i/n;if(isBlocked(s,a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,23,true))return false;}return true;};
// Cache collision grids by map and gate state; work is bounded to the world grid.
// No route ever bypasses collision or the locked boss sanctuary.
const grids=new WeakMap();
function grid(s){
 const phase=(s.phase==='explore'?'locked':'open')+(s.map.doors||[]).map(d=>+doorOpen(s,d)).join(''),prev=grids.get(s.map);if(prev?.phase===phase)return prev;
 const cols=Math.floor(s.map.width/GRID)+1,rows=Math.floor(s.map.height/GRID)+1,open=new Uint8Array(cols*rows);
 for(let i=0;i<open.length;i++)open[i]=!isBlocked(s,i%cols*GRID,Math.floor(i/cols)*GRID,23,true);
 const value={phase,cols,rows,open};grids.set(s.map,value);return value;
}
export function guideRoute(s,target){
 const h=s.hero;if(!target||distance(h,target)<20)return [];
 if(clearLine(s,h,target))return [{x:target.x,y:target.y}];
 const {cols,rows,open}=grid(s),pt=i=>({x:i%cols*GRID,y:Math.floor(i/cols)*GRID});
 const near=(p,from)=>{let best=-1,d=Infinity;const x=Math.round(p.x/GRID),y=Math.round(p.y/GRID);
  for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){const u=x+dx,v=y+dy,i=u+v*cols;if(u<0||v<0||u>=cols||v>=rows||!open[i])continue;const a=pt(i),n=distance(a,p);if(n<d&&(!from||clearLine(s,p,a))){d=n;best=i;}}return best;};
 const start=near(h,true),end=near(target,false);if(start<0||end<0)return [];
 const prev=new Int32Array(open.length);prev.fill(-2);prev[start]=-1;const queue=new Int32Array(open.length);let head=0,tail=1;queue[0]=start;
 while(head<tail){const i=queue[head++];if(i===end)break;const x=i%cols,y=Math.floor(i/cols);
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=x+dx,v=y+dy,j=u+v*cols;if(u<0||v<0||u>=cols||v>=rows||prev[j]!==-2||!open[j]||!clearLine(s,pt(i),pt(j)))continue;prev[j]=i;queue[tail++]=j;}}
 if(prev[end]===-2)return [];
 const raw=[];for(let i=end;i>=0;i=prev[i])raw.push(pt(i));raw.reverse();if(clearLine(s,raw.at(-1),target))raw.push({x:target.x,y:target.y});
 // Remove unnecessary corners, keeping each segment collision-safe.
 const out=[];let a=h,j=0;while(j<raw.length){let k=j;while(k+1<raw.length&&clearLine(s,a,raw[k+1]))k++;out.push(raw[k]);a=raw[k];j=k+1;}return out;
}

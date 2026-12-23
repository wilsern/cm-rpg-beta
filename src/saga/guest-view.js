// Presentation only: the host snapshot remains the sole gameplay authority.
import {HEROES} from './chapters.js';
import {isBlocked} from './realm-map.js';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function move(s,p,dx,dy){const q={x:p.x,y:p.y};if(!isBlocked(s,q.x+dx,q.y,18,true))q.x+=dx;if(!isBlocked(s,q.x,q.y+dy,18,true))q.y+=dy;return q;}
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function position(s,old,target,dt){if(!old||gap(old,target)>160||isBlocked(s,old.x,old.y,18,true))return {x:target.x,y:target.y};const f=1-Math.exp(-dt*13);return move(s,old,(target.x-old.x)*f,(target.y-old.y)*f);}
export function createGuestView(){let own=null,other=null,walk=0,lastRun=null,actors=new Map();
 return {reset(){own=other=null;walk=0;lastRun=null;actors.clear();},frame(s,input,dt,age,fresh,run){
  dt=clamp(dt,0,.05);age=clamp(age,0,.2);
  if(!fresh||lastRun!==run||!s.partner||!s.hero.hp){own=other=null;walk=s.hero.walk||0;actors.clear();}lastRun=run;
  if(!fresh||!s.partner)return s;
  const h=s.hero,cls=HEROES[h.char],len=Math.hypot(input.x,input.y),div=Math.max(1,len),vx=h.hp&&len>.12?input.x/div*cls.speed:0,vy=h.hp&&len>.12?input.y/div*cls.speed:0;
  const moving=!!(vx||vy),lead=moving&&!h.dash?Math.min(.18,age+.055):0;
  const target=move(s,h,vx*lead,vy*lead),before=own||h;
  // Predict only walking, never a skill, hit, mana change or reward. Bound the visual lead.
  const predicted=own&&moving&&!h.dash?move(s,own,vx*dt,vy*dt):own;
  own=position(s,predicted,target,dt);if(gap(own,h)>90)own={x:h.x,y:h.y};
  other=position(s,other,s.partner,dt);
  const showMove=(moving&&gap(before,own)>.05)||!!h.dash;walk=showMove?Math.max(walk,h.walk||0)+dt:(h.walk||0);
  const hero={...h,...own,walk,move:showMove?1:0};
  if(moving&&!h.motion){hero.aim={x:vx/cls.speed,y:vy/cls.speed};hero.face=vx<-.1?-1:vx>.1?1:h.face;hero.dir=Math.abs(vx)>Math.abs(vy)*1.4?'side':Math.abs(vx/cls.speed)>.3?(vy<0?'back45':'front45'):vy<0?'back':'front';}
  function animated(a){return a.motion?{...a,motion:{...a.motion,elapsed:Math.min(a.motion.duration,a.motion.elapsed+age)}}:a;}
  const next=new Map(),foes=s.foes.map(e=>{const key=e.viewId;if(!e.hp||!Number.isFinite(key))return e;const prev=actors.get(key),f=1-Math.exp(-dt*15),p=!prev||gap(prev,e)>140?{x:e.x,y:e.y}:{x:prev.x+(e.x-prev.x)*f,y:prev.y+(e.y-prev.y)*f};next.set(key,p);return {...e,...p,walk:(e.walk||0)+(e.moving?age:0)};});actors=next;
  return {...s,foes,time:s.time+age,hero:animated(hero),partner:animated({...s.partner,...other,walk:(s.partner.walk||0)+(s.partner.move?age:0)})};
 }};
}

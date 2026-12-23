// Original adventure maps: three curving trails, three distinct camps and a guardian sanctuary.
// Logical world is 3x the original arena in each direction; rendered view stays 1280x720.
export const WORLD_W=3840,WORLD_H=2160,VIEW_W=1280,VIEW_H=720;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const pt=(x,y)=>({x,y});
const spec=[
 // Camp coordinates, safe meeting point, guardian sanctuary, route style
 {c:[[1110,480],[1660,1110],[2300,1690]],hub:[2910,1060],boss:[3450,1020]},
 {c:[[1460,1660],[1840,460],[2530,1110]],hub:[2900,1350],boss:[3440,1460]},
 {c:[[1060,470],[1910,1670],[2590,1080]],hub:[2900,880],boss:[3440,600]},
 {c:[[1470,1710],[1820,490],[2500,1110]],hub:[2910,790],boss:[3450,650]},
 {c:[[1160,540],[1630,1710],[2450,1050]],hub:[2900,1200],boss:[3440,1500]},
 {c:[[1090,1670],[1810,420],[2530,1040]],hub:[2890,850],boss:[3440,590]},
 {c:[[1110,390],[1890,1660],[2540,520]],hub:[2900,1120],boss:[3440,1450]},
 {c:[[1210,1700],[1850,440],[2500,1260]],hub:[3020,1010],boss:[3440,610]},
 {c:[[1180,480],[1740,1650],[2620,480]],hub:[2900,1650],boss:[3440,1080]},
 {c:[[1140,510],[1820,1110],[2440,1690]],hub:[2890,1070],boss:[3440,1070]}
];
export const MAP_NAMES=[
 ['Fern Glade','Lantern Wood','Moss Hollow'],
 ['Dreamcap Village','Moonspore Meadow','Bellwood'],
 ['Reedbank','Echo Crossing','Shellwater'],
 ['Prism Grotto','Glitter Pass','Crystal Vault'],
 ['Cinder Pines','Ember Basin','Sunstone Ridge'],
 ['Snowberry Wood','Icewind Pass','Warmstone Vale'],
 ['Rune Court','Sunken Archive','Pillar Garden'],
 ['Starseed Grove','Cloud Bridge','Moonspire'],
 ['Twilight Gate','Hedge Court','Dream Lanterns'],
 ['Sunrise Glade','Heartwood','Dawn Sanctuary']
];
// Chapter 8: islands in the sky. Only islands and moonlight bridges can be walked on; the open sky is solid, so nobody
// can fall. Star lifts are shortcuts: step on one and you are at its twin. Every island is also reached by a bridge.
const SKY={
 islands:[{x:300,y:1080,rx:232,ry:188},{x:800,y:1100,rx:186,ry:140},{x:1210,y:1700,rx:415,ry:300},{x:1500,y:1040,rx:236,ry:176},{x:1850,y:440,rx:415,ry:300},{x:2500,y:1260,rx:405,ry:308},{x:3020,y:1010,rx:186,ry:146},{x:3440,y:610,rx:370,ry:370},
  {x:960,y:360,rx:205,ry:150},{x:2070,y:1830,rx:212,ry:150}],
 bridges:[[300,1080,800,1100],[800,1100,1500,1040],[800,1100,1210,1700],[1210,1700,1500,1040],[1500,1040,1850,440],[1500,1040,2500,1260],[1850,440,2500,1260],[2500,1260,3020,1010],[3020,1010,3440,610],[960,360,1850,440],[2070,1830,2500,1260]].map(([ax,ay,bx,by])=>({a:{x:ax,y:ay},b:{x:bx,y:by},half:78})),
 lifts:[[{x:300,y:958},{x:868,y:352}],[{x:1492,y:1762},{x:1978,y:1838}]],
 blocks:[[960,1600,96,60,0],[1450,1560,88,56,1],[1600,330,96,60,1],[2098,330,88,56,0],[2640,1050,92,58,1],[2700,1420,92,58,0]]
};
// Chapter 10: the Heart Tree stands behind the second camp. The nine rescued guardians sleep beside the camps (three each)
// and later cheer around the king's meadow. They are pictures only: nobody bumps into them.
export const HEART_TREE={x:1820,y:775};
export const friendSpots=m=>m.camps.flatMap((c,k)=>[[-238,-172],[238,-172],[-238,196]].map(([x,y],j)=>({chapter:k*3+j,camp:k,x:c.x+x,y:c.y+y})));
export const cheerSpot=(m,k)=>{const a=Math.PI*(-.84+k*.21);return {x:m.boss.x+Math.cos(a)*322,y:m.boss.y+Math.sin(a)*382};};
// Chapter 9: a garden maze. Clearings and lanes can be walked on; the hedges are solid. A hedge door opens for good when
// its camp is finished: only a shortcut, every place can also be reached without it.
const lane=(...p)=>p.slice(1).map((b,i)=>({a:pt(...p[i]),b:pt(...b),half:78}));
const MAZE={
 islands:[{x:300,y:1080,rx:225,ry:175},{x:1180,y:480,rx:400,ry:290},{x:1740,y:1650,rx:400,ry:290},{x:2620,y:480,rx:400,ry:290},{x:2900,y:1650,rx:190,ry:150},{x:3440,y:1080,rx:370,ry:370},
  // Quiet gardens at the ends of side lanes.
  {x:300,y:440,rx:178,ry:140},{x:300,y:1720,rx:178,ry:140},{x:1740,y:810,rx:128,ry:104},{x:3400,y:440,rx:190,ry:130}],
 bridges:[...lane([300,1080],[620,1080],[620,480],[1180,480]),...lane([1180,480],[1180,1080],[900,1080],[900,1650],[1740,1650]),...lane([1740,1650],[2330,1650],[2330,1080],[2040,1080],[2040,480],[2620,480]),
  ...lane([2620,480],[2620,1080],[2900,1080],[2900,1650],[3440,1650],[3440,1080]),...lane([1180,1080],[1740,1080],[2040,1080]),
  ...lane([300,1080],[300,440]),...lane([300,1080],[300,1720]),...lane([1740,1080],[1740,810]),...lane([2620,480],[3400,440]),
  ...lane([620,1080],[620,1650],[900,1650]),...lane([1740,1080],[1740,1650]),...lane([2330,1650],[2330,1940],[2900,1940],[2900,1650])],
 doors:[{x:620,y:1330,w:164,h:36,camp:0},{x:1740,y:1236,w:164,h:36,camp:1},{x:2330,y:1812,w:164,h:36,camp:2}],
 blocks:[[948,372,82,52,0],[1420,600,82,52,1],[1512,1532,82,52,1],[1972,1766,82,52,0],[2392,596,82,52,0],[2850,352,82,52,1],[300,420,150,84,2],[300,1716,96,60,3],[1740,796,64,44,4],[3410,420,118,62,5]]
};
export const doorOpen=(s,d)=>(s.expedition?.camps?.[d.camp]?.done||0)>=5;
function pointSeg(x,y,a,b){const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy,t=l?clamp(((x-a.x)*dx+(y-a.y)*dy)/l,0,1):0;return Math.hypot(x-a.x-t*dx,y-a.y-t*dy);}
export function realmMap(index){
 const cfg=spec[index],spawn=pt(300,1080),fork=pt(650,1080),hub=pt(...cfg.hub),boss=pt(...cfg.boss),camps=cfg.c.map((p,i)=>({...pt(...p),id:i,name:MAP_NAMES[index][i]}));
 if(index===7)return {width:WORLD_W,height:WORLD_H,spawn,camps,hub,boss,arenaRadius:370,blocks:SKY.blocks,paths:SKY.bridges.map(v=>[v.a,v.b]),springs:[{...spawn,id:0},{...hub,id:1}],channel:null,islands:SKY.islands,bridges:SKY.bridges,lifts:SKY.lifts};
 if(index===8)return {width:WORLD_W,height:WORLD_H,spawn,camps,hub,boss,arenaRadius:370,blocks:MAZE.blocks,paths:MAZE.bridges.map(v=>[v.a,v.b]),springs:[{...spawn,id:0},{...hub,id:1}],channel:null,islands:MAZE.islands,bridges:MAZE.bridges,doors:MAZE.doors};
 // Curved routes to/from each camp, with a connector lane in the middle.
 const paths=camps.map((c,i)=>[spawn,fork,pt(Math.max(825,c.x-400),c.y),pt(c.x-180,c.y),c,pt(Math.min(2740,c.x+350),c.y),pt(2710,(c.y+hub.y)/2),hub,boss]);
 const link=index===6?2420:2210;   // Chapter 7: keep this road off the deep canal
 paths.push([camps[0],pt(1600,camps[0].y),pt(1600,camps[1].y),camps[1]], [camps[1],pt(link,camps[1].y),pt(link,camps[2].y),camps[2]]);
 const springs=[{...spawn,id:0},{...hub,id:1}];
 const blocks=[];
 const channel=index===2?{x:2150,width:148,crossings:[470,1080,1670],gap:240}:index===4?{x:2030,width:122,crossings:[540,1050,1710],gap:250}:index===6?{x:2190,width:180,crossings:[520,1120,1660],gap:280}:null;
 const clear=(x,y,w,h)=> {
  const r=Math.hypot(w,h)/2;
  if(channel&&Math.abs(x-channel.x)<channel.width/2+r+100)return false;
  if([...camps,spawn,hub,boss].some(a=>Math.hypot(a.x-x,a.y-y)<r+(a===boss?455:285)))return false;
  if(paths.some(path=>path.slice(1).some((b,i)=>pointSeg(x,y,path[i],b)<r+120)))return false;
  if(blocks.some(([bx,by,bw,bh])=>Math.abs(x-bx)<(w+bw)/2+28&&Math.abs(y-by)<(h+bh)/2+28))return false;
  return true;
 };
 // Terrain blocks live between trails, not on them, so each marked route is navigable.
 // Seeded, chapter-specific placement means every map looks and plays differently.
 let seed=(index+1)*5197;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let k=0;k<390&&blocks.length<44;k++){const x=200+rand()*3440,y=190+rand()*1780,w=78+rand()*170,h=58+rand()*110;if(clear(x,y,w,h))blocks.push([Math.round(x),Math.round(y),Math.round(w),Math.round(h),k%3]);}
 if(index===9){blocks.push([HEART_TREE.x,HEART_TREE.y,250,104,'tree']);}
 // The river and ember stream are solid except on the three broad crossings.
 return {width:WORLD_W,height:WORLD_H,spawn,camps,hub,boss,arenaRadius:370,blocks,paths,springs,channel};
}
// Is this spot on an island or a bridge? A negative margin keeps feet away from the edge.
export function onSky(m,x,y,margin=0){
 return m.islands.some(a=>((x-a.x)/(a.rx+margin))**2+((y-a.y)/(a.ry+margin))**2<1)||m.bridges.some(v=>pointSeg(x,y,v.a,v.b)<v.half+margin);
}
export function cameraFor(hero){
 return {x:clamp(hero.x-VIEW_W/2,0,WORLD_W-VIEW_W),y:clamp(hero.y-VIEW_H/2,0,WORLD_H-VIEW_H)};
}
export function nextObjective(s){
 if(s.phase==='boss'&&s.boss.shielded&&s.boss.sun)return s.boss.sun;
 if(s.phase==='boss'&&s.boss.shielded&&s.index===8)return s.map.boss;
 if(s.phase==='boss'&&s.boss.shielded)return s.boss.prisms?.find(a=>!a.lit)||s.boss.echo||s.foes.filter(e=>(e.moonGuard||e.frostGuard)&&e.hp>0).sort((a,b)=>distance(a,s.hero)-distance(b,s.hero))[0]||s.boss;
 if(s.phase==='approach'||s.phase==='boss')return s.boss;
 const current=s.expedition?.camps?.[s.expedition.active];if(current&&current.done<5){const rune=current.runes.find(a=>!a.taken);if(rune)return rune;const foe=current.foes.find(e=>e.hp>0);if(foe)return foe;return current;}
 const pending=s.stones.filter(a=>!a.taken);
 return pending.sort((a,b)=>distance(a,s.hero)-distance(b,s.hero))[0]||s.boss;
}
export function isBlocked(s,x,y,r=18,hero=false){
 const m=s.map;
 if(x<65+r||x>m.width-65-r||y<100+r||y>m.height-95-r)return true;
 if(m.channel&&Math.abs(x-m.channel.x)<m.channel.width/2+r&&!m.channel.crossings.some(v=>Math.abs(y-v)<m.channel.gap/2-r))return true;
 if(m.islands&&!onSky(m,x,y,-r))return true;
 if(m.doors?.some(d=>!doorOpen(s,d)&&Math.abs(x-d.x)<d.w/2+r&&Math.abs(y-d.y)<d.h/2+r))return true;
 if(hero&&s.phase==='explore'&&Math.hypot(x-m.boss.x,y-m.boss.y)<m.arenaRadius-30)return true;
 return m.blocks.some(([bx,by,bw,bh])=>Math.abs(x-bx)<bw/2+r&&Math.abs(y-by)<bh/2+r);
}

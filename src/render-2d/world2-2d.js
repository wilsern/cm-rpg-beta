// World 2's lightweight 2D map renderer. It deliberately uses a cached painted ground
// and the existing hero sprites so tablet performance stays predictable.
import { activePet, petEvolution } from '../systems/cards.js';
import { G, P } from '../app/game-state.js';
import { W2W, W2H, W2_PLACES, W2_PATHS, W2_SPIRIT_LEAVES, PET_VILLAGE, PET_STATIONS } from '../world/world2-map.js';
import { drawHero, label, ell, circ } from './canvas-renderer.js';
import { world2Doors } from '../world/world2-mission.js';
import { getLang } from '../i18n/index.js';

const PLACE_NAMES = {
  entrance:{en:'Forest Entrance',ms:'Pintu Masuk Hutan',zh:'森林入口'},
  village:{en:'Fairy Village',ms:'Kampung Pari-pari',zh:'精灵村'},
  mushroom:{en:'Mushroom Grove',ms:'Rumpun Cendawan',zh:'蘑菇树林'},
  lake:{en:'Whispering Lake',ms:'Tasik Berbisik',zh:'低语湖'},
  crystal:{en:'Crystal Tree Hollow',ms:'Lurah Pokok Kristal',zh:'水晶树谷'},
  ruins:{en:'Ancient Tree Ruins',ms:'Runtuhan Pokok Purba',zh:'古树遗迹'},
  canopy:{en:'Moonlit Canopy',ms:'Kanopi Cahaya Bulan',zh:'月光树冠'},
  heart:{en:'Heart Tree',ms:'Pokok Hati',zh:'心之古树'}
};

let ground = null;
function makeGround() {
  if (ground) return ground;
  const cv = document.createElement('canvas'); cv.width = W2W; cv.height = W2H;
  const c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, W2W, W2H);
  g.addColorStop(0, '#183b2b'); g.addColorStop(.48, '#315c35'); g.addColorStop(1, '#142d25');
  c.fillStyle = g; c.fillRect(0, 0, W2W, W2H);
  // Fern clearings and mossy ground.
  for (let i = 0; i < 1800; i++) {
    const x = (i * 7919 % W2W), y = (i * 3571 % W2H), r = 18 + (i * 13 % 58);
    c.globalAlpha = .12 + (i % 5) * .035;
    c.fillStyle = ['#6f9b4d','#8ab85a','#244b35','#b1c978'][i % 4];
    c.beginPath(); c.ellipse(x, y, r, r * .55, (i % 9) * .2, 0, Math.PI * 2); c.fill();
  }
  c.globalAlpha = 1; c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [w, col] of [[82,'#594c35'],[62,'#8b7650'],[42,'#b39a65']]) {
    c.strokeStyle = col; c.lineWidth = w;
    for (const path of W2_PATHS) { c.beginPath(); path.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.stroke(); }
  }
  // Soft luminous pools around the named clearings.
  for (const [i,p] of W2_PLACES.entries()) {
    const rg = c.createRadialGradient(p.x,p.y,10,p.x,p.y,p.r);
    rg.addColorStop(0, i===7?'rgba(190,120,255,.25)':'rgba(180,230,145,.22)');
    rg.addColorStop(1,'rgba(180,230,145,0)');
    c.fillStyle=rg; c.fillRect(p.x-p.r,p.y-p.r,p.r*2,p.r*2);
  }
  // Tree silhouettes around the outer edges, leaving the paths readable.
  for (let i=0;i<360;i++) {
    const x=(i*1543+97)%W2W, y=(i*2687+211)%W2H;
    const nearPath=W2_PATHS.some(path=>path.some((p,j)=>j&&Math.hypot(x-p[0],y-p[1])<95));
    if(nearPath) continue;
    const r=18+(i*17%28);
    c.fillStyle='rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x+7,y+8,r*1.1,r*.55,0,0,7); c.fill();
    c.fillStyle=['#163c29','#205035','#2c653c','#3d7545'][i%4];
    c.beginPath(); c.arc(x,y-r*.35,r,0,7); c.fill();
    c.fillStyle='rgba(180,225,130,.16)'; c.beginPath(); c.arc(x-r*.25,y-r*.55,r*.45,0,7); c.fill();
  }
  ground=cv; return ground;
}

export function drawWorld2(ctx,cw,ch,dpr,scale) {
  const vw=cw/scale, vh=ch/scale, p=P();
  G.camX=Math.max(0,Math.min(W2W-vw,G.hero.x-vw/2));
  G.camY=Math.max(0,Math.min(W2H-vh,G.hero.y-vh/2));
  ctx.setTransform(dpr,0,0,dpr,0,0); ctx.fillStyle='#07140f'; ctx.fillRect(0,0,cw,ch);
  ctx.setTransform(dpr*scale,0,0,dpr*scale,-G.camX*dpr*scale,-G.camY*dpr*scale);
  const groundImage=makeGround(),sx=G.camX,sy=G.camY,sw=Math.min(vw,W2W-sx),sh=Math.min(vh,W2H-sy);
  if(sw>0&&sh>0)ctx.drawImage(groundImage,sx,sy,sw,sh,sx,sy,sw,sh);
  const visible=(x,y,pad=150)=>x>=sx-pad&&x<=sx+vw+pad&&y>=sy-pad&&y<=sy+vh+pad;
  const lang=getLang();
  for(const place of W2_PLACES) {
    if(!visible(place.x,place.y,place.r+100))continue;
    const done=world2PlaceDone(p,place.stage);
    const col=done?'#b9edaa':'#fff0b4';
    ell(ctx,place.x,place.y+8,place.r*.22,place.r*.08,'rgba(0,0,0,.25)');
    ctx.strokeStyle='rgba(215,255,190,.35)';ctx.lineWidth=5;ctx.beginPath();ctx.arc(place.x,place.y,Math.min(52,place.r*.28),0,7);ctx.stroke();
    label(ctx,PLACE_NAMES[place.id]?.[lang]||place.name,place.x,place.y-place.r*.25,col,20);
  }
  if((p.w2?.stage||0)>=PET_VILLAGE.stage){
    label(ctx,PET_VILLAGE.name[lang]||PET_VILLAGE.name.en,PET_VILLAGE.x,PET_VILLAGE.y,'#fff0b4',24);
    for(const st of PET_STATIONS){
      if(!visible(st.x,st.y))continue;
      ell(ctx,st.x,st.y+10,48,26,'#b7c78a');
      ctx.fillStyle='#f2d9a2';ctx.fillRect(st.x-24,st.y-38,48,42);
      ctx.fillStyle='#b87583';ctx.beginPath();ctx.moveTo(st.x-32,st.y-38);ctx.lineTo(st.x,st.y-66);ctx.lineTo(st.x+32,st.y-38);ctx.closePath();ctx.fill();
      label(ctx,st.emoji,st.x,st.y-12,'#fff',24);
      label(ctx,st.name[lang]||st.name.en,st.x,st.y+40,'#fff0b4',15);
    }
  }
  for(const door of world2Doors(p,W2_PLACES)) {
    const {x,y,room}=door;if(!visible(x,y))continue;
    ctx.save();
    ctx.fillStyle='#283b43'; ctx.strokeStyle='#ffdd87'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(x,y,22,0,Math.PI*2); ctx.fill(); ctx.stroke();
    label(ctx,'★',x,y+6,'#ffdd87',21);
    label(ctx,room.name[lang]||room.name.en,x,y+46,'#fff0b4',15);
    ctx.restore();
  }
  for(const leaf of W2_SPIRIT_LEAVES) {
    if(!visible(leaf.x,leaf.y))continue;
    const claimed=p.w2?.leaves?.includes(leaf.id);
    if(!claimed){ctx.save();ctx.translate(leaf.x,leaf.y-18+Math.sin(G.T*3)*5);ctx.rotate(Math.sin(G.T*2)*.25);ctx.fillStyle='#a8f27a';ctx.beginPath();ctx.ellipse(0,0,12,22,-.5,0,7);ctx.fill();ctx.strokeStyle='#e8ffc0';ctx.lineWidth=2;ctx.stroke();ctx.restore();}
  }
  if(G.playing) {
    const h=G.hero;
    const companion=activePet(p);
    if(companion){
      const x=h.x-(h.face||1)*48,y=h.y+12;
      ell(ctx,x,y+5,18,7,'rgba(0,0,0,.25)');
      label(ctx,companion.species.emoji,x,y-15+Math.sin(G.T*4)*4,'#fff',24+petEvolution(companion.pet)*4);
      label(ctx,companion.pet.name||companion.species.name[lang]||companion.species.name.en,x,y+23,'#e9ffcb',13);
    }
    drawHero(ctx,h.x,h.y-(h.jz||0),p,h.walk,h.face,1,h.dir||'front');
    label(ctx,p.name,h.x,h.y-110,'#fff0c0',16);
  }
  const pt=G.partner&&G.partner.p&&G.partner.a==='world2'&&performance.now()-G.partner.at<3000?G.partner:null;
  if(pt&&visible(pt.rx,pt.ry)){drawHero(ctx,pt.rx,pt.ry,{char:pt.ch,color:pt.c,eq:{}},pt.walk||0,pt.f||1,1,pt.d||'front');label(ctx,pt.n,pt.rx,pt.ry-110,'#c9e9ff',15);}
  for(const f of G.fx){if(!visible(f.x,f.y))continue;ctx.globalAlpha=Math.max(0,1-f.t/1.4);label(ctx,f.txt,f.x,f.y-f.t*40,f.c,20);}
  ctx.globalAlpha=1;ctx.setTransform(dpr,0,0,dpr,0,0);
  const vg=ctx.createRadialGradient(cw/2,ch/2,Math.min(cw,ch)*.35,cw/2,ch/2,Math.max(cw,ch)*.75);
  vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.42)');ctx.fillStyle=vg;ctx.fillRect(0,0,cw,ch);
}
function world2PlaceDone(p,index){return (p.w2?.stage||0)>index;}
export const world2GroundCanvas=makeGround;

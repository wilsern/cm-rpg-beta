// Chapter-local currency never touches the existing forest/island inventory.
export const POTIONS=Object.freeze({red:{price:10,amount:50,stat:'hp',max:'maxHp'},blue:{price:12,amount:40,stat:'mp',max:'maxMp'}});
const int=(v,max)=>Number.isInteger(v)?Math.max(0,Math.min(max,v)):0;
export function cleanWallet(v){return v&&typeof v==='object'?{gold:int(v.gold,9999),red:int(v.red,99),blue:int(v.blue,99),xp:int(v.xp,9999)}:{gold:0,red:2,blue:1,xp:0};}
export const levelOf=w=>Math.min(5,1+Math.floor(w.xp/80));
export function upgrade(h){const level=levelOf(h.wallet),delta=level-(h.level||1);if(delta>0){h.maxHp+=delta*10;h.maxMp+=delta*8;h.hp=Math.min(h.maxHp,h.hp+10*delta);h.mp=Math.min(h.maxMp,h.mp+8*delta);}h.level=level;}
export function earn(h,gold,xp){if(!h.wallet)return;h.wallet.gold=Math.min(9999,h.wallet.gold+gold);h.wallet.xp=Math.min(9999,h.wallet.xp+xp);upgrade(h);}
// The five travelling merchants stand beside the supply posts, not at the centre of a camp.
export const MERCHANT_RANGE=125;
export function merchants(s){return [s.map.spawn,s.map.hub,...s.map.camps].map((a,id)=>({id,x:a.x+68,y:a.y-75}));}
export function merchantNear(s,h=s.hero){return h.hp>0&&['explore','approach'].includes(s.phase)&&merchants(s).some(a=>Math.hypot(a.x-h.x,a.y-h.y)<MERCHANT_RANGE);}
export function buyPotion(s,kind,h=s.hero){const a=Object.hasOwn(POTIONS,kind)?POTIONS[kind]:null,w=h.wallet;if(!a||!w||!merchantNear(s,h)||h.hp<=0||w.gold<a.price||w[kind]>=99)return false;w.gold-=a.price;w[kind]++;return true;}
export function usePotion(s,kind,h=s.hero){const a=Object.hasOwn(POTIONS,kind)?POTIONS[kind]:null,w=h.wallet;if(!a||!w||!['explore','approach','boss'].includes(s.phase)||h.hp<=0||!w[kind]||h.potionCd>0||h[a.stat]>=h[a.max])return false;w[kind]--;h[a.stat]=Math.min(h[a.max],h[a.stat]+a.amount);h.potionCd=3;return true;}

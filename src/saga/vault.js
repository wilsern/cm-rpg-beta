// Friendship Vault. Only the host may execute an offer. Both balances are
// committed together by the caller before a successful transfer is published.
export const OFFERS=Object.freeze({
 gold:{give:'gold',count:5},
 red:{give:'red',count:1},
 blue:{give:'blue',count:1},
 swap:{give:'red',count:1,take:'blue',takeCount:1}
});
const near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)<180;
export function vaultReady(s){return !!(s.partner&&s.hero.hp>0&&s.partner.hp>0&&['explore','approach'].includes(s.phase)&&[s.map.spawn,s.map.hub,...s.map.camps].some(a=>near(a,s.hero)&&near(a,s.partner)));}
function actors(s,from){return from==='host'?[s.hero,s.partner]:[s.partner,s.hero];}
function allowed(a,b,o){return a&&b&&o&&a.wallet[o.give]>=o.count&&b.wallet[o.give]+o.count<=(o.give==='gold'?9999:99)&&(!o.take||(b.wallet[o.take]>=o.takeCount&&a.wallet[o.take]+o.takeCount<=99));}
export function offerVault(s,from,kind,now){if(!['host','guest'].includes(from)||!Object.hasOwn(OFFERS,kind)||!vaultReady(s)||s.vault?.offer)return false;const [a,b]=actors(s,from);if(!allowed(a,b,OFFERS[kind]))return false;s.vault={offer:{id:'v-'+(++s.vaultSeq|| (s.vaultSeq=1)),from,kind,until:now+20000},notice:'pending'};return true;}
export function tickVault(s,now){if(s.vault?.offer&&(!vaultReady(s)||now>=s.vault.offer.until))s.vault={offer:null,notice:'cancelled'};}
export function respondVault(s,from,id,accept,now,commit){tickVault(s,now);const q=s.vault?.offer;if(!q||q.id!==id||q.from===from||!['host','guest'].includes(from))return false;if(!accept){s.vault={offer:null,notice:'cancelled'};return true;}
 const [a,b]=actors(s,q.from),o=OFFERS[q.kind];if(!allowed(a,b,o)){s.vault={offer:null,notice:'cancelled'};return false;}
 const oldA={...a.wallet},oldB={...b.wallet};a.wallet[o.give]-=o.count;b.wallet[o.give]+=o.count;if(o.take){b.wallet[o.take]-=o.takeCount;a.wallet[o.take]+=o.takeCount;}
 // One localStorage commit on the authoritative tablet; roll back fully on failure.
 if(!commit()){a.wallet=oldA;b.wallet=oldB;s.vault={offer:null,notice:'failed'};return false;}
 s.vault={offer:null,notice:'complete'};return true;
}

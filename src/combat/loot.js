// Items, rarities and equipment, from V1. Items now also store their base index (b) so names show in any language.
import { P } from '../app/game-state.js';
import { pick } from '../app/util.js';
import { t, ta, getLang } from '../i18n/index.js';
import { SLOTK } from '../characters/character-data.js';
import { save } from '../systems/save-manager.js';
import zh from '../i18n/zh.js';

export const RAR_COLORS = ['#e8e4da', '#6f8cff', '#f2d040', '#d8a040'];
const BASE_COUNT = { weapon: 5, helm: 3, armor: 3, shield: 3 };

export function makeItem(lvl, minR = 0) {
  const s = pick(SLOTK), x = Math.random();
  const r = Math.max(minR, x < .55 ? 0 : x < .85 ? 1 : x < .97 ? 2 : 3), p = 1 + r + Math.floor(lvl / 3);
  const b = Math.floor(Math.random() * BASE_COUNT[s]);
  const it = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), s, r, p, b, price: 2 + p * 2 + r * 2 };
  it.name = itemName(it, 'zh');
  return it;
}

// Name in the current interface language; itemName(it, 'zh') gives the Chinese name stored in saves (V1 compatible).
export const LEGENDARY_NAMES = {
 luna:{en:'Celestial Sword',ms:'Pedang Langit',zh:'天星圣剑'},
 mimi:{en:'Moonlight Bow',ms:'Busur Cahaya Bulan',zh:'月光神弓'},
 coco:{en:'Starlight Staff',ms:'Tongkat Cahaya Bintang',zh:'星光法杖'}
};
export function makeLegendaryWeapon(player){
 const it=makeItem(Math.min(25,Math.max(15,player.lvl||1)),3);
 it.s='weapon';it.b=0;it.legend=Object.hasOwn(LEGENDARY_NAMES,player.char)?player.char:'luna';
 it.name=itemName(it,'zh');return it;
}
export function itemName(it, lang) {
  if(it.s==='weapon'&&it.r===3&&Object.hasOwn(LEGENDARY_NAMES,it.legend)){
    const names=LEGENDARY_NAMES[it.legend];return (names[lang||getLang()]||names.en)+((it.lv|0)>1?' +'+(it.lv|0):'');
  }
  const up = it.s === 'weapon' && (it.lv | 0) > 1 ? ' +' + (it.lv | 0) : '';   // M4 weapon level
  if (lang === 'zh') return (zh['rar.pre'][it.r] || '') + (zh['item.' + it.s]?.[it.b] || '');
  return baseName(it) + up;
}
function baseName(it) {
  if (getLang() === 'zh') return (zh['rar.pre'][it.r] || '') + (zh['item.' + it.s]?.[it.b] || '');
  const base = Number.isInteger(it.b) ? ta('item.' + it.s)[it.b] : undefined;
  if (base === undefined) return it.name || '';
  return t('item.format', { pre: ta('rar.pre')[it.r] || '', base }).replace(/\s+/g, ' ').trim();
}
export const rarName = r => ta('rar.name')[r] || '';
export const slotName = s => t('slot.' + s);
export const kindName = it => t('item.kind', { rar: rarName(it.r), slot: slotName(it.s) });
export const statTxt = it => it.s === 'weapon' ? t('stat.atk', { p: it.p + Math.max(0, (it.lv | 0) - 1) }) : t('stat.def', { p: it.p });

export function icon(it, sz) {
  const C = RAR_COLORS[it.r], D = {
    weapon: `<rect x="14" y="3" width="4.5" height="19" rx="1" fill="${C}"/><rect x="9" y="21" width="14" height="3.5" rx="1" fill="#6a4a2a"/><rect x="14.5" y="24" width="3.5" height="6" fill="#4a3018"/>`,
    helm: `<path d="M6 21a10 10 0 0 1 20 0v4H6z" fill="${C}"/><rect x="15" y="5" width="2" height="6" fill="${C}"/><rect x="8" y="20" width="16" height="2" fill="#0006"/>`,
    armor: `<path d="M9 5l4-2h6l4 2 5 6-4 3v14H8V14l-4-3z" fill="${C}"/><path d="M16 5v23" stroke="#0005"/>`,
    shield: `<path d="M16 3l11 4v8c0 8-5 12-11 15C10 27 5 23 5 15V7z" fill="${C}"/><path d="M16 7v19M9 14h14" stroke="#0005" stroke-width="2"/>`
  };
  if(it.s==='weapon'&&it.r===3&&it.legend==='mimi')D.weapon='<path d="M8 3 Q32 16 8 29 L8 3 M5 16 H27 M23 12 L27 16 L23 20" fill="none" stroke="#e9c66c" stroke-width="2.5"/>';
  if(it.s==='weapon'&&it.r===3&&it.legend==='coco')D.weapon='<path d="M16 11 V30" stroke="#e9c66c" stroke-width="3"/><path d="M16 2 L19 8 L26 9 L21 14 L22 21 L16 17 L10 21 L11 14 L6 9 L13 8Z" fill="#c9a1ff" stroke="#e9c66c"/>';
  return `<svg width="${sz}" height="${sz}" viewBox="0 0 32 32" stroke="#000" stroke-width="1.2" aria-hidden="true">${D[it.s]}</svg>`;
}

export function equip(id) {
  const p = P(), i = p.bag.findIndex(x => x.id === id); if (i < 0) return false;
  const it = p.bag.splice(i, 1)[0], old = p.eq[it.s]; if (old) p.bag.push(old); p.eq[it.s] = it; save(); return true;
}

import { cleanSanctuary, adoptPet, petBattleEffect, claimTwinLegendary, earnTreat } from '../../src/systems/cards.js';
import { cleanPose as cleanWorld2Pose } from '../../src/net/protocol.js';
// M2 rules that need no second tablet: message cleaning, family codes, bedtime times, notices, save fields.
import { test, ok, eq } from '../harness.js';
import { clean, validCode, normCode, newFamilyCode, versionsMatch, PROTO, hostId, guestId } from '../../src/net/protocol.js';
import { bedState, cleanBed, isSchoolDay } from '../../src/systems/bedtime-rules.js';
import { cleanNotices, NOTICE_MAX } from '../../src/systems/notices.js';
import { serverOpts } from '../../src/net/peer-manager.js';
import { Retry } from '../../src/net/reconnect.js';
import { host, hostBegin } from '../../src/net/host-authority.js';
import { fix } from '../../src/systems/migrate-v1.js';
import { V1_SAMPLE } from './migrate.test.js';
import { BUILD } from '../../src/app/build.js';
import { complete as paradiseComplete } from '../../src/world/mission.js';
import { world2Access, world2Unlocked, world2State, world2Objective, claimSpiritLeaf, advanceWorld2, cleanWorld2, world2RoomOpen, visitWorld2Room, world2SideQuestAvailable, claimWorld2SideQuest } from '../../src/world/world2-mission.js';
import { newPlayer } from '../../src/characters/character-data.js';
import { G } from '../../src/app/game-state.js';
import { setArea, arrival } from '../../src/world/areas.js';
import { W2W, W2H, W2_ARRIVE } from '../../src/world/world2-map.js';
import { W, H, setWorldSize, FW, FH } from '../../src/world/map.js';

test('protocol: unknown or malformed messages are dropped', () => {
  eq(clean(null), null); eq(clean({ t: 'nope' }), null); eq(clean({ t: 'hit', e: 'x' }), null);
  eq(clean({ t: 'hit', e: 'a b', id: 'm1', d: 2 }), null, 'ids with spaces refused');
  eq(clean({ t: 'reward', r: 'r1', i: { id: '<img>' } }), null);
});
test('protocol: values are clamped and text is cut', () => {
  const h = clean({ t: 'hit', e: 'g-1', id: 'm1', d: 999, c: 1 }); eq([h.d, h.c], [72, true], 'specials can hit up to 72');
  const p = clean({ t: 'pose', h: { x: -50, y: 1e9, n: 'x'.repeat(50), c: 'red', ch: 'dragon', l: 500, d: 'up' } }).h;
  eq([p.x >= 0, p.n.length, p.c, p.ch, p.l, p.d], [true, 12, '#888888', 'luna', 99, 'front']);
  const s = clean({ t: 'snap', m: [['m1', 'slime', 10, 10, 1, 3, 3, 0], ['m2', 'dragon', 1, 1, 1, 1, 1, 0], 'junk'] });
  eq(s.m.map(m => m.id), ['m1']);
  eq(clean({ t: 'bed', a: 1, ms: 0, end: 5, wk: '06:30' }).wk, '06:30'); eq(clean({ t: 'bed', a: 1, wk: '<x>' }).wk, '');
});
test('protocol: family codes avoid look-alike characters and make valid peer ids', () => {
  for (let i = 0; i < 50; i++) { const c = newFamilyCode(); ok(validCode(c), c); ok(!/[01OIL]/.test(c), c); }
  eq(normCode(' ab-cd efgh '), 'ABCDEFGH'); ok(!validCode('ABCDEFG')); ok(!validCode('ABCDEFG0'));
  ok(/^[a-z0-9-]+$/.test(hostId('ABCDEFGH'))); ok(guestId('ABCDEFGH') !== guestId('ABCDEFGH'), 'guest ids differ per try');
});
test('protocol: different versions refuse to connect', () => {
  ok(versionsMatch({ p: PROTO, v: '2.0.0-m2' }, '2.0.0-m2'));
  ok(!versionsMatch({ p: PROTO, v: '2.0.0-m1.2' }, '2.0.0-m2'));
  ok(!versionsMatch({ p: PROTO + 1, v: '2.0.0-m2' }, '2.0.0-m2'));
});
test('host session: same-family restart preserves reward sequence and dedupe IDs; new family resets', () => {
  hostBegin('ABCDEFGH'); const sid = host.sid;
  host.n = 7; host.log.push({ t: 'reward', n: 7, r: sid + '-7' }); host.eidSet.add('guest-42'); host.eids.push('guest-42');
  hostBegin('ABCDEFGH');
  eq([host.sid, host.n, host.log.length, host.eidSet.has('guest-42')], [sid, 7, 1, true]);
  hostBegin('ZXCVBNMQ');
  eq([host.sid === sid, host.n, host.log.length, host.eidSet.size], [false, 0, 0, 0]);
});
test('protocol: island rock-clear request is accepted, unknown island actions are dropped', () => {
  eq(clean({ t: 'isl', a: 'rock-clear' }).a, 'rock-clear');
  eq(clean({ t: 'isl', a: 'erase-world' }), null);
});
import { WORLD2_STORY, world2Room, world2Chapter, world2Text } from '../../src/world/world2-story.js';

test('World 2: normal unlock remains per player, beta can enter directly', () => {
  const a = newPlayer('A', '#e0453a', 'luna'), b = newPlayer('B', '#4388d8', 'mimi');
  a.isl.claimed = ['arrive','elder','frag1','frag2','frag3','cave','guardian'];
  eq(world2Access(a), false, 'normal release requires the Elder and home objective');
  eq(world2Unlocked(a), BUILD.betaDirectWorld2 === true);
  a.isl.claimed.push('home');
  eq(world2Unlocked(a), true); eq(world2Access(b), false, 'second player stays locked in normal release');
  eq(world2Unlocked(b), BUILD.betaDirectWorld2 === true);
  eq(world2Objective(a), 'entrance'); eq(world2Objective(b), 'entrance');
  ok(claimSpiritLeaf(a, 'leaf1')); eq(claimSpiritLeaf(b, 'leaf1'), BUILD.betaDirectWorld2 === true);
  eq(advanceWorld2(a, 'entrance'), [10,10]);
  eq(advanceWorld2(a, 'fairy'), [20,15]);
  eq(advanceWorld2(a, 'leaf1'), [30,20]);
  eq(world2State(a).leaves, ['leaf1']);
});
test('World 2 beta: direct access preserves actual progress and saved area', () => {
  const p = newPlayer('A', '#e0453a', 'luna'), b = newPlayer('B', '#4388d8', 'mimi');
  ok(!paradiseComplete(p)); eq(world2Access(p, true), true); eq(world2Access(null, true), false);
  eq(world2Objective(p), 'entrance');
  eq(advanceWorld2(p, 'fairy'), null, 'must start at the entrance');
  if (BUILD.betaDirectWorld2 === true) {
    ok(world2RoomOpen(p, 'ranger-hut')); ok(!world2RoomOpen(p, 'spore-cave'));
    eq(advanceWorld2(p, 'entrance'), [10,10]); eq(advanceWorld2(p, 'entrance'), null);
    p.area = 'world2';
    const restored = fix({ver:2, players:[p,b], settings:{}});
    eq(restored.players[0].area, 'world2'); eq(world2Objective(restored.players[0]), 'fairy');
    eq(world2Objective(restored.players[1]), 'entrance');
    ok(!paradiseComplete(restored.players[0]), 'no fake Island progress');
    eq(restored.settings.world2RunAway, false, 'Run Away stays disabled by default');
  } else eq(advanceWorld2(p, 'entrance'), null);
});
test('World 2 area: gated area selection changes world bounds and arrival safely', () => {
  const oldStore = G.store, oldArea = G.area;
  const p = newPlayer('A', '#e0453a', 'luna');
  G.store = { players:[p], cur:0 };
  try {
    eq(setArea('world2'), BUILD.betaDirectWorld2 === true ? 'world2' : 'forest', 'fresh player can enter only in beta');
    p.isl.claimed = ['arrive','elder','frag1','frag2','frag3','cave','guardian','home'];
    eq(setArea('world2'), 'world2');
    eq([W,H], [W2W,W2H]);
    eq(arrival('world2'), W2_ARRIVE);
    eq(setArea('forest'), 'forest');
    eq([W,H], [FW,FH]);
  } finally {
    G.store = oldStore; G.area = oldArea;
    setWorldSize(FW,FH);
  }
});
test('World 2 rooms and side quests: locked areas stay closed and visits/rewards are one-time', () => {
  const p = newPlayer('A', '#e0453a', 'luna');
  p.isl.claimed = ['arrive','elder','frag1','frag2','frag3','cave','guardian','home'];
  ok(world2RoomOpen(p, 'ranger-hut'));
  ok(!world2RoomOpen(p, 'spore-cave'));
  ok(visitWorld2Room(p, 'ranger-hut')); ok(!visitWorld2Room(p, 'ranger-hut'));
  ok(!world2SideQuestAvailable(p, 'side-mushroom'));
  for (const id of ['entrance','fairy']) ok(advanceWorld2(p,id));
  ok(world2RoomOpen(p, 'spore-cave'));
  ok(world2SideQuestAvailable(p, 'side-mushroom'));
  ok(claimWorld2SideQuest(p, 'side-mushroom'));
  ok(!claimWorld2SideQuest(p, 'side-mushroom'));
});
test('World 2 story: eight chapters, 24 rooms and all three languages', () => {
  eq(WORLD2_STORY.chapters.length, 8);
  eq(WORLD2_STORY.rooms.length, 24);
  eq(WORLD2_STORY.sideQuests.length, 6);
  for (const lang of ['en','ms','zh']) {
    ok(world2Text(WORLD2_STORY.title, lang).length > 0, 'title ' + lang);
    ok(world2Text(WORLD2_STORY.premise, lang).length > 20, 'premise ' + lang);
    for (const ch of WORLD2_STORY.chapters) {
      ok(world2Text(ch.title, lang).length > 0, 'chapter title ' + ch.id + ' ' + lang);
      ok(world2Text(ch.goal, lang).length > 0, 'chapter goal ' + ch.id + ' ' + lang);
      ok(world2Text(ch.dialogue, lang).length > 0, 'chapter dialogue ' + ch.id + ' ' + lang);
    }
    for (const room of WORLD2_STORY.rooms) ok(world2Text(room.name, lang).length > 0, 'room ' + room.id + ' ' + lang);
  }
  eq(world2Room('heart-chamber').place, 'heart');
  eq(world2Chapter('shadow-king').id, 'shadow-king');
});
test('World 2: save repair removes invalid leaves and recalculates sequential stage', () => {
  const s = cleanWorld2({ claimed:['entrance','fairy','shadow-king','not-a-stage'], leaves:['leaf1','bad','leaf1'], sideQuests:['side-mushroom','<script>'], bossDefeated:false });
  eq([s.stage,s.claimed,s.leaves,s.sideQuests,s.bossDefeated], [2,['entrance','fairy'],['leaf1'],['side-mushroom'],false]);
});
test('reconnect: 5 tries, 3 seconds apart', () => {
  const r = new Retry(); eq(r.gap, 3000); let n = 0; while (r.next()) n++; eq(n, 5);
});
test('connection server: empty means the PeerJS cloud; custom addresses parse', () => {
  eq(serverOpts(null), {}); eq(serverOpts('localhost:9000/'), { host: 'localhost', port: 9000, path: '/', secure: false });
  eq(serverOpts('https://peer.example.com/myapp'), { host: 'peer.example.com', port: 443, path: '/myapp', secure: true });
});

const B = cleanBed({});   // 21:00 school nights, 21:30 weekend nights, wake 06:30, weekend Sat+Sun
const at = (d, h, m = 0) => new Date(2026, 11, d, h, m);   // December 2026: 16 = Wed, 18 = Fri, 19 = Sat, 20 = Sun
test('bedtime: school nights and weekend nights use their own times', () => {
  ok(isSchoolDay(at(17, 9), 'sat-sun') && !isSchoolDay(at(19, 9), 'sat-sun'));
  ok(!isSchoolDay(at(18, 9), 'fri-sat') && isSchoolDay(at(20, 9), 'fri-sat'));
  eq(bedState(B, 0, at(16, 20, 59)).active, false, 'Wed 20:59');
  eq(bedState(B, 0, at(16, 21, 0)).active, true, 'Wed 21:00 (school tomorrow)');
  eq(bedState(B, 0, at(18, 21, 15)).active, false, 'Fri 21:15 (no school tomorrow)');
  eq(bedState(B, 0, at(18, 21, 30)).active, true, 'Fri 21:30');
  eq(bedState(B, 0, at(20, 21, 0)).active, true, 'Sun 21:00 (school on Monday)');
});
test('bedtime: lasts past midnight until the wake time', () => {
  eq(bedState(B, 0, at(17, 0, 16)).active, true); eq(bedState(B, 0, at(17, 6, 29)).active, true);
  const st = bedState(B, 0, at(17, 6, 30)); eq(st.active, false); eq(new Date(st.start).getHours(), 21);
});
test('bedtime: 5-minute warning window and countdown', () => {
  const st = bedState(B, 0, at(16, 20, 55)); eq(Math.round(st.ms / 60000), 5);
});
test('bedtime: parent extra time and "no bedtime tonight" end by themselves', () => {
  const tonight = bedState(B, 0, at(16, 21, 5));
  const plus = +at(16, 21, 20);
  eq(bedState(B, plus, at(16, 21, 10)).active, false); eq(bedState(B, plus, at(16, 21, 20)).active, true);
  eq(bedState(B, tonight.endAt, at(16, 23, 0)).active, false, 'skipped tonight');
  eq(bedState(B, tonight.endAt, at(17, 21, 0)).active, true, 'back the next night');
  eq(bedState({ ...B, on: false }, 0, at(16, 22)).active, false);
});
test('bedtime: unknown settings fall back to defaults', () => {
  eq(cleanBed({ school: '25:00', wake: '03:00', days: 'x', on: 0 }), { on: false, school: '21:00', weekend: '21:30', wake: '06:30', warn: true, days: 'sat-sun' });
});
test('notices: at most 10 kept, values cut, unknown keys dropped', () => {
  const many = Array.from({ length: 14 }, (_, i) => ({ id: 'n' + i, at: i, k: 'notice.level', a: { name: '<b>x</b>'.repeat(20), n: i } }));
  const c = cleanNotices([{ k: 'pp.title' }, ...many]);
  eq(c.length, NOTICE_MAX); ok(c.every(n => n.k === 'notice.level' && n.a.name.length <= 40));
});
test('save: M2 settings get safe defaults and bad values are reset', () => {
  const s = fix(structuredClone(V1_SAMPLE));
  eq([s.settings.family, s.settings.netRole, s.settings.bed.on, s.settings.notify, s.notices, s.seen, s.netSeen], [null, 'solo', true, false, [], [], null]);
  const d = structuredClone(V1_SAMPLE); d.ver = 2;
  Object.assign(d.settings, { family: 'abc', netRole: 'boss', peer: 'bad host!', bedExtra: -5 });
  d.seen = ['s1-1', 5, 's1-2']; d.netSeen = { sid: 's1', n: 2 };
  const t = fix(d);
  eq([t.settings.family, t.settings.netRole, t.settings.peer, t.settings.bedExtra, t.seen, t.netSeen], [null, 'solo', null, 0, ['s1-1', 's1-2'], { sid: 's1', n: 2 }]);
});

test('World 2 escape requires an explicit parent opt-in', () => {
  const d = structuredClone(V1_SAMPLE);
  eq(fix(d).settings.world2RunAway, false);
  for (const value of [true, false, 'true', 1, null]) {
    const copy = structuredClone(V1_SAMPLE);
    copy.ver = 2;
    copy.settings.world2RunAway = value;
    eq(fix(copy).settings.world2RunAway, value === true);
  }
});

test('World 2 pose preserves map edges without expanding island bounds',()=>{
 eq(cleanWorld2Pose({x:2600,y:1800,a:'world2'}).a,'world2');
 eq(cleanWorld2Pose({x:2600,y:1800,a:'world2'}).x,2600);
 eq(cleanWorld2Pose({x:2600,y:1800,a:'island'}).x,2400);
 eq(cleanWorld2Pose({x:1,y:1,guardian:6}).guardian,null);
});
test('Pet effects require positive correct-answer count and valid species',()=>{
 const p={w2:{stage:5},sanctuary:cleanSanctuary(null)};
 ok(adoptPet(p,'flame'));
 eq(petBattleEffect(p,0,false).trigger,false);
 eq(petBattleEffect(p,3,false).damage,3);
 eq(earnTreat(p,'__proto__'),false);
});
test('Legendary vault protects full bags and prevents duplicate rewards',()=>{
 const p={w2:{stage:2},gold:0,bag:Array(12).fill({}),sanctuary:cleanSanctuary(null)};
 ok(adoptPet(p,'leaf'));p.sanctuary.guardianClaimed=true;
 const item={s:'weapon',r:3};
 eq(claimTwinLegendary(p,item),false);eq(p.gold,0);
 p.bag.pop();ok(claimTwinLegendary(p,item));eq(p.gold,100);
 eq(claimTwinLegendary(p,item),false);
});

import { makeLegendaryWeapon, itemName } from '../../src/combat/loot.js';
import { legendaryEquipped, legendarySpecialDamage } from '../../src/characters/classes.js';

test('Guardian wire fields reject invalid health, shields and battle identifiers',()=>{
 const h=cleanWorld2Pose({x:1,y:1,a:'world2',guardianId:'g-test',guardian:5,guardianHP:0,guardianLife:1,guardianShield:2,guardianPet:'leaf'});
 eq([h.guardianId,h.guardian,h.guardianHP,h.guardianLife,h.guardianShield,h.guardianPet],['g-test',5,0,1,2,'leaf']);
 const bad=cleanWorld2Pose({x:1,y:1,guardianId:'<bad>',guardian:6,guardianHP:-1,guardianLife:0,guardianShield:3,guardianPet:'unknown'});
 eq([bad.guardianId,bad.guardian,bad.guardianHP,bad.guardianLife,bad.guardianShield,bad.guardianPet],[null,null,null,null,null,null]);
});
test('Legendary weapon names, class matching and special damage',()=>{
 for(const [char,name] of [['luna','Celestial Sword'],['mimi','Moonlight Bow'],['coco','Starlight Staff']]){
  const p=newPlayer('Hero','#ffffff',char),w=makeLegendaryWeapon(p);
  eq([w.s,w.r,w.legend,itemName(w,'en')],['weapon',3,char,name]);
  p.eq.weapon=w;ok(legendaryEquipped(p));
  eq(legendarySpecialDamage(p,20,{armed:true,firstDone:true}),70);
  eq(legendarySpecialDamage(p,20,{armed:false,firstDone:true}),20);
  p.char=char==='luna'?'mimi':'luna';eq(legendaryEquipped(p),false);
  eq(legendarySpecialDamage(p,20,{armed:true,firstDone:true}),60);
 }
});
test('Legendary identity survives save migration',()=>{
 const d=structuredClone(V1_SAMPLE);d.players[0].bag=[makeLegendaryWeapon({char:'coco',lvl:15})];
 const p=fix(d).players[0];eq(p.bag[0].legend,'coco');eq(itemName(p.bag[0],'en'),'Starlight Staff');
});

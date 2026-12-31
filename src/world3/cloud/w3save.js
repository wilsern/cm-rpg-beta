// The World 3 part of one child's save: `player.w3`. Rules only: no network, no storage.
// The game keeps a save as one value, so whatever is changed in one player object is written completely or not at all.
// Every function takes a player and returns a new one; the caller writes it in one commit (see src/port.js).
//
//   child   the child this hero is linked to            got    the numbers of the parent's gifts this save contains
//   learn   what was learned, per idea and edition      inbox  gifts that have arrived and wait to be opened
//   ledger  stars confirmed by the cloud                own    pets, costumes, gear: item -> the reasons it is owned for
//   wait    stars earned here, not confirmed yet        log    answers and finished missions the cloud has not read yet
//   story   finished missions and chapters
import { mergeLearn, RULES } from '../learn/mastery.js';
import { chapterReward } from '../earn/rewards.js'; import { isReading } from '../../reading/earn.js';

const UUID = /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/, REF = /^w\d{2}(\.c\d{2}(\.m\d{2})?)?$/, GOLD_MAX = 999999, SEND = 100;
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), arr = v => (Array.isArray(v) ? v : []);
const count = v => (Number.isSafeInteger(v) && v > 0 ? v : 0);

// ---- gift numbers, kept as ranges: [[1,5],[7,9]] stays small for ever, so no receipt is ever thrown away
export const has = (got, no) => got.some(([a, b]) => no >= a && no <= b);
export function add(got, no) { const out = []; for (const [a, b] of [...got, [no, no]].sort((x, y) => x[0] - y[0])) { const last = out.at(-1); if (last && a <= last[1] + 1) last[1] = Math.max(last[1], b); else out.push([a, b]); } return out; }
const cleanRanges = v => arr(v).filter(r => Array.isArray(r) && r.length === 2 && count(r[0]) && r[1] >= r[0] && r[1] < 1e6).slice(0, 300).reduce((g, [a, b]) => { const x = add(g, a); return a === b ? x : mergeRange(x, a, b); }, []);
function mergeRange(got, a, b) { const out = []; for (const [x, y] of [...got, [a, b]].sort((p, q) => p[0] - q[0])) { const last = out.at(-1); if (last && x <= last[1] + 1) last[1] = Math.max(last[1], y); else out.push([x, y]); } return out; }

const entry = e => Array.isArray(e) && typeof e[0] === 'string' && Number.isSafeInteger(e[1]) && e[1] !== 0;
const byName = (a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
const cleanEntries = v => [...new Map(arr(v).filter(entry).map(e => [e[0], [e[0], e[1]]])).values()].sort(byName);
const cleanGift = g => (g && count(g.no) && typeof g.item === 'string' && typeof g.kind === 'string' && count(g.qty) ? { no: g.no, item: g.item, kind: g.kind, qty: g.qty, note: String(g.note ?? '').slice(0, 80), at: count(g.at) } : null);
const cleanPart = l => ({ id: UUID.test(l?.id) ? l.id : null, child: UUID.test(l?.child) ? l.child : null, n: count(l?.n), items: arr(l?.items).filter(i => i && count(i.n) && (i.t === 'a' || i.t === 's')) });

// Any save in, a complete and valid World 3 part out.
export function cleanW3(raw) {
  const w = obj(raw), log = obj(w.log), own = {}, done = {};
  for (const [item, why] of Object.entries(obj(w.own))) { const list = [...new Set(arr(why).filter(x => typeof x === 'string'))].sort(); if (list.length) own[item] = list; }
  for (const ref of arr(w.story?.done)) if (REF.test(ref)) done[ref] = 1;
  return { ...w, child: UUID.test(w.child) ? w.child : null, learn: obj(w.learn), ledger: cleanEntries(w.ledger), wait: cleanEntries(w.wait), got: cleanRanges(w.got), inbox: arr(w.inbox).map(cleanGift).filter(Boolean), own,
    log: { id: cleanPart(log).id, n: count(log.n), items: cleanPart(log).items, old: arr(log.old).map(cleanPart).filter(p => p.id && p.items.length) }, story: { ...obj(w.story), done: Object.keys(done).sort() }, rounds: [0, 1, 2, 3].includes(w.rounds) ? w.rounds : 3 };
}
const edit = (player, change) => { const w3 = cleanW3(player.w3), next = { ...player, w3 }; change(next, w3); return next; };

// ---- presents: the present and its number always go into the save together
const giftReason = no => 'gift:' + no;
const own = (w3, item, why) => { w3.own = { ...w3.own, [item]: [...new Set([...(w3.own[item] ?? []), why])].sort() }; };
function put(p, w3, g) {
  if (has(w3.got, g.no)) return false;
  w3.got = add(w3.got, g.no); w3.inbox = w3.inbox.filter(x => x.no !== g.no);
  if (g.kind === 'gold') p.gold = Math.min(GOLD_MAX, count(p.gold) + g.qty);
  else if (g.kind === 'potion') p.potions = count(p.potions) + g.qty;
  else if (g.kind !== 'stars') own(w3, g.item, giftReason(g.no));                        // stars are added by the cloud, in the star list
  return true;
}
// The child opens a gift. A second tap, or opening it again after a crash, changes nothing.
export function openGift(player, no) { let opened = null; const next = edit(player, (p, w3) => { const g = w3.inbox.find(x => x.no === no); if (g && put(p, w3, g)) opened = g; }); return { player: next, opened }; }

// ---- stars
export const starsOf = w3 => ({ sure: w3.ledger.reduce((n, e) => n + e[1], 0), waiting: w3.wait.reduce((n, e) => n + e[1], 0) });
export function earn(player, source, amount) { return edit(player, (p, w3) => { if (amount > 0 && ![...w3.ledger, ...w3.wait].some(e => e[0] === source)) w3.wait = [...w3.wait, [source, amount]].sort(byName); }); }
export const owns = (w3, item) => (w3.own[item]?.length ?? 0) > 0;

// ---- the log: what the cloud needs as proof. It is kept without a cloud too, so a family can connect later and lose nothing.
export function note(player, item, newId) {
  return edit(player, (p, w3) => { if (!w3.log.id) w3.log = { ...w3.log, id: newId(), n: 0, items: [] }; const n = w3.log.n + 1; w3.log = { ...w3.log, n, items: [...w3.log.items, { n, ...item }] }; if (w3.log.items.length > 400) w3.log = { ...w3.log, items: compact(w3.log.items) }; });
}
export const answerItem = (question, edition, given, at, right, revision = false) => ({ t: 'a', q: question.id, e: edition, g: question.type === 'order' ? given.join('-') : String(given), ...(revision ? { k: 'r' } : {}), at, ok: right, idea: question.concept });
export const storyItem = (ref, at) => ({ t: 's', r: ref, at });
// Long without internet: older answers are reduced to what proves something: the two right answers in a row for each idea,
// right answers of revision, and everything about the story. The newest hundred stay as they are.
export function compact(items, keep = 100) {
  const old = items.slice(0, -keep), need = new Set(), last = {}, run = {}, proven = new Set();
  for (const i of old) {
    if (i.t === 's') { need.add(i.n); continue; }
    const lesson = String(i.q).replace(/\.q\d+$/, ''), idea = [lesson, i.idea, i.e].join(); if (i.k === 'r') { if (i.ok) need.add(i.n); continue; }
    if (!i.ok) run[idea] = []; else if (!proven.has(idea)) { const r = run[idea] ??= []; if (last[lesson] !== i.q) r.push(i.n); if (r.length >= RULES.need) { proven.add(idea); for (const n of r) need.add(n); } }
    last[lesson] = i.q;
  }
  return [...old.filter(i => need.has(i.n)), ...items.slice(-keep)];
}
const strip = ({ ok, idea, ...i }) => i;                                                  // the cloud decides for itself what was right
// Every piece of the log that still has something to send, oldest first, with the child it belongs to.
const unsent = w3 => [...w3.log.old, { id: w3.log.id, child: w3.child, n: w3.log.n, items: w3.log.items }].filter(o => o.id && o.items.length);
const renumber = (w3, items, newId) => { w3.log = { ...w3.log, id: newId(), n: items.length, items: items.map((i, k) => ({ ...i, n: k + 1 })) }; };
const halfRunsAgain = learn => Object.fromEntries(Object.entries(learn).map(([l, r]) => [l, r?.ideas ? { ...r, ideas: Object.fromEntries(Object.entries(r.ideas).map(([k, o]) => [k, o?.done ? o : { ...o, run: 0 }])) } : r]));

// A save that was copied, restored or set back must not go on counting in the old log: numbers would be used twice. Work the
// cloud has not read yet stays in the old part; half-finished runs start again (one right answer at most).
export function startNewLog(player, newId) { return edit(player, (p, w3) => { w3.log = { id: newId(), n: 0, items: [], old: unsent(w3) }; w3.learn = halfRunsAgain(w3.learn); }); }

// The reading record (`read`) does not travel yet (release R6). When a child moves to another tablet it is put on a shelf here, under her number,
// and is there again when she comes back. Reading stars that the cloud has not taken yet lie there too (`owed`).
// ---- one visit to the cloud
export function visitHero(player, slot) {
  const w3 = cleanW3(player.w3), part = unsent(w3).find(o => o.child);
  return { slot, child: w3.child, got: w3.got, entries: w3.ledger.length, ...(w3.full ? { full: true } : {}), log: part ? { id: part.id, child: part.child, items: part.items.slice(0, SEND).map(strip) } : null };
}

// Applies the cloud's answer for one hero. The answer may be repeated or arrive while the child has opened a gift in the
// meantime: everything is compared with the save as it is now. `more` asks for another visit at once.
export function applyVisit(player, ans, newId) {
  let more = false; const tell = [];
  const next = edit(player, (p, w3) => {
    if (ans.log && Number.isSafeInteger(ans.n)) {
      if (w3.log.id === ans.log && ans.n > w3.log.n) { renumber(w3, w3.log.items, newId); w3.learn = halfRunsAgain(w3.learn); w3.full = true; more = true; }   // the cloud knows more than this save: it was set back
      else { const rest = o => (o.id === ans.log ? { ...o, items: o.items.filter(i => i.n > ans.n) } : o); w3.log = { ...rest(w3.log), old: w3.log.old.map(rest).filter(o => o.items.length) }; }
    }
    if (ans.problem === 'log') { if (w3.log.id === ans.log) renumber(w3, w3.log.items, newId); else w3.log = { ...w3.log, old: w3.log.old.map(o => (o.id === ans.log ? { ...o, id: newId(), n: o.items.length, items: o.items.map((i, k) => ({ ...i, n: k + 1 })) } : o)) }; more = true; }
    else if (ans.problem === 'foreign') w3.log = { ...w3.log, old: w3.log.old.filter(o => o.id !== ans.log) };   // a child of another family account
    else if (ans.problem) tell.push(ans.problem); else if (unsent(w3).some(o => o.child)) more = true;
    if (ans.state === 'link' && !w3.child) { w3.child = ans.child; if (!w3.read && obj(w3.shelf)[ans.child]) { const { owed, ...read } = w3.shelf[ans.child]; w3.read = read; w3.wait = cleanEntries([...w3.wait, ...cleanEntries(owed)]); w3.shelf = Object.fromEntries(Object.entries(w3.shelf).filter(([c]) => c !== ans.child)); } w3.log = { ...w3.log, old: w3.log.old.map(o => (o.child ? o : { ...o, child: ans.child })) }; w3.full = true; more = true; }   // what was learned before the link counts too
    if (ans.state === 'release' && w3.child) {                                            // this child plays on another tablet now, and World 3 goes with it
      for (const g of arr(ans.release).map(cleanGift).filter(Boolean)) if (has(w3.got, g.no)) { if (g.kind === 'gold') p.gold = Math.max(0, count(p.gold) - g.qty); if (g.kind === 'potion') p.potions = Math.max(0, count(p.potions) - g.qty); }
      const old = unsent(w3), empty = cleanW3(null); const owed = w3.wait.filter(e => isReading(e[0])), shelf = w3.read ? { ...obj(w3.shelf), [w3.child]: { ...w3.read, ...(owed.length ? { owed } : {}) } } : w3.shelf; p.w3 = { ...empty, log: { ...empty.log, old }, ...(shelf ? { shelf } : {}) }; more = true; tell.push('released'); return;
    }
    if (ans.state !== 'linked' || ans.child !== w3.child) return;
    for (const g of arr(ans.again).map(cleanGift).filter(Boolean)) if (put(p, w3, g)) tell.push('again');
    const before = new Set(w3.inbox.map(g => g.no)); w3.inbox = arr(ans.gifts).map(cleanGift).filter(g => g && !has(w3.got, g.no)); if (w3.inbox.some(g => !before.has(g.no))) tell.push('gift');
    if (ans.ledger) { w3.ledger = cleanEntries(ans.ledger); const sure = new Set(w3.ledger.map(e => e[0])); w3.wait = w3.wait.filter(e => !sure.has(e[0])); for (const [src] of w3.ledger) if (src.startsWith('buy:')) own(w3, src.slice(4), 'buy'); delete w3.full; }
    if (ans.understood) { const cloud = {}; for (const [lesson, idea, e, at] of ans.understood) cloud[lesson] = mergeLearn({ [lesson]: cloud[lesson] ?? { ideas: {}, seen: [] } }, { [lesson]: { ideas: { [idea]: { e, run: RULES.need, ok: 0, miss: 0, missRun: 0, done: true, at } }, seen: [] } })[lesson]; w3.learn = mergeLearn(w3.learn, cloud); }
    if (ans.finished) { w3.story = { ...w3.story, done: [...new Set([...w3.story.done, ...ans.finished.filter(r => REF.test(r))])].sort() }; for (const r of w3.story.done) for (const item of chapterReward(r)) own(w3, item, 'story'); }
    if ([0, 1, 2, 3].includes(ans.rounds)) w3.rounds = ans.rounds; w3.open = arr(ans.waiting); w3.label = String(ans.label ?? '').slice(0, 12);
  });
  return { player: next, more, tell };
}

// ---- backups. Names, the parent's PIN, bedtime and the family code never leave the tablet.
export const backupBody = store => JSON.stringify({ v: 1, players: store.players.map(({ name, ...p }) => p) });
// Puts a backup in place of what is on the tablet. Kept from the tablet: names, settings, and work the cloud has not read
// yet. What has been learned since is added by the next visit, and so is every gift opened since: the save then carries only
// the numbers of the backup, so the cloud sends exactly what is missing.
export function restore(store, body, order, newId) {
  const b = JSON.parse(body); if (b?.v !== 1 || !Array.isArray(b.players) || b.players.length !== store.players.length) throw new Error('not a backup');
  const players = b.players.map((old, i) => {
    const now = store.players[i], w = cleanW3(old.w3), cur = cleanW3(now.w3), same = !!w.child && w.child === cur.child, parts = new Map();
    for (const o of [...unsent(w), ...unsent(cur).filter(x => x.child)]) { const m = parts.get(o.id), items = new Map([...(m?.items ?? []), ...o.items].map(x => [x.n, x])); parts.set(o.id, { ...o, items: [...items.values()].sort((x, y) => x.n - y.n) }); }
    const wait = same ? cleanEntries([...w.wait, ...cur.wait]) : w.wait, learn = same ? mergeLearn(w.learn, cur.learn) : w.learn, story = same ? { ...w.story, done: [...new Set([...w.story.done, ...cur.story.done])].sort() } : w.story;
    return { ...old, name: now.name, w3: { ...w, learn: halfRunsAgain(learn), wait, story, inbox: [], full: true, restored: order, log: { id: newId(), n: 0, items: [], old: [...parts.values()] } } };
  });
  return { ...store, players };
}

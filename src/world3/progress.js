// What happens to a child's record when a question is answered, a revision round is finished or a mission is done.
// Rules only. Every function takes the player and returns a new one; the caller writes it in one commit, so an answer, its
// proof and its reward are saved together or not at all.
import { cleanRecord, applyAnswer, lessonDone, editionOf, chapterState, missing } from './learn/mastery.js';
import { cleanW3, note, answerItem, storyItem, earn, owns } from './cloud/w3save.js';
import { STARS, GOLD, chapterReward, kindOf, revisionStep } from './earn/rewards.js';

const paid = (w3, source) => [...w3.ledger, ...w3.wait].some(e => e[0] === source);
// Gold and stars for one reason, once for ever.
function pay(player, source, stars, gold) { if (paid(cleanW3(player.w3), source)) return { player, gold: 0, stars: 0 }; const p = earn(player, source, stars); return { player: { ...p, gold: (p.gold | 0) + gold }, gold, stars }; }
const total = list => list.reduce((o, x) => ({ player: x.player, gold: o.gold + x.gold, stars: o.stars + x.stars }));
const payAll = (player, reasons) => { let last = { player, gold: 0, stars: 0 }; const all = []; for (const [s, st, g] of reasons) { last = pay(last.player, s, st, g); all.push(last); } return all.length ? total(all) : last; };

export function answer(player, lesson, questionId, given, now, newId) {
  const w3 = cleanW3(player.w3), q = lesson.questions.find(x => x.id === questionId), r = applyAnswer(lesson, cleanRecord(lesson, w3.learn[lesson.id]), questionId, given, now); if (r.error) return { player, ...r };
  let p = note({ ...player, w3: { ...w3, learn: { ...w3.learn, [lesson.id]: r.record } } }, answerItem(q, editionOf(lesson, q.concept), given, now, r.right), newId), reward = { gold: 0, stars: 0 };
  if (r.mastered) { const x = payAll(p, [['lesson:' + lesson.id, STARS.lesson, GOLD.lesson], ['mastery:' + lesson.id, STARS.mastery, GOLD.mastery]]); p = x.player; reward = x; }
  return { ...r, player: p, reward: { gold: reward.gold, stars: reward.stars } };
}
// Learn & Earn: only lessons that are already mastered, and never needed for the story.
export function revise(player, lesson, questionId, given, now, newId) {
  const w3 = cleanW3(player.w3), rec = cleanRecord(lesson, w3.learn[lesson.id]), q = lesson.questions.find(x => x.id === questionId); if (!q || !lessonDone(lesson, rec)) return { player, error: 'not learned yet' };
  const r = applyAnswer(lesson, rec, questionId, given, now), step = revisionStep(w3.today, questionId, r.right, now, w3.rounds);
  let p = note({ ...player, w3: { ...w3, today: step.today, learn: { ...w3.learn, [lesson.id]: r.record } } }, answerItem(q, editionOf(lesson, q.concept), given, now, r.right, true), newId); const x = payAll(p, step.pay.map(s => [s, STARS.revise, GOLD.revise]));
  return { ...r, player: x.player, reward: { gold: x.gold, stars: x.stars }, left: step.left, inRound: step.today.right.length % 5 };
}
// Rewards with a name of their own, from the Reading Academy (reading/earn.js): [[name, stars, gold]]. Each one is paid once for ever; `names` says which were new.
export function reward(player, reasons) { const w3 = cleanW3(player.w3), fresh = reasons.filter(([s], i) => !paid(w3, s) && reasons.findIndex(r => r[0] === s) === i), x = payAll(player, fresh); return { player: x.player, stars: x.stars, gold: x.gold, names: fresh.map(r => r[0]) }; }
// Missions and chapters. The gate is checked here again, not only on the map: nothing can be finished in a closed chapter.
export function finish(player, ref, world, now, newId) {
  const w3 = cleanW3(player.w3), done = new Set(w3.story.done), ch = world.chapters.findIndex(c => ref.startsWith(c.id)), c = world.chapters[ch]; if (!c) return { player, error: 'unknown' };
  const cleared = world.chapters.findIndex(x => !done.has(x.id)), state = chapterState(ch, world.chapters, world.lessons, w3.learn, cleared < 0 ? world.chapters.length : cleared), m = c.missions.map(k => `${c.id}.m${String(k).padStart(2, '0')}`), first = m.find(x => !done.has(x));
  if (state !== 'story' && state !== 'finished') return { player, error: state, missing: missing(c, world.lessons, w3.learn) };
  const extra = c.extra.some(k => ref === `${c.id}.m${String(k).padStart(2, '0')}`); if (!done.has(ref) && (ref === c.id ? !!first : !extra && ref !== first)) return { player, error: 'order' };
  if (done.has(ref)) return { player, reward: { gold: 0, stars: 0 }, items: [], again: true };
  const kind = kindOf(ref), items = kind === 'chapter' ? chapterReward(ref) : []; let next = { ...player, w3: { ...w3, story: { ...w3.story, done: [...done, ref].sort() }, own: { ...w3.own, ...Object.fromEntries(items.map(i => [i, [...new Set([...(w3.own[i] ?? []), 'story'])].sort()])) } } };
  next = note(next, storyItem(ref, now), newId); const reasons = [[`${kind}:${ref}`, STARS[kind], GOLD[kind]]], id = ref.slice(0, 3), all = new Set(next.w3.story.done);
  // the last chapter of a world finishes the world, once
  const whole = kind === 'chapter' && world.chapters.length >= 10 && !all.has(id) && world.chapters.every(q => all.has(q.id)); if (whole) { next = note({ ...next, w3: { ...next.w3, story: { ...next.w3.story, done: [...all, id].sort() } } }, storyItem(id, now), newId); reasons.push([`world:${id}`, STARS.world, GOLD.world]); }
  const x = payAll(next, reasons); return { player: x.player, reward: { gold: x.gold, stars: x.stars }, items, ...(whole ? { world: id } : {}) };
}
// The adventure a child is in the middle of. Every chapter keeps its own, so playing an old chapter again never touches the new one.
// Chapter 1 stays where the first beta put it (story.run); the others are in story.runs.
export const runOf = (w3, id) => (w3.story.run?.id === id ? w3.story.run : w3.story.runs?.[id]?.id === id ? w3.story.runs[id] : null);
export function keepRun(w3, id, run) { const story = { ...w3.story }; if (id === 'w03.c01') { if (run) story.run = run; else delete story.run; } else { const runs = { ...story.runs }; if (run) runs[id] = run; else delete runs[id]; if (Object.keys(runs).length) story.runs = runs; else delete story.runs; } return { ...w3, story }; }
// treasures that help inside World 3: the Wind Boots make a hero faster, the Healing Amulet gives lost hearts back slowly
export const gearOf = w3 => ({ ...(owns(w3, 'wind-boots') ? { fast: true } : {}), ...(owns(w3, 'healing-amulet') ? { heal: true } : {}), ...(owns(w3, 'treasure-detector') ? { find: true } : {}), ...(owns(w3, 'desert-gear') ? { veil: true } : {}), ...(owns(w3, 'lantern') ? { glow: true } : {}) });
export { owns };

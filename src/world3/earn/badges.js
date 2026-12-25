// Badges and achievements. Nothing here is stored or claimed: everything is worked out from what the save proves, so a badge
// can neither be lost nor cheated, and a lesson that changed in the curriculum shows it at once.
//   subject badges   Bronze: first lesson mastered · Silver: half · Gold: all lessons of the subject in World 3
//                    Diamond: Gold, and revision rounds on `DIAMOND_DAYS` different days
import { cleanRecord, lessonDone, chapterLearned } from '../learn/mastery.js';
export const DIAMOND_DAYS = 5, DEEDS = Object.freeze(['first', 'gate', 'brave', 'camel', 'chest', 'chapter', 'bayu', 'batu', 'xiaolu', 'ajing', 'ashou', 'sunny', 'dengdeng', 'beibei', 'shishi', 'yaoyao', 'revise']);
const mastered = (id, lessons, learn) => !!lessons[id] && lessonDone(lessons[id], cleanRecord(lessons[id], learn?.[id]));
export const revisionDays = w3 => new Set([...w3.ledger, ...w3.wait].map(e => /^revise:(\d{4}-\d{2}-\d{2}):/.exec(e[0])?.[1]).filter(Boolean)).size;

// `map`: all planned lessons of World 3 [{ id, subjects }], so a badge does not turn gold only because few lessons exist yet.
export function badge(subject, map, lessons, w3) {
  const all = map.filter(l => l.subjects.includes(subject)).map(l => l.id), have = all.filter(id => mastered(id, lessons, w3.learn)).length, n = all.length, days = revisionDays(w3), half = Math.ceil(n / 2);
  const level = !have ? 0 : have < half ? 1 : have < n ? 2 : days < DIAMOND_DAYS ? 3 : 4, goal = [1, half, n, n, n][level];
  return { subject, level, have, of: n, ready: all.some(id => !!lessons[id]), lessonsLeft: level < 3 ? Math.max(0, goal - have) : 0, daysLeft: level === 3 ? DIAMOND_DAYS - days : 0 };
}
export function deeds(chapter, lessons, w3) {
  const done = new Set(w3.story.done), known = Object.values(lessons).filter(l => mastered(l.id, lessons, w3.learn));
  const is = { first: known.length > 0, gate: chapterLearned(chapter, lessons, w3.learn), brave: known.some(l => Object.values(cleanRecord(l, w3.learn[l.id]).ideas).some(i => i.miss > 0)), camel: done.has(chapter.id + '.m03'), chest: done.has(chapter.id + '.m04'), chapter: done.has(chapter.id), bayu: done.has('w03.c02.m01'), batu: done.has('w03.c02'), xiaolu: done.has('w03.c03'), ajing: done.has('w03.c04'), ashou: done.has('w03.c05'), sunny: done.has('w03.c06'), dengdeng: done.has('w03.c07'), beibei: done.has('w03.c08'), shishi: done.has('w03.c09'), yaoyao: done.has('w03.c10'), revise: revisionDays(w3) >= 3 };
  return DEEDS.map(id => ({ id, done: is[id] }));
}

// What World 3 pays, in one place. Gold stays on the tablet; Knowledge Stars are confirmed by the cloud when a family uses it
// (cloud/migrations/0002, table star_rule, holds the same star amounts; cloud/tests/security.test.mjs compares both).
// Every reward has a reason. A reason is paid once: first try or fifth try, the reward is the same, and mistakes never pay.
export const STARS = Object.freeze({ lesson: 10, mastery: 15, mission: 20, chapter: 30, world: 100, revise: 5 });
// world: once, when all ten chapters are finished (amounts approved by the owner on 25 December 2026).
// Gold: about a third of the package's proposal, so World 1 and 2 prices keep their meaning. Change it here and nowhere else.
export const GOLD = Object.freeze({ lesson: 10, mastery: 15, mission: 12, chapter: 60, world: 300, revise: 5 });
export const REVISION = Object.freeze({ answers: 5, roundsPerDay: 3 });

const CHAPTER_REWARDS = { 'w03.c01': ['compass', 'baby-camel'], 'w03.c02': ['wind-boots', 'desert-fox'], 'w03.c03': ['healing-amulet', 'oasis-spirit'], 'w03.c04': ['sigil-light', 'crystal-dragon'], 'w03.c05': ['treasure-detector'], 'w03.c06': ['sigil-courage', 'desert-gear'], 'w03.c07': ['lantern', 'collar-moon'], 'w03.c08': ['sigil-wisdom', 'starlight-owl'], 'w03.c09': ['golden-key'], 'w03.c10': ['golden-scarab', 'certificate'] };
export const chapterReward = ref => CHAPTER_REWARDS[ref] ?? [];

export const kindOf = ref => (ref.length === 3 ? 'world' : ref.length === 7 ? 'chapter' : ref.includes('.m') ? 'mission' : 'lesson');
// The day in Malaysia, the same as in the cloud, whatever the tablet's time zone says.
export const dayOf = ms => new Date(ms + 8 * 3600e3).toISOString().slice(0, 10);

// Learn & Earn: every five different questions answered right on one day, in lessons already mastered, are one round.
// `today`: { day, right: [question ids], paid: rounds already paid }. Wrong answers cost nothing and pay nothing.
export function revisionStep(today, questionId, right, now, rounds = REVISION.roundsPerDay) {
  const day = dayOf(now), t = today?.day === day ? { day, right: [...today.right], paid: today.paid } : { day, right: [], paid: 0 };
  if (right && !t.right.includes(questionId)) t.right.push(questionId);
  const reached = Math.min(rounds, Math.floor(t.right.length / REVISION.answers)), pay = []; while (t.paid < reached) pay.push(`revise:${day}:${++t.paid}`);
  return { today: t, pay, left: Math.max(0, rounds - t.paid) };
}

// The next revision question: from lessons already mastered, not answered right today, and more often from what was hard
// (an idea with many wrong answers comes up to four times as often). Null when everything has been answered right today.
export function nextRevision(lessons, w3, now, rand = Math.random, last = null) {
  const today = w3.today?.day === dayOf(now) ? new Set(w3.today.right) : new Set(), list = [];
  for (const l of lessons) for (const q of l.questions) { if (today.has(q.id) || q.id === last) continue; const o = w3.learn[l.id]?.ideas?.[q.concept], all = (o?.ok ?? 0) + (o?.miss ?? 0); list.push({ lesson: l, question: q, w: 1 + (all ? 3 * o.miss / all : 0) }); }
  let n = rand() * list.reduce((s, x) => s + x.w, 0); return list.find(x => (n -= x.w) <= 0) ?? list.at(-1) ?? null;
}

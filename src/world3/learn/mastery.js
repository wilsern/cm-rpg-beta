// Learning rules of World 3: which question comes next, when an idea is understood, when a chapter may open.
// Rules only: no drawing, no storage, no network. The game passes data in and saves what comes back.
//
// A lesson has ideas. An idea is understood after `need` right answers in a row on different questions. A wrong answer
// costs nothing: the child sees why, then a worked example, then a new question on the same idea. Nothing is timed.
//
// EDITIONS. Every idea carries the edition it was assessed in: curriculum + number, for example "kp2027.2". The number goes
// up whenever what the child has to know changes (tools/content-lock.mjs refuses a changed lesson with an old number).
// Counters are only ever read together with their edition, and mastery is never stored as a fact of its own: it is worked
// out from the ideas each time. So counters of an earlier edition cannot open anything, and only the idea that changed is
// asked again.
export const RULES = Object.freeze({ need: 2, helpAfter: 3, seenMax: 60, pastMax: 24 });

const LESSON = /^w\d{2}\.c\d{2}\.l\d{2}$/, EDITION = /^kp(\d{4})\.(\d{1,4})$/;
const int = (v, max) => (Number.isInteger(v) ? Math.max(0, Math.min(max, v)) : 0);
const time = v => (Number.isFinite(v) && v >= 0 ? v : null);

export const editionOf = (lesson, idea) => `${lesson.curriculum}.${lesson.editions[idea]}`;
// Newer is greater. Numbers are compared as numbers (10 comes after 9); anything unreadable is older than everything.
export function compareEditions(a, b) {
  const x = EDITION.exec(a ?? ''), y = EDITION.exec(b ?? ''); if (!x || !y) return (x ? 1 : 0) - (y ? 1 : 0);
  return Number(x[1]) - Number(y[1]) || Number(x[2]) - Number(y[2]);
}
export const signature = lesson => lesson.concepts.map(id => `${id}=${editionOf(lesson, id)}`).join('|');

const cleanIdea = (o, e) => ({ e, run: int(o?.run, 99), ok: int(o?.ok, 9999), miss: int(o?.miss, 9999), missRun: int(o?.missRun, 99), done: o?.done === true, at: o?.done === true ? time(o.at) : null });
const known = o => !!o && typeof o === 'object' && EDITION.test(o.e ?? '');

// One child's record for one lesson, read from any save. Whatever does not belong to the current edition of an idea is taken
// out of the counters: older work is kept as a short history for the parent, newer work (from the other tablet, which was
// updated first) waits in `ahead` until this tablet has the new lesson too.
export function cleanRecord(lesson, raw) {
  const r = raw && typeof raw === 'object' ? raw : {}, ideas = {}, ahead = {}, past = new Map();
  const remember = (id, o) => { if (!known(o)) return; const c = cleanIdea(o, o.e), k = id + '@' + o.e; if (c.ok + c.miss || c.done) past.set(k, { i: id, ...(past.has(k) ? betterIdea(past.get(k), c) : c) }); };
  for (const p of Array.isArray(r.past) ? r.past : []) if (p && typeof p.i === 'string') remember(p.i, p);
  for (const id of lesson.concepts) {
    const now = editionOf(lesson, id); let best = null;
    for (const o of [r.ideas?.[id], r.ahead?.[id]]) {
      if (!known(o)) continue; const c = compareEditions(o.e, now);
      if (c === 0) best = best ? betterIdea(best, cleanIdea(o, now)) : cleanIdea(o, now);
      else if (c < 0) remember(id, o); else ahead[id] = ahead[id] ? betterIdea(ahead[id], cleanIdea(o, o.e)) : cleanIdea(o, o.e);
    }
    ideas[id] = best ?? cleanIdea(null, now);
  }
  for (const [id, o] of Object.entries(r.ideas ?? {})) if (!lesson.concepts.includes(id)) remember(id, o);
  const valid = new Set(lesson.questions.map(q => q.id)), seen = (Array.isArray(r.seen) ? r.seen : []).filter(id => valid.has(id)).slice(-RULES.seenMax);
  const history = [...past.values()].sort((a, b) => compareEditions(a.e, b.e) || (a.i < b.i ? -1 : 1)).slice(-RULES.pastMax);
  return { ideas, seen, ...(Object.keys(ahead).length ? { ahead } : {}), ...(history.length ? { past: history } : {}) };
}

export const ideaDone = (lesson, record, id) => { const o = record?.ideas?.[id]; return !!o && o.done === true && o.e === editionOf(lesson, id); };
export const lessonDone = (lesson, record) => lesson.concepts.every(id => ideaDone(lesson, record, id));
export const masteredAt = (lesson, record) => (lessonDone(lesson, record) ? Math.max(0, ...lesson.concepts.map(id => record.ideas[id].at ?? 0)) : null);

// The next question: the first idea not yet understood, a question this child has not seen. When every question of that idea
// has been seen, the one seen longest ago comes back, never the same question twice in a row. Null when the lesson is done.
// hard (Chapter 10, which only repeats): how difficult a question was for this child, 0 to 1. The hard ones come first.
export function nextQuestion(lesson, record, rand = Math.random, hard = null) {
  const most = list => Math.max(0, ...list.map(hard)), open = lesson.concepts.filter(id => !ideaDone(lesson, record, id)); if (!open.length) return null; if (hard) open.sort((a, b) => most(lesson.questions.filter(q => q.concept === b)) - most(lesson.questions.filter(q => q.concept === a)));
  const last = record.seen.at(-1), lastQ = lesson.questions.find(q => q.id === last);
  const idea = lastQ && open.includes(lastQ.concept) ? lastQ.concept : open[0];          // stay on an idea until it is understood
  const pool = lesson.questions.filter(q => q.concept === idea), fresh = pool.filter(q => !record.seen.includes(q.id));
  if (fresh.length && hard) { const top = most(fresh), best = fresh.filter(q => hard(q) >= top); return { question: best[Math.floor(rand() * best.length)], fresh: true }; }
  if (fresh.length) return { question: fresh[Math.floor(rand() * fresh.length)], fresh: true };
  const old = pool.filter(q => q.id !== last).sort((a, b) => record.seen.lastIndexOf(a.id) - record.seen.lastIndexOf(b.id));
  return { question: old[0] ?? pool[0], fresh: false };
}

// How often the idea behind a repeated question (from: 'w03.c04.l02:take') went wrong for this child: 0 never, 1 always.
export function hardness(learn, from) { const [id, idea] = String(from ?? '').split(':'), o = learn?.[id]?.ideas?.[idea], n = int(o?.ok, 9999) + int(o?.miss, 9999); return n ? int(o.miss, 9999) / n : 0; }

export function isRight(question, given) {
  if (question.type === 'order') return Array.isArray(given) && given.length === question.answer.length && given.every((v, i) => v === question.answer[i]);
  return given === question.answer;
}

// Applies one answer and returns the new record (the old one is not changed) and what the screen should do next.
//   teach: show the reason and the worked example first      help: missed several times: go back to the lesson page
// In a lesson that is already mastered (revision) the counters move on, but what was understood stays understood.
export function applyAnswer(lesson, record, questionId, given, now = 0, need = RULES.need) {
  const q = lesson.questions.find(x => x.id === questionId); if (!q) return { record, right: false, error: 'unknown question' };
  const right = isRight(q, given), id = q.concept, e = editionOf(lesson, id), was = lessonDone(lesson, record), old = record.ideas[id]?.e === e ? record.ideas[id] : cleanIdea(null, e);
  const again = record.seen.at(-1) === q.id;                                               // the same question twice in a row is no second proof
  const run = right ? (again ? old.run : Math.min(99, old.run + 1)) : 0, missRun = right ? 0 : Math.min(99, old.missRun + 1), done = old.done || run >= need;
  const next = { ...record, ideas: { ...record.ideas, [id]: { e, run, ok: old.ok + (right ? 1 : 0), miss: old.miss + (right ? 0 : 1), missRun, done, at: old.done ? old.at : done ? now : null } }, seen: [...record.seen, q.id].slice(-RULES.seenMax) };
  return { record: next, right, teach: !right, help: !right && missRun >= RULES.helpAfter, ideaNow: done && !old.done, mastered: !was && lessonDone(lesson, next) };
}

// ---- gates ----
// Only the child's own record counts, read against the lessons this tablet has now. A stored "done", an invitation from the
// twin or a gift cannot change the answer.
export const chapterLearned = (chapter, lessons, learn) => chapter.required.every(id => !!lessons[id] && lessonDone(lessons[id], cleanRecord(lessons[id], learn?.[id])));
// Finishing a story opens the next chapter's lessons; mastering those lessons opens its story.
export function chapterState(index, chapters, lessons, learn, cleared) {
  if (index < cleared) return 'finished';          // free to replay, no lessons asked again, also when a lesson has changed since
  if (index > cleared) return 'closed';            // finish the chapter before it first
  return chapterLearned(chapters[index], lessons, learn) ? 'story' : 'lessons';
}
// What still has to be learned, for the gate and for the message both twins see. `changed` marks ideas that were understood
// in an earlier edition, so the screen can say "this is new" instead of "you have not done this".
export function missing(chapter, lessons, learn) {
  return chapter.required.map(id => { const l = lessons[id], r = cleanRecord(l, learn?.[id]), open = l.concepts.filter(c => !ideaDone(l, r, c)); return { lesson: id, ideas: open, changed: open.filter(c => r.past?.some(p => p.i === c)) }; }).filter(x => x.ideas.length);
}

// ---- joining two copies of one child's record (tablet and cloud, or a restored backup) ----
// Same edition: understood in one copy is understood; otherwise the copy with more work goes on. Different editions: the newer
// one, always. The order of joining does not matter and joining twice changes nothing.
const rank = o => [o.done ? 1 : 0, o.ok + o.miss, o.run, o.ok, o.missRun];
function betterIdea(a, b) {
  const c = compareEditions(a.e, b.e); if (c) return c > 0 ? a : b;
  const x = rank(a), y = rank(b), i = x.findIndex((v, k) => v !== y[k]), top = i < 0 || x[i] > y[i] ? a : b, at = [a, b].filter(o => o.done && o.at !== null).map(o => o.at);
  return { ...top, at: top.done && at.length ? Math.min(...at) : null };
}
const joinPast = (a = [], b = []) => { const m = new Map(); for (const p of [...a, ...b]) { const k = p.i + '@' + p.e, w = m.get(k); m.set(k, { i: p.i, ...cleanIdea(w ? betterIdea(w, p) : p, p.e) }); } return [...m.values()].sort((x, y) => compareEditions(x.e, y.e) || (x.i < y.i ? -1 : 1)); };
export function mergeLearn(a = {}, b = {}) {
  const out = {};
  for (const id of new Set([...Object.keys(a ?? {}), ...Object.keys(b ?? {})])) {
    if (!LESSON.test(id)) continue; const x = a?.[id], y = b?.[id]; if (!x?.ideas || !y?.ideas) { if (x?.ideas || y?.ideas) out[id] = x?.ideas ? x : y; continue; }
    const ideas = {}; for (const k of [...new Set([...Object.keys(x.ideas), ...Object.keys(y.ideas)])].sort()) ideas[k] = x.ideas[k] && y.ideas[k] ? betterIdea(x.ideas[k], y.ideas[k]) : x.ideas[k] ?? y.ideas[k];
    const lost = [x, y].flatMap(r => Object.entries(r.ideas).filter(([k, o]) => compareEditions(o.e, ideas[k].e) < 0 && (o.ok + o.miss || o.done)).map(([k, o]) => ({ i: k, ...o })));
    const past = joinPast(joinPast(x.past, y.past), lost), key = r => [String(r.seen.length).padStart(4, '0'), JSON.stringify(r.seen)].join();
    const ahead = {}; for (const k of [...new Set([...Object.keys(x.ahead ?? {}), ...Object.keys(y.ahead ?? {})])].sort()) ahead[k] = x.ahead?.[k] && y.ahead?.[k] ? betterIdea(x.ahead[k], y.ahead[k]) : x.ahead?.[k] ?? y.ahead?.[k];
    out[id] = { ideas, seen: key(x) >= key(y) ? x.seen : y.seen, ...(Object.keys(ahead).length ? { ahead } : {}), ...(past.length ? { past } : {}) };
  }
  return out;
}

import { test, ok, eq } from '../harness.js';
import { G } from '../../src/app/game-state.js';
import { freshStore } from '../../src/systems/save-manager.js';
import { fix } from '../../src/systems/migrate-v1.js';
import { testAllowed, testOpen, isTest, openChapter, journeyFor, keepTest, endTest } from '../../src/saga/test-play.js';
import { RELEASED_CHAPTERS, claimChapter, saveJourney } from '../../src/saga/chapters.js';
const BETA = { betaDirectWorld2: true }, LIVE = { betaDirectWorld2: false };

test('test switch: off by default, repaired to a plain yes/no, and never active in the live game', () => {
  const st = freshStore(); eq(st.settings.openChapters, false);
  for (const v of [true, 'yes', 1, null]) { const d = structuredClone(st); d.settings.openChapters = v; eq(fix(d).settings.openChapters, v === true); }
  G.store = st; const p = st.players[0]; p.saga = { cleared: 2 };
  ok(!testOpen(BETA)); ok(openChapter(p, 2, BETA)); ok(!openChapter(p, 7, BETA));
  st.settings.openChapters = true;
  ok(testOpen(BETA)); ok(openChapter(p, 7, BETA)); ok(isTest(p, 7, BETA)); ok(!isTest(p, 2, BETA), 'the real next chapter is not a test'); ok(!isTest(p, 1, BETA));
  ok(!openChapter(p, RELEASED_CHAPTERS, BETA), 'unfinished chapters stay closed'); ok(!openChapter(p, -1, BETA)); ok(!openChapter(p, 'x', BETA));
  ok(!testAllowed(LIVE)); ok(!testOpen(LIVE)); ok(!isTest(p, 7, LIVE)); ok(!openChapter(p, 7, LIVE)); ok(openChapter(p, 2, LIVE));
});
test('test switch: a test never reaches the save, the rewards or the real journey', () => {
  const st = G.store = freshStore(), p = st.players[0]; st.settings.openChapters = true;
  p.saga = { cleared: 2, journey: { chapter: 2, char: p.char, trials: [3, 1, 0] } }; const before = JSON.stringify(p);
  keepTest(p, 7, { chapter: 7, char: p.char, trials: [5, 2, 0] });
  eq(journeyFor(p, 7, BETA).trials, [5, 2, 0]); eq(journeyFor(p, 2, BETA).trials, [3, 1, 0]);
  eq(journeyFor(st.players[1], 7, BETA), null, 'the other hero has its own test');
  ok(!saveJourney(p, { chapter: 7, char: p.char, trials: [5, 5, 5] })); eq(claimChapter(p, 7), null);
  endTest(p, 7); eq(journeyFor(p, 7, BETA), null); eq(JSON.stringify(p), before);
});

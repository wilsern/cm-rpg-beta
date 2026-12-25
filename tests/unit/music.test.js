import { test, ok, eq } from '../harness.js';
import { TRACKS, pickTrack, musicLevel } from '../../src/systems/music-rules.js';
import { DEFSET, fix } from '../../src/systems/migrate-v1.js';
import { CHAPTERS, RELEASED_CHAPTERS } from '../../src/saga/chapters.js';
import { newPlayer } from '../../src/characters/character-data.js';

const S = { ...DEFSET }, at = (o, s = S, guest = false) => pickTrack({ playing: true, area: 'forest', saga: null, ...o }, s, guest);
test('music: every place has its own tune', () => {
  const ids = [at({ playing: false }), at({}), at({ area: 'island' }), at({ area: 'world2' }), at({ area: 'world2', room: true })];
  eq(ids, ['theme', 'kingdom', 'island', 'forest', 'think']); eq(at({ area: 'somewhere new' }), 'theme');
  for (let i = 0; i < RELEASED_CHAPTERS; i++) { eq(at({ area: 'world2', saga: { chapter: i } }), 'saga-' + (i + 1)); eq(at({ area: 'world2', saga: { chapter: i, boss: true } }), 'guardian'); }
  for (let i = RELEASED_CHAPTERS; i < CHAPTERS.length; i++) ok(TRACKS[at({ saga: { chapter: i } })], 'a later chapter without a tune still gets one');
  eq(['dunes', 'kingdom', 'oasis', 'canyon', 'ruins', 'maze', 'bazaar', 'stars', 'pyramid', 'temple', 'not made yet'].map(world3 => at({ world3 })), ['dunes', 'kingdom', 'oasis', 'canyon', 'ruins', 'maze', 'bazaar', 'stars', 'pyramid', 'temple', 'theme']);
  for (const id of ids) ok(TRACKS[id] > 30);
});
test('music: silent at bedtime, when switched off, when a chapter is muted, and on the second tablet', () => {
  eq(at({ stop: true }), null); eq(at({}, { ...S, music: false }), null); eq(at({ saga: { chapter: 1, mute: true } }), null);
  eq(at({}, S, true), null); eq(at({}, { ...S, musicHost: false }, true), 'kingdom'); eq(at({}, { ...S, musicHost: false, music: false }, true), null);
});
test('music: softer for questions, nearly gone while the game reads aloud', () => {
  const all = musicLevel(S), think = musicLevel(S, { thinking: true }), talk = musicLevel(S, { thinking: true, speaking: true });
  ok(all > think * 2 && think > talk * 2 && talk > 0); ok(musicLevel({ musicVol: 'low' }) < all && all < musicLevel({ musicVol: 'high' })); ok(musicLevel({ musicVol: 'high' }) < 1); eq(musicLevel({ musicVol: '?' }), all);
});
test('music: old saves get music on; broken values are repaired; choices are kept', () => {
  const save = settings => fix({ players: [newPlayer('A', '#fff', 'luna'), newPlayer('B', '#fff', 'mimi')], settings }).settings, pick = s => [s.music, s.musicVol, s.musicHost];
  eq(pick(save({})), [true, 'mid', true]); eq(pick(save({ music: 'x', musicVol: 9, musicHost: null })), [true, 'mid', true]); eq(pick(save({ music: false, musicVol: 'low', musicHost: false })), [false, 'low', false]);
});

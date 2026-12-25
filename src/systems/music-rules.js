// Which tune plays where, and how loud. Pure rules without any sound, so they can be tested on their own.
// The tunes are original, written for this game (docs/music.md). 'theme' is played by an orchestra since the owner approved it on 25 December 2026. Values: length of the loop in seconds.
export const TRACKS = { 'theme': 60.0, 'kingdom': 73.846154, 'island': 72.45283, 'forest': 80.0, 'saga-1': 87.272727, 'saga-2': 76.8, 'saga-3': 91.428571, 'saga-4': 96.0, 'saga-5': 69.818182, 'saga-6': 80.0, 'saga-7': 91.428571, 'saga-8': 125.217391, 'saga-9': 78.367347, 'saga-10': 83.478261, 'dunes': 91.428571, 'oasis': 85.333333, 'canyon': 98.461538, 'ruins': 89.302326, 'maze': 72.45283, 'bazaar': 78.367347, 'stars': 109.714286, 'pyramid': 87.272727, 'temple': 81.702128, 'guardian': 48.695652, 'think': 50.526316 };
export const LEAD = .3;   // every file starts with the last .3 s of its own loop, so the loop has no gap
export const VOLUMES = { low: .25, mid: .5, high: .9 };
const PLACES = { forest: 'kingdom', island: 'island', world2: 'forest' };

// scene: { stop, playing, area, room, saga: { chapter, boss, mute } | null } -> track id, or null for silence
export function pickTrack(scene, settings, guest = false) {
  if (scene.stop || settings.music === false || guest && settings.musicHost !== false) return null;
  if (scene.world3) return TRACKS[scene.world3] ? scene.world3 : 'theme';
  if (!scene.playing) return 'theme';
  if (scene.saga) return scene.saga.mute ? null : scene.saga.boss ? 'guardian' : TRACKS['saga-' + (scene.saga.chapter + 1)] ? 'saga-' + (scene.saga.chapter + 1) : 'forest';
  return scene.room ? 'think' : PLACES[scene.area] || 'theme';
}
// Softer while a question or a battle is on the screen, and almost gone while the game reads aloud.
export const musicLevel = (settings, { thinking = false, speaking = false } = {}) => (VOLUMES[settings.musicVol] || VOLUMES.mid) * (speaking ? .15 : thinking ? .4 : 1);

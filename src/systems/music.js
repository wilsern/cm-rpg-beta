// Background music. Plays one original loop per place and cross-fades when the place changes. It starts only after the
// first tap (a browser rule) and stops at bedtime and while the app is hidden. Which tune, how loud: music-rules.js.
import { G } from '../app/game-state.js';
import { net } from '../net/session.js';
import { isSleeping, bedNow } from './bedtime.js';
import { context } from './audio.js';
import { speech, speaking } from './voice.js';
import { sagaMusic } from '../saga/ui.js';
import { world3Music, world3Wind } from '../world3-door.js';
import { TRACKS, LEAD, pickTrack, musicLevel } from './music-rules.js';

const FADE = 1.2, RATE = 32000;   // decoded at 32 kHz: one tune then needs about 20 MB while it plays
let master = null, now = null, loading = null, retryAt = 0;

function scene() {
  const modal = document.getElementById('modal');
  return { stop: document.hidden || isSleeping() || bedNow().active, playing: G.playing, world3: world3Music(), area: G.area, saga: G.playing ? sagaMusic() : null, room: !!modal && !modal.hidden && modal.classList.contains('world2-room') };
}
async function load(id) {
  const r = await fetch(`assets/music/${id}.opus`); if (!r.ok) throw new Error('music ' + r.status);
  return new OfflineAudioContext(2, 1, RATE).decodeAudioData(await r.arrayBuffer());
}
function fadeOut() {
  if (!now) return; const { src, gain } = now, ac = src.context; now = null;
  gain.gain.cancelScheduledValues(ac.currentTime); gain.gain.setTargetAtTime(0, ac.currentTime, FADE / 4); src.stop(ac.currentTime + FADE);
  src.onended = () => { src.disconnect(); gain.disconnect(); src.buffer = null; };
}
function begin(ac, id, buffer) {
  fadeOut(); if (!master) { master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination); }
  const src = ac.createBufferSource(), gain = ac.createGain();
  src.buffer = buffer; src.loop = true; src.loopStart = LEAD; src.loopEnd = LEAD + TRACKS[id];
  gain.gain.setValueAtTime(0, ac.currentTime); gain.gain.linearRampToValueAtTime(1, ac.currentTime + FADE);
  src.connect(gain).connect(master); src.start(ac.currentTime, LEAD); now = { id, src, gain };
}
// Called twice a second by the game loop, and at once when something changes (a button, the reading voice).
export function musicTick() {
  try {
    const ac = context(), s = G.store?.settings; if (!ac || !s || ac.state !== 'running') return;
    const want = pickTrack(scene(), s, net.role === 'guest');
    const level = musicLevel(s, { thinking: !!G.foe || !!document.querySelector('#card .a'), speaking: speaking() }); windTick(ac, !!want && world3Wind(), level);
    if (master && want) master.gain.setTargetAtTime(level, ac.currentTime, .12);
    if (want === (now?.id ?? null)) { loading = null; return; }
    if (!want) { loading = null; fadeOut(); return; }
    if (loading === want || performance.now() < retryAt) return;
    loading = want;
    load(want).then(b => { if (loading !== want) return; loading = null; begin(ac, want, b); musicTick(); }, () => { if (loading === want) loading = null; retryAt = performance.now() + 20000; });
  } catch (e) { /* the game goes on without music */ }
}
// The desert wind (approved by the owner on 26 December 2026) under the tune, in the open chapters of World 3. It follows the music:
// same button, same volume, softer while somebody reads, silent at bedtime and on the second tablet when the music is.
const WIND = { file: 'assets/fx/desert-wind.opus', start: .3, end: 24.3, level: .5 }; let wind = null, windData = null, windAt = 0;
function windTick(ac, on, level) {
  if (!on) { if (wind) { const { src, gain } = wind; wind = null; gain.gain.cancelScheduledValues(ac.currentTime); gain.gain.setTargetAtTime(0, ac.currentTime, .4); src.stop(ac.currentTime + 1.6); src.onended = () => { src.disconnect(); gain.disconnect(); }; } return; }
  if (wind) { wind.gain.gain.setTargetAtTime(level * WIND.level, ac.currentTime, .5); return; }
  if (windData) { const src = ac.createBufferSource(), gain = ac.createGain(); src.buffer = windData; src.loop = true; src.loopStart = WIND.start; src.loopEnd = WIND.end; gain.gain.value = 0; gain.gain.setTargetAtTime(level * WIND.level, ac.currentTime, .8); src.connect(gain).connect(ac.destination); src.start(ac.currentTime, WIND.start); wind = { src, gain }; return; }
  if (performance.now() < windAt) return; windAt = performance.now() + 20000; fetch(WIND.file).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => new OfflineAudioContext(1, 1, RATE).decodeAudioData(b)).then(b => { windData = b; musicTick(); }).catch(() => { /* no wind */ });
}
export const windNow = () => wind?.gain.gain.value ?? 0;
export const musicNow = () => ({ id: now?.id ?? null, level: master?.gain.value ?? 0 });
speech.changed = musicTick;
// Hidden or screen off: the sound system sleeps too. Coming back continues where the tune was.
document.addEventListener('visibilitychange', () => { const ac = context(); if (!ac) return; if (document.hidden) ac.suspend(); else ac.resume().then(musicTick, () => {}); });

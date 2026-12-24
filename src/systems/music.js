// Background music. Plays one original loop per place and cross-fades when the place changes. It starts only after the
// first tap (a browser rule) and stops at bedtime and while the app is hidden. Which tune, how loud: music-rules.js.
import { G } from '../app/game-state.js';
import { net } from '../net/session.js';
import { isSleeping, bedNow } from './bedtime.js';
import { context } from './audio.js';
import { speech, speaking } from './voice.js';
import { sagaMusic } from '../saga/ui.js';
import { world3Music } from '../world3-door.js';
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
    if (master && want) master.gain.setTargetAtTime(musicLevel(s, { thinking: !!G.foe || !!document.querySelector('#card .a'), speaking: speaking() }), ac.currentTime, .12);
    if (want === (now?.id ?? null)) { loading = null; return; }
    if (!want) { loading = null; fadeOut(); return; }
    if (loading === want || performance.now() < retryAt) return;
    loading = want;
    load(want).then(b => { if (loading !== want) return; loading = null; begin(ac, want, b); musicTick(); }, () => { if (loading === want) loading = null; retryAt = performance.now() + 20000; });
  } catch (e) { /* the game goes on without music */ }
}
export const musicNow = () => ({ id: now?.id ?? null, level: master?.gain.value ?? 0 });
speech.changed = musicTick;
// Hidden or screen off: the sound system sleeps too. Coming back continues where the tune was.
document.addEventListener('visibilitychange', () => { const ac = context(); if (!ac) return; if (document.hidden) ac.suspend(); else ac.resume().then(musicTick, () => {}); });

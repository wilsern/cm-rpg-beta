// Luna, Mimi and Coco speak with their own recorded voices (assets/sounds/voice, made in the World 3 repository; the voices
// were chosen by the owner on 26 December 2026). Where there is no recording nothing is said, and the game goes on as before.
// Mimi also reads the Malay words of the questions, so that no tablet needs a Malay voice for them.
import { getLang } from '../i18n/index.js';
import { hush, recorded, speak, speech } from './voice.js';
import { mouth } from '../world3/mouth.js';   // one player for all voices on an iPhone, which wakes with the first tap
const key = (lang, text) => lang + ':' + String(text ?? '').trim().toLowerCase().replace(/[.!?。！？]+$/, ''), broken = new Set();
let list = null, words = new Map(), now = null;
export async function loadVoices() {
  if (list) return list; const l = (await import('../world3/sounds.js')).default;
  words = new Map(Object.values(l).filter(s => s.lang === 'ms' && s.text && !s.sound && !s.hero && !s.at).map(s => [key('ms', s.text), s.file])); return (list = l);
}
export function quiet() { const a = now; now = null; if (!a) return; recorded(false); try { a.pause(); } catch (e) { /* it has ended */ } }
function play(file, failed = () => {}) {
  quiet(); const a = now = mouth('assets/sounds/' + file), end = () => { if (now === a) quiet(); };
  a.onended = end; recorded(true); return a.play().then(() => true, () => { if (now !== a) return false; end(); failed(); return false; });
}
export async function heroSays(char, line, lang = getLang()) {
  try { const s = (await loadVoices())[`${char}-${lang}-${line}`]; if (!s?.hero) return false; hush(); return await play(s.file); } catch (e) { quiet(); return false; }
}
// voice.js asks here first: true if Mimi says it. A recording that cannot be played goes back to the voice of the tablet.
speech.stop = quiet;
speech.record = q => { const file = /^ms\b/i.test(q.lang) && words.get(key('ms', q.say)); if (!file || broken.has(file)) return false; play(file, () => { broken.add(file); speak(q); }); return true; };
setTimeout(() => loadVoices().catch(() => {}), 1200);

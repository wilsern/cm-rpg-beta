// Luna, Mimi and Coco speak with their own recorded voices (assets/sounds/voice, made in the World 3 repository; the voices
// were chosen by the owner on 26 December 2026). Where there is no recording nothing is said, and the game goes on as before.
import { getLang } from '../i18n/index.js';
import { hush, recorded } from './voice.js';
let list = null, now = null;
export function quiet() { const a = now; now = null; if (!a) return; recorded(false); try { a.pause(); } catch (e) { /* it has ended */ } }
export async function heroSays(char, key, lang = getLang()) {
  try {
    list ??= (await import('../world3/sounds.js')).default;
    const s = list[`${char}-${lang}-${key}`]; if (!s?.hero) return false;
    quiet(); hush(); const a = now = new Audio('assets/sounds/' + s.file), end = () => { if (now === a) quiet(); };
    a.onended = a.onerror = end; recorded(true); await a.play(); return true;
  } catch (e) { quiet(); return false; }
}

// Read-aloud with the Web Speech API (V1's Claude voice is not available outside Claude artifacts).
// Works offline only if the tablet has that language's voice data installed.
// For Malay, an Indonesian voice is used when no Malay voice exists (similar pronunciation); with neither, text only.
const FALLBACK = { 'ms-MY': ['ms', 'id'], 'zh-CN': ['zh'], 'en-US': ['en'] };
let voices = [], since = -1e9;
export const speech = { changed: null };   // the music listens here and gets soft while the game reads
// Some tablets never report the end of a sentence, so 40 seconds is the limit.
export const speaking = () => { try { return speechSynthesis.speaking && performance.now() - since < 40000; } catch (e) { return false; } };
function refresh() { try { voices = speechSynthesis.getVoices() || []; } catch (e) { voices = []; } }
try { refresh(); speechSynthesis.addEventListener?.('voiceschanged', refresh); } catch (e) { /* no speech */ }

export function voiceFor(lang) {
  if (!voices.length) refresh();
  const exact = voices.find(v => v.lang && v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase());
  if (exact) return exact;
  for (const p of FALLBACK[lang] || [lang.slice(0, 2)]) { const v = voices.find(x => x.lang && x.lang.toLowerCase().startsWith(p)); if (v) return v; }
  return null;
}

// Returns false when this tablet has no voice for the language (the caller can show a note).
export function speak(q) {
  try {
    if (!q || !window.speechSynthesis) return false;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(q.say); u.lang = q.lang; u.rate = .85;
    const v = voiceFor(q.lang); if (v) u.voice = v;
    since = performance.now(); u.onstart = u.onend = u.onerror = () => speech.changed?.();
    speechSynthesis.speak(u);
    return !!v || !voices.length;   // before voices load we can't tell; assume yes
  } catch (e) { return false; }
}
export function hush() { try { speechSynthesis.cancel(); } catch (e) { /* ignore */ } }

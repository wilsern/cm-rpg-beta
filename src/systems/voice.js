// Read-aloud with the Web Speech API (V1's Claude voice is not available outside Claude artifacts).
// Works offline only if the tablet has that language's voice data installed.
// Malay is read only by a Malay voice. An Indonesian voice is never used (owner's decision, 25 December 2026): without a
// Malay voice the game shows the words only, and the Parent Panel says how to install one.
const FALLBACK = { 'ms-MY': ['ms'], 'zh-CN': ['zh'], 'en-US': ['en'] };
let voices = [], since = -1e9;
export const speech = { changed: null, record: null, stop: null };   // changed: the music listens here and gets soft while the game reads; record, stop: hero-voice.js
// A recorded voice (hero-voice.js, World 3) says when it begins and ends: the music gets soft for it as well.
let clip = -1e9; export function recorded(on) { clip = on ? performance.now() : -1e9; speech.changed?.(); }
// Some tablets never report the end of a sentence, so 40 seconds is the limit.
export const speaking = () => { if (performance.now() - clip < 40000) return true; try { return speechSynthesis.speaking && performance.now() - since < 40000; } catch (e) { return false; } };
function refresh() { try { voices = speechSynthesis.getVoices() || []; } catch (e) { voices = []; } }
try { refresh(); speechSynthesis.addEventListener?.('voiceschanged', refresh); } catch (e) { /* no speech */ }

const isMalay = lang => /^ms\b/i.test(lang || '');
// The voice of a list for a language, or null. Pure, so it can be tested on its own.
export function pickVoice(list, lang) {
  const tag = v => (v.lang || '').replace('_', '-').toLowerCase(), all = isMalay(lang) ? list.filter(v => tag(v).slice(0, 2) === 'ms' && !/indones/i.test(v.name || '')) : list;
  const exact = all.find(v => tag(v) === lang.toLowerCase()); if (exact) return exact;
  for (const p of FALLBACK[lang] || [lang.slice(0, 2)]) { const v = all.find(x => tag(x).startsWith(p)); if (v) return v; }
  return null;
}
export function voiceFor(lang) { if (!voices.length) refresh(); return pickVoice(voices, lang); }
// true, false, or null while the tablet has not said yet which voices it has
export const hasVoice = lang => (voiceFor(lang) ? true : voices.length ? false : null);

// Returns false when this tablet has no voice for the language (the caller can show a note).
export function speak(q) {
  try {
    if (!q) return false;
    hush(); if (speech.record?.(q)) return true;   // Mimi has said it
    if (!window.speechSynthesis) return false;
    const v = voiceFor(q.lang); if (!v && isMalay(q.lang)) return false;   // no other language reads Malay, not even before the list of voices is known
    const u = new SpeechSynthesisUtterance(q.say); u.lang = q.lang; u.rate = .85; if (v) u.voice = v;
    since = performance.now(); u.onstart = u.onend = u.onerror = () => speech.changed?.();
    speechSynthesis.speak(u);
    return !!v || !voices.length;   // before voices load we can't tell; assume yes
  } catch (e) { return false; }
}
export function hush() { speech.stop?.(); try { speechSynthesis.cancel(); } catch (e) { /* ignore */ } }

// Everything that is heard in World 3 goes through here: an approved recording if there is one, otherwise the voice of the
// tablet. The recordings belong to no chapter: later worlds use the same folder and the same list, and the game keeps them for
// use without internet. list: { id: { lang, text, file, sound } }; `text` is the word that is said, `sound: true` a single letter sound.
//   say(text, lang)     a word or a sentence; the recording is used when exactly this text was recorded
//   letter(id, text)    a letter sound by its number, with the word that is read instead as long as it has no recording
export function createVoice({ list = {}, base = '', speak, hush = () => {}, open = src => new Audio(src) }) {
  const key = (lang, text) => lang + ':' + String(text).trim().toLowerCase().replace(/[.!?。！？]+$/, ''), words = new Map(Object.entries(list).filter(([, s]) => s.text && !s.sound).map(([id, s]) => [key(s.lang, s.text), id])), broken = new Set(); let now = null;
  const stop = () => { if (now) { const a = now; now = null; try { a.pause(); a.src = ''; } catch { /* it has already ended */ } } };
  // true: something is heard. If a recording cannot be played, the tablet reads the text, so that a child is never left without a sound.
  function play(id, text, lang) {
    const s = list[id]; if (!s || broken.has(id)) return false; stop(); hush(); let a; const fail = () => { broken.add(id); if (now === a) { now = null; speak(text, lang); } };
    try { a = now = open(base + s.file); a.onerror = fail; a.onended = () => { if (now === a) now = null; }; const p = a.play(); p?.catch?.(fail); return true; } catch { broken.add(id); now = null; return false; }
  }
  return {
    say(text, lang) { const id = words.get(key(lang, text)); if (id && play(id, text, lang)) return true; stop(); return speak(text, lang) !== false; },
    letter(id, text, lang) { if (play(id, text, lang)) return true; stop(); return speak(text, lang) !== false; },
    has: (text, lang) => { const id = words.get(key(lang, text)); return !!id && !broken.has(id); }, stop, get count() { return Object.keys(list).length; }
  };
}

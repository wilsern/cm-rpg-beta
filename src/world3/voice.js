// Everything that is heard in World 3 goes through here: an approved recording if there is one, otherwise the voice of the
// tablet. The recordings belong to no chapter: later worlds use the same folder and the same list, and the game keeps them for
// use without internet. list: { id: { lang, text, file, sound } }; `text` is the word that is said, `sound: true` a single letter sound.
//   say(text, lang)     a word or a sentence; the recording is used when exactly this text was recorded
//   letter(id, text)    a letter sound by its number, with the word that is read instead as long as it has no recording
// Which recording belongs to a card with one letter: the six Chinese finals with their tones (a card without a mark is read in the
// first tone), the initials, and the English letters. `word` is read by the tablet if the recording cannot be played.
const FINALS = { a: ['āáǎà', ['啊', '', '', '']], o: ['ōóǒò', ['喔', '', '', '']], e: ['ēéěè', ['', '鹅', '', '饿']], i: ['īíǐì', ['衣', '姨', '椅', '意']], u: ['ūúǔù', ['乌', '无', '五', '雾']], v: ['ǖǘǚǜ', ['', '鱼', '雨', '玉']] };
const INITIALS = { b: '玻', p: '坡', m: '摸', f: '佛', d: '得', t: '特', n: '呢', l: '乐', g: '哥', k: '科', h: '喝', j: '基', q: '欺', x: '希', zh: '知', ch: '吃', sh: '诗', r: '日', z: '资', c: '雌', s: '思', y: '衣', w: '乌' };
export function letterOf(text, lang) {
  const s = String(text ?? ''); if (lang === 'en') return /^[a-z]$/.test(s) ? { id: 'en-' + s, word: s } : null; if (lang !== 'zh') return null;
  if (Object.hasOwn(INITIALS, s)) return { id: 'zh-i-' + s, word: INITIALS[s] }; for (const [k, [marks, words]] of Object.entries(FINALS)) { const n = s === (k === 'v' ? 'ü' : k) ? 0 : marks.indexOf(s); if (s && n >= 0) return { id: `zh-${k}${n + 1}`, word: words[n] }; } return null;
}
export function createVoice({ list = {}, base = '', speak, hush = () => {}, open = src => new Audio(src) }) {
  const key = (lang, text) => lang + ':' + String(text).trim().toLowerCase().replace(/[.!?。！？]+$/, ''), words = new Map(Object.entries(list).filter(([, s]) => s.text && !s.sound).map(([id, s]) => [key(s.lang, s.text), id])), broken = new Set(); let now = null;
  const stop = () => { if (now) { const a = now; now = null; try { a.pause(); a.src = ''; } catch { /* it has already ended */ } } };
  // true: something is heard. If a recording cannot be played, the tablet reads the text, so that a child is never left without a sound.
  function play(id, text, lang) {
    const s = list[id]; if (!s || broken.has(id)) return false; stop(); hush(); let a; const fail = () => { broken.add(id); if (now === a) { now = null; if (text) speak(text, lang); } };
    try { a = now = open(base + s.file); a.onerror = fail; a.onended = () => { if (now === a) now = null; }; const p = a.play(); p?.catch?.(fail); return true; } catch { broken.add(id); now = null; return false; }
  }
  return {
    say(text, lang) { const id = words.get(key(lang, text)); if (id && play(id, text, lang)) return true; stop(); return speak(text, lang) !== false; },
    letter(id, text, lang) { if (play(id, text, lang)) return true; stop(); return !!text && speak(text, lang) !== false; },
    knows: id => !!list[id]?.sound && !broken.has(id),
    has: (text, lang) => { const id = words.get(key(lang, text)); return !!id && !broken.has(id); }, stop, get count() { return Object.keys(list).length; }
  };
}

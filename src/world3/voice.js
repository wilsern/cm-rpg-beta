// Everything that is heard in World 3 goes through here: an approved recording if there is one, otherwise the voice of the
// tablet. The recordings belong to no chapter: later worlds use the same folder and the same list, and the game keeps them for
// use without internet. list: { id: { lang, text, file, sound } }; `text` is the word that is said, `sound: true` a single letter sound.
//   say(text, lang)     a word or a sentence; the recording is used when exactly this text was recorded
//   hero(who, key, lang, then)   what Luna, Mimi or Coco say in their own voice ("well done"); then() follows when they have finished,
//                       at once if there is no recording. With `whole` whatever is read next waits until they have finished
//   word(card, time, text, lang)  one word: its own recording, or the piece of the recording of `text` in which it is said, or the tablet
//                       (for a piece the game hands over `load`, which gives a file as a blob)
//   time()              how far the recording that is heard now has come, in seconds; null if none is heard
//   letter(id, text)    a letter sound by its number, with the word that is read instead as long as it has no recording
// Which recording belongs to a card with one letter: the six Chinese finals with their tones (a card without a mark is read in the
// first tone), the initials, and the English letters. `word` is read by the tablet if the recording cannot be played.
const FINALS = { a: ['āáǎà', ['啊', '', '', '']], o: ['ōóǒò', ['喔', '', '', '']], e: ['ēéěè', ['', '鹅', '', '饿']], i: ['īíǐì', ['衣', '姨', '椅', '意']], u: ['ūúǔù', ['乌', '无', '五', '雾']], v: ['ǖǘǚǜ', ['', '鱼', '雨', '玉']] };
const INITIALS = { b: '玻', p: '坡', m: '摸', f: '佛', d: '得', t: '特', n: '呢', l: '乐', g: '哥', k: '科', h: '喝', j: '基', q: '欺', x: '希', zh: '知', ch: '吃', sh: '诗', r: '日', z: '资', c: '雌', s: '思', y: '衣', w: '乌' };
export function letterOf(text, lang) {
  const s = String(text ?? ''); if (lang === 'en') return /^[a-z]$/.test(s) ? { id: 'en-' + s, word: s } : null; if (lang !== 'zh') return null;
  if (Object.hasOwn(INITIALS, s)) return { id: 'zh-i-' + s, word: INITIALS[s] }; for (const [k, [marks, words]] of Object.entries(FINALS)) { const n = s === (k === 'v' ? 'ü' : k) ? 0 : marks.indexOf(s); if (s && n >= 0) return { id: `zh-${k}${n + 1}`, word: words[n] }; } return null;
}
export function createVoice({ list = {}, base = '', speak, hush = () => {}, talking = () => {}, open = src => new Audio(src), load = null }) {
  const key = (lang, text) => lang + ':' + String(text).trim().toLowerCase().replace(/[.!?。！？]+$/, ''), words = new Map(Object.entries(list).filter(([, s]) => s.text && !s.sound && !s.hero).map(([id, s]) => [key(s.lang, s.text), id])), broken = new Set(); let now = null, next = null, ticket = 0;
  const stop = () => { next = null; ticket++; if (now) { const a = now; now = null; talking(false); try { a.pause(); a.src = ''; } catch { /* it has already ended */ } } };
  // true: something is heard. If a recording cannot be played, the tablet reads the text, so that a child is never left without a sound.
  // One that was only stopped halfway is not broken.
  function play(id, text, lang, then = null, rate = 1) {
    const s = list[id]; if (!s || broken.has(id)) return false; stop(); hush(); let a; const over = () => { const f = next; now = next = null; talking(false); f?.(); }, fail = () => { if (now !== a) return; broken.add(id); const f = next; next = null; over(); if (text) speak(text, lang); then?.(); f?.(); };
    try { a = now = open(base + s.file); if (rate !== 1) { a.preservesPitch = true; a.defaultPlaybackRate = a.playbackRate = rate; } a.onerror = fail; a.onended = () => { if (now === a) { over(); then?.(); } }; talking(true); const p = a.play(); p?.catch?.(fail); return true; } catch { broken.add(id); over(); return false; }
  }
  // A piece of a recording. The file is taken into memory first: from the store of the game a sound cannot be started in the middle.
  function piece(id, [from, to], text, lang) {
    stop(); hush(); const mine = ticket, a = {}; const fail = () => { if (ticket === mine) speak(text, lang); };
    load(base + list[id].file).then(b => { if (ticket !== mine) return; const url = URL.createObjectURL(b), s = open(url); now = s; const end = () => { if (now === s) { now = null; talking(false); try { s.pause(); } catch { /* ended */ } } URL.revokeObjectURL(url); }; s.onerror = () => { end(); fail(); }; s.onended = end; s.onloadedmetadata = () => { s.currentTime = Math.max(0, from - .03); }; s.onplaying = () => { s.onplaying = null; setTimeout(end, (to - from + .1) * 1000); }; talking(true); s.play()?.catch?.(() => { end(); }); }).catch(fail); return true;
  }
  const api = {
    say(text, lang, rate = 1) { if (now?.whole) { next = () => api.say(text, lang, rate); return true; } const id = words.get(key(lang, text)); if (id && play(id, text, lang, null, rate)) return true; stop(); return speak(text, lang) !== false; },
    word(card, time, text, lang) { if (card.letter && api.letter(`${lang}-${card.word.toLowerCase()}`, card.word, lang)) return true; const own = words.get(key(lang, card.word)), whole = words.get(key(lang, text)); if (own && !card.piece && play(own, card.word, lang)) return true; if (load && time && whole && !broken.has(whole)) return piece(whole, time, card.word, lang); stop(); return speak(card.word, lang) !== false; },
    time: () => (now && Number.isFinite(now.currentTime) ? now.currentTime : null),
    hero(who, key, lang, then, whole = false) { const id = `${who}-${lang}-${key}`; if (list[id]?.hero && play(id, null, lang, then)) { if (now) now.whole = whole; return true; } then?.(); return false; },
    letter(id, text, lang) { if (play(id, text, lang)) return true; stop(); return !!text && speak(text, lang) !== false; },
    knows: id => !!list[id]?.sound && !broken.has(id),
    has: (text, lang) => { const id = words.get(key(lang, text)); return !!id && !broken.has(id); }, stop, get count() { return Object.keys(list).length; }
  };
  return api;
}

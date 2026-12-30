// Everything that is heard in World 3 goes through here: an approved recording if there is one, otherwise the voice of the
// tablet. The recordings belong to no chapter: later worlds use the same folder and the same list, and the game keeps them for
// use without internet. list: { id: { lang, text, file, sound } }; `text` is the word that is said, `sound: true` a single letter sound.
//   say(text, lang)     a word or a sentence; the recording is used when exactly this text was recorded
//   hero(who, key, lang, then)   what Luna, Mimi or Coco say in their own voice ("well done"); then() follows when they have finished,
//                       at once if there is no recording. With `whole` whatever is read next waits until they have finished
// An entry with `at: [from, to]` lies together with others in one file (seconds); it is cut out while playing, with `load`.
//   word(card, time, text, lang)  one word: its own recording, or the piece of the recording of `text` in which it is said, or the tablet
//                       (for a piece the game hands over `load`, which gives a file as a blob)
//   whenSaid(f, least)   f() follows when everything has been said to its end, but not before `least` ms; the answer calls it off
//   time()              how far the recording that is heard now has come, in seconds; null if none is heard
//   row(texts, lang, each)  several texts one after the other, for the answers of a question
//   letter(id, text)    a letter sound by its number, with the word that is read instead as long as it has no recording
// Which recording belongs to a card with one letter: the six Chinese finals with their tones (a card without a mark is read in the
// first tone), the initials, and the English letters. `word` is read by the tablet if the recording cannot be played.
const FINALS = { a: ['āáǎà', ['啊', '', '', '']], o: ['ōóǒò', ['喔', '', '', '']], e: ['ēéěè', ['', '鹅', '', '饿']], i: ['īíǐì', ['衣', '姨', '椅', '意']], u: ['ūúǔù', ['乌', '无', '五', '雾']], v: ['ǖǘǚǜ', ['', '鱼', '雨', '玉']] };
const INITIALS = { b: '玻', p: '坡', m: '摸', f: '佛', d: '得', t: '特', n: '呢', l: '乐', g: '哥', k: '科', h: '喝', j: '基', q: '欺', x: '希', zh: '知', ch: '吃', sh: '诗', r: '日', z: '资', c: '雌', s: '思', y: '衣', w: '乌' };
export function letterOf(text, lang) {
  const s = String(text ?? ''); if (lang === 'en') return /^[a-z]$/.test(s) ? { id: 'en-' + s, word: s } : null; if (lang !== 'zh') return null;
  if (Object.hasOwn(INITIALS, s)) return { id: 'zh-i-' + s, word: INITIALS[s] }; for (const [k, [marks, words]] of Object.entries(FINALS)) { const n = s === (k === 'v' ? 'ü' : k) ? 0 : marks.indexOf(s); if (s && n >= 0) return { id: `zh-${k}${n + 1}`, word: words[n] }; } return null;
}
const LEAD = .16, TAIL = .2;
export function createVoice({ list = {}, base = '', speak, hush = () => {}, talking = () => {}, open = src => new Audio(src), load = null }) {
  const key = (lang, text) => lang + ':' + String(text).trim().toLowerCase().replace(/[.!?。！？]+$/, ''), words = new Map(Object.entries(list).filter(([, s]) => s.text && !s.sound && !s.hero).map(([id, s]) => [key(s.lang, s.text), id])), broken = new Set(); let now = null, next = null, ticket = 0, row = null, tablet = 0; const packs = new Map(), log = [];
  // The voice of the tablet does not say when it has finished: its time is reckoned from the length of the text.
  const read = (text, lang) => { const ok = speak(text, lang); clearTimeout(tablet); tablet = ok === false ? 0 : setTimeout(() => { tablet = 0; }, 600 + String(text ?? '').length * (lang === 'zh' ? 280 : 95)); return ok; };
  const stop = keep => { clearTimeout(tablet); tablet = 0; next = null; ticket++; if (row && keep !== row) { const r = row; row = null; clearTimeout(r.timer); r.each(-1); } if (now) { const a = now; now = null; talking(false); try { a.pause(); a.src = ''; } catch { /* it has already ended */ } } };
  // true: something is heard. If a recording cannot be played, the tablet reads the text, so that a child is never left without a sound.
  // One that was only stopped halfway is not broken.
  function play(id, text, lang, then = null, rate = 1, keep = null) {
    const s = list[id]; if (!s || broken.has(id) || (s.at && !load)) return false; stop(keep); hush(); log.push(id); if (log.length > 40) log.shift(); if (s.at) return clip(id, s, text, lang, then, rate); let a; const over = () => { const f = next; now = next = null; talking(false); f?.(); }, fail = () => { if (now !== a) return; broken.add(id); const f = next; next = null; over(); if (text) read(text, lang); then?.(); f?.(); };
    try { a = now = open(base + s.file); if (rate !== 1) { a.preservesPitch = true; a.defaultPlaybackRate = a.playbackRate = rate; } a.onerror = fail; a.onended = () => { if (now === a) { over(); then?.(); } }; talking(true); const p = a.play(); p?.catch?.(fail); return true; } catch { broken.add(id); over(); return false; }
  }
  // One word out of a file that holds many. The last eight files stay in memory, so the next word comes at once.
  const fetched = file => { if (!packs.has(file)) { packs.set(file, load(base + file).then(b => URL.createObjectURL(b))); packs.get(file).catch(() => packs.delete(file)); while (packs.size > 8) { const [k, old] = packs.entries().next().value; packs.delete(k); old.then(u => URL.revokeObjectURL(u)).catch(() => {}); } } const p = packs.get(file); packs.delete(file); packs.set(file, p); return p; };
  // Between two words of a file lie .4 s of silence. A tablet needs a moment until its loudspeaker is awake, and what it plays is heard
  // a little later than it says: so a word begins LEAD early, and it ends TAIL after its last sound, by the place in the file and
  // never by the clock (a slow start used to cost the last syllable). If the sound does not move for three seconds, it is given up.
  function watch(a, me, end, rate, over) { let at = -1, still = 0; const look = () => { if (me.off) return; const t = a.currentTime; if (t >= end || a.ended) return over(); if (t === at) { if (++still > 75) return over(); } else { still = 0; at = t; } me.timer = setTimeout(look, Math.min(40, Math.max(8, (end - t) * 1000 / rate))); }; look(); }
  function clip(id, { file, at: [from, to] }, text, lang, then, rate) {
    const me = { pause() { me.off = true; clearTimeout(me.timer); try { me.a?.pause(); } catch { /* ended */ } }, get currentTime() { return Math.max(0, (me.a?.currentTime ?? from) - from); } }; now = me; talking(true);
    const over = () => { if (now !== me) return; const f = next; now = next = null; me.pause(); talking(false); then?.(); f?.(); }, fail = () => { if (now !== me) return; broken.add(id); const f = next; now = next = null; me.pause(); talking(false); if (text) read(text, lang); then?.(); f?.(); };
    fetched(file).then(url => { if (now !== me) return; const a = me.a = open(url); if (rate !== 1) { a.preservesPitch = true; a.defaultPlaybackRate = a.playbackRate = rate; } a.onerror = fail; a.onended = over; a.onloadedmetadata = () => { a.currentTime = Math.max(0, from - LEAD); }; a.onplaying = () => { if (me.off || me.timer) return; watch(a, me, to + TAIL, rate, over); }; a.play()?.catch?.(e => { if (e?.name !== 'AbortError' || now === me) fail(); }); }).catch(fail); return true;
  }
  // A piece of a recording. The file is taken into memory first: from the store of the game a sound cannot be started in the middle.
  function piece(id, [from, to], text, lang) {
    stop(); hush(); const mine = ticket, { file, at } = list[id], o = at?.[0] ?? 0;
    fetched(file).then(url => { if (ticket !== mine) return; const s = open(url); now = s; const end = () => { if (now === s) { now = null; talking(false); try { s.pause(); } catch { /* ended */ } } }; s.onerror = () => { if (now !== s) return; end(); read(text, lang); }; s.onended = end; s.onloadedmetadata = () => { s.currentTime = Math.max(0, o + from - .03); }; s.onplaying = () => { s.onplaying = null; watch(s, {}, o + to + .1, 1, end); }; talking(true); s.play()?.catch?.(() => { end(); }); }).catch(() => { if (ticket === mine) read(text, lang); }); return true;
  }
  const api = {
    say(text, lang, rate = 1) { if (now?.whole) { next = () => api.say(text, lang, rate); return true; } const id = words.get(key(lang, text)); if (id && play(id, text, lang, null, rate)) return true; stop(); return read(text, lang) !== false; },
    word(card, time, text, lang) { if (card.letter && api.letter(`${lang}-${card.word.toLowerCase()}`, card.word, lang)) return true; const own = words.get(key(lang, card.word)), whole = words.get(key(lang, text)); if (own && !card.piece && play(own, card.word, lang)) return true; if (load && time && whole && !broken.has(whole)) return piece(whole, time, card.word, lang); stop(); return read(card.word, lang) !== false; },
    // several texts one after the other; each(i) says which one is heard now, each(-1) that it is over or that something else is read
    row(texts, lang, each) {
      stop(); const r = row = { each, timer: 0 }, go = i => { if (row !== r) return; if (i >= texts.length) { row = null; each(-1); return; } each(i); const on = () => { if (row === r) r.timer = setTimeout(() => go(i + 1), 380); }, id = words.get(key(lang, texts[i])); if (!id || !play(id, null, lang, on, 1, r)) { read(texts[i], lang); r.timer = setTimeout(on, 700 + String(texts[i]).length * 260); } }; go(0); return true;
    },
    endRow() { if (row) stop(); },
    // one step after the other, and none before the last word is out: twelve seconds at the most. It counts its own steps and does not
    // look at the clock, which a tablet may set anew at any time.
    whenSaid(f, least = 900) { let id = 0, gone = 0; const look = () => { const busy = now || next || row || tablet; if (gone >= least && (!busy || gone > 12000)) { id = setTimeout(f, 180); return; } gone += 60; id = setTimeout(look, 60); }; look(); return () => clearTimeout(id); },
    time: () => (now && Number.isFinite(now.currentTime) ? now.currentTime : null),
    hero(who, key, lang, then, whole = false) { const id = `${who}-${lang}-${key}`; if (list[id]?.hero && play(id, null, lang, then)) { if (now) now.whole = whole; return true; } then?.(); return false; },
    letter(id, text, lang) { if (play(id, text, lang)) return true; stop(); return !!text && read(text, lang) !== false; },
    knows: id => !!list[id]?.sound && !broken.has(id),
    has: (text, lang) => { const id = words.get(key(lang, text)); return !!id && !broken.has(id); }, stop: () => stop(), get log() { return log; }, get count() { return Object.keys(list).length; }
  };
  return api;
}

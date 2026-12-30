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
//   row(texts, lang, each)  several texts one after the other, for the answers of a question; '@zh-a1' is a single sound by its number
//   letter(id, text)    a letter sound by its number, with the word that is read instead as long as it has no recording
// Which recording belongs to a card with one letter: the six Chinese finals with their tones (a card without a mark is read in the
// first tone), the initials, and the English letters. `word` is read by the tablet if the recording cannot be played.
import { mouth } from './mouth.js';
const FINALS = { a: ['āáǎà', ['啊', '', '', '']], o: ['ōóǒò', ['喔', '', '', '']], e: ['ēéěè', ['', '鹅', '', '饿']], i: ['īíǐì', ['衣', '姨', '椅', '意']], u: ['ūúǔù', ['乌', '无', '五', '雾']], v: ['ǖǘǚǜ', ['', '鱼', '雨', '玉']] };
const INITIALS = { b: '玻', p: '坡', m: '摸', f: '佛', d: '得', t: '特', n: '呢', l: '乐', g: '哥', k: '科', h: '喝', j: '基', q: '欺', x: '希', zh: '知', ch: '吃', sh: '诗', r: '日', z: '资', c: '雌', s: '思', y: '衣', w: '乌' };
export function letterOf(text, lang) {
  const s = String(text ?? ''); if (lang === 'en') return /^[a-z]$/.test(s) ? { id: 'en-' + s, word: s } : null; if (lang !== 'zh') return null;
  if (Object.hasOwn(INITIALS, s)) return { id: 'zh-i-' + s, word: INITIALS[s] }; for (const [k, [marks, words]] of Object.entries(FINALS)) { const n = s === (k === 'v' ? 'ü' : k) ? 0 : marks.indexOf(s); if (s && n >= 0) return { id: `zh-${k}${n + 1}`, word: words[n] }; } return null;
}
// The recordings are MP3 whose frames all have the same length and stand on their own (voice-lab/mp3.py), so any stretch of a file is a
// sound file by itself. A word is cut out by its bytes before it is played: it is heard from its beginning to its end, and nothing ever
// jumps inside a file. Safari on the iPhone jumps to the wrong place (WebKit bug 293310, Ogg Opus) and gave broken words.
// Between two words lie .4 s of silence. A loudspeaker needs a moment to wake up, so a word gets LEAD before it and TAIL after it.
const LEAD = .16, TAIL = .2, LAG = 1105, KBPS = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160], HZ = [22050, 24000, 16000];   // LAG: samples of silence the coder puts before the sound
export async function stretch(blob, from, to) {
  const h = new Uint8Array(await blob.slice(0, 4).arrayBuffer()), hz = HZ[h[2] >> 2 & 3], kb = KBPS[h[2] >> 4]; if (h[0] !== 255 || (h[1] & 254) !== 242 || !hz || !kb) throw new Error('not one of our recordings');
  const size = 72000 * kb / hz, dur = 576 / hz, a = Math.max(0, Math.floor((from + LAG / hz) / dur)), b = Math.ceil((to + LAG / hz) / dur); return { part: blob.slice(a * size, b * size, 'audio/mpeg'), start: a * dur - LAG / hz };   // start: which second of the recording the piece begins with
}
export function createVoice({ list = {}, base = '', speak, hush = () => {}, talking = () => {}, open = mouth, load = null }) {
  const key = (lang, text) => lang + ':' + String(text).trim().toLowerCase().replace(/[.!?。！？]+$/, ''), words = new Map(Object.entries(list).filter(([, s]) => s.text && !s.sound && !s.hero).map(([id, s]) => [key(s.lang, s.text), id])), broken = new Set(); let now = null, next = null, row = null, tablet = 0; const packs = new Map(), log = [];
  // The voice of the tablet does not say when it has finished: its time is reckoned from the length of the text.
  const read = (text, lang) => { const ok = speak(text, lang); clearTimeout(tablet); tablet = ok === false ? 0 : setTimeout(() => { tablet = 0; }, 600 + String(text ?? '').length * (lang === 'zh' ? 280 : 95)); return ok; };
  const stop = keep => { clearTimeout(tablet); tablet = 0; next = null; if (row && keep !== row) { const r = row; row = null; clearTimeout(r.timer); r.each(-1); } if (now) { const a = now; now = null; talking(false); try { a.pause(); a.src = ''; } catch { /* it has already ended */ } } };
  // true: something is heard. If a recording cannot be played, the tablet reads the text, so that a child is never left without a sound.
  // One that was only stopped halfway is not broken, nor one that had to wait for the first tap.
  function play(id, text, lang, then = null, rate = 1, keep = null) {
    const s = list[id]; if (!s || broken.has(id) || (s.at && !load)) return false; stop(keep); hush(); log.push(id); if (log.length > 40) log.shift(); if (s.at) return clip(id, s, text, lang, then, rate); let a; const over = () => { const f = next; now = next = null; talking(false); f?.(); }, fail = e => { if (now !== a) return; if (e?.name !== 'NotAllowedError') broken.add(id); const f = next; next = null; over(); if (text) read(text, lang); then?.(); f?.(); };
    try { a = now = open(base + s.file); if (rate !== 1) { a.preservesPitch = true; a.defaultPlaybackRate = a.playbackRate = rate; } a.onerror = fail; a.onended = () => { if (now === a) { over(); then?.(); } }; talking(true); const p = a.play(); p?.catch?.(fail); return true; } catch { broken.add(id); over(); return false; }
  }
  // One word out of a file that holds many. The last eight files stay in memory, so the next word comes at once.
  const fetched = file => { if (!packs.has(file)) { packs.set(file, load(base + file)); packs.get(file).catch(() => packs.delete(file)); while (packs.size > 8) packs.delete(packs.keys().next().value); } const p = packs.get(file); packs.delete(file); packs.set(file, p); return p; };
  // Says the seconds from..to of a file; zero is the second its time counts from. over() follows at the end, fail() if it cannot be played.
  // A player that does not move for three seconds is given up.
  function cut(file, from, to, zero, rate, over, fail) {
    const me = { a: null, start: 0, off: false, timer: 0, url: null, pause() { if (me.off) return; me.off = true; clearTimeout(me.timer); if (me.a) { me.a.onended = me.a.onerror = null; try { me.a.pause(); } catch { /* ended */ } } if (me.url) URL.revokeObjectURL(me.url); }, get currentTime() { return Math.max(0, me.start + (me.a?.currentTime ?? 0) - zero); } };
    now = me; talking(true); const end = f => { if (now !== me) return; now = null; me.pause(); talking(false); f(); };
    fetched(file).then(b => stretch(b, Math.max(0, from), to)).then(({ part, start }) => {
      if (now !== me) return; me.start = start; me.url = URL.createObjectURL(part); const a = me.a = open(me.url); if (rate !== 1) { a.preservesPitch = true; a.defaultPlaybackRate = a.playbackRate = rate; } a.onended = () => end(over); a.onerror = () => end(fail);
      let at = 0, still = 0, moved = false; const look = () => { if (me.off) return; const t = a.currentTime; if (t !== at) { at = t; still = 0; moved = true; } else if (++still > 30) return end(moved ? over : fail); me.timer = setTimeout(look, 100); }; look(); a.play()?.catch?.(e => end(() => fail(e)));
    }).catch(() => end(fail)); return true;
  }
  function clip(id, { file, at: [from, to] }, text, lang, then, rate) {
    const on = f => { next = null; then?.(); f?.(); }; return cut(file, from - LEAD, to + TAIL, from, rate, () => on(next), e => { const f = next; if (e?.name !== 'NotAllowedError') broken.add(id); if (text) read(text, lang); on(f); });
  }
  // a word out of the middle of a sentence
  function piece(id, [from, to], text, lang) { stop(); hush(); const { file, at } = list[id], o = at?.[0] ?? 0; return cut(file, o + from - .03, o + to + .1, o, 1, () => {}, () => read(text, lang)); }
  const api = {
    say(text, lang, rate = 1) { if (now?.whole) { next = () => api.say(text, lang, rate); return true; } const one = String(text)[0] === '@', id = one ? text.slice(1) : words.get(key(lang, text)); if (id && play(id, one ? null : text, lang, null, rate)) return true; stop(); return !one && read(text, lang) !== false; },
    word(card, time, text, lang) { if (card.letter && api.letter(`${lang}-${card.word.toLowerCase()}`, card.word, lang)) return true; const own = words.get(key(lang, card.word)), whole = words.get(key(lang, text)); if (own && !card.piece && play(own, card.word, lang)) return true; if (load && time && whole && !broken.has(whole)) return piece(whole, time, card.word, lang); stop(); return read(card.word, lang) !== false; },
    // several texts one after the other; each(i) says which one is heard now, each(-1) that it is over or that something else is read
    row(texts, lang, each) {
      stop(); const r = row = { each, timer: 0 }, go = i => { if (row !== r) return; if (i >= texts.length) { row = null; each(-1); return; } each(i); const on = () => { if (row === r) r.timer = setTimeout(() => go(i + 1), 380); }, id = texts[i][0] === '@' ? texts[i].slice(1) : words.get(key(lang, texts[i])); if (!id || !play(id, null, lang, on, 1, r)) { if (texts[i][0] === '@') { on(); return; } read(texts[i], lang); r.timer = setTimeout(on, 700 + String(texts[i]).length * 260); } }; go(0); return true;
    },
    endRow() { if (row) stop(); },
    // one step after the other, and none before the last word is out: twelve seconds at the most. It counts its own steps and does not
    // look at the clock, which a tablet may set anew at any time.
    whenSaid(f, least = 900) { let id = 0, gone = 0; const look = () => { const busy = now || next || row || tablet; if (gone >= least && (!busy || gone > 12000)) { id = setTimeout(f, 180); return; } gone += 60; id = setTimeout(look, 60); }; look(); return () => clearTimeout(id); },
    time: () => (now && Number.isFinite(now.currentTime) ? Math.max(0, now.currentTime - (now.url === undefined ? LAG / 24000 : 0)) : null),
    hero(who, key, lang, then, whole = false) { const id = `${who}-${lang}-${key}`; if (list[id]?.hero && play(id, null, lang, then)) { if (now) now.whole = whole; return true; } then?.(); return false; },
    letter(id, text, lang) { if (play(id, text, lang)) return true; stop(); return !!text && read(text, lang) !== false; },
    knows: id => !!list[id]?.sound && !broken.has(id),
    has: (text, lang) => { const id = words.get(key(lang, text)); return !!id && !broken.has(id); }, stop: () => stop(), get log() { return log; }, get count() { return Object.keys(list).length; }
  };
  return api;
}

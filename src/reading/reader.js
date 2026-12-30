// The reading help on the screen: a text in words, the word that is being read lights up, a tapped word is explained.
// One reader for each open world. It asks for everything it needs and never touches the page outside the root it is given.
//   line(id, text, lang, q)      the text as HTML; without a list for this text just the text
//   tools(id)                    the buttons "slowly" and "pinyin / syllables / sounds" for this line, or nothing
//   read(id, text, lang, slow)   reads aloud and lights up the words
//   tap(button) · slow(id) · marks(id) · hush() · closeCard()
// book (may be missing): { able(lang, key), has(lang, key), keep(lang, key, id), asked(lang, key, id) } of the Vocabulary Book
import { lineOf, cardOf, marksOf, wordAt, timeOf, word, letters, entry, keyOf } from './engine.js';
export const SLOW = .72;
export function createReader({ root, help = null, voice, esc, t, lang, picture, speaker, state, book = null, frame = f => requestAnimationFrame(f) }) {
  const live = new Map(); let now = null;   // live: the lines on the screen, by number: { line, q, text, lang, say }
  const on = l => state.get()[l] ?? (l === 'zh'), shown = (line, q) => on(line.l) && marksOf(line, q);
  function piece(line, item, i, marks) {
    const w = word(item); if (!letters(w) || (typeof item === 'string')) return `<span class="rs">${esc(w)}</span>`; let inner = esc(w); const l = line.l;
    if (marks && l === 'zh' && item[1]) { const p = item[1].split(' '), c = [...w]; inner = `<ruby>${p.length === c.length && !/\d/.test(w) ? c.map((x, k) => `${esc(x)}<rt>${esc(p[k])}</rt>`).join('') : `${esc(w)}<rt>${esc(item[1])}</rt>`}</ruby>`; }
    else if (marks && l !== 'zh' && item[1] === 1) { const parts = entry(help, l, item)?.parts?.split('-'); if (parts && parts.length > 1 && parts.join('').toLowerCase() === w.toLowerCase()) { let at = 0; inner = parts.map((s, k) => { const x = w.slice(at, at += s.length); return `<i class="s${k % 2}">${esc(x)}</i>`; }).join(''); } }
    return `<span class="rw" role="button" data-do="read-word" data-arg="${i}">${inner}</span>`;
  }
  // a full stop or a comma never begins a new line: it stays with the word before it
  const inside = (id, o) => { const m = shown(o.line, o.q), t = o.line.t, out = []; for (let i = 0; i < t.length; i++) { let s = piece(o.line, t[i], i, m), n = 0; while (i + 1 < t.length && /^[^\p{L}\d\s（“‘(＿]$/u.test(word(t[i + 1]))) { i++; n++; s += piece(o.line, t[i], i, m); } out.push(n ? `<span class="nb">${s}</span>` : s); } return out.join(''); };
  const box = id => root.querySelector(`.rl[data-line="${CSS.escape(id)}"]`);
  const clear = () => { root.querySelectorAll('.rw.now').forEach(e => e.classList.remove('now')); };
  function follow() { if (!now) return; const me = now, sec = voice.time(); if (sec == null) { if (now.seen || performance.now() - now.at > 6000) { now = null; clear(); return; } } else { now.seen = true; const o = live.get(now.id), i = o ? wordAt(o.line, sec) : -1; if (i !== now.i) { now.i = i; clear(); if (i >= 0) box(now.id)?.querySelector(`.rw[data-arg="${i}"]`)?.classList.add('now'); } } frame(() => { if (now === me) follow(); }); }
  const keepButton = (l, key) => (book.has(l, key) ? `<p class="keep in">✓ ${esc(book.words.kept())}</p>` : `<button class="keep" data-do="read-keep">${esc(book.words.keep())}</button>`);
  const api = {
    get on() { return !!help; },
    line(id, text, l, q = null, say = text) { const line = help && lineOf(help, id, text); if (!line) { live.delete(id); return esc(text); } const o = { line, q, text, lang: l, say }; live.set(id, o); return `<span class="rl ${l}${shown(line, q) ? ' marks' : ''}" data-line="${esc(id)}">${inside(id, o)}</span>`; },
    has: id => live.has(id), forget() { live.clear(); now = null; },
    tools(id) { const o = live.get(id); if (!o) return ''; return `<button class="quiet rt" data-do="read-slow" data-arg="${esc(id)}">${speaker()}${esc(t('slow'))}</button>${marksOf(o.line, o.q) ? `<button class="quiet rt" data-do="read-marks" data-arg="${esc(id)}" aria-pressed="${on(o.lang)}">${esc(t('marks')[o.lang])}</button>` : ''}`; },
    // the answers one after the other, in the order on the screen; the one that is heard has a mark
    answers: () => `<button class="quiet rt" data-do="read-answers">${speaker()}${esc(t('answers'))}</button>`,
    hearAnswers(q, l) { api.closeCard(); now = null; clear(); const all = [...root.querySelectorAll('.answers .a')], mark = i => all.forEach((b, k) => b.classList.toggle('heard', k === i)); return voice.row(all.map(b => q.choices[+b.dataset.arg]), l, mark); },
    quiet() { voice.endRow?.(); },
    read(id, text, l, slow = false) { api.closeCard(); now = null; clear(); const o = live.get(id), ok = voice.say(text, l, slow ? SLOW : 1); if (ok && o && o.line.t.some(timeOf)) { now = { id, i: -1, at: performance.now(), seen: false }; frame(follow); } return ok; },
    // the text is being read already (a question begins to speak before it is drawn)
    watch(id) { const o = live.get(id); if (o && o.line.t.some(timeOf)) { now = { id, i: -1, at: performance.now(), seen: false }; frame(follow); } },
    slow(id) { const o = live.get(id); return !!o && api.read(id, o.say, o.lang, true); },
    marks(id) { const o = live.get(id); if (!o) return; state.set(o.lang, !on(o.lang)); for (const [k, x] of live) { const e = box(k); if (e && x.lang === o.lang) { e.classList.toggle('marks', shown(x.line, x.q)); e.innerHTML = inside(k, x); } } root.querySelectorAll('[data-do=read-marks]').forEach(b => b.setAttribute('aria-pressed', String(on(o.lang)))); },
    tap(b) {
      const id = b.closest('.rl')?.dataset.line, o = live.get(id); if (!o) return false; const i = +b.dataset.arg, c = cardOf(help, o.line, i, o.q); now = null; clear(); api.closeCard(); b.classList.add('tap');
      const hear = () => voice.word(c, timeOf(o.line.t[i]), o.say, o.lang); hear();
      const key = book && !c.letter ? keyOf(help, o.line.l, o.line.t[i]) : null, mine = key != null && book.able(o.line.l, key); if (mine) book.asked(o.line.l, key, id);
      const l = o.lang, other = [['zh', c.zh], ['ms', c.ms], ['en', c.en]].filter(([k, v]) => v && k !== l), d = document.createElement('div'), desk = b.closest('.desk') ?? root; d.className = `wcard ${b.closest('.pal') ? 'left' : 'right'}`; d.setAttribute('role', 'status');
      d.innerHTML = `${c.pic ? `<div class="pic">${picture({ kind: 'thing', id: c.pic })}</div>` : ''}<div class="wt"><b class="${[...c.word].length > 9 ? 'long' : ''}">${esc(c.word)}</b>${c.reading ? `<span class="py">${esc(c.reading)}</span>` : ''}${c.parts?.length > 1 ? `<span class="py">${c.parts.map((s, k) => `<i class="s${k % 2}">${esc(s)}</i>`).join(l === 'ms' ? '<u>+</u>' : '<u>·</u>')}</span>` : ''}</div>${c.meaning ? `<p>${esc(c.meaning)}</p>` : ''}${other.length ? `<p class="tr">${other.map(([k, v]) => `<span lang="${k}">${esc(v)}</span>`).join('')}</p>` : ''}<div class="wb"><button class="say" data-do="read-again" aria-label="${esc(t('listen'))}">${speaker()}</button><button class="quiet" data-do="read-close">${esc(t('ok'))}</button></div>${mine ? keepButton(o.line.l, key) : ''}`;
      api.put = () => { book.keep(o.line.l, key, id); const k = d.querySelector('.keep'); if (k) k.outerHTML = keepButton(o.line.l, key); };
      desk.append(d); api.again = hear; return true;
    },
    again: () => {}, put: () => {}, closeCard() { root.querySelectorAll('.wcard').forEach(e => e.remove()); root.querySelectorAll('.rw.tap').forEach(e => e.classList.remove('tap')); }, get card() { return !!root.querySelector('.wcard'); },
    get reading() { return now ? { id: now.id, i: now.i } : null; }
  };
  return api;
}
// The look of the reading help; every rule starts with the class of the root it stands in.
export const readerCSS = r => `
${r} .rl{display:inline;overflow-wrap:break-word}${r} .rl.zh{word-break:keep-all;overflow-wrap:anywhere}${r} .rs{white-space:pre-wrap}${r} .nb{white-space:nowrap}
${r} .rw{display:inline-block;border-radius:.32em;padding:0 .08em;margin:0 -.02em;cursor:pointer;touch-action:manipulation;box-shadow:inset 0 -3px 0 #e8d9b4;transition:background .12s}
${r} .rw.now{background:#ffd75e;box-shadow:inset 0 -3px 0 #c78a13}${r} .rw.tap{background:#c9efe9;box-shadow:inset 0 -3px 0 #0f8f88}
${r} .rl ruby{ruby-position:over;ruby-align:center}${r} .rl rt{font-size:max(.5em,12.5px);font-weight:600;color:#5a5f86;line-height:1.05;padding:0 .12em;user-select:none}${r} .rl.marks.zh{line-height:1.62}
${r} .help .rl.marks.zh{line-height:1.5}${r} .help:has(.marks.zh){gap:4px;padding-block:10px}${r} .help:has(.marks.zh) .pic svg{max-height:min(92px,14vh)}${r} .help:has(.marks.zh) h2 .fig{height:46px}
${r} i.s0,${r} i.s1{font-style:normal}${r} i.s1{color:#0c6560}${r} i.s0{color:#22357e}
${r} .rt.quiet{display:inline-flex;align-items:center;gap:7px;padding:5px 14px;font-size:17px}${r} .rt.quiet .ic{width:24px;height:24px;color:#0f8f88}${r} .rt.quiet[aria-pressed=true]{background:#22357e;color:#fff;border-color:#22357e}
${r} .desk{position:relative}${r} .wcard{position:absolute;z-index:3;top:0;bottom:0;margin:auto 0;height:max-content;max-height:100%;overflow:auto;background:#fff;border:4px solid #0f8f88;border-radius:24px;box-shadow:0 10px 28px #1c265452;padding:14px 18px;display:grid;justify-items:center;gap:8px;text-align:center}
${r} .wcard.right{right:0;width:41.5%}${r} .wcard.left{left:0;width:55%}${r} .wcard .pic svg{width:min(150px,24vh);height:min(130px,20vh)}
${r} .wcard .wt{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:center;gap:2px 14px}${r} .wcard b{font-size:clamp(32px,4.6vw,48px);line-height:1.15;color:#1c2654}${r} .wcard b.long{font-size:clamp(24px,3vw,32px)}${r} .wcard .py{font-size:clamp(21px,2.7vw,28px);font-weight:700;color:#0c6560}${r} .wcard .py u{text-decoration:none;color:#b98f45;padding:0 5px;font-weight:500}
${r} .wcard p{font-size:clamp(17px,2vw,21px);line-height:1.35}${r} .wcard .tr{color:#454d74;display:flex;flex-wrap:wrap;justify-content:center;gap:0 16px}${r} .wcard .wb{display:flex;gap:14px;align-items:center}
${r} .wcard .keep{font-size:18px;font-weight:700;border-radius:14px;padding:6px 16px;min-height:44px;background:#ffe9a3;color:#1c2654;border:2px solid #e0a32e;margin:0}${r} .wcard .keep.in{background:none;border:0;color:#0b5f42;display:grid;align-items:center}
${r} .answers .a.heard{border-color:#c78a13;background:#fff3c4;box-shadow:0 4px 0 #c78a13}
@media(max-aspect-ratio:1/1){${r} .wcard.right,${r} .wcard.left{position:fixed;left:12px;right:12px;width:auto;top:auto;bottom:12px;margin:0;max-height:64vh}}
@media(prefers-reduced-motion:reduce){${r} .rw{transition:none}}
`;

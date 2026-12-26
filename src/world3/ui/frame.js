// The frame around all World 3 screens: one root element, one click listener, one clock for the moving figures, one voice.
// A screen is { html(), on: { action(argument, button) }, open(), close() }. It never touches the page outside the root.
import { CSS } from './style.js'; import { say } from '../i18n/text.js'; import { esc } from './pictures.js'; import { speaker } from './icons.js'; import { pose, cheerful, cheerOf } from './art.js'; import { createStage } from '../chapter/stage.js'; import { createVoice, letterOf } from '../voice.js'; import { cleanW3, starsOf } from '../cloud/w3save.js';
const VOICE = { zh: 'zh', ms: 'ms', en: 'en' };
// who stands in a window: [sheet, name there, size, what a mood is called there, pictures a second]
const CAST = { guardian: ['w3-c01-guardian', 'guardian', .92, { calm: 'calmed', '*': 'rest' }, 3], batu: ['w3-c02-batu', 'batu', .82, { calm: 'happy', sad: 'sad', '*': 'rest' }, 2.4], bayu: ['w3-pet-desert-fox', 'fox', 1.25, { '*': 'sit' }, 2.4], heron: ['w3-c03-people', 'heron', 1.3, {}, 3], xiaolu: ['w3-c03-xiaolu', 'xiaolu', .9, { calm: 'happy', sad: 'ask', '*': 'afraid' }, 2.4], drop: ['w3-pet-oasis-spirit', 'drop', 1.25, { '*': 'rest' }, 2.4], mole: ['w3-c04-people', 'mole', 1.3, {}, 3], ajing: ['w3-c04-ajing', 'ajing', .8, { calm: 'happy', '*': 'sad' }, 2.4], dragon: ['w3-pet-crystal-dragon', 'dragon', 1.25, { '*': 'rest' }, 2.4], shasha: ['w3-c05-people', 'shasha', 1.3, {}, 3], bean: ['w3-pet-golden-scarab', 'bean', 1.35, { '*': 'rest' }, 2.4], ashou: ['w3-c05-ashou', 'ashou', .74, { calm: 'happy', sad: 'sad', '*': 'rest' }, 2.4], gigi: ['w3-c06-people', 'gigi', 1.3, {}, 3], sunny: ['w3-c06-sunny', 'sunny', .74, { calm: 'happy', sad: 'sad', '*': 'rest' }, 2.4], tiao: ['w3-c07-people', 'tiao', 1.35, {}, 3], fu: ['w3-c07-people', 'fu', 1.3, {}, 3], dengdeng: ['w3-c07-dengdeng', 'dengdeng', .78, { calm: 'happy', sad: 'sad', '*': 'rest' }, 2.4], yuan: ['w3-c08-people', 'yuan', 1.25, {}, 3], owl: ['w3-pet-starlight-owl', 'owl', 1.35, { '*': 'rest' }, 1.8], mili: ['w3-c09-mili', 'mili', 1.3, {}, 3], shishi: ['w3-c09-shishi', 'shishi', .72, { calm: 'happy', sad: 'sad', '*': 'rest' }, 2.4], yaoyao: ['w3-c10-yaoyao', 'yaoyao', .62, { calm: 'happy', sad: 'sad', '*': 'rest' }, 2.2], beibei: ['w3-c08-beibei', 'beibei', .72, { calm: 'happy', sad: 'sad', '*': 'rest' }, 2.4], ...Object.fromEntries(['luna', 'mimi', 'coco'].map(n => ['teach-' + n, ['w3-teachers', n, .95, {}, 2.6]])) }, FOLK = ['w3-c01-people', null, 1.42, {}, 3];
export function createFrame({ mount, port, data, art, sounds = {}, sync = null, now = () => Date.now(), newId = () => crypto.randomUUID(), rand = Math.random, shield = false, onClose = () => {} }) {
  const root = document.createElement('div'); root.className = 'w3'; const style = document.createElement('style'); style.textContent = CSS; const view = document.createElement('div'); view.style.cssText = 'flex:1;display:flex;flex-direction:column;min-height:0'; const over = document.createElement('div'); root.append(style, view, over);
  // shield: inside the game World 3 stands in a shadow root, so no style rule of the game reaches it, and none of ours gets out
  const host = shield ? document.createElement('div') : root; if (shield) { host.id = 'world3'; host.style.all = 'initial'; host.attachShadow({ mode: 'open' }).append(root); } mount.append(host);
  const voice = createVoice({ ...sounds, speak: (text, l) => port.speak(text, l), hush: () => port.hush?.(), talking: on => port.talking?.(on) }); let screen = null, overOn = null, timer = 0, dead = false, clock = 0; const stages = new Map();
  const x = {
    root, port, data, art, sync, now, newId, rand, esc,
    t: (key, v) => say(port.lang(), key, v), lang: () => port.lang(), w3: () => cleanW3(port.player().w3), stars: () => starsOf(cleanW3(port.player().w3)),
    // one change = one save; if the tablet cannot save, the child is told and nothing has changed
    save(change, quiet = false) { let refused = false; const ok = port.commit(p => { const r = change(p); refused = r === false; return r; }); if (!ok && !refused && !quiet) x.toast(x.t('nosave')); return ok; },
    // the heroes speak with their own voices in the language of the game; then() follows when they have finished
    says(who, key, then, whole) { return voice.hero(who === 'hero' ? port.player().char : who, key, port.lang(), then, whole); },
    read(text, lang = port.lang()) { return voice.say(text, VOICE[lang] ?? lang); }, hush() { voice.stop(); port.hush(); }, letter(id, text, lang) { return voice.letter(id, text, lang); }, letterOn(text, lang) { const l = letterOf(text, lang); return l && voice.knows(l.id) ? { ...l, lang } : null; },
    speaker: (text, lang) => `<button class="say" data-do="say" data-arg="${esc(text)}" data-lang="${lang ?? port.lang()}" aria-label="${esc(x.t('listen'))}">${speaker()}</button>`,
    figure: (who, anim = 'idle', cls = '') => `<canvas class="fig ${cls}" width="${cls.includes('mini') ? 160 : 480}" height="${cls.includes('mini') ? 160 : 480}" data-figure="${who}" data-anim="${anim}" aria-hidden="true"></canvas>`,
    show(next) { x.closeBox(); x.hush(); screen?.close?.(); screen = next; x.draw(); root.scrollTop = 0; next.open?.(); },
    // something came from the cloud: only screens that say so are drawn again, and never under an open window
    changed() { if (!dead && screen?.live && !overOn) x.draw(); },
    draw() { root.lang = port.lang(); view.innerHTML = screen.html(); figures(); },
    box(html, on = {}) { overOn = on; over.innerHTML = `<div class="veil" role="dialog" aria-modal="true"><div class="box">${html}</div></div>`; figures(); over.querySelector('button')?.focus?.({ preventScroll: true }); }, closeBox() { over.innerHTML = ''; overOn = null; }, get boxed() { return !!overOn; },
    toast(text) { root.querySelector('.toast')?.remove(); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = text; root.append(d); clearTimeout(timer); timer = setTimeout(() => d.remove(), 2600); },
    // the painted ground of a chapter is kept while World 3 is open: painting it takes a moment on a tablet
    stage(ch) { for (const [id, s] of stages) if (id !== ch.id) { s.free(); stages.delete(id); }   // one painted ground at a time: a tablet has little memory
      if (!stages.has(ch.id)) stages.set(ch.id, createStage({ ch: ch.map, look: ch.look, scene: ch.scene, art, drawHero: port.hero })); return stages.get(ch.id); },
    get screen() { return screen; }, get dead() { return dead; },
    close() { if (dead) return; dead = true; x.hush(); screen?.close?.(); clearTimeout(timer); cancelAnimationFrame(clock); host.remove(); for (const s of stages.values()) s.free(); stages.clear(); art.free(); onClose(); }
  };
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-do]'); if (!b || b.disabled || !root.contains(b)) return; const { do: what, arg, lang } = b.dataset;
    if (what === 'say') { if (!x.read(arg, lang)) x.toast(x.t('novoice')); return; } if (what === 'letter') { x.letter(arg, b.dataset.word, lang); return; } const on = over.contains(b) ? overOn : screen?.on; if (on?.[what]) { port.tap(); on[what](arg, b); }
  });
  // moving figures in the screens: the hero with the game's own pictures, people of World 3 with ours, twelve times a second
  const calm = matchMedia?.('(prefers-reduced-motion:reduce)').matches; let last = 0;
  function paint(t) { for (const c of root.querySelectorAll('canvas[data-figure]')) { const g = c.getContext('2d'), { figure: who, anim } = c.dataset, s = t / 1000; const z = c.width / 240; g.setTransform(z, 0, 0, z, 0, 0); g.clearRect(0, 0, 240, 240); const joy = who === 'hero' && anim === 'cheer' ? art.load(cheerOf(port.player().char, port.wear?.(true))) : null; joy?.done.catch(() => {}); if (joy?.ready) cheerful(g, joy.img, port.player().char, 120, 228, 186, calm ? 3 : s * 9); else if (who === 'hero') { port.hero(g, { char: port.player().char, wear: port.wear?.(true), dir: 'front', face: 1, hp: 1, move: false, motion: anim === 'cheer' ? { kind: 1, elapsed: s % .9, duration: .9 } : null }, 120, 226, 190, calm ? 0 : s); } else { const [sheet, name, k, moods, speed] = CAST[who] ?? FOLK, o = art.load(sheet), a = moods[anim] ?? moods['*'] ?? anim; o.done.catch(() => {}); if (o.ready) pose(g, o, name ?? who, a, calm ? 0 : Math.floor(s * (a === 'talk' ? 5 : speed)), CAST[who] ? 120 : 116, 228, k); } } }
  const figures = () => { try { paint(performance.now()); } catch { /* a picture is still loading */ } };
  const tick = t => { if (dead) return; clock = requestAnimationFrame(tick); if (t - last < 83 || document.hidden) return; last = t; paint(t); screen?.tick?.(t); }; clock = requestAnimationFrame(tick);
  return x;
}

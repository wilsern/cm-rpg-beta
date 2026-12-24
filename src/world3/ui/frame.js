// The frame around all World 3 screens: one root element, one click listener, one clock for the moving figures, one voice.
// A screen is { html(), on: { action(argument, button) }, open(), close() }. It never touches the page outside the root.
import { CSS } from './style.js'; import { say } from '../i18n/text.js'; import { esc } from './pictures.js'; import { speaker } from './icons.js'; import { pose } from './art.js'; import { createStage } from '../chapter/stage.js'; import { cleanW3, starsOf } from '../cloud/w3save.js';
const VOICE = { zh: 'zh', ms: 'ms', en: 'en' };
export function createFrame({ mount, port, data, art, sync = null, now = () => Date.now(), newId = () => crypto.randomUUID(), rand = Math.random, shield = false, onClose = () => {} }) {
  const root = document.createElement('div'); root.className = 'w3'; const style = document.createElement('style'); style.textContent = CSS; const view = document.createElement('div'); view.style.cssText = 'flex:1;display:flex;flex-direction:column;min-height:0'; const over = document.createElement('div'); root.append(style, view, over);
  // shield: inside the game World 3 stands in a shadow root, so no style rule of the game reaches it, and none of ours gets out
  const host = shield ? document.createElement('div') : root; if (shield) { host.id = 'world3'; host.style.all = 'initial'; host.attachShadow({ mode: 'open' }).append(root); } mount.append(host);
  let screen = null, overOn = null, timer = 0, dead = false, clock = 0; const stages = new Map();
  const x = {
    root, port, data, art, sync, now, newId, rand, esc,
    t: (key, v) => say(port.lang(), key, v), lang: () => port.lang(), w3: () => cleanW3(port.player().w3), stars: () => starsOf(cleanW3(port.player().w3)),
    // one change = one save; if the tablet cannot save, the child is told and nothing has changed
    save(change, quiet = false) { let refused = false; const ok = port.commit(p => { const r = change(p); refused = r === false; return r; }); if (!ok && !refused && !quiet) x.toast(x.t('nosave')); return ok; },
    read(text, lang = port.lang()) { return port.speak(text, VOICE[lang] ?? lang) !== false; },
    speaker: (text, lang) => `<button class="say" data-do="say" data-arg="${esc(text)}" data-lang="${lang ?? port.lang()}" aria-label="${esc(x.t('listen'))}">${speaker()}</button>`,
    figure: (who, anim = 'idle', cls = '') => `<canvas class="fig ${cls}" width="240" height="240" data-figure="${who}" data-anim="${anim}" aria-hidden="true"></canvas>`,
    show(next) { x.closeBox(); port.hush(); screen?.close?.(); screen = next; x.draw(); root.scrollTop = 0; next.open?.(); },
    // something came from the cloud: only screens that say so are drawn again, and never under an open window
    changed() { if (!dead && screen?.live && !overOn) x.draw(); },
    draw() { root.lang = port.lang(); view.innerHTML = screen.html(); figures(); },
    box(html, on = {}) { overOn = on; over.innerHTML = `<div class="veil" role="dialog" aria-modal="true"><div class="box">${html}</div></div>`; figures(); over.querySelector('button')?.focus?.({ preventScroll: true }); }, closeBox() { over.innerHTML = ''; overOn = null; }, get boxed() { return !!overOn; },
    toast(text) { root.querySelector('.toast')?.remove(); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = text; root.append(d); clearTimeout(timer); timer = setTimeout(() => d.remove(), 2600); },
    // the painted ground of a chapter is kept while World 3 is open: painting it takes a moment on a tablet
    stage(ch) { if (!stages.has(ch.id)) stages.set(ch.id, createStage({ ch: ch.map, look: ch.look, art, drawHero: port.hero })); return stages.get(ch.id); },
    get screen() { return screen; }, get dead() { return dead; },
    close() { if (dead) return; dead = true; port.hush(); screen?.close?.(); clearTimeout(timer); cancelAnimationFrame(clock); host.remove(); for (const s of stages.values()) s.free(); stages.clear(); art.free(); onClose(); }
  };
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-do]'); if (!b || b.disabled || !root.contains(b)) return; const { do: what, arg, lang } = b.dataset;
    if (what === 'say') { if (!x.read(arg, lang)) x.toast(x.t('novoice')); return; } const on = over.contains(b) ? overOn : screen?.on; if (on?.[what]) { port.tap(); on[what](arg, b); }
  });
  // moving figures in the screens: the hero with the game's own pictures, people of World 3 with ours, twelve times a second
  const calm = matchMedia?.('(prefers-reduced-motion:reduce)').matches; let last = 0;
  function paint(t) { for (const c of root.querySelectorAll('canvas[data-figure]')) { const g = c.getContext('2d'), { figure: who, anim } = c.dataset, s = t / 1000; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 240, 240); if (who === 'hero') { port.hero(g, { char: port.player().char, dir: 'front', face: 1, hp: 1, move: false, motion: anim === 'cheer' ? { kind: 1, elapsed: s % .9, duration: .9 } : null }, 120, 226, 190, calm ? 0 : s); } else { const [sheet, name, k] = who === 'guardian' ? ['w3-c01-guardian', who, .92] : ['w3-c01-people', who, 1.42], o = art.load(sheet), a = who === 'guardian' ? (anim === 'calm' ? 'calmed' : 'rest') : anim; o.done.catch(() => {}); if (o.ready) pose(g, o, name, a, calm ? 0 : Math.floor(s * (a === 'talk' ? 5 : 3)), who === 'guardian' ? 120 : 116, 228, k); } } }
  const figures = () => { try { paint(performance.now()); } catch { /* a picture is still loading */ } };
  const tick = t => { if (dead) return; clock = requestAnimationFrame(tick); if (t - last < 83 || document.hidden) return; last = t; paint(t); screen?.tick?.(t); }; clock = requestAnimationFrame(tick);
  return x;
}

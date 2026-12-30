// The player for every recorded voice.   mouth(src) is used like new Audio(src)
// On an iPhone or iPad a sound may begin by itself only if its player was started by a tap before, and Safari cannot play a file straight
// out of the offline store. So there one player is woken by the first tap and says everything, one thing after the other, and a file is
// taken into memory first. Every other device gets a player of its own for each sound, as always.
const nav = globalThis.navigator ?? {}, APPLE = /iP(hone|ad|od)/.test(nav.userAgent ?? '') || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
const SILENCE = 'data:audio/mpeg;base64,//MUxAAAAANIAAAAAExBTUUzLjEwMAAA//MUxAAAAANIAAAAAExBTUUzLjEwMAAA//MUxAAAAANIAAAAAExBTUUzLjEwMAAA//MUxAAAAANIAAAAAExBTUUzLjEwMAAA//MUxAAAAANIAAAAAExBTUUzLjEwMAAA//MUxAAAAANIAAAAAExBTUUzLjEwMAAA//MUxAAAAANIAAAAAExBTUUzLjEwMAAA';
let el = null, turn = null, awake = false;
function player() { if (!el) { el = new Audio(); el.preload = 'auto'; for (const k of ['ended', 'playing', 'loadedmetadata', 'error']) el.addEventListener(k, e => { const t = turn; if (!t?.begun) return; if (k === 'ended' || k === 'error') { turn = null; t.off = true; t.free(); } t['on' + k]?.(e); }); } return el; }
class Turn {
  constructor(src) { this.from = src; this.begun = false; this.off = false; this.defaultPlaybackRate = 1; }
  async play() {
    const old = turn, a = player(); turn = this; if (old && old !== this) { old.off = true; old.free(); old.onended?.(); }   // somebody else in the game was speaking: for him it is over
    if (!/^(blob|data):/.test(this.from)) { const r = await fetch(this.from); if (!r.ok) throw new Error(this.from); this.own = URL.createObjectURL(await r.blob()); }
    if (this.off) { this.free(); throw new DOMException('stopped', 'AbortError'); }
    this.begun = true; a.src = this.own ?? this.from; a.preservesPitch = true; a.defaultPlaybackRate = a.playbackRate = this.defaultPlaybackRate; await a.play(); awake = true;
  }
  pause() { if (this.off) return; this.off = true; if (turn === this) { turn = null; if (this.begun) el.pause(); } this.free(); }
  free() { if (this.own) { URL.revokeObjectURL(this.own); this.own = null; } }
  get currentTime() { return turn === this && this.begun ? el.currentTime : 0; }
  get src() { return this.from; } set src(v) { if (!v) this.pause(); }
}
if (APPLE && globalThis.document) { const wake = () => { if (awake) { document.removeEventListener('click', wake, true); return; } if (turn) return; const a = player(); a.src = SILENCE; a.play().then(() => { awake = true; }, () => { /* the next tap */ }); }; document.addEventListener('click', wake, true); }
export const mouth = src => (APPLE ? new Turn(src) : new Audio(src));

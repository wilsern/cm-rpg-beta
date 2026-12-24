// One PeerManager owns the PeerJS peer and its single data connection. Every handler is attached here and
// removed on close, and the old peer is destroyed before a new one starts, so listeners never double up.
// Status: off | starting | waiting (host, no partner) | connecting | connected | retry | failed
import { clean, hostId, guestId, guestPrefix, PEER_APP } from './protocol.js';
import { Retry } from './reconnect.js';

let loading = null;
// PeerJS is stored in the repository (vendor/) and only loaded when two-tablet play starts.
export function loadPeerJS() {
  if (window.peerjs?.Peer) return Promise.resolve(window.peerjs.Peer);
  return loading || (loading = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = 'vendor/peerjs.min.js';
    s.onload = () => (window.peerjs?.Peer ? res(window.peerjs.Peer) : rej(new Error('peerjs')));
    s.onerror = () => { loading = null; s.remove(); rej(new Error('peerjs')); };
    document.head.append(s);
  }));
}

// null = the free PeerJS cloud server. Otherwise "host:port/path", optionally starting with http:// or https://.
export function serverOpts(server) {
  if (!server) return {};
  const m = /^(?:(https?):\/\/)?([^/:]+)(?::(\d+))?(\/.*)?$/.exec(String(server).trim());
  if (!m) return {};
  const secure = m[1] ? m[1] === 'https' : !/^(localhost|127\.|192\.168\.|10\.)/.test(m[2]);
  return { host: m[2], port: +(m[3] || (secure ? 443 : 80)), path: m[4] || '/', secure };
}

const ATTEMPT_TIMEOUT = 8000, HEARTBEAT = 1000, DEAD_AFTER = 3500;   // three missed pings = disconnected
const LANE_QUIET = 3000;   // nothing on the fast lane for this long: use the main one

export class PeerManager {
  constructor(handlers = {}) {
    this.h = handlers;          // onMsg(msg), onOpen(), onClose(), onStatus(status, n, reason)
    this.status = 'off'; this.n = 0; this.reason = '';
    this.peer = null; this.conn = null; this.fast = null; this.fastAt = -1e9; this.gen = 0; this.alive = false; this.timers = new Set();
    this.rtt = null; this.lastSeen = 0; this.muteUntil = 0; this.retry = new Retry();
  }
  get connected() { return !!this.conn?.open && this.status === 'connected'; }

  start(role, code, server) {
    this.stop(true);
    Object.assign(this, { role, code, server, alive: true, retry: new Retry() });
    this._open();
  }
  stop(quiet) {
    if (this.conn?.open) { try { this.conn.send({ t: 'bye', why: 'leave' }); } catch (e) { /* closing anyway */ } }
    this.alive = false; this.gen++; this._teardown();
    if (!quiet) this._status('off');
  }
  send(m, lane = null) {
    if (!this.conn?.open || performance.now() < this.muteUntil) return false;
    try { if (lane) lane.send(JSON.stringify(m)); else this.conn.send(m); return true; } catch (e) { return false; }
  }
  // Movement/snapshot updates are replaceable; never pile stale ones behind reliable actions.
  sendRealtime(m) {
    const lane = this.fast?.readyState === 'open' && performance.now() - this.fastAt < LANE_QUIET ? this.fast : null;
    if (lane ? lane.bufferedAmount > 32768 : (this.conn?.bufferSize || 0) > 0 || (this.conn?.dataChannel?.bufferedAmount || 0) > 65536) return false;
    return this.send(m, lane);
  }
  // The second lane of the same connection, for pictures and movement that are replaced many times a second. A packet the
  // Wi-Fi loses here is simply gone; on the main lane everything behind it has to wait until it was sent again.
  // Both tablets open their end with the same number. It is used only while the other tablet is heard on it ("hi" with
  // every heartbeat); otherwise the main lane carries everything, as before.
  _openFast(conn) {
    this.fast = null; this.fastAt = -1e9;
    try {
      const ch = conn.peerConnection.createDataChannel('fast', { negotiated: true, id: 100, ordered: false, maxRetransmits: 0 });
      ch.onopen = () => this._hi();
      ch.onmessage = e => {
        if (this.conn !== conn || performance.now() < this.muteUntil) return;
        this.fastAt = performance.now(); if (e.data === 'hi') return;
        let m; try { m = JSON.parse(e.data); } catch (err) { return; }
        this._in(conn, m);
      };
      this.fast = ch;
    } catch (e) { /* the main lane is enough */ }
  }
  // Test hook: behave as if the router were off for ms (nothing in or out), so the heartbeat notices.
  muteForTest(ms) { this.muteUntil = performance.now() + ms; }

  _status(s, n = 0, reason = '') { this.status = s; this.n = n; this.reason = reason; this.h.onStatus?.(s, n, reason); }
  _later(fn, ms) { const t = setTimeout(() => { this.timers.delete(t); fn(); }, ms); this.timers.add(t); return t; }
  _every(fn, ms) { const t = setInterval(fn, ms); this.timers.add(t); return t; }

  _teardown() {
    for (const t of this.timers) { clearTimeout(t); clearInterval(t); }
    this.timers.clear();
    this.fast = null;
    if (this.conn) { const c = this.conn; this.conn = null; c.removeAllListeners?.(); try { c.close(); } catch (e) { /* already closed */ } }
    if (this.peer) { const p = this.peer; this.peer = null; p.removeAllListeners?.(); try { p.destroy(); } catch (e) { /* already gone */ } }
  }

  async _open() {
    const gen = ++this.gen;
    this._teardown();
    this._status(this.role === 'host' ? 'starting' : 'connecting', this.retry.n);
    let Peer;
    try { Peer = await loadPeerJS(); } catch (e) { if (gen === this.gen) this._status('failed', 0, 'load'); return; }
    if (gen !== this.gen || !this.alive) return;
    let peer;
    try { peer = new Peer(this.role === 'host' ? hostId(this.code) : guestId(this.code), { debug: 0, ...serverOpts(this.server) }); }
    catch (e) { this._status('failed', 0, 'webrtc'); return; }
    this.peer = peer;
    if (this.role === 'guest') this._later(() => { if (gen === this.gen && !this.connected) this._tryFailed('timeout'); }, ATTEMPT_TIMEOUT);

    peer.on('open', () => {
      if (gen !== this.gen) return;
      if (this.role === 'host') { this.retry.reset(); if (!this.conn) this._status('waiting'); return; }
      this._attach(peer.connect(hostId(this.code), { reliable: true, serialization: 'json', metadata: { app: PEER_APP } }), gen);
    });
    peer.on('connection', conn => {
      if (gen !== this.gen || this.role !== 'host') return;
      const okId = typeof conn.peer === 'string' && conn.peer.startsWith(guestPrefix(this.code));
      if (!okId || conn.metadata?.app !== PEER_APP) { try { conn.close(); } catch (e) { /* ignore */ } return; }
      this._attach(conn, gen);
    });
    // Lost the connection server only: an open game connection keeps working; re-register in the background.
    peer.on('disconnected', () => {
      this._later(() => { if (gen === this.gen && this.peer === peer && peer.disconnected && !peer.destroyed) { try { peer.reconnect(); } catch (e) { /* next try */ } } }, 3000);
    });
    peer.on('error', err => {
      if (gen !== this.gen) return;
      const type = err?.type || '';
      if (type === 'browser-incompatible') return this._status('failed', 0, 'webrtc');
      if (type === 'peer-unavailable') return this._tryFailed('nohost');
      if (type === 'unavailable-id') return this._tryFailed('busy');
      if (!this.connected) this._tryFailed(type || 'error');
    });
  }

  _tryFailed(reason) {
    if (!this.alive) return;
    this.gen++;                 // ignore anything the failed peer still reports
    this._teardown();
    if (this.retry.next()) { this._status('retry', this.retry.n, reason); this._later(() => this._open(), this.retry.gap); }
    else this._status('failed', this.retry.max, reason);
  }

  _attach(conn, gen) {
    if (this.conn && this.conn !== conn) {   // a newer connection from the other tablet replaces the old one
      const old = this.conn; this.conn = null; old.removeAllListeners?.(); try { old.close(); } catch (e) { /* ignore */ }
    }
    this.conn = conn;
    conn.on('open', () => {
      if (gen !== this.gen || this.conn !== conn) return;
      this.lastSeen = performance.now(); this.retry.reset(); this._status('connected');
      this._openFast(conn);
      this._every(() => this._beat(conn), HEARTBEAT);
      this.h.onOpen?.();
    });
    conn.on('data', raw => this._in(conn, raw));
    conn.on('close', () => this._lost(conn));
    conn.on('error', () => this._lost(conn));
  }

  _hi() { if (this.fast?.readyState === 'open' && performance.now() >= this.muteUntil) { try { this.fast.send('hi'); } catch (e) { /* next time */ } } }

  _in(conn, raw) {
    if (this.conn !== conn || performance.now() < this.muteUntil) return;
    this.lastSeen = performance.now();
    const m = clean(raw); if (!m) return;
    if (m.t === 'ping') { this.send({ t: 'pong', k: m.k }); return; }
    if (m.t === 'pong') {const r=performance.now()-m.k;if(r>=0&&r<10000)this.rtt=Math.round(r);return;}
    this.h.onMsg?.(m);
  }

  _beat(conn) {
    if (this.conn !== conn) return;
    this.send({ t: 'ping', k: Math.round(performance.now()) }); this._hi();
    if (performance.now() - this.lastSeen > DEAD_AFTER) this._lost(conn);
  }

  _lost(conn) {
    if (conn !== this.conn) return;
    this.conn = null; this.fast = null; conn.removeAllListeners?.(); try { conn.close(); } catch (e) { /* ignore */ }
    for (const t of this.timers) { clearInterval(t); } // stop the heartbeat; retries set new timers
    this.timers.clear();
    this.h.onClose?.();
    if (!this.alive) return;
    if (this.role === 'host') this._status('waiting');
    else this._tryFailed('lost');
  }
}

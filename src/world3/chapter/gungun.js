// Gungun the tumbleweed and the windmill (both approved by the owner on 26 December 2026).
// Gungun lives beside the story: he hops with the wind, blows sand when somebody comes close, and falls asleep after two bumps. Nothing is
// hurt, nothing is won, nothing is saved, and every tablet moves its own ones, so no message has to travel.
export const MOVES = { idle: [0, 4], hop: [4, 6], puff: [10, 4], hit: [14, 2], down: [16, 3] };
export function gungun(c, img, what, i, x, y, size, left = false) { if (!img) return; const [a, n] = MOVES[what], f = a + (((Math.floor(i) % n) + n) % n); c.save(); c.translate(x, y); if (left) c.scale(-1, 1); c.drawImage(img, (f % 7) * 240 + 1, Math.floor(f / 7) * 240 + 1, 238, 238, -size / 2, -size * .925, size, size); c.restore(); }
// The tower is one picture, the sails are another one. Seen from 30 degrees above, the turning circle is 0.866 as high as wide.
export function sails(c, tower, wheel, x, y, k, angle) { if (!tower || !wheel) return; c.drawImage(tower, x - 195 * k, y - 419 * k, tower.width * k, tower.height * k); c.save(); c.translate(x, y - (2.52 * .866 - .98 * .5) * 130 * k); c.scale(k, k * .866); c.rotate(angle); c.drawImage(wheel, -188.5, -188.5); c.restore(); }
export const NEAR = 96, REACH = 120, SLEEP = 9, HOP = .75, STEP = 66, SIZE = 104;
// homes: [[x of the left end, y, how far to the right]]
export function createGunguns(homes) {
  const all = homes.map(([x, y, w], i) => ({ x0: x, y, w, x: x + w * (i % 2 ? .7 : .2), dir: i % 2 ? -1 : 1, mode: 'hop', at: 0, bumps: 0, from: null })), go = (g, mode) => { g.mode = mode; g.at = 0; g.from = g.x; };
  return {
    list: all,
    step(dt, heroes) {
      for (const g of all) {
        g.at += dt; const h = heroes.find(q => Math.hypot(q.x - g.x, (q.y - g.y) * 1.4) < NEAR);
        if (g.mode === 'hop') { g.from ??= g.x; if (g.at >= HOP) { g.x = g.from + g.dir * STEP; if (g.x > g.x0 + g.w - STEP) g.dir = -1; else if (g.x < g.x0 + STEP) g.dir = 1; go(g, h ? 'puff' : Math.sin(g.x * 7.3 + g.y) > .72 ? 'idle' : 'hop'); if (h && g.mode === 'puff') g.dir = h.x > g.x ? -1 : 1; } }
        else if (g.mode === 'idle') { if (h) { g.dir = h.x > g.x ? -1 : 1; go(g, 'puff'); } else if (g.at > 1.6) go(g, 'hop'); }
        else if (g.mode === 'puff') { if (g.at > .7) { if (g.x + g.dir * STEP > g.x0 + g.w || g.x + g.dir * STEP < g.x0) g.dir *= -1; go(g, 'hop'); } }
        else if (g.mode === 'hit') { if (g.at > .45) { if (g.bumps >= 2) go(g, 'down'); else go(g, 'puff'); } }
        else if (g.mode === 'down' && g.at > SLEEP) { g.bumps = 0; go(g, 'idle'); }
      }
    },
    // A hero swings: the nearest one in reach is bumped. Gives him back, so that the screen can make the sound.
    strike(h) { const g = all.filter(q => q.mode !== 'down' && q.mode !== 'hit' && Math.hypot(q.x - h.x, (q.y - h.y) * 1.4) < REACH).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0]; if (!g) return null; if (g.mode === 'hop') g.x = where(g).x; g.bumps++; go(g, 'hit'); return g; },
    draw(c, img, t, see, put, calm) {
      for (const g of all) { const p = where(g); if (!see(p.x, g.y, 90)) continue; put(g.y, () => { c.save(); c.fillStyle = 'rgba(74,42,20,.28)'; c.beginPath(); c.ellipse(p.x, g.y, 30 - p.up * .15, 8, 0, 0, 7); c.fill(); if (g.mode === 'puff') { c.fillStyle = 'rgba(247,222,170,.7)'; for (let k = 0; k < 6; k++) { const q = g.at / .7, d = 20 + q * 52; c.globalAlpha = Math.max(0, .75 * (1 - q)); c.beginPath(); c.arc(p.x - g.dir * d + Math.cos(k * 2.1) * 12, g.y - 26 + Math.sin(k * 1.7) * 13, 7 + q * 9, 0, 7); c.fill(); } } c.restore();
        gungun(c, img, g.mode, g.mode === 'hop' ? p.frame : g.mode === 'down' ? (g.at < .3 ? 0 : 1 + Math.floor(calm ? 0 : t * 1.4) % 2) : g.mode === 'idle' ? (calm ? 0 : t * 3) : g.mode === 'puff' ? Math.min(3, g.at / .7 * 4) : g.at * 5, p.x, g.y, SIZE, g.dir < 0);
        if (g.mode === 'down') { c.save(); c.fillStyle = '#fff'; c.strokeStyle = '#7a5a4a'; c.lineWidth = 3; c.lineJoin = 'round'; c.font = '800 20px system-ui,sans-serif'; for (let k = 0; k < 3; k++) { const q = calm ? k / 3 : (t * .5 + k / 3) % 1; c.globalAlpha = 1 - q; c.strokeText('z', p.x + 18 + q * 20, g.y - 62 - q * 34); c.fillText('z', p.x + 18 + q * 20, g.y - 62 - q * 34); } c.restore(); } }); }
    }
  };
}
// Where he is while he hops: crouch, fly, land.
export function where(g) { if (g.mode !== 'hop') return { x: g.x, up: 0, frame: 0 }; const f = Math.min(1, g.at / HOP), q = Math.max(0, Math.min(1, (f - .16) / .62)), e = q * q * (3 - 2 * q); return { x: (g.from ?? g.x) + g.dir * STEP * e, up: Math.sin(Math.PI * q) * 40, frame: [.14, .30, .48, .64, .80, 1.01].findIndex(v => f < v) }; }

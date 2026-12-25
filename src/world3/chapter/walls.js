// Low walls of the halls in Chapters 9 and 10, made of painted pieces: across the screen every piece is 200 map pixels wide, to the
// back 38. The same numbers as in the map (blocks), so a wall that is seen is a wall that stops a hero.
export function across(y, parts, kinds = ['h0', 'h1', 'h2'], post = 'post') {
  return parts.flatMap(([a, b], q) => { const n = Math.max(1, Math.ceil((b - a) / 200 - .05)), step = n > 1 ? (b - a - 200) / (n - 1) : 0, out = Array.from({ length: n }, (_, i) => [kinds[(i * 2 + q + Math.round(y / 100)) % 5 === 0 ? 1 : (i + q) % 3 === 1 ? 2 : 0], Math.round(a + 100 + i * step), y]); if (a > 70) out.push([post, a + 10, y + 1]); if (b < 2330) out.push([post, b - 10, y + 1]); return out; });
}
export function back(x, parts, kind = 'v', post = 'post') { return parts.flatMap(([a, b]) => { const n = Math.max(1, Math.round((b - a) / 38)), out = Array.from({ length: n }, (_, k) => [kind, x, Math.round(a + (b - a) * (k + .5) / n)]); out.push([post, x, a + 4], [post, x, b + 2]); return out; }); }

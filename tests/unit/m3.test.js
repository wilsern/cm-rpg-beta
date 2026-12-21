// M3 rules that need no GPU: quality profiles, adaptive resolution, the first-10-seconds measurement,
// the hero-preview turning views, and the new graphics settings in saves.
import { test, ok, eq } from '../harness.js';
import { PROFILES, profileFor, AdaptiveScale, Benchmark, viewForYaw, FRAME_MS, MIN_SCALE } from '../../src/render-3d/quality.js';
import { fix } from '../../src/systems/migrate-v1.js';
import { V1_SAMPLE } from './migrate.test.js';

test('quality: Low by default, as the plan sets it for the realme Pad X', () => {
  eq([PROFILES.low.scale, PROFILES.medium.scale, PROFILES.high.scale], [.6, .8, 1]);
  eq([PROFILES.low.particles, PROFILES.medium.particles, PROFILES.high.particles], [60, 150, 300]);
  eq([PROFILES.low.shadows, PROFILES.high.shadows], [false, true]);
  eq(profileFor('auto', null), PROFILES.low); eq(profileFor('auto', 'medium'), PROFILES.medium); eq(profileFor('high', 'low'), PROFILES.high);
  ok(Math.abs(FRAME_MS - 33.3) < .1, '30 FPS cap');
});
test('adaptive resolution: 3 s over 36 ms drops one step, down to 0.5; 10 smooth seconds raise it', () => {
  const a = new AdaptiveScale(.8); let changed = false;
  for (let i = 0; i < 70; i++) changed = a.frame(45) || changed;   // 3.15 s of slow frames
  ok(changed); eq(a.scale, .7);
  for (let i = 0; i < 400; i++) a.frame(50); eq(a.scale, MIN_SCALE, 'never below 0.5');
  for (let i = 0; i < 310; i++) a.frame(33); eq(a.scale, .6, 'one step up after 10 s');
  for (let i = 0; i < 2000; i++) a.frame(33); eq(a.scale, .8, 'never above the profile');
});
test('first-10-seconds measurement recommends Medium only with plenty of spare frames', () => {
  const fast = new Benchmark(); let r = null; for (let i = 0; i < 700 && !r; i++) r = fast.tick(16.7); eq(r, 'medium');
  const slow = new Benchmark(); r = null; for (let i = 0; i < 400 && !r; i++) r = slow.tick(33.4); eq(r, 'low');
});
test('hero preview: turning picks the matching 2D view', () => {
  eq([0, 45, 90, 135, 180, 225, 270, 315, 360, -90].map(d => viewForYaw(d).v + (viewForYaw(d).mirror ? '-m' : '')), ['front', 'front45', 'sideR', 'back45', 'back', 'back45-m', 'sideL', 'front45-m', 'front', 'sideL']);
});
test('save: graphics settings default to 2D, auto quality and tap-to-walk; bad values reset', () => {
  const s = fix(structuredClone(V1_SAMPLE)).settings;
  eq([s.renderer, s.gfx, s.gfxRec, s.controls], ['canvas', 'auto', null, 'tap']);
  const d = structuredClone(V1_SAMPLE); d.ver = 2; Object.assign(d.settings, { renderer: 'webgpu', gfx: 'ultra', gfxRec: 'x', controls: 'mouse' });
  const t = fix(d).settings; eq([t.renderer, t.gfx, t.gfxRec, t.controls], ['canvas', 'auto', null, 'tap']);
  const e = structuredClone(V1_SAMPLE); e.ver = 2; Object.assign(e.settings, { renderer: 'three', gfx: 'medium', gfxRec: 'low', controls: 'stick' });
  const u = fix(e).settings; eq([u.renderer, u.gfx, u.gfxRec, u.controls], ['three', 'medium', 'low', 'stick']);
});

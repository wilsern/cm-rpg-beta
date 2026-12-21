// 3D quality profiles and frame pacing (plan section 6). No Three.js here, so it can be unit-tested.
// Low is the default for the realme Pad X (Snapdragon 695). "auto" starts on Low and recommends a profile
// after measuring the first 10 seconds of 3D play; the parent can pick another in the Parent Panel.
export const PROFILES = {
  low: { scale: .6, shadows: false, particles: 60, ground: 1024, lights: 0, fog: true },
  medium: { scale: .8, shadows: false, particles: 150, ground: 2048, lights: 1, fog: true },
  high: { scale: 1, shadows: true, particles: 300, ground: 2048, lights: 2, fog: true }
};
export const QUALITY_KEYS = ['auto', 'low', 'medium', 'high'];
export const FRAME_MS = 1000 / 30;          // 30 FPS cap, also on fast tablets (battery and heat)
export const MIN_SCALE = .5;

export const profileFor = (setting, recommended) => PROFILES[setting] || PROFILES[recommended] || PROFILES.low;

// Adaptive resolution: frames over 36 ms for 3 seconds drop the render scale one step (0.1, down to 0.5);
// 10 smooth seconds raise it one step, up to the profile's scale.
export class AdaptiveScale {
  constructor(max = PROFILES.low.scale) { this.max = max; this.scale = max; this.slow = 0; this.smooth = 0; }
  setMax(max) { this.max = max; this.scale = Math.min(this.scale, max); if (this.scale < MIN_SCALE) this.scale = MIN_SCALE; }
  // ms: time since the previous rendered frame. Returns true when the scale changed.
  frame(ms) {
    if (ms > 36) { this.slow = Math.min(3000, this.slow + ms); this.smooth = 0; } else { this.smooth += ms; this.slow = Math.max(0, this.slow - ms); }
    if (this.slow >= 3000 && this.scale > MIN_SCALE + 1e-6) { this.scale = Math.max(MIN_SCALE, +(this.scale - .1).toFixed(2)); this.slow = this.smooth = 0; return true; }
    if (this.smooth >= 10000 && this.scale < this.max - 1e-6) { this.scale = Math.min(this.max, +(this.scale + .1).toFixed(2)); this.slow = this.smooth = 0; return true; }
    return false;
  }
}

// First 10 seconds of 3D play: how often the browser offered a frame while we drew at 30 FPS.
// Plenty of spare frames (about 60 a second) means the tablet has headroom for Medium.
export class Benchmark {
  constructor(ms = 10000) { this.ms = ms; this.t = 0; this.ticks = 0; this.done = false; this.result = null; }
  tick(dt) {
    if (this.done) return null;
    this.t += dt; this.ticks++;
    if (this.t < this.ms) return null;
    const perSec = this.ticks / (this.t / 1000);
    this.done = true; this.result = perSec >= 50 ? 'medium' : 'low';
    return this.result;
  }
}

// Hero preview turning: angle (degrees, 0 = facing the viewer) to the 2D sprite view to show.
export function viewForYaw(deg) {
  const a = ((deg % 360) + 360) % 360;
  if (a < 22.5 || a >= 337.5) return { v: 'front', mirror: false };
  if (a < 67.5) return { v: 'front45', mirror: false };
  if (a < 112.5) return { v: 'sideR', mirror: false };
  if (a < 157.5) return { v: 'back45', mirror: false };
  if (a < 202.5) return { v: 'back', mirror: false };
  if (a < 247.5) return { v: 'back45', mirror: true };
  if (a < 292.5) return { v: 'sideL', mirror: false };
  return { v: 'front45', mirror: true };
}

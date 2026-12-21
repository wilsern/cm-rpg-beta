// Feature flags. The 2D Canvas renderer (V1's look) and, from M3, the Three.js 3D renderer.
// ?renderer=canvas|three in the address overrides the saved choice (for testing).
const AVAILABLE = ['canvas', 'three'];
export function rendererFlag(saved) {
  let r = saved || 'canvas';
  try { const q = new URLSearchParams(location.search).get('renderer'); if (q) r = q; } catch (e) { /* ignore */ }
  return AVAILABLE.includes(r) ? r : 'canvas';
}

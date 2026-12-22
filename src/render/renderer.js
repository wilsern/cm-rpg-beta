// Which renderer draws the world: the 2D Canvas renderer (V1's look) or the Three.js 3D renderer (M3).
// Both read the same game state (G), so switching keeps the save and the game going. The 3D renderer is loaded
// only when chosen. If WebGL is not available, the game stays in 2D and says so.
// The monster in the battle picture and the card pictures stay 2D in both modes.
import { G } from '../app/game-state.js';
import * as r2d from '../render-2d/canvas-renderer.js';

let impl = r2d, kind = 'canvas', switching = null;
export const rendererKind = () => kind;
export const active = () => impl;

export function webglOk() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
}

// want: 'canvas' | 'three'. Resolves to the kind actually in use.
export function useRenderer(want) {
  const run = async () => {
    if (want === 'three' && kind !== 'three') {
      if (!webglOk()) return (kind = 'canvas');
      try {
        const r3 = await import('../render-3d/three-renderer.js');
        await r3.init(document.getElementById('cv'));
        impl = r3; kind = 'three';
      } catch (e) { console.warn('3D renderer failed, staying in 2D', e); impl = r2d; kind = 'canvas'; }
    } else if (want !== 'three' && kind === 'three') {
      try { impl.dispose(); } catch (e) { /* already gone */ }
      impl = r2d; kind = 'canvas';
    }
    document.body.dataset.renderer = kind;
    G.renderer = kind;
    return kind;
  };
  switching = (switching || Promise.resolve()).then(run, run);
  return switching;
}

export const draw = () => {
  // World 2's first environment is intentionally 2D. Release the heavier WebGL scene on entry
  // so tablets with limited memory never show the wrong world or retain two renderers.
  if (G.area === 'world2' && kind === 'three') {
    try { impl.dispose(); } catch (e) { /* renderer may already be disposed */ }
    impl = r2d; kind = 'canvas';
    document.body.dataset.renderer = kind; G.renderer = kind;
  }
  return impl.draw();
};
export const screenToWorld = (x, y) => impl.screenToWorld(x, y);
// In 3D mode the battle picture shows the hero's model beside the monster; otherwise it is the monster alone.
export const drawPortrait = () => r2d.drawPortrait(impl.battleScene?.() || null);
export const battleHeroReady = () => !!impl.battleReady?.();
// Joystick direction (screen up = -y) to world direction: 2D is the identity; 3D turns it by the camera's angle.
export const stickToWorld = (sx, sy) => (impl.stickToWorld ? impl.stickToWorld(sx, sy) : { x: sx, y: sy });
export const rotateCamera = d => impl.rotateCamera?.(d);
export const stats = () => impl.stats?.() || null;

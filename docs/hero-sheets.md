# Animated hero sheets for World 2

`assets/characters/animated/<hero>-<state>-<direction>.webp`: Luna, Mimi and Coco filmed in Blender from the same models as `assets/characters/3d/*.glb`. Used by Guardian Saga, the Enchanted Forest and its rooms (`src/render-2d/hero-animation.js`). If a hero's sheets have not all loaded, the painted hero is drawn instead.

- **Cells:** 160 × 160 px, one row per sheet, transparent, no shadow and no effects (the game draws those). The feet stand 16 px above the bottom edge; the standing hero is 128 (Luna), 115 (Mimi) or 121 px (Coco) high. The game scales each hero to its own standing height.
- **States:** `idle` 8 frames at 4 fps, `run` 8 at 13.33 fps, `attack0` (basic) 8, `attack1` 8, `attack2` 8, `attack3` 10, `down` 1.
- **Directions:** front, front45, back45, back, sidel, sider. The diagonals are mirrored for the left. The side views are turned 28° towards the player so the face shows.
- **Timing:** attack frames follow the engine's `motion.elapsed / motion.duration`. Each blow is placed at the engine's own release moment: 0.13 of 0.38 s, 0.23 of 0.58 s, 0.10 of 0.55 s and 0.42 of 0.86 s. If those numbers change in `src/saga/engine.js`, film the attacks again.
- **Moves:** Luna slash, spin, shield dash, overhead strike. Mimi shot, triple shot, wind step, shot at the sky. Coco bolt, frost cast, healing, floating meteor cast.
- **Size:** 126 sheets, about 2.5 MB together. A hero's 42 sheets are loaded the first time that hero is drawn.
- **Camera:** orthographic, 12° above the horizon, 2.95 units across the cell. The Blender files and scripts are kept by the parent (`heroes_3d_files.zip`, `hero_sheets_source.zip`).

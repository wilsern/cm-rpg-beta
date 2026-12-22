# Luna, Mimi and Coco: 3D model files

The three rigged character models. The game loads them by itself; if a file is missing or damaged it shows a labelled temporary model instead.

| File | Character |
| --- | --- |
| `luna.glb` | Luna, the bunny fighter (sword and shield) |
| `mimi.glb` | Mimi, the cat archer (bow) |
| `coco.glb` | Coco, the lop-eared bunny magician (staff, spell book, hat) |

The look follows the turnaround sheet in `docs/reference/luna-mimi-coco-turnaround.png`.

## Requirements

- **Format:** glTF 2.0 binary (`.glb`). Meshopt compression is supported and recommended.
- **Rig:** one skinned mesh per character with a humanoid skeleton.
- **Size:** any scale. The game scales each model to 2.4 m tall and stands it on the ground.
- **Facing:** the character looks along +Z (toward the camera) in its rest pose.
- **Animations:** eight clips, named exactly (any letter case): `idle`, `walk`, `run`, `attack`, `special`, `hit`, `victory`, `defeat`. The world uses `idle`, `walk` and `run`; the battle picture uses `idle`, `attack`, `special`, `hit`, `victory` and `defeat`. If a clip's length or blow changes, update `src/combat/battle-act.js`.
- **Budget for the realme Pad X (Snapdragon 695):** at most 10,000 triangles and one 1024 × 1024 texture per character, about 3 MB per file.

## After replacing a file

1. Run `node tools/make-precache.mjs` so the file is cached for offline play.
2. Bump `version` in `build-info.js`, then commit and push.
3. Parent Panel → Graphics should show the character as a "real model" instead of a "temporary model".

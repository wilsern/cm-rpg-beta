# Ember Trail — Chapter 5 beta
- 3840 × 2160, Cinder Pines, Ember Basin, Sunstone Ridge, lava channel with three crossings.
- Five 60-second active journal pages per camp, 15 total. Chapter 4 completion required.
- Ember Horn: 560 HP, fire shields at 75% and 40%; activate two then three cooling seals in any order, either twin can help. Telegraph flame lanes and falling embers.
- Original illustrated guardian and landmarks, existing moving enemies, merchant, HP/MP, vault, guided route and localized journal.
- Earlier save schema unchanged. Chapters 6–10 remain locked. Production remains untouched.

## Blender asset handoff
Use approved Luna, Mimi and Coco designs. Keep .blend and GLB as source deliverables, export transparent WebP atlases for the Canvas PWA. Render six directional views: front, front45, back45, back, sideL, sideR; diagonal views are mirrored for left. Fix the camera and lighting; place feet at bottom center of every cell with consistent scale. No baked shadows or effects. Start with 192–256 px square frames, 8–12 fps, 8 frames per loop or clip; up to 32 per clip. State names: idle, run, attack0 (basic), attack1, attack2, attack3, down. Keep attack frames synchronized with the engine's normalized motion duration; existing hit timing and FX remain authoritative. No simulated damage is driven by animation. Name each sheet e.g. assets/characters/animated/luna-run-front.webp. Provide width, height, columns, frames, fps and asset source for each sheet. Keep payload modest; measure actual tablet before enabling all clips. Registry is intentionally empty until real files arrive; existing animated painted hero remains the fallback. Adapter initially affects Guardian Saga only.

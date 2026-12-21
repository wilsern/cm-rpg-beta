# Enchanted Forest — painted graphics beta
Base: verified main commit 5bd39ef53ae0b97a3ad6e484beeedfa086b4db86. Separate candidate branch; not a production release.

## What's new
- Original illustrated 2D WebP atlases: grass, golden paths and water, 12 scenery objects, six enemies and six existing sanctuary pet species. Inspiration only, no copied game characters/scenery.
- Continuous existing 2600×1800 world, eight existing named locations and story coordinates preserved; new river crossings, painted lake, vegetation, landmarks, depth ordering, visible-region culling.
- Existing directional Luna/Mimi/Coco sprite files are unchanged.
- Tap a roaming monster to approach and begin a quiz-gated encounter. Learning questions are still required; the enemy, damage, class-specific attack effect and hero are rendered on the map; compact bottom dialogue replaces the full-screen battle presentation.
- Pet illustrations bob and squash gently; no new emoji pet rendering on the game map. Existing non-map UI icons remain.
- Local encounters are per hero/tablet, not a new shared enemy protocol. Existing story, save schema, and PeerJS packet format unchanged.
- Assets are cached offline, compressed to under 1 MiB in total; animated sprites use transforms, not frame-heavy textures. Ground is cached in one 2600 × 1800 canvas.
- This is a separate candidate build; use the same candidate version on both tablets when testing.

## Tests
- `node tests/world2-painted.mjs`: validation of bridge traversal, marker safety, wildlife movement, selection and player isolation.
- `node tools/check-precache.mjs`: offline package membership.
- `node --check` for changed JS modules.
- Browser-rendered visuals, complete existing browser tests, real tablet FPS, real multiplayer sessions and end-to-end quest/quiz play still require validation before live deployment.

## Release gate
Run the existing browser E2E suite and play through each World 2 location and boss on realme Pad X. Verify dialogue accessibility, pet and monster art, bridge navigation, offline reload, existing save progression, host/guest connection, role switching and bedtime. Test both tablets on the same branch deployment. Do not merge or deploy to the working beta until passed.

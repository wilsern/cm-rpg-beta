# Chapter 8 — Moonlit Heights

Beta only. Floating islands joined by moonlight bridges. `SKY` in `realm-map.js` holds the islands (ellipses), bridges, lifts and rocks; `onSky` decides what can be walked on. Everything else is solid, for heroes and monsters.

- **Lifts:** `useLifts` in `engine.js`. The host moves a hero once per step on (`hero.onLift`); the guest's picture jumps because the distance is over 160 px. The guide lights never need a lift.
- **Starwing Warden, 800 HP:** shields at 75% (2 stars) and 40% (3 stars). `boss.prisms` are the stars (`by`: host, twin or null), `boss.bowl` the moon bowl, `hero.carry` the star that hero holds. Only the host decides; both tablets see it in the normal snapshot. Danger areas: falling stars, later feather gusts with open lanes, 16 damage, shown at least 1.8 s before.
- **Look:** `sky-art.js`. Sky, islands, waterfalls and bridges are painted once into the map picture. Per frame: moths, owl, lift glow, 16 twinkles and a falling star every 7 seconds.
- **Texts:** `chapters.js`, `story.js`, `expedition.js` (trial names), `guide.js`, `ui.js` (camp names, boss hint).
- Tests: `tests/chapter-eight.mjs`, `tests/chapter-eight-journey.mjs`, `tests/e2e/chapter-eight.mjs`, `tests/e2e/chapter-eight-coop.mjs`.

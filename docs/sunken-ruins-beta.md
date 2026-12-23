# Chapter 7 — The Sunken Ruins

Beta only. A 3840×2160 flooded courtyard: Rune Court, Sunken Archive and Pillar Garden, joined by paved causeways. Shallow water can be walked in; the deep canal (`realm-map.js`, `channel`) is solid except at its three crossings.

- **Look:** `src/saga/ruins-art.js` paints the ground, walls and temple floor once into the map picture. Only the ripples under a wading hero are drawn per frame. It never changes what is solid.
- **Rune Sentinel, 720 HP:** shields at 75% and 40%. Stand within 52 px of a stone for 0.8 s to charge it; part charges stay, and the twins can charge different stones together. Falling rocks and rune beams are shown 1.8 s before they hit.
- No learning questions. Chapters 8–10 stay locked. No save or production identity changes.

## Story (Chapters 2–10)

- `src/saga/story.js`: texts in three languages. `story-art.js`: the close-up scenes, drawn from the chapter map, the hero sheets, the merchant and the guardian. Adding a chapter needs texts only.
- **Opening:** when a chapter is played for the first time and no trial is saved. The game starts after "Start the adventure!" or Skip, so a story never runs mission time. In co-op each tablet sees its own; the other tablet is not held up.
- **While playing:** `storyBeat` in `ui.js` shows one line per camp and one for the guardian. It takes no touches and is local to the tablet (nothing is sent).
- **Ending:** on the result page, and later in "Watch story".
- Tests: `tests/saga-story.mjs`, `tests/e2e/saga-story.mjs`.

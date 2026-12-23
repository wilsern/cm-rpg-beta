# Twin Adventures World Map

Opened with the World Map button of a hero (`src/ui/hero-select.js`). Screen: `src/ui/world-map.js`. Data and rules: `src/world/world-registry.js`. Artwork: `assets/worldmap/`.

## Rules

- `worldStatus(world, player)` gives `done`, `open`, `locked` (rules not met) or `soon` (not built). Only `done` and `open` can be entered.
- `canEnter(world, player, area)` is checked for the buttons and again in the `wmEnter` action. Then `play(hero, area)` runs, the same function as "Start": it never resets progress, and `setArea()` and `boatOpen()` check the rule once more.
- World 1: always open; Paradise Island after the first boss. World 2: `world2Unlocked()`, so the finished island mission in the live game and the preview flag in the beta.

## Adding worlds 6-10

1. Save the new picture in `assets/worldmap/` (about 1672 × 941, webp) and add it to `REGIONS`. It is placed to the right of the last one and scaled to the same height. `ahead` is where its road leaves the picture.
2. Add the worlds to `WORLDS`: id, text key, region, x and y inside that picture, `status: 'soon'`. Add the text in `zh.js`, `ms.js` and `en.js`.
3. Add the painted roads to `ROUTES` as points, so the lights follow them. Change the old road with `to: null` to lead to world 6.
4. When a world is ready: `status: 'open'`, `unlocked`, `done`, `state` (progress line) and `places` (area, label, `open`). A new area also needs `world/areas.js`.
5. Run `node tools/make-precache.mjs` and the two map tests.

## Movement

Pointer events: one finger drags, two pinch, the wheel zooms. The picture always covers the screen. Taps on signs are read from the pointer, because a browser may drop the click of a quick tap right after a drag. Ships and road stars use `element.animate`, everything else CSS; with "reduce motion" nothing moves. `app/loop.js` does not draw the world behind the map; network, bedtime and safety ticks go on.

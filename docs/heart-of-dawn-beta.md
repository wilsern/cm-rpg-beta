# Chapter 10 — Heart of Dawn

Beta only. The last chapter of the Guardian Saga. An open meadow (normal road map in `realm-map.js`) with the Heart Tree
(`HEART_TREE`, solid trunk) behind the second camp.

- **Friends:** `friendSpots` (three of the nine rescued guardians beside each camp, asleep until it is finished) and
  `cheerSpot` (around the king, three more with every shield). Pictures only: not solid, not in the save or the snapshot.
- **Dawn:** the map is painted in morning light; `dusk(s)` lays a thinner blue colour over it after every camp.
- **Eclipse King, 960 HP:** `boss.dawnPhase`, shields at 75, 50 and 25%.
  1. Three sun stones, charged by standing on them for 0.9 s (`boss.prisms[].charge`).
  2. Three lights carried to the dawn bowl (`carryLights`, shared with Chapter 8).
  3. The sun circle (`boss.sun.fill`): 5.2 s for one hero, half for two; stepping out keeps the light. No danger areas
     in this part, only three weak small shadows.
  `cheer`: full life and mana when he wakes, 35% after each shield, for heroes who are standing.
- **Danger areas:** drops at the hero, rays with open lanes; 12 damage, shown at least 1.8 s before, at most four.
- **Look:** `dawn-art.js`; `guardian()` in `art.js` draws any guardian, `friend()` keeps ready-made pictures.
- Tests: `tests/chapter-ten.mjs`, `tests/chapter-ten-journey.mjs`, `tests/e2e/chapter-ten.mjs`,
  `tests/e2e/chapter-ten-coop.mjs`.

# Chapter 9 — Shadow Labyrinth

Beta only. `MAZE` in `realm-map.js` holds the clearings (ellipses), lanes, garden ornaments and hedge doors; `onSky`
(shared with Chapter 8) decides what can be walked on. Hedges are solid for heroes and monsters.

- **Hedge doors:** `doorOpen(s, door)` is true when the door's camp has five finished trials. Nothing extra is saved or
  sent: the finished camp is already in the save and in the snapshot. All places can be reached with every door closed.
- **Midnight Weaver, 880 HP:** hides at 75% (3 figures) and 40% (4 figures, walking in a circle). `boss.prisms` are the
  figures (`real`, `lit` = found), `boss.since` the start time. A hero within 56 px or any attack uncovers a figure.
  Dolls do no harm. After 9 seconds the guide lights point to the real one.
- **Danger areas:** a ball of yarn at the hero (62 px), then woven threads around that spot with free floor between;
  14 damage, shown at least 1.8 s before.
- **Look:** `maze-art.js`. Maze, lanterns and the woven rug are painted once. Per frame: lamps
  of finished camps, 13 fireflies, doors, puffs, guardian, dolls, golden thread.
- Tests: `tests/chapter-nine.mjs`, `tests/chapter-nine-journey.mjs`, `tests/e2e/chapter-nine.mjs`,
  `tests/e2e/chapter-nine-coop.mjs`.

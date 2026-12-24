# World 3, Chapter 1 Sunrise Gate: beta test

World Map → Ancient Desert → Enter. In the beta the world is open for testing; in the live game it will open after the
Guardian Saga (`world3Unlocked` in `src/world/world-registry.js`).

- `src/world3/`, `assets/world3/`: copied from the private repository `cm-rpg-world3` with `tools/to-game.mjs`. Never edit them here.
- `src/world3-door.js`: the only connection. World 3 stands in its own shadow root, writes only `w3` and gold, and closes at bedtime.
- Two tablets: messages start with `w3-` and pass `src/world3/net/wire.js`. The first tablet runs the rules, the second walks its
  own hero itself. Each child needs the three lessons on its own tablet; rewards are paid by each tablet to its own child.
- Save: `players[i].w3`. Older versions keep this field untouched, so going back to 2.25.0 loses nothing.
- Not connected yet: the Parent Panel on the iPhone. Knowledge Stars wait for it, and the star shop opens with it.

## Test list for the two tablets

1. Reload both tablets. The Parent Panel shows 2.26.0-world3-ch1-beta.1 on both.
2. Coins, pets, equipment and the Guardian Saga are as before.
3. One child learns the three lessons. The gate opens only after the third one.
4. Play the chapter alone until the boxes, close the app, open it again: it goes on at the same place.
5. The other child learns the lessons too. Connect both tablets, enter the chapter on both: both heroes are on both screens.
6. Switch the Wi-Fi of one tablet off in the middle: each child can go on alone.
7. Is walking smooth, is the reading voice there, does a tablet get hot?

# Guardian Saga: the joining tablet

Tablet A decides everything: monsters, damage, mana, potions, rewards. Tablet B sends its stick and buttons and shows the
picture that comes back. This page explains how that is made smooth (since 2.25.0).

## What the joining child saw before

A picture came 10 times a second. The own hero, the twin and the monsters were smoothed towards the newest picture, so
they sped up and slowed down 10 times a second. Arrows, magic and hit effects were not smoothed at all: they stood still in
about 8 of 10 drawn frames. A skill began only after the trip to tablet A and back. When tablet A opened its map, tablet B
froze.

## How it works now

- **Own hero** (`guest-view.js`): the rules of the engine (`stepHero`, `castFor`, `flyBolts`) run on a copy on tablet B, so
  walking, turning, swings, dashes, arrows and hit effects of the own hero start in the next drawn frame. Every picture
  carries `ack`: the number of the last input tablet A used, for how many milliseconds, and the last button. Tablet B starts
  from the hero in the picture, repeats what the child did since, and moves the shown hero softly to that place. A
  difference over 170 pixels (a star lift) is shown at once. A skill that tablet A refuses ends.
- **Life, mana numbers, gold, potions, levels, monsters' life, camps and rewards** always come from tablet A. Nothing in
  the view changes the received state.
- **Everybody else** is drawn a little in the past (0.045–0.2 s, as much as this Wi-Fi needs) and glides between two
  pictures. Arrows fly straight and effects fade evenly, so their place at any moment is calculated.
- **Pictures** come 20 times a second. They are rounded to three decimals and carry each monster once: about 3 KB.
- **Inputs**: starting, stopping and buttons go out at once, a turning stick 30 times a second, and something follows
  every 50 ms while playing. Tablet A forgets a stick it has not heard of for 0.4 s; tablet B stops its hero after 0.35 s
  without a picture, so a gap in the Wi-Fi cannot carry the hero far away.
- **Map**: the hero of a child who reads the map is safe and the twin plays on. When both read the map the game waits.
- **Drawing**: tablet B lowers its resolution when it is slow. It goes back to an even 30 frames a second only when it
  cannot reach 36; before, a tablet with 45 was sent to 30 again and again.

## Measured (imitated Wi-Fi, two real browsers, 24 s; not the real tablets)

See the table in `CHANGELOG.md`, 2.25.0. To repeat without a browser: `node tests/saga-guest-smooth.mjs`.

The small text under the life bars of tablet B reads for example `60 FPS · 12 ms · 20 sync/s`: drawn frames a second, the
trip to tablet A and back, pictures a second. Good values are 45 or more, under 60 ms, and 18 or more.

## When the first tablet is gone (2.24.1)

`hostLost` in `ui.js`: no run, no connection or no picture for 1.8 s. `HOST_AWAY` (6 s) later, or at once after
`saga-closed` or a failed connection, tablet B shows `#sagaWait`. "Continue alone" calls `takeOver(s)` in `engine.js`: the
last snapshot becomes this tablet's own run (role `solo` inside this run only; the family connection is not touched).
Tests: `tests/saga-take-over.mjs`, `tests/e2e/saga-host-lost.mjs`, `tests/e2e/saga-twin-lost.mjs`.

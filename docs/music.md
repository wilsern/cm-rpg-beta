# Background music (beta 2.22.0)

All tunes are original. They were written for this game as notes in `tools/music/tunes.py` and played by small
instruments made from sine waves and noise (`tools/music/synth.py`). Nothing is sampled, copied or downloaded, so there
are no music licences to keep. The one exception is `theme`, see below the table.

| Tune | Where | Feeling |
|---|---|---|
| theme | hero menu, World Map | two friends set off; since December 2026 played by an orchestra, with a call for Luna, Mimi and Coco |
| kingdom | World 1, forest | village walk: clarinet, ukulele, plucked bass |
| island | Paradise Island | steel drums on the beach |
| forest | World 2, Saga chapter list | magic waltz: celesta, harp, flute |
| think | World 2 puzzle rooms | soft and slow |
| saga-1 … saga-10 | Guardian Saga chapters, story pages, result page | one tune per chapter |
| guardian | Saga guardian battles | brave and quick |
| dunes | World 3, Chapter 2 | late sun: flute, harp, a wind that answers |
| oasis | World 3, Chapter 3 | clear morning: harp and small bells |
| canyon | World 3, Chapter 4 | blue hour: celesta, glass, ocarina |
| ruins | World 3, Chapter 5 | warm afternoon: guitar, ocarina, a soft hand drum |
| maze | World 3, Chapter 6 | bright morning: kalimba, ukulele, a whistle over the wall |
| bazaar | World 3, Chapter 7 | warm evening: guitar, ukulele, ocarina, a hand drum between the stalls |
| stars | World 3, Chapter 8 | night on a hill: celesta, flute, harp and a soft choir |
| pyramid | World 3, Chapter 9 | warm stone halls: ocarina, harp, a horn that answers |
| temple | World 3, Chapter 10 | white stone and gold: harp, flute, horn and soft strings; the ending brings back the Main Theme |

The orchestral `theme` is made with the score `music/scores/theme-loop.py` (the approved Main Theme, whose last bar leads back to the first one) in `cm-rpg-world3`: own melody, instruments from VSCO 2 Community Edition and the Versilian Community Sample Library (both
CC0, no credit needed), register in `music/licences.md` there. The melody is the one the menu has always played. The earlier version stays in `tunes.py` as `theme-first`.

Rules (`src/systems/music-rules.js`, tested in `tests/unit/music.test.js`):
- Starts after the first tap (browser rule). Fades from tune to tune when the place changes.
- 40% while a question or battle is open, 15% while the game reads aloud.
- Silent at bedtime, with the app hidden or the screen off, and when switched off.
- Two tablets: only the first tablet plays, unless the parent turns that rule off (two tablets drift out of step).
- Only one tune is kept in memory (about 20 MB at 32 kHz; the longest, chapter 8, about 32 MB), two for 1.2 s while fading.

Settings: `music`, `musicVol` (low, mid, high), `musicHost`, repaired in `migrate-v1.js`. Children have a ♪ button in the
action bar and the hero menu; the ♪ button in a Saga chapter still silences everything in that chapter.

To change a tune: edit `tunes.py`, then in `tools/music` run `python3 make.py [id]` and `python3 encode.py ../../assets/music [id]`
(needs numpy, scipy, ffmpeg with libopus). If a tune gets a new length, update `TRACKS`. Each file carries 0.3 s before
and 0.5 s after the loop, so the loop has no gap whatever the decoder does at the edges.

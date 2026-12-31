# How Twin Adventures is released: chapter by chapter

Decision of the owner, 24 December 2026. Permanent, from World 3 on, through Worlds 4, 5 and 6, until the complete SJK(C)
Standard 1 curriculum is covered. We do not wait until all ten chapters of a world are finished.

For every chapter:

1. **Proposal.** Curriculum, lesson objectives, story, map, graphic design, missions, boss and rewards. The owner approves it.
2. **Beta.** The approved chapter is built in `cm-rpg-beta`.
3. **Checks.** Automated tests, curriculum validation, two-tablet tests, Supabase security checks.
4. **Playable beta** for the two realme Pad X tablets.
5. **Live** (`cm-rpg`) only after the owner has approved this chapter.
6. **Nothing is lost:** saves, inventory, heroes, pets, coins, completed chapters and learning records.
7. **The way back:** a backup of the version before, the version history, and a rollback that has been tried.
8. **Unfinished chapters** stay locked and say "Coming soon".
9. **The next chapter** is built after the one before has been validated. Its proposal may be prepared earlier.

**Teachers (owner's decision, 24 December 2026):** Luna teaches 华文, 数学, 世界与我, 体育 and 道德教育, all in Mandarin. Mimi teaches Bahasa
Melayu. Coco teaches English. Master Turtle stays headmaster of the Learning Academy.

**Not part of a chapter release:** the Parent Panel, the Knowledge Stars and the Star Shop. They have their own gate:
`docs/parent-panel-gate.md`, checked by `tests/game/gate.test.mjs`.

**Malay voice (owner's decision, 25 December 2026):** Malay is never read by an Indonesian voice. Without a Malay voice the game
shows text only, and the Parent Panel says how to install one.

**Sounds:** no letter sound enters a game before the owner has heard and approved it. Malay candidates: `content/malay-voice.json`.

The Learning Academy, the teacher characters, audio, curriculum, rewards, Parent Panel and adventure systems are shared by all
worlds.

| Chapter | Proposal | Beta | Tablets | Live |
|---|---|---|---|---|
| World 3, 1 Sunrise Gate | approved 24 Dec 2026 | 2.26.0-world3-ch1-beta.1 | release ordered by the owner, 24 Dec 2026 | 2.18.0, 25 Dec 2026 |
| World 3, 2 Whispering Dunes | approved 24 Dec 2026 | 2.27.0-world3-ch2-beta.2 | passed by the owner, 25 Dec 2026 | 2.19.0, 25 Dec 2026 |
| World 3, 3 Palm Oasis | approved 25 Dec 2026 | 2.28.0-world3-ch4-beta.1 | passed by the owner, 25 Dec 2026 | 2.19.0, 25 Dec 2026 |
| World 3, 4 Crystal Canyon | approved 25 Dec 2026 | 2.28.0-world3-ch4-beta.1 | passed by the owner, 25 Dec 2026 | 2.19.0, 25 Dec 2026 |
| World 3, 5 Buried Ruins | ordered by the owner, 25 Dec 2026; passed with the beta | 2.29.0-world3-ch6-beta.2 | passed by the owner, 25 Dec 2026 | 2.20.0, 25 Dec 2026 |
| World 3, 6 Scarab Labyrinth | ordered by the owner, 25 Dec 2026; passed with the beta | 2.29.0-world3-ch6-beta.2 | passed by the owner, 25 Dec 2026 | 2.20.0, 25 Dec 2026 |
| World 3, 7 Moonlight Bazaar | ordered by the owner, 25 Dec 2026; passed with the beta | 2.30.0-world3-ch8-beta.3 | passed by the owner, 25 Dec 2026 | 2.21.0, 25 Dec 2026 |
| World 3, 8 Starlight Observatory | ordered by the owner, 25 Dec 2026; passed with the beta | 2.30.0-world3-ch8-beta.3 | passed by the owner, 25 Dec 2026 | 2.21.0, 25 Dec 2026 |
| World 3, 9 Sunspire Pyramid | approved 25 Dec 2026 | 2.33.0-world3-ch10-beta.1 | passed by the owner, 26 Dec 2026 | 2.22.0, 26 Dec 2026 |
| World 3, 10 Temple of the Golden Sun | approved 25 Dec 2026 | 2.33.0-world3-ch10-beta.1 | passed by the owner, 26 Dec 2026 | 2.22.0, 26 Dec 2026 |

**Owner's decisions of 26 December 2026, 17:01 to 17:11:** Chapters 9 and 10 go live ("all good and commit"); the Indonesian voice is removed
from the live game and Mimi reads Malay; the desert clothes and the hero voices go live too, and a child gets the clothes by finishing
Chapter 1 of World 3; Mimi's lines with letters and syllables are all good. Live since 2.22.0. Coco and Luna record the English and
Mandarin lessons; they come into the beta first. Still only in the beta: the new start screen, the six desert pieces and real ringgit.

**Beside the chapters, in the beta since 2.32.0-world3-ch10-beta.1 (owner's orders of 26 December 2026), live only after his word:** the
new start screen with three languages and large buttons, the update button, real ringgit in Chapter 7 (first his own photographs), the six
approved desert pieces. The orchestral Main Theme is live since 2.21.1, 26 December 2026.

**In the beta since 2.33.0-world3-ch10-beta.1 (owner's approval of 26 December 2026), live only after his word:** the desert clothes of
Luna, Mimi and Coco, the heroes' own voices (Luna voice 2, Mimi voice 2, Coco voice 1) and Mimi reading the Malay lessons. How the
children get the clothes in the live game is still his decision; in the beta they are free.

**World 3 is open from the start** (owner's decision, 25 December 2026): neither World 2 nor the Guardian Saga is needed, in the live
game (2.18.1) and in the beta. Inside World 3 the chapters follow each other, and three lessons open the story of each.

**Live 2.26.0 (30 December 2026, 19:13):** the owner ordered "build this partially go live first". The character garden, the reading help and the
standard voices are live as he tested them in 2.42.1; unit 1, the Star Shop, My pet and the parents button stay in the beta.

**Beta 2.44.0 (30 December 2026), Reading Academy R4**, on the owner's order "Please further proceed": all 480 characters, four levels, the
Vocabulary Book, the plan of the week and the words before a lesson (`src/reading/levels.js`, `book.js`, `book-ui.js`; made in cm-rpg-world3).
A child's records lie in her own save: `w3.read.words` and `w3.read.lv`. The version before ignores them and keeps them. The way back is
`backup/beta-2.43.0-beta.1`. New recordings have the status "beta": they go live only after the owner has heard them. Next: R5, Read & Earn.

**Live 2.27.0 (31 December 2026):** the owner ordered "All good can go live and further proceed" (04:04) and "Star shop too" (04:05). Unit 1, R4, the
Star Shop, My pet and the parents button are live. The way back is `backup/live-2.26.0`.

**Beta 2.45.0 (31 December 2026), Reading Academy R5, Read & Earn:** stars and gold for reading (`src/reading/earn.js`), the play room with Picture
Pairs, Kedai Suku Kata and Coco's Sound Potion (`play.js`, `play-ui.js`), three storybooks (`story-ui.js`, `data/stories.js`), badges and trophies
(`earn-ui.js`, `medals.js`). Every reward has a name and is paid once for ever; the tablet sends only the names, the database knows the amounts
(`cloud/setup/4-reading-stars.sql` in cm-rpg-world3, one new function, nothing replaced). A child's record of the games is `w3.read.play`. The version
before keeps the names in the save and pays nothing twice. The way back is `backup/beta-2.44.0-beta.1`. Texts and pictures of the storybooks, the
badges and all new recordings have to be reviewed by the owner before they go live. Next: R6, the Reading page in the Parent Panel.

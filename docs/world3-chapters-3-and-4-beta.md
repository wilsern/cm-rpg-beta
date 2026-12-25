# World 3, Chapter 3 Palm Oasis and Chapter 4 Crystal Canyon: beta test

Version 2.28.0-world3-ch4-beta.1. World Map → Ancient Desert. World 3 is open for every child from the start. Chapter 3 opens for
learning once Chapter 2 is finished, Chapter 4 once Chapter 3 is finished; three lessons open the story of each. Chapters 5 to 10
stay locked and say "Coming soon".

Chapter 3 was approved by the owner on 25 December 2026 as proposed. Chapter 4 was ordered together with it; its design was written
the same day and waits for the owner's look. The questions of both follow the KP2027 textbooks and contain no text or picture of them.

## Chapter 3 Palm Oasis (世界与我, in Mandarin, with Luna)

- Lessons: 生物和非生物, 植物的基本需求, 动物的基本需求, and as an extra 讲卫生，爱干净.
- Missions: carry four jugs of water to the living things; heal three plants with sunlight, water and air; turn three channel stones
  and put in the crystals; then comfort Xiao Lu, the spirit of the last water. She is never hurt.
- The oasis changes: with every open gate one part turns green. At the end the waterfall runs.
- Extra: bird, rabbit and squirrel look for their homes.
- Rewards: Healing Amulet (a lost heart comes back slowly, in World 3 only) and the little oasis spirit.

## Chapter 4 Crystal Canyon (数学, in Mandarin, with Luna)

- Lessons: 数目组合和加法（18 以内）, 减法（18 以内）, 平面图形, and as an extra 一步应用题.
- Missions: four planks with the right number repair the bridge; three carts light the lamps of the mine; the right shapes wake two
  crystal platforms; then calm Ah Jing and mend his heart with one shape, one plus and one minus sum.
- Extra: a crystal cave with a chest and two short story sums.
- Rewards: Light Sigil (the first of three for the pyramid) and the little crystal dragon.

## Both

- Mistakes cost nothing: the thing stays in the hand, the child hears why and tries again. There is no clock.
- Two children: each carries a thing of its own and both tablets show it. Signs, sums and clues are readable near the own hero, so
  the twins tell each other. A child alone sees all of them.
- A twin who has already finished a chapter helps from the beginning: both start on the same side of the canyon.
- Music: `oasis` (harp and small bells) and `canyon` (celesta and glass).
- Save: `players[i].w3.story.runs['w03.c03']` and `['w03.c04']` hold an unfinished chapter.
- Not connected: Parent Panel, confirmed Knowledge Stars, Star Shop (they are tested separately).

## The way back

- Branch `backup/beta-2.27.0` is the beta with Chapters 1 and 2.
- A save from 2.28.0 opens in 2.27.0: Chapters 1 and 2 are there, and everything of Chapters 3 and 4 is kept for later (tested).

## Test list for the two tablets

1. Reload both tablets. The Parent Panel shows 2.28.0-world3-ch4-beta.1 on both.
2. Coins, pets, equipment, the Guardian Saga and Chapters 1 and 2 are as before.
3. Chapter 3: one child learns the three lessons. The story opens only after the third one.
4. Give water to the stone on purpose: it needs none, the jug stays full.
5. Open the first water gate and watch the garden turn green.
6. Close the app at the water gates and open it again: it goes on at the same place.
7. Comfort Xiao Lu, open both water gates in the whirl, answer her three questions.
8. Chapter 4: lay a wrong plank on purpose, then the right one.
9. Send a cart down a wrong track: it comes back.
10. Step on the shapes on both platforms, calm Ah Jing, mend his heart.
11. Both children, both tablets, same chapter: both heroes are on both screens; each child gets the rewards once.
12. Switch the Wi-Fi of one tablet off in the middle: each child can go on alone.
13. Is walking smooth, does a tablet get hot? Is the Mandarin voice clear?

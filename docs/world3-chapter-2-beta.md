# World 3, Chapter 2 Whispering Dunes: beta test

Version 2.27.0-world3-ch2-beta.2. World Map → Ancient Desert. Chapter 2 opens for learning once Chapter 1 is finished, and its
story once the three lessons are mastered. Chapters 3 to 10 stay locked and say "Coming soon".

Approved by the owner on 24 December 2026: the 60 questions, the story, map, missions, boss and rewards, and the costumes of the
three teachers.

- Lessons: *Huruf dan vokal*, *Suku kata*, *Perkataan bergambar*, and as an extra *Ayat mudah*. All in Malay, taught by Mimi.
- Teachers in every lesson: Luna for the Mandarin subjects, Mimi for Malay, Coco for English. The turtle is the headmaster.
  The costumes are worn only in lessons; on the map the heroes look as always.
- Missions: follow the paw prints by first letters; wake three wind stones by their syllables (each then carries the children
  over a dune); help the sand golem who has forgotten his name.
- Extra: a hidden cave, whose chest opens for a short sentence. It is never needed.
- Rewards: Wind Boots (10 % faster in World 3) and Bayu the desert fox.
- Mistakes cost nothing. There is no clock.
- Two children: each sees only the letters of the signs near their own hero and tells the other. A child alone sees all letters.
- Music: `dunes`, a quiet tune of its own.
- Save: `players[i].w3.story.runs['w03.c02']` holds an unfinished Chapter 2; Chapter 1 stays where it was.
- Reading: the tablet's own Malay voice. The approved recordings come later through `src/world3/voice.js`; without a recording
  the tablet reads the text.
- Not connected: Parent Panel, confirmed Knowledge Stars, Star Shop (they are tested separately).

## The way back

- Branch `backup/beta-2.26.0` is the beta with Chapter 1 only. It is also the exact build that would go to the live game if only
  Chapter 1 is approved.
- A save from 2.27.0 opens in 2.26.0: Chapter 1 is there, and everything of Chapter 2 is kept for later (tested).

## Test list for the two tablets

1. Reload both tablets. The Parent Panel shows 2.27.0-world3-ch2-beta.2 on both.
2. Coins, pets, equipment, the Guardian Saga and Chapter 1 are as before.
3. In a Chapter 1 lesson Luna is the teacher. In a Malay lesson it is Mimi.
4. Is the Malay reading voice there, and do you like how it says *bola*, *kucing*, *baju*, *kereta*?
5. One child learns the three lessons. The story opens only after the third one.
6. Follow the paw prints. Choose a wrong sign on purpose: the tablet says the word, nothing is lost.
7. Wake the first wind stone, then ride the wind.
8. Close the app at the stones and open it again: it goes on at the same place.
9. Calm the sand golem, ring both chimes, complete his name.
10. Both children, both tablets, same chapter: both heroes are on both screens; each child gets the rewards once.
11. Switch the Wi-Fi of one tablet off in the middle: each child can go on alone.
12. Is walking smooth, does a tablet get hot?

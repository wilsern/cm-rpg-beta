# Changelog

## 2.45.0-world3-ch10-beta.1 (2026-12-31)
- Reading Academy, release R5 of the approved plan: Read & Earn (阅读赚金币), the first mini-games, badges and three storybooks.
- Stars and gold for reading, once and never twice. The reading of a day in one language: 5 and 5; all three languages on one day: 5 and 5 more, so
  20 stars a day at most. Once in a lifetime: a unit known 25, forty more kindergarten characters kept 20 (twelve steps), a storybook read alone 10.
  A child earns for finishing, not for speed and not for the number of right answers. A mistake costs nothing. A single word never pays.
- The first screen shows three stars and a chest for today. On a day when nothing waits in a language, one game of Picture Pairs is the reading.
- Play room (阅读乐园): Picture Pairs in three languages, Kedai Suku Kata (25 Malay words from their syllables, on three shelves), Coco's Sound
  Potion (eleven English words from their sounds) and the storybooks. The fifth game is the character garden. Characters and words that are due
  today come first in Picture Pairs and grow as they do in the garden. No countdown, no lost life.
- Three storybooks with six painted pages and two questions: 小纸鹤, Kancil dan Buku, The Cat and the Map. Read aloud by the teacher, with the
  words lighting up, or by the child alone; every word can be tapped.
- Reading badges: one for each language from Bronze to Diamond, and trophies for 120, 240, 360 and 480 characters kept.
- For a connected family: the database takes each reward once. One new file for Supabase, `4-reading-stars.sql`, to be reviewed and run once. Until
  then the stars wait on the tablet, nothing is lost, and the Parent Panel on the tablet names the file.
- New: 85 recordings (standard Mandarin, Mimi, Coco), among them 35 single Malay syllables, and 18 pictures. The update loads about 3 MB.
- Unchanged: all saves, questions, answers and rules of the three worlds.

## 2.44.0-world3-ch10-beta.1 (2026-12-30)
- Reading Academy, release R4 of the approved plan: all 480 kindergarten characters, four levels, the Vocabulary Book, the plan of what comes back,
  and the words before a lesson.
- Character garden: all 480 characters and the 40 question words. The first 160 keep their places, so nothing a child has grown is lost. At most
  30 plants a day are watered, and while more than 15 would be left for another day nothing new is begun; so the pile stays small and all
  characters are met after about twelve to fourteen weeks.
- Four levels, for each child and each language on its own: listen, read together, try to read, read alone. They decide how a question of a World 3
  lesson begins. Everybody starts with listening, as before; after a while every third question is tried one level higher. The level goes up after
  eight good ones of ten on several days, and quietly down when a child needs help often. It is never announced and closes nothing.
- A question she read by herself and did not get right is read to her, and she chooses again; only the second answer counts for the lesson.
- Before a new lesson the teacher shows at most five words: heard, with picture, meaning and a sentence of the lesson, found once. She may skip them.
- My Vocabulary Book (我的生词本), one part for each language: a button on every word card puts a word in; words a child asked for three times or
  missed twice are offered after the lesson. The words come back after 1, 3, 7, 14 and 30 days, at most eight a day for each language, first
  by ear and then read silently. The page of a word she has kept stays in the book.
- Camp shop: a question opened within a second of a sale no longer disappears.
- From the card of a character, a letter or a word a child comes back to the place she came from, not to the top of the page.
- New: recordings of 308 characters, 591 words and 359 sentences in standard Mandarin, and eleven lines of Mimi and Coco.
  The update loads about 16 MB.
- Unchanged: all saves, questions, answers, stars, gold and rules. No stars for reading yet (release R5). No new file for Supabase.

## 2.43.0-world3-ch10-beta.1 (2026-12-30)
- Reading Academy, release R3 complete: unit 1 in all three languages, beside the character garden.
  拼音 with Luna: ten stations with the six finals, the four tones and all 23 initials, in the order of the 华文 book.
  Huruf dan bunyi with Cikgu Mimi: eight stations with 24 letters, among them the two sounds of e. q and x are left out: Year 1 hardly uses them.
  Letters and sounds with Teacher Coco: seven stations with s a t p i n m d, then c, and eleven words that are put together from their sounds.
- A station has two to four letters: meet each one, find it, and find it once more in another way. One new station a day. What was learned comes back
  after 1, 3, 7, 14 and 30 days, like the characters in the garden. A missed letter shows its card again and simply comes back sooner.
- Eleven kinds of exercises. In three of them the letter or the word stands there silently, so the child reads by herself.
- The teachers speak the language they teach; the same stands below in the language of the game.
- The first screen of the Reading Academy shows the four parts of the day. The yellow button always begins with the next one. 拼音 and the garden share
  ten minutes a day, Malay and English have five each; after that nothing new is begun.
- New: 189 recordings and eleven painted pictures. The update loads about 5 MB.
- Unchanged: all saves, questions, answers, rewards and rules. No stars yet for reading (release R5). No new file for Supabase.

## 2.42.1-world3-ch10-beta.1 (2026-12-30)
- The owner heard broken words on his iPhone, while the PC was fine. The words lie many together in one file, and the game jumped to the word.
  Safari jumps to the wrong place in this kind of file (Ogg Opus; WebKit bug 293310, still open). Now nothing jumps any more: a word is cut out of
  the file before it is played and is a small sound of its own, from its beginning to its end. This also holds for a word tapped in a sentence.
- All 706 voice recordings are now MP3, which every phone, tablet and PC can play. They are the same recordings. The first update loads about 55 MB.
- On an iPhone one player, woken by the first tap, says everything. Otherwise Safari refuses a sound that starts by itself, such as the second
  word of a row. Tablets and PC keep a player for each sound, as before.
- Unchanged: all saves, questions, answers, rewards and rules. No new file for Supabase.

## 2.42.0-world3-ch10-beta.1 (2026-12-30)
- The owner heard that some of Luna's words in the character garden and some sentences she reads in the lessons were not complete, and that the new
  pronunciation is accurate. Everything in Mandarin that teaches now uses the standard voice (Kokoro, zf_005): 966 sentences of the lessons,
  239 longer answers and guide lines, and the 11 things Luna says herself in the Chinese game ("答对了！"). Mimi and Coco keep their cartoon voices, and
  so does Luna in Malay and English.
- Why something was missing: Luna's cheers were very short and fast, and the next question came after a fixed time, so a slow start of the tablet's
  loudspeaker cut off the end. Now a voice is always heard to its end: the garden and the lessons wait for it before the next step, a word ends by its
  place in the sound and not by the clock, and it starts a little early so that its beginning is not lost.
- Every one of the 13,227 characters was compared with two dictionaries. Corrected, in the pinyin that is shown and in the voice: 找得到 zhǎo de dào,
  夹到 jiā dào, 一笔一笔地 / 小心地 / 自由地 de, 长不好 and 长高 zhǎng, 倒过来 and 倒一杯 dào, 数目 shù mù, 只看 and 只叫 zhǐ, 切成 qiē, 尤为 yóu wéi, 种下来 zhòng.
- Six examples whose text has letters or money signs were still read by the tablet's own voice; they now use their recording as well.
- The sentences of a lesson lie together in one file (31 files instead of 966), so a tablet keeps half as many files as before.
- Unchanged: all saves, questions, answers, rewards and rules. No new file for Supabase.

## 2.41.1-world3-ch10-beta.1 (2026-12-30)
- The owner heard that the pronunciation in the character garden was not standard. The single characters and words no longer use Luna's cartoon
  voice. Single characters are now read by a person (Chen Wang, the voice of the pinyin sounds the owner approved on 24 December), and so
  are 366 words (Yue Tan; Audio-CMN, CC BY-SA 4.0). Words without such a recording and all 160 example sentences use a standard Mandarin voice
  (Kokoro, Apache 2.0); its tones were compared with the dictionary one by one. The tablet's own voice is no longer needed in the garden.
- The same recordings are heard when a child taps a Chinese word in a lesson, and for the short answers of "听答案". Luna still speaks the
  lessons, the longer answers and the guide lines.
- Corrected: 曲边 is qū biān, not qǔ biān.
- The garden names the speakers and the licences.
- Unchanged: all saves, questions, rewards and rules. No new file for Supabase.

## 2.41.0-world3-ch10-beta.1 (2026-12-29)
- The reading help is now in all ten chapters of World 3 (Reading Academy, release R2 complete).
- New in Mathematics, 世界与我 and 道德教育: "听答案" reads the answers of a question aloud, one after the other, with a mark. It is there in
  161 questions whose answers are words or sentences. It is never there in the language lessons, nor where the ear would find what the eye
  has to find ("18 用汉字怎么写？").
- New: the Reading Academy (阅读学院), a button on the start screen for every child, whatever she has reached. Its first part is the character
  garden (汉字花园, first part of release R3) with 120 of the 480 kindergarten characters and the 40 question words. Every day: water what is
  due, look for 12 characters, plant 8 that are not known yet (the tablet moves between 5 and 15). A character comes back after 1, 3, 7, 14
  and 30 days. A card shows pinyin, meaning, the strokes one by one, two words and a sentence; the child can write it with a finger.
- No clock, no score, no lost points. After ten minutes nothing new is begun. The record of a child lies in her own save (`w3.read`);
  nothing is paid for it yet, and nothing goes to Supabase yet.
- About 1,390 new recordings of single characters, words, answers and guide lines in Luna's voice; 45 single characters sound clearer than
  before. Together with the 100 Chinese words of 2.40.0 they lie in 28 files (5.5 MB), so a tablet now keeps fewer files than before. They
  are in the beta for the owner's test and stay out of the live game until he has heard them.
- When a child is moved to another tablet by the parent's phone, her garden stays on the old tablet and is there again when she comes back
  (it travels from release R6 on).
- Unchanged: all saves, questions, answers, rewards and rules. No new file for Supabase.

## 2.40.0-world3-ch10-beta.1 (2026-12-28)
- New: reading help in the lessons of Chapters 1, 2 and 6 (Reading Academy, release R2). The word that Luna, Mimi or Coco is reading
  lights up. A child can tap any word: the card shows the pinyin, the syllables or the sounds, a short meaning, the word in the other two
  languages and, where there is one, a picture, and the word is read in the teacher's own voice.
- "Slowly" reads the same recording at 72 per cent. A button switches pinyin, syllables or sounds on and off, kept for each child;
  pinyin is on at first, syllables and sounds are off.
- The help never shows the right answer. If the tapped word stands in the right answer, or its explanation does, only the sound is given.
- 338 new recordings of single words (about 1 MB). They are in the beta for the owner's test and stay out of the live game until he has
  heard them.
- The reading help is a module of its own (src/reading), for all worlds. The other seven chapters follow; until then they are read as before.
- Unchanged: all saves, questions, answers, rewards and rules. No new file for Supabase.

## 2.39.0-world3-ch10-beta.1 (2026-12-28)
- The Star Shop is open in the beta, for tablets that are connected with the parent's phone. The family's database decides the price
  and the purse: an article is paid once, also with two quick taps, without internet or when an answer gets lost. Too few stars buy
  nothing. A turquoise collar and a sun collar cost 60 stars each, the explorer backpack 120. The moon collar is not sold, because
  every child gets it for Chapter 7.
- New: "My pet". One of the six World 3 pets keeps the child company in the Learning Academy and wears what the child owns. The child
  chooses the pet and what it wears in the Hall of Knowledge. Only for the eye: it gives no strength and no reward.
- New: a button for the Parent Panel on the start screen (with the PIN, as always). Closing the panel leads back to the start screen.
- Not connected: the shop sells nothing and says that a parent has to connect the tablet first.
- Unchanged: all saves, questions, rewards and rules. No new file for Supabase.

## 2.38.0-world3-ch10-beta.1 (2026-12-27)
- New in the Parent Panel: "Parent phone". A parent can connect this tablet with the Parent Panel on the phone: see what the children
  learn, send gifts, set bedtime, pause the game, limit the playing time, change the learning settings, keep saved games and put one
  back. It is off until a parent connects it with a code; until then the tablet contacts no service and keeps nothing about a phone.
- Connected, the Knowledge Stars of World 3 are confirmed: the family's database checks every answer again. Stars that were earned
  before count once. Without internet everything goes on and is confirmed later.
- One bedtime only: a bedtime set on the phone takes the place of the one on the tablet. "Bedtime now", a pause and the end of the
  playing time close every world, also World 3; in two-tablet play the leading tablet's bedtime holds for both, as before.
- An older saved game chosen on the phone is put back only after a parent has confirmed it with the PIN on the tablet. Lessons, stars
  and gifts are kept, and none of them is counted twice.
- Disconnecting on the tablet, or removing the tablet on the phone, ends every setting of the phone; the children keep everything.
- The Star Shop stays shut and says that the stars are kept. The three desert outfits are the reward for Chapter 1 and are not sold.
- Unchanged: all saves, questions, rewards and rules. Before the first connection the owner runs one file in Supabase
  (docs/parent-phone.md).

## 2.37.0-world3-ch10-beta.1 (2026-12-27)
- Small updates: a new version loads only the files that changed. Before, every update loaded the whole game again (about 53 MB).
  Everything that is already on the tablet and still right is taken over; every file is checked before it is kept.
- An update that breaks off keeps what has already arrived, and the next try goes on from there. Until everything is complete the
  old version goes on. A file that belongs to another version is never mixed in.
- This update itself is already small. Unchanged: all saves, questions, rewards and rules.

## 2.36.0-world3-ch10-beta.1 (2026-12-27)
- The last 70 lines of the lessons, approved by the owner on 27 December 2026: Coco's lines with English letters, Luna's lines with
  pinyin, and the words in three languages, where Luna reads the sentence, Mimi the Malay word and Coco the English one. Every
  sentence of every World 3 lesson is now read by its own teacher.
- Unchanged: all saves, questions, rewards and rules.

## 2.35.0-world3-ch10-beta.1 (2026-12-27)
- Luna reads the lessons in 华文 with her own voice: 数学, 华文, 世界与我, 体育 and 道德教育 in Chapters 1 to 10. Together with Mimi
  and Coco all lessons of World 3 now have the voice of their teacher, without internet and without a voice on the tablet.
- Every recording was compared with its text by a speech recognition program, and unclear ones were made again. 31 lines with single
  pinyin sounds or with Malay and English words, and Coco's 39 lines with letters, wait until the owner has heard them; until then
  the tablet reads them as before.
- Unchanged: all saves, questions, rewards and rules, and the live game.

## 2.34.0-world3-ch10-beta.1 (2026-12-26)
- Coco reads the English lessons with her own voice (Chapter 6 and the English part of Chapter 10).
- Mimi reads all Malay lessons now, also the lines with letters and syllables (approved by the owner), and the 42 Malay words of
  World 1 and the words of Chapter 2. Malay is never read by any other language, not even before the tablet knows its voices.
- As in the live game 2.22.0 the desert clothes belong to Chapter 1 of World 3; in the beta they stay free for trying.
- The Parent Panel says that Mimi reads the Malay lessons when the tablet has no Malay voice.
- Unchanged: all saves, questions and rules.

## 2.33.0-world3-ch10-beta.1 (2026-12-26)
- New: the desert clothes the owner has approved. Luna can be the Solar Knight, Mimi the Desert Ranger and Coco the Sun Sorceress.
  One tap on the round shirt beside the hero on the start screen changes them, for each child alone. The heroes wear them in
  World 1, on the island, in World 2, in the Guardian Saga and in World 3: standing, running, fighting, using every skill, resting
  and jumping for joy. The other tablet sees them too. In lessons the teachers keep their teacher clothes, and in 3D the heroes
  keep their usual ones. In the beta the clothes are free for testing.
- New: Luna, Mimi and Coco speak with their own cartoon voices, in all three languages and without internet: when a hero is chosen,
  when a lesson begins, after a right answer, when something is explained again, at the start of an adventure and when a mission is
  done. The voices were made from descriptions with a free program; no real person was recorded or copied.
- New: Mimi reads the Malay lessons with her own voice. They can be heard on a tablet without a Malay voice. Lines with single
  letters and syllables wait until the owner has heard them; until then they are read by the tablet as before.
- The music gets softer while a hero speaks. A recording that is stopped halfway is played again next time.
- Unchanged: all saves, questions, rewards and rules, and the live game. A save opens in 2.32.0, where the
  heroes wear their usual clothes, and comes back with the chosen ones.

## 2.32.0-world3-ch10-beta.1 (2026-12-26)
- New start screen: the painted World Map behind it, a switch for 华文, Bahasa Melayu and English (one tap, no PIN), and large
  buttons for Start, World Map and Learning Academy for each child. The Academy opens at once, without the way over the map.
- New: an update button with the number of the version. One tap looks for a new version, loads it and starts it. When a new version
  has already arrived, a large sign shows it. A broken download changes nothing; saves are never touched.
- World 3, Chapter 7: real ringgit instead of play money. RM1, RM5, RM10 and 5, 10, 20 and 50 sen in the lessons (the first two
  pages also show the backs), on the stalls, on the square, in the basket and on the lanterns; also in the number hall of
  Chapter 10. In front of a stall its money is shown large. Words, questions and answers are the same as before.
- World 3: the six approved desert pieces. A scene of 15 seconds, "Good morning, desert", opens the story of Chapter 1 (it can be
  skipped); Luna, Mimi and Coco jump for joy when a mission is done and after a right answer; Gungun the tumbleweed hops through
  Chapters 1 and 2; a windmill turns in Chapter 2; the desert wind is heard in Chapters 1, 2, 5 and 9 and follows the music button.
- Real sounds for a swing, a hit and a block, also in the battles of World 1, instead of beeps.
- The pictures of the money are for the beta only, until the owner has sent his own photographs.
- Unchanged: all saves, all questions, Worlds 1 and 2, the Guardian Saga, two-tablet play. A save opens in 2.31.0 and comes back.

## 2.31.0-world3-ch10-beta.1 (2026-12-25)
- New: World 3, Chapter 9 Sunspire Pyramid, for testing. Four lessons with Luna: duty and self-discipline, care and working
  together, safety and warming up and, as an extra, a revision of the three languages. The three sigils open the pyramid. Its three
  halls can be played in any order: six things go back to their place, the twins warm up, find three safe ways and cool down, and
  both lift a heavy stone table on "three" (alone, Mili the mouse helps). Shishi the lion guards the Golden Key all alone until
  the twins bring him a blanket and water. Extra: three chests that open for the right word. Reward: the Golden Key.
- New: World 3, Chapter 10 Temple of the Golden Sun, for testing: the end of World 3. Four lessons repeat the most important
  questions of Chapters 1 to 9 word for word. The Golden Key and the number 42 open the temple; three halls ask for numbers,
  characters and sounds; Yaoyao, the guardian of the sun, wakes up; then three pieces make the Heart of the Sun whole. A film of
  15 seconds, which can be skipped, brings all friends of the desert together, and the Main Theme returns. Extra: five riddles of
  the legendary treasure. Rewards: the golden scarab Jindou as a pet and a certificate (without a real name). Finishing World 3
  pays 300 gold and 100 stars, once.
- The questions a child found difficult come first in the lessons of Chapter 10.
- Malay is read only by a Malay voice. The Indonesian voice is no longer used as a stand-in. If the tablet has no Malay voice,
  the game says so instead of reading, and the Parent Panel shows whether the voice is there and how to install it.
- Two new tunes: ocarina, harp and horn for the pyramid, harp, flute and strings for the temple.
- World 4 is not part of this version. Worlds 1 and 2, the Guardian Saga, Chapters 1 to 8 and all saves are unchanged.

## 2.30.0-world3-ch8-beta.3 (2026-12-25)
- New: the Main Theme is played by an orchestra. The melody is the one the menu has always had; Luna, Mimi and Coco each have
  their own call in it. It repeats without a gap, changes softly into the tune of the next place and works without internet.
- The music volume in the Parent Panel, the music button and "only on the first tablet" work as before. Effects and the reading
  voice have the same loudness as before.
- Nothing else has changed: worlds, chapters, saves and two-tablet play are the same as in beta.2.

## 2.30.0-world3-ch8-beta.2 (2026-12-25)
- New: World 3, Chapter 7 Moonlight Bazaar, for testing. Four maths lessons with Luna: knowing money, counting it, exchanging it
  and, as an extra, picture charts. The twins bring four parcels to the stall with the right money, pay exactly 45 sen, 70 sen and
  RM1, light five lanterns from the smallest value to the biggest, and Dengdeng the lantern spirit shines again. Extra: the
  festival rack. Lantern (a warm light that walks along) and Moon Collar.
- New: World 3, Chapter 8 Starlight Observatory, for testing. Four maths lessons with Luna: full hours, days and calendar, parts of
  the day and, as an extra, measuring in centimetres. The twins set three stone clocks, find three days on a calendar of March 2027
  and send moonlight over three mirrors to Beibei, the Great Bear. Extra: three moon crystals. Wisdom Sigil and the Starlight Owl.
- Both chapters play at night: the ground gets brighter with every light that comes back.
- In all chapters of World 3 a hero now slides around a corner to the side where the child is steering, and the button of the
  second tablet also works at the very edge of a ring.
- Two new tunes: guitar, ocarina and hand drum for the bazaar, celesta and a soft choir for the stars.
- Two achievements more, for Dengdeng and Beibei.
- Chapters 9 and 10 stay locked and say "Coming soon". Worlds 1 and 2, the Guardian Saga, Chapters 1 to 6 and all saves are unchanged.

## 2.29.0-world3-ch6-beta.2 (2026-12-25)
- New: World 3, Chapter 5 Buried Ruins, for testing. Four Chinese lessons with Luna: pinyin, strokes, first characters and, as an
  extra, words and sentences. The twins dig by an old map written in pinyin, write 大, 山 and 火 on stone slabs stroke by stroke,
  find four pairs in eight jars and teach the stone lion Ah Shou to read again. Extra: three stone figures for the museum.
  Treasure Detector and a new little friend, the golden scarab Jindou.
- New: World 3, Chapter 6 Scarab Labyrinth, for testing. Four English lessons with Coco: letters and sounds, words, on / in /
  under and, as an extra, simple sentences. Little scarabs spell "sun" and "map", two old classrooms hide sun stones on, in or
  under things, and Sunny the big golden scarab gets her courage back. An arrow leads round every corner. Extra: three hidden
  chambers. Courage Sigil and Desert Gear.
- The first approved recordings are in the game: a card with a pinyin letter or an English letter can be tapped, and a real
  recording says it (17 pinyin sounds, 6 English letters, 7 English words). They work without internet. Whole sentences
  are still read by the tablet. Sources: `assets/sounds/CREDITS.txt`.
- The Treasure Detector shows in all chapters of World 3 where the extra mission still has something to find.
- Two new tunes: guitar and ocarina for the ruins, kalimba, ukulele and a whistle for the labyrinth.
- Two achievements more, for Ah Shou and Sunny.
- Chapters 7 to 10 stay locked and say "Coming soon". Worlds 1 and 2, the Guardian Saga, Chapters 1 to 4 and all saves are unchanged.

## 2.28.0-world3-ch4-beta.1 (2026-12-25)
- New: World 3, Chapter 3 Palm Oasis, for testing. Four science lessons in Mandarin with Luna (three open the story). The twins
  carry water to living things, heal three plants, open three water gates and comfort the water spirit Xiao Lu. With every gate
  one part of the dry oasis turns green. Extra: three animals look for their homes. Healing Amulet and little oasis spirit.
- New: World 3, Chapter 4 Crystal Canyon, for testing. Four maths lessons up to 18 with Luna (three open the story). Planks with
  numbers repair the bridge, three carts light the mine, shapes wake two platforms, and Ah Jing gets his heart back. Extra: a
  crystal cave with a chest. Light Sigil and little crystal dragon.
- World 3 is open for every child from the start, as in the live game 2.18.1: World 2 and the Guardian Saga are not needed. The
  three lessons still open the story of each chapter, and the chapters follow each other.
- Two new tunes: harp and small bells for the oasis, celesta and glass for the canyon.
- Two achievements more: Xiao Lu's friend, Light of the canyon.
- Two tablets: each twin carries a thing of its own, both see it. A twin who has already finished a chapter starts beside the other.
- Chapters 5 to 10 stay locked and say "Coming soon". Worlds 1 and 2, the Guardian Saga, Chapters 1 and 2 and all saves are unchanged.

## 2.27.0-world3-ch2-beta.2 (2026-12-24)
- New: World 3, Chapter 2 Whispering Dunes, for testing. Four Malay lessons (three open the story), paw prints with first
  letters, three wind stones with syllables, the sand golem who has lost his name, a hidden cave, stars, gold, Wind Boots and
  Bayu the desert fox. Chapters 3 to 10 stay locked and say "Coming soon".
- Luna, Mimi and Coco are the teachers of the Learning Academy, in their approved costumes: Luna for the Mandarin subjects, Mimi
  for Malay, Coco for English. The turtle is the headmaster. On the map the heroes look as always.
- The Academy opens at the chapter the child is in; the chapter list leads back to finished chapters.
- Fixed: the stone guardian of Chapter 1 stayed a little transparent after he was calmed.
- A quiet tune of its own for the dunes, made with the game's music tool.
- Prepared: one place for recorded words and sounds for all worlds. No recording is in the game yet; the tablet reads.
- Worlds 1 and 2, the Guardian Saga, Chapter 1 and all saves are unchanged.

## 2.26.0-world3-ch1-beta.1 (2026-12-24)
- New: World 3 Ancient Desert, Chapter 1 Sunrise Gate, for testing. World Map → Ancient Desert. Four maths lessons in Mandarin
  (three open the gate), three missions, a hidden chest, a stone guardian who is calmed, stars, gold, compass and baby camel.
- Chapters 2 to 10 are locked and say "Coming soon". From now on chapters are released one by one (docs/chapter-releases.md).
- Two tablets: whoever is in the chapter at the same time plays together. If one stops, the other goes on alone.
- Worlds 1 and 2, the Guardian Saga and all saves are unchanged. World 3 keeps its own part of the save (`w3`).
- Still to come: the connection to the Parent Panel, own desert music, and the baby camel outside World 3.

## 2.25.0-smooth-twin-beta.1 (2026-12-24)
- Guardian Saga is smoother for the joining player. Walking, turning, attacks and skills of the own hero start in the next
  drawn frame instead of after the trip to the first tablet and back. Arrows, magic and hit effects move in every frame
  (before: about 10 times a second). The twin, the monsters and the guardian glide evenly.
- The first tablet sends its picture 20 times a second (before 10) and on a second lane of the same connection, where one
  lost Wi-Fi packet no longer holds back everything behind it.
- When the first player opens the map, the joining player is no longer frozen: a hero whose tablet shows the map is safe and
  the twin plays on. Only when both read the map does the game wait.
- The joining tablet is no longer sent back to 30 frames a second when it can draw 36 or more.
- The first tablet still decides everything: damage, life, mana, potions, gold, rewards and saves are unchanged.

  Measured with two real browsers and imitated Wi-Fi (three recordings of 26 s each; not the real tablets):

  | What the joining child sees | home Wi-Fi before | now | busy Wi-Fi before | now |
  |---|---|---|---|---|
  | jerks of the own hero, per minute | 114 | 0 | 361 | 7 |
  | a skill is shown after | 110 ms | 7 ms | 170 ms | 6 ms |
  | frames in which arrows stand still | 77 % | 0 % | 78 % | 0 % |
  | frames in which effects stand still | 88 % | 0 % | 89 % | 0 % |
  | unevenness of the twin (px/s) | 80 | 12 | 88 | 12 |

## 2.24.1-host-lost-fix-beta.1 (2026-12-23)
- Fix: when the first tablet suddenly closes, sleeps, leaves the chapter or is somewhere else, the joining tablet is no
  longer stuck. After about 6 seconds (at once when the first child leaves the chapter) it offers "Continue alone": same
  place, life, potions and trial. Trials finished alone are saved on that tablet. If the first tablet comes back before
  that, both simply go on together; later, leave and enter the chapter to play together again.
- Fix: if the connection gives up while a window is open, the question "try again or play alone" now appears when the
  child is back on the map.
- Fix: on tablets held sideways the story pages and endings fit the screen; the buttons no longer slip below the edge.

## 2.24.0-heart-of-dawn-beta.1 (2026-12-23)
- Guardian Saga Chapter 10, Heart of Dawn, the last chapter: a sunrise meadow with the Heart Tree. The nine rescued
  guardians sleep beside the camps; every finished camp wakes three of them, opens the flowers and brightens the sky.
- The Eclipse King (960 HP), a sad sun lion with a shadow on his crown. Three shields: charge the sun stones, carry the
  lights to the dawn bowl, stand in the sun circle together (twice as fast for two). The friends heal the heroes when he
  wakes and after every shield. His mane turns gold step by step.
- Finale scene with all ten guardians and all three heroes, "Heroes of the Dawn" in the chapter book, own tune, three
  languages.
- Chapter 9: Midnight Weaver is a little gentler (12 damage instead of 14, longer pauses).
- Saves, rewards of earlier chapters and the live game are unchanged.

## 2.23.0-shadow-labyrinth-beta.1 (2026-12-23)
- Guardian Saga Chapter 9, Shadow Labyrinth: a garden maze at dusk with three camps, quiet side gardens and two
  merchants. Each finished camp lights its lamps and opens a hedge door, a shortcut that stays open in the save.
- Shadow puffs, lost fireflies to collect, and Midnight Weaver (880 HP). Twice she hides among her thread dolls; the
  golden thread leads to the real one. Touching or hitting finds her, alone or with the twin; the dolls do no harm.
- Own opening story, mission, camp lines and ending in three languages, and its own tune.
- Chapters 1 to 8, saves, rewards and the live game are unchanged. Chapter 10 stays closed.

## 2.22.0-music-beta.1 (2026-12-23)
- Original background music: 14 tunes written for this game (menu and World Map, Adventure Kingdom, Paradise Island,
  Enchanted Forest, puzzle rooms, one for each Guardian Saga chapter 1 to 8, guardian battles). They replace the simple
  beep melody in the Saga. Sound effects stay.
- The music fades from place to place, gets softer for questions, almost stops while the game reads aloud, and is silent
  at bedtime, when the app is hidden, and on the second tablet (a parent can change that).
- Music button for the children (action bar and hero menu); Parent Panel: on/off, volume, second tablet.
- Works offline; the download is about 5 MB bigger. See docs/music.md.

## 2.21.0-world-map-beta.1 — 2026-12-23 — Twin Adventures World Map

### New

- **World Map** button for each hero on the first screen. A full-screen map with the approved artwork, green and gold signs, golden lights on the roads, drifting clouds, two sailing ships, a glow on open worlds and the hero standing at the world he or she is in.
- **Five worlds:** Adventure Kingdom (with Paradise Island) and Enchanted Forest (with Guardian Saga) can be entered; Ancient Desert, Frozen Kingdom and Celestial Kingdom have golden padlocks and say "Coming Soon". **More Worlds Ahead** stands at the end of the road.
- Drag with one finger, pinch or use + and − to zoom, arrows to step from world to world, Back to the hero screen. English, Bahasa Malaysia and Chinese.
- Entering a world uses the existing entry function and unlock rules. The rule is checked again when Enter is pressed, so a sign is never the only lock. In the live configuration world 2 still needs the finished Paradise Island mission.
- New worlds and new map pictures are added in one list, `src/world/world-registry.js`; see `docs/world-map.md`.

### Performance

- No 3D and no drawing loop: 17 small elements, animated by the browser with position and opacity only. The hidden forest is no longer drawn behind the map (desktop measurement with a 4× slower processor: 14 → 60 FPS).
- The offline download grows by about 0.35 MB.

### Not changed

- Saves, chapter progress, heroes, two-tablet messages, Parent Panel, bedtime, shops, vault, Pet House and the live game. "Start" and "Enter World 2 (Beta)" work as before. Not yet measured on the real tablets.

### Tests

- New: `tests/unit/world-registry.test.js`, `tests/e2e/world-map.mjs`.

## 2.20.1-chapter8-testplay-beta.1 — 2026-12-23 — Test switch for parents

- Parent Panel (behind the PIN): "Beta test: open all finished Guardian Saga chapters". Off by default, one setting per tablet; turn it on on both tablets to test together. Chapters 9–10 stay closed.
- Test chapters are marked "Test". They give no gold, XP or unlocks, and the children's real journey is not changed. Finished trials of a test are kept until the game is closed.
- Works only in the beta (`betaDirectWorld2`). In the live game the switch is not shown and the setting does nothing. Code: `src/saga/test-play.js`.
- Tests: `tests/unit/test-play.test.js`, `tests/e2e/test-switch.mjs`.

## 2.20.0-chapter8-moonlit-beta.1 — 2026-12-23 — Chapter 8: Moonlit Heights

### New

- **Chapter 8, Moonlit Heights:** floating islands in a night sky with a big moon, waterfalls, moonlight bridges and stepping stones. Three camps (Starseed Grove, Cloud Bridge, Moonspire), 15 one-minute trials. Nobody can fall: the open sky is solid.
- **Star lifts:** two pairs of glowing pads. Step on one and you stand on its partner island. They are shortcuts; every island also has a bridge.
- **Star moths:** new small flying monsters, drawn for this chapter.
- **Starwing Warden (800 HP):** a gentle star owl. When it flies up (75% and 40%), pick up the fallen stars and carry them to the moon bowl, one at a time. The twins can carry stars at the same time. A hero who needs rest, or leaves, puts the star down where it is.
- Opening story, mission page, camp and guardian lines and ending in English, Bahasa Malaysia and Chinese; guide text for every new step.

### Not changed

- Hero designs, saves, Chapters 1–7, World 1, bedtime rules and the live game. No learning questions in Guardian Saga. Chapters 9–10 stay locked.
- Both tablets need this version to play together. Speed, heat and battery on the real tablets have not been measured.

### Tests

- New: `tests/chapter-eight.mjs` (map, lifts, carrying alone and together), `tests/chapter-eight-journey.mjs` (all three heroes play the whole chapter), two browser tests, one of them on two tablets. The island chest and pier checks no longer fail by chance (same as live).

## 2.19.0-chapter7-ruins-coop-beta.1 — 2026-12-23 — Chapter 7: The Sunken Ruins

### New

- **Chapter 7, The Sunken Ruins:** three camps (Rune Court, Sunken Archive, Pillar Garden), 15 one-minute trials and the Rune Sentinel. When it raises its shield, stand on each rune stone until its ring fills; the twins can fill different stones at the same time.
- **The ruins are really flooded:** clear shallow water, paved causeways, broken columns, lily pads, a deep canal with three stone crossings and a temple floor for the guardian. Painted once per map, so it adds no work while playing. Heroes who wade leave ripples.
- **Story scenes (Chapters 2–10):** a new chapter opens with its story and one mission page (Skip is always there); short lines appear when a camp begins and when the guardian wakes, without stopping the game; freeing a guardian shows its ending. "Watch story" replays everything. In English, Bahasa Malaysia and Chinese. Read aloud by itself only when the parent setting "Read questions aloud" is on; the button always works.
- **Smoother second tablet:** the live 2.13.1–2.13.3 improvements are now in the beta (60 FPS target with adaptive size, walking shown at once, smooth monsters, smaller messages, no hidden forest drawing, FPS and ping line).

### Fixed

- Chapter 7: one road ran along the deep canal, where nobody can walk. It now lies beside it.
- Chapter 7: camps 2 and 3 were told to "enter the shattered court", which is camp 1.
- Chapter 7: danger areas are red like the other guardians' (they were purple while the guide says red).
- Chapter 6: every ice monster was recoloured again in every frame, which took about seven times the drawing time of the rest of the picture. Colours are now made once (desktop measurement: 15.5 → 2.2 ms a frame). Same for the Spore Crown in Chapter 2.
- All chapters: the camp counter (1/5) is under the camp, no longer behind the merchant.

### Not changed

- Hero designs, saves, damage, rewards, questions elsewhere, bedtime rules and the live game. No learning questions in Guardian Saga. Chapters 8–10 stay locked.
- Both tablets need this version to play together. Speed, heat and battery on the real tablets have not been measured.

## 2.12.3-heroes-world2-beta.1 — 2026-12-22 — The new heroes move in World 2

### New

- Luna, Mimi and Coco in Guardian Saga, the Enchanted Forest and the World 2 rooms are now animated pictures filmed from the approved Blender heroes: standing, running, the basic attack, the three skills and resting when down. Both tablets show them, for the own hero and for the twin. No 3D mode is needed.
- The painted heroes stay as the fallback: if any picture of a hero cannot be loaded, that hero is drawn as before.

### Notes

- Only the pictures changed. Damage, timing, reach, rewards, saves and the two-tablet messages are the same.
- The offline download grows by about 2.5 MB (126 files). A tablet loads one hero's pictures when that hero is first drawn.
- World 1 and the World 2 menus keep their own hero pictures. Sizes, timing and directions: `docs/hero-sheets.md`.

### Tests

- New: `tests/hero-sheets.mjs` and `tests/e2e/hero-sheets.mjs`.

## 2.12.2-fixes-beta.1 — 2026-12-22 — Freeze and display fixes

### Fixed

- **Guardian Saga, tablet B disappears** (flat battery, app closed, asleep): tablet A no longer stays on "Waiting for twin". After 15 seconds it offers "Continue alone"; the chapter goes on from the same moment and the twin's gold and potions are kept. The twin can join again, after a restart or by simply waking the tablet. Short Wi-Fi gaps still pause and resume as before.
- **Guardian Saga, tablet A disappears:** when reconnecting has failed, tablet B gets the usual "Try again / Play alone" choice instead of waiting for ever.
- **Cut-off pictures in World 2:** the picture sheets are now cut at exact places instead of by an even grid, which left a slice of the next picture under flowers, mushrooms, crystals and the Thorn Beetle and trimmed the Heart Tree, the cottage, the ruin and the Shadow Thorn King.
- The "Move · hold attack" hint is no longer hidden behind the potion buttons.

### Tests

- New: `tests/e2e/saga-twin-lost.mjs` (two tablets) and `tests/world2-sheets.mjs`. The island checks now press the island's own boat button, so the main suite also passes with the beta's World 2 shortcut.

## 2.12.1-battle3d-beta.1 — 2026-12-22 — The 3D heroes attack in battle

### New (3D mode)

- The hero now stands beside the monster in the battle picture. **Right answer:** Luna runs in and slashes, Mimi shoots an arrow, Coco casts a bolt; the monster lights up when the blow lands. **Special:** the hero's special move. **Wrong answer:** the monster lunges and the hero is hit; at the last heart the hero sits down tired. **Win:** the monster fades and the hero celebrates.
- While the battle window is open, the world behind it is drawn 10 times a second instead of 30.

### Not changed

- Questions, damage, rewards, timing and saves. The 2D battle picture, World 2 and Guardian Saga. If a hero file cannot be read, the battle picture shows the monster alone, as before.
- Speed, heat and battery on the real tablets have not been measured.

## 2.12.0-heroes3d-beta.1 — 2026-12-22 — 3D models of Luna, Mimi and Coco

### New

- **Real 3D heroes** made in Blender from the official character sheet: `assets/characters/3d/luna.glb`, `mimi.glb`, `coco.glb` (each under 10,000 triangles and 1 MB, one 1024 px texture, skeleton, 8 clips). They replace the temporary models in the 3D view and in the hero picker, for the player, the companions and the other tablet's hero, and are cached for offline play.
- **Running:** in 3D the heroes now run when they move (the walk is kept for slow movement) and stand still when they stop.
- The hero picker draws the 3D heroes as soon as they have loaded. If a file cannot be read, the labelled temporary model is still used.

### Not changed

- 2D stays the default (Parent Panel → Graphics and controls → 3D). World 2 and Guardian Saga stay 2D. Saves, rewards and the two-tablet protocol are unchanged.
- The battle picture is still 2D and shows only the monster, so `attack`, `special`, `hit`, `victory` and `defeat` are in the files but not played yet.
- Speed, heat and battery on the real tablets have not been measured.

## 2.2.3-netfix — 2026-12-21 — Multiplayer and island mission stability

### Fixed

- Same-family host network retries retain the logical session ID, reward sequence, reward replay log, and processed guest-event IDs. Changing the family code starts a clean host session.
- Increased the in-memory reward replay window from 50 to 500 messages and processed-event deduplication from 500 to 5,000 IDs.
- Island kill rewards and mission objectives now settle when the guest is in a menu or reconnecting, not only while actively walking.
- The guest informs the host when its saved mission has cleared the Rock Guardians; the host removes any remaining group members and stops respawning them.

### Validation

- Added browser unit coverage for same-family host restart retention, family-code reset, and the validated island request.
- Desktop/browser and real Android tablet reconnect tests remain required before merging/deploying this branch.


## 2.1.0-m3 — 2026-12-19 — Milestone 3: 3D renderer (heroes still temporary)

You reported M1, M2 and M4 as "all good" on 19 Dec. The tablet measurements in the plan (FPS, battery, heat) have not been recorded yet.

### New

- **3D renderer** (Three.js r187, stored in `vendor/three/`, minified, cached for offline play):
  - the same map, rules and save as 2D
  - the 2D painted ground becomes the 3D ground texture
  - instanced trees, fence posts and standing stones
  - the camp tent, blacksmith forge, campfire and torches, and the trial stone
  - monsters, stage bosses and the Demon King as low-poly models
  - coins, chests and the pet Little Star
  - names, life bars, floating text and sparks drawn over the 3D view
- **Switch 2D ⇄ 3D** in Parent Panel → Graphics and controls. No restart, same save. 2D stays the default.
- **Fairy Village:** three mushroom cottages outside the camp fence (in 2D too), with fairy lights on the fence in 3D.
- **Camera:** a tilted camera follows the hero, and Q/E or the ⟲ ⟳ buttons turn it 45°.
- **Controls:** tap-to-walk stays the default. A new joystick option adds a stick, a jump button and camera turning. Jump is a hop with no effect on the game.
- **Hero select:** a finger turns each hero 360°, through the sprite views in 2D or the model in 3D.
- **Quality profiles:** Low (default), Medium and High, with render scale 0.6 / 0.8 / 1.0, particle limits 60 / 150 / 300, and blob shadows on Low and Medium or real shadows on High.
  - "Automatic" starts on Low and measures the first 10 seconds of 3D play to recommend Low or Medium. The parent can choose any profile.
- **Frame pacing:** capped at 30 FPS. If frames take over 36 ms for 3 s, the resolution drops 0.1 (down to 0.5), and it rises again after 10 smooth seconds.
- **Meter** in the Parent Panel: FPS, draw calls, triangles, geometries, textures, render scale, JavaScript memory (where the browser reports it), and each hero's model state.
- **Without WebGL** the game stays in 2D and the Parent Panel says why.
- **GLB loading:** `assets/characters/3d/luna.glb`, `mimi.glb` and `coco.glb` load automatically when present, scaled to 2.4 m with their 8 clips (idle, walk, run, attack, special, hit, victory, defeat). The requirements are in `assets/characters/3d/README.md`.

### Still missing (honestly)

- **The real Luna, Mimi and Coco 3D models.** All three heroes are simple **temporary models**, labelled "temporary model" on screen and in the Parent Panel. They are not a substitute for the real characters, which come from outside this work (a 3D artist or an image-to-3D service plus rig cleanup).
- **Tablet acceptance for 3D:** Low profile at 30 FPS average and never below 24, over 10 minutes with 2 players and 10 monsters, measured on the realme Pad X. Only desktop software-rendering runs exist so far.
- **Texture budget:** the Low ground texture is 1024 px wide (the plan's Low budget says 512 px), because 512 looked too blurry on the 50 m map. It counts as one texture.
- **Combat animations:** attacks and specials still play in the 2D battle picture, in both modes.

### Tests

- 58 unit tests in the browser; 75 of 75 checks pass in total.
- End-to-end checks, all in headless Chrome with software WebGL:
  - 16 new 3D checks: the switch and save, 30 FPS, ≤ 60 draw calls on Low, tap-to-walk, battle, quality profiles, joystick/jump/camera, hero turning in 2D and 3D, the no-WebGL fallback, and GLB loading with a **test** model and 8 clips
  - one two-tablet 3D check
  - all earlier checks

## 2.0.0-m4 — 2026-12-19 — Milestone 4 gameplay, in 2D (before M3)

Order change approved on 19 Dec: M4's gameplay comes before M3's 3D, so the twins get new play while the GLB models are made. Everything here is in the 2D renderer; M3 later adds 3D on top of the same rules.

### New

- **Classes** (still answer-driven: no right answer, no attack):
  - **Luna (fighter):** +2 life
  - **Mimi (archer):** +1 on the first hit of each battle
  - **Coco (magician):** one hint per battle that removes 2 wrong answers
- **Specials with a power bar:** each right answer in battle adds 1, up to 5. When the bar is full, the Special button arms **Sword Storm**, **Triple Arrow** or **Meteor Spell**. The next right answer hits for 3× attack, with its own animation. A wrong answer doesn't cancel an armed special.
- **Blacksmith** in the camp: pay gold (15 / 25 / 40 / 60) and answer one maths question to take the equipped weapon from +1 to +5. Each level adds 1 attack and a brighter glow. A wrong answer costs nothing.
- **Monster cards:**
  - nine cards: 4 monsters and 5 stage bosses, each named in 中文, Bahasa Melayu and English with read-aloud buttons
  - a monster drops its card 30% of the time if the hero doesn't have it yet; a boss always drops its card the first time
  - the album is in the bag
- **Pet "Little Star" (小星 / Bintang):** unlocked by the 4 monster cards. It follows the hero, gives back 1 heart after each battle won, and the other tablet sees it too.
- **Team combo (two tablets):** both children answer right on the same monster within 5 seconds. The host times it, and that hit does 3× damage, shown on both screens. One combo per monster every 5 seconds.
- **Five stages and the Demon King:**
  - stages 1–4 each have their own boss (Slime King, Mushroom King, Bat King, Ghost King)
  - stage 5 ends with the **Demon King** (大魔王 / Raja Kegelapan), who needs 3 critical questions in a row
  - a time-out on any of them refills him and resets the seal, as before
  - beating him shows a victory screen with both heroes, then **round 2** starts at stage 1 with stronger monsters (+1 level per stage, +3 per round); levels, gear, cards and pet are kept
- The quest line shows "Stage n/5" and the round.

### Changed

- Saves: heroes past stage 5 in the old endless stages continue at stage 5. New fields: round, power, cards, pet, weapon level.
- Two-tablet protocol version 2 (Demon King's critical count, pet and round in poses, combo message). Tablets on 2.0.0-m2 and 2.0.0-m4 refuse to play together and say "Please update the game".
- A winning answer now always keeps the reward message.
- A hit can carry up to 72 damage, because specials do 3×.

### Tests

- 53 unit tests. End-to-end: the M1 and M2 checks, plus 12 M4 checks on one tablet and the combo on two tablets (results below).
- **Not yet tested (tablets):** M1/M2 tablet checks, and the combo on real Wi-Fi.

## 2.0.0-m2 — 2026-12-19 — Milestone 2: two tablets, bedtime, notices, screen

### New

- **Two tablets on PeerJS** (`src/net/`, PeerJS 1.5.5 stored in `vendor/`):
  - family code set once in the Parent Panel; tablet A taps Host, tablet B taps Join; each tablet remembers its role
  - tablet A runs monsters, damage, kills, rewards and bedtime; tablet B sends hits and draws A's world
  - V1's rules are kept: host-run monsters, shared kills, one reward each
  - rewards are numbered by the host and paid only from the host's message; tablet B keeps the last 200 reward ids in its save, so nothing is paid twice
  - unconfirmed hits are resent with the same id after a reconnect; the host applies each id once and replays missed rewards from a 50-message log
  - heartbeat every second; 3 missed = disconnected; tablet B retries 5 times, 3 s apart, with the count on screen, then offers single-player
  - protocol and game version are checked on connect; a mismatch stops both tablets with "Please update the game"
  - every incoming message is checked and cut to size before use
  - each tablet draws the other's hero with its name and level; the header shows who is playing together
- **Bedtime**: school-night and weekend-night times, wake time, Sat–Sun or Fri–Sat weekend, 5-minute warning, sleep screen until the wake time, "15 more minutes" and "No bedtime tonight" for tonight only. In two-tablet play tablet A's bedtime ends both sessions; tablet B cannot cancel it. Defaults 21:00 / 21:30 / 06:30 (the plan's open question; change them in the Parent Panel).
- **Notification**: the 5-minute bedtime warning only, and only after permission is given (the plan's proposal).
- **Notices**: newest 10 kept, unread badge on the Parent button, mark as read, clear; shown as plain text only.
- **Screen wake lock** while playing; released in menus, at bedtime and in the background.

### Changed

- The guest no longer pays itself from a timer, as V1 did; a guest's last hit waits for the host's reward.
- Monster ids include a per-session tag, so two tablets' monsters never share an id.
- An imported save keeps this tablet's family code, server and role.
- Waking up while the Parent Panel is open keeps the panel open, then shows the hero screen.

### Tests

- 43 unit tests and 45 end-to-end checks pass in desktop Chrome. Two browser profiles act as tablets A and B through a local PeerServer.
- New checks:
  - connect in under 10 s; the same monsters on both
  - a guest kill is paid once
  - a 10-second link loss reconnects within 5 tries and pays a kill made during the outage exactly once; a reward replay pays nothing twice
  - no host means 5 tries, then single-player
  - host bedtime ends the guest's session within 2 s and cannot be cancelled there; the parent's extra time reaches the guest
  - notices; wake lock wanted only while playing; version mismatch refused on both
- **Not yet tested (tablets):** real Wi-Fi connect time, a 30-minute drift test, router off for 10 s, the screen staying on, notifications on Android.

## 2.0.0-m1.2 — 2026-12-18 — Luna, Mimi and Coco in the 2D game

- The two hero slots now each pick **Luna** (bunny fighter), **Mimi** (cat archer) or **Coco** (puppy magician), replacing V1's drawn hero and its colour choice.
- The heroes are 2D sprites cut from the character turnaround sheet (`docs/reference/luna-mimi-coco-turnaround.png`), in `assets/characters/2d/`. There are 5 views per hero: front, front-diagonal, back, left and right. Luna's right view is her left view mirrored, because the sheet's side views face the same way.
- The hero turns to face the way it walks, with a walking bounce. A weapon of Magic rarity or better glows under the hero's feet.
- Old saves: V1 hero slot 1 becomes Luna and slot 2 becomes Mimi; names, levels and gear are kept.
- Not changed yet: all three fight the same way. Class attacks and specials (Sword Storm, Triple Arrow, Meteor Spell) are M4.
- **Still missing:** the real rigged 3D models (`luna.glb`, `mimi.glb`, `coco.glb`) for M3. These sprites are for the 2D renderer only and are not a substitute for them.
- Equipment no longer changes the hero's look in 2D (it shows in the bag); V1's drawn hero is kept as a fallback if a sprite fails to load.
- Tests: 30 unit tests and 29 end-to-end checks pass in desktop Chrome. New checks: hero choice is saved; all sprites load; the hero faces the walking direction.

## 2.0.0-m1.1 — 2026-12-18 — Milestone 1: standalone 2D game

Source of truth: V1 = 小勇士大冒险 Claude artifact, version 1797591004-37fc, kept unchanged in `legacy/v1-artifact/index.html` (SHA-256 e8897c3ac5422339a552d997e54b87d83084918193667b69ebea42f6bc3b6abd).

### Carried over from V1 (behaviour unchanged)

- 2D Canvas world, lighting, monsters, bosses and effects
- Four-subject questions (maths, Chinese, Malay, English), with the same generators and word lists
- Per-question countdown, where time-out counts as wrong
- Stages:
  - monster count
  - obelisk trial, restarting on time-out
  - boss with a critical question; a time-out refills the boss and resets the seal
- Levels, life, potions, camp healing and teleport
- Equipment, rarities and chests, plus the shop with money questions
- Two hero slots per tablet; V1 parent settings and answer records

### Changed

- The single file is split into ES modules (`src/`) with no build step
- Fast answers no longer deal double damage, as asked on the 18 Dec voice call. The countdown stays.
- Read-aloud uses the Web Speech API only. V1's Claude voice is not available outside artifacts. For Malay, an Indonesian voice is used if the tablet has no Malay voice; with neither, the game shows text only and says so.
- Web fonts are removed so the game works offline; tablet system fonts are used.
- Saves:
  - stored under `cm-rpg-save-v2`
  - V1's key `xiaoyongshi-rpg-v1` is read and converted on first launch and left in place
  - items gain a base index so their names show in every language

### Removed for now

- Two-tablet play over the Claude artifact room. It cannot work outside claude.ai and returns on PeerJS in M2.

### New

- Interface in Chinese, Bahasa Melayu and English (`src/i18n/`), switchable per tablet
- Parent Panel with a 4-digit PIN (adult multiplication question to reset)
- Save export/import code, which also accepts raw V1 save JSON
- Version, offline status, storage protection, install and update buttons
- PWA:
  - manifest and icons
  - service worker caching every file under `cm-rpg-<BUILD.version>`
  - updates wait for the next launch
  - persistent storage request
- `BUILD.version` in `build-info.js` and this changelog
- Tests:
  - 29 unit tests in the browser
  - 26 end-to-end checks in headless desktop Chrome
  - an offline-file-list check
  - a GitHub Pages deploy workflow

### Test results (desktop Chrome, headless, 18 Dec 2026)

26/26 end-to-end checks passed, including the 29 unit tests:

- Correct answers hit for the attack value only; wrong answers and time-outs cost a heart
- Beating a monster pays out once; chest, sell and buy each ask their question
- Trial time-out restarts; the trial breaks the seal; a low boss asks the critical question; answering it clears the stage
- A critical time-out refills the boss and resets the seal
- PIN set, and a wrong PIN is refused
- No untranslated text in Chinese, Malay or English across the panel, battle, shop and menu
- A V1 save converts; export/import works across devices
- Manifest and icons are valid; 46/46 files are cached; offline reload starts the game

### Not yet tested: needs the tablets

- [ ] Installs as an app on each tablet and opens fullscreen
- [ ] Airplane-mode single-player session on each tablet
- [ ] Read-aloud voices available on each tablet (Chinese, Malay, English)
- [ ] Frame rate and feel on the realme Pad X and the second tablet

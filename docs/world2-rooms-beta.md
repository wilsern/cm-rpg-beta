# World 2 – eight playable story rooms (Beta)
Version `2.4.0-world2-rooms.1`. The same map progression, profiles, rewards, leaf IDs, story and local saves are used; the current objective determines the room. Existing completed chapters are not reset. Open Rooms in the World 2 toolbar to replay any already-completed main room, with no additional gold, XP, leaves or loot. Unfinished missions are still reached at their main map locations.

| Chapter | Room | Interaction |
|---|---|---|
|1|Ranger Hut|Illustrated trail map and introductory story|
|2|Village Hall|Ring the illustrated bells with correct arithmetic answers|
|3|Spore Laboratory|Three groups of thorn-vine mushroom puzzles|
|4|Lakeside Pavilion|Remember and tap 3 then 4 carved stones|
|5|Crystal Chamber|Learning-powered guardian battle, animated damage and pet assists|
|6|Rune Hall|Match four illustrated seasons to the wall relief|
|7|Sky Walk|Five jumps to glowing fireflies over the canopy|
|8|Heart Chamber|Original Shadow Thorn King battle, four leaves required, restoration reward|

Main rooms and the six existing optional side challenges now use live illustrated Canvas scenes. Room action targets are native buttons with localized accessible names. The remaining decorative story-room entries are not new standalone missions in this release. Room progress is local to each player; both connected tablets can play concurrently, not share puzzle answers. Progress and one-time rewards save through the previous stage system. The room renderer updates at 30 fps only while its canvas remains connected and visible, using existing sprites and no additional network images. The test suite uses real Chromium to visit all eight rooms, validate final stage, wrong answers, retries, offline save, existing pet games and separate host/guest progress. Production is unchanged.

# World 2 full forest expedition beta
Build 2.5.0-world2-expedition.1, 22 Dec 2026. All 24 previously designed locations now have playable content: eight story rooms, six existing side quests (expanded and replayable) and ten new expeditions. Main story still unlocks in the original order; optional rooms unlock with their corresponding region and can be reached on the forest map or under Rooms → Explore. Spirit Sanctuary unlocks only after the Heart Tree boss.

| Room | Activity |
|---|---|
| Training Clearing | Eight illuminated targets |
| Supply Cave | Two chest-memory sequences |
| Forest Market | Six merchant orders, actual existing buy/sell shop |
| Willow Rest House | Match four herbs, repeatable free healing |
| Spirit Spring | Four stone purification rounds and healing |
| Energy Core | Four three-crystal rotation challenges |
| Canopy Dock | Six illuminated bridge platforms |
| Wind Shrine | Three rune sequences (3, 4, 5) |
| Shadow Nest | Three animated forest enemy waves |
| Spirit Sanctuary | Four final leaf restorations and one-time reward |

Existing six side quests retain their IDs and rewards; completed rooms can be replayed but claims are not repeated. A separate extraRooms list and twinRoom flag migrate older saves without modifying story stages, leaves, pet data or profiles.

**Twin Rune Trial:** unlocks at story stage four (after Whispering Lake). Both tablets must use the same Beta and already be connected. Each opens Rooms → Twin Trial, host starts, guest joins. Ten alternating turns; host validates exact step, token and glowing rune before advancing. Both see the same state through the existing PeerJS pose stream. The trial pauses when a partner is absent, and the guest can rejoin the same active trial. Local one-time reward (45 XP, 40 gold and one potion) is saved per profile. No remote server/database is introduced. The trial is optional; solo story remains playable. Bedtime overrides play.

The game still uses the existing lightweight painted 2D atlas and offline PWA cache. There is no real-device duration measurement yet; the 2–3-hour target remains subject to child playtesting.

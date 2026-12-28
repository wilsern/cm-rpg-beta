# The parent's phone (beta 2.39.0)

Ordered by the owner on 27 December 2026 ("Build now"). Step 2 of the gate for the Parent Panel and the Knowledge Stars: in the beta,
off until a parent connects a tablet. The live game has none of it. The Star Shop is open here for its own test (step 3 of the gate); in the live game it stays shut (`shop` in `config.js`).

## Switching it on
1. Once, before the first tablet: review and run `3-new-questions.sql` in the Supabase SQL Editor.
2. On the tablet: Parent Panel (PIN) → Parent phone → Connect a phone. A code appears.
3. On the phone: the Parent Panel → Add tablet → type the code within five minutes. Every tablet needs its own code.
4. On the phone: choose for every child which tablet and which hero is theirs.

Switching it off: Parent phone → Disconnect (asked twice), or remove the tablet on the phone.

## Where it lives
| File | What it does |
|---|---|
| `src/parent-control/config.js` | address and publishable key of the family's project; both may be public. Never a secret key |
| `src/parent-control/api.js`, `tablet.js`, `policy.js` | pairing, settings of the phone, playing time (from the branch `hybrid-parent-control`) |
| `src/parent-control/game.js` | the way between the game's saves and the cloud part of World 3; visits every 25 seconds |
| `src/world3/cloud/` | proof of learning, stars, gifts, saved games (made in the World 3 workshop, copied unchanged) |
| `src/systems/bedtime.js` | one evening from two timetables; the sleep screen |
| `src/ui/parent-panel.js` | the section "Parent phone" |

## Rules
- Not connected: no request, nothing stored. The key `cm-beta-rpg-parent-1` in the browser's storage exists only while connected.
- No name, no PIN and no family code of the children leaves the tablet. The phone uses the labels a parent has typed there.
- What a fight or a mission works with is never replaced by a visit; only the World 3 part, gold and potions change.
- The database decides which stars are real; the tablet shows the rest as waiting.
- A stop from the phone also holds without internet and after a restart. The way out on the tablet: Parent Panel, Disconnect.

## Tests
In the World 3 workshop: `GAME=<this folder> node tests/browser/game-family.test.mjs` (game, phone page, real sign-in server and
database), `node tests/game/gate.test.mjs`. A real iPhone and real tablets are not covered by them.

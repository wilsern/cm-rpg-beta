# Guardian Saga guest smoothness hotfix

The original guest rendered an authoritative snapshot at about 10 Hz, without inter-frame movement. The fix predicts bounded, collision-checked visual walking locally, smooths the other hero, advances visual animation between snapshots, sends changed inputs sooner, avoids queueing replaceable updates in a congested PeerJS connection, skips the hidden forest canvas while the opaque Saga arena is open (without pausing networking or safety), and updates HUD/guide at 10 Hz rather than every animation frame. It never changes gameplay state, damage, mana, potions, rewards, save data or chapter unlocks; the host remains authoritative. No protocol or hero art changes.

Local synthetic 60 FPS test: max displayed jump 3.8 pixels compared with 22.5 pixels per authoritative snapshot at 225 px/s and 10 Hz; this is not a physical tablet benchmark. Tests also cover wall collision, bounded lead, stale connection fallback, convergence, immutability, send backpressure. Existing 22 standalone Node scripts passed. Browser QA exercises two real PeerJS connections and briefly suppresses periodic snapshots while checking guest movement. Actual Android test still needed.

Install the same version on both tablets; join a private room, enter a chapter, move continuously and attack while the host fights. Test both roles, potion purchases, vault and reconnect. Do not clear app data. Rollback: return to the prior versioned release if needed.

## When the first tablet is gone (2.24.1)

`hostLost` in `ui.js`: no run, no connection or no picture for 1.8 s. `HOST_AWAY` (6 s) later, or at once after
`saga-closed` or a failed connection, tablet B shows `#sagaWait`. "Continue alone" calls `takeOver(s)` in `engine.js`: the
last snapshot becomes this tablet's own run (role `solo` inside this run only; the family connection is not touched).
Tests: `tests/saga-take-over.mjs`, `tests/e2e/saga-host-lost.mjs`, `tests/e2e/saga-twin-lost.mjs`.

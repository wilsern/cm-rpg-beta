# World 2 beta release

This branch is a testing-only distribution of the World 2 feature branch. Do not merge the beta release branch into production. Publish this branch to a separate GitHub Pages repository (`cm-rpg-beta`) with GitHub Actions or equivalent HTTPS hosting. Do not change the Pages settings in `cm-rpg`.

- Beta saves use `cm-beta-rpg-save-v2` and never automatically use production saves. Parents can manually import an exported copy if desired. Back up the live save before testing.
- Beta offline caches start with `cm-beta-rpg-`, deliberately outside the stable service worker's `cm-rpg-` cleanup prefix.
- Beta multiplayer uses `cmrpg-beta` room IDs and metadata; a family code reused in production cannot collide with a beta room.
- The title and home-screen name contain Beta. Open the beta URL in Safari on iPhone, verify the version in the Parent Panel, then Share → Add to Home Screen. Leave the installed stable app untouched.
- Beta.2 adds an **Enter World 2 (Beta)** button to each hero card. It starts in the Enchanted Forest without completing Paradise Island, preserves genuine progress, and keeps all World 2 quest and parent settings intact. The entry bypass is controlled by the beta build flag only.
- Test normal play, World 2 access, Run Away OFF and ON, save persistence, reload/offline, and two devices using matching beta build versions before accepting a production release.

## Release checks

- All runtime JS files passed syntax checks. Repaired a previously unterminated nested template in the pet sanctuary that prevented its module loading.
- Actual module imports, beta-only save reads/writes, Run Away setting persistence, multiplayer room namespace and simulated service-worker activate/cleanup isolation passed in Node.
- Existing unit suite under a minimal DOM/storage mock: 94 passed, 1 failed (the unchanged forest-layout hash assertion; map.js and the assertion are byte-identical to main). Do not change the expected hash merely to make this pass.
- Offline precache generator check passed against the full offline file list. A full browser/physical device run remains necessary; this environment's Chromium launcher is missing the actual executable.

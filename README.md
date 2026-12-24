# 小勇士大冒险 · CM RPG (V2)

A learning RPG for two children on two Android tablets. Fight monsters by answering maths, Chinese, Malay and English questions, beat the stage boss, collect gear, and buy and sell at the camp shop using real sums.

This repository is the standalone version of the game that started as a Claude artifact (V1). You own all of it: plain HTML, CSS and JavaScript ES modules, with no build step and no outside services at runtime.

**Releases:** from World 3 on chapter by chapter, beta first, live only after the owner's approval. See [docs/chapter-releases.md](docs/chapter-releases.md).

## Status: Milestones 1–4 built; real 3D heroes added (beta 2.12.0)

| Milestone | What it brings | Status |
| --- | --- | --- |
| M1 | V1's 2D game as a standalone, installable, offline app; Luna, Mimi and Coco as 2D heroes; Chinese, Malay and English interface; Parent Panel with PIN; save export/import | **Built; desktop tests pass; tablet tests pending** |
| M2 | Two tablets together over PeerJS (host and guest, 5 × 3 s reconnect), Parent Panel notices, bedtime, Wake Lock | **Built; desktop tests pass (two browser profiles, local PeerServer); tablet tests pending** |
| M3 | Three.js renderer, Fairy Village, Luna, Mimi and Coco as rigged GLB characters | **3D renderer built with the real Luna, Mimi and Coco models (see `assets/characters/3d/README.md`); desktop tests pass; tablet FPS not measured** |
| M4 | Class attacks and specials, weapon level-up, monster cards and pet, combo attack, five stages with the demon king | **Built in 2D; desktop tests pass; tablet tests pending** |
| M5 | Tablet acceptance: FPS, battery, heat | Not started |

**Two-tablet play needs the game on a real HTTPS website** (for example GitHub Pages, below). It cannot run inside a Claude artifact, which blocks the connection. Until the game is online and has passed the tablet checks, the original 小勇士大冒险 artifact keeps working for two-tablet play.

## Two tablets together

1. On tablet A: **Parent Panel → Two tablets → New code → Save code**.
2. On tablet B: type the same 8-character code into **Family code → Save code**.
3. Both tablets on the same Wi-Fi. On the hero screen, tablet A taps **Host (tablet A)** and tablet B taps **Join (tablet B)**. The header shows "Playing with …" once connected. Each tablet remembers its choice and reconnects by itself next time.

How it works: tablet A runs the monsters, damage, kills, rewards and bedtime; tablet B sends its answers and draws what A reports. Each child keeps their own heroes, gold, gear and stage progress on their own tablet.

- **Connecting** goes through the free PeerJS cloud server (internet needed to start). On the same Wi-Fi the tablets then talk directly. A different server can be set under **Connection server** (only needed if you run your own PeerServer).
- **If the Wi-Fi drops**, tablet B retries 5 times, 3 seconds apart, showing "Reconnecting n/5". Answers given meanwhile are sent again and paid once. After 5 failures it offers to play alone.
- **Different game versions** refuse to connect and both tablets say "Please update the game".
- Not promised: play across different networks (for example one tablet on mobile data), and offline two-tablet play.

## Bedtime, notices and screen

- **Bedtime** (Parent Panel): one time for nights before school days, one for nights before days off (weekend = Sat–Sun or Fri–Sat), and a wake time. Defaults: 21:00, 21:30, 06:30, with a 5-minute warning. At bedtime play stops and a sleep screen stays until the wake time. "15 more minutes" and "No bedtime tonight" apply to tonight only. In two-tablet play, tablet A's bedtime ends both sessions and tablet B cannot cancel it.
- **Notification**: optional, only the 5-minute bedtime warning, after you allow notifications.
- **Notices**: the Parent button shows a red badge for unread notices (level-ups, stages cleared, bedtime, connection problems, updates). The panel keeps the newest 10, with **Mark all as read** and **Clear**.
- **Screen**: stays on while a hero is playing; it may sleep in menus, at bedtime and in the background.

## Run it on your computer

Service workers need `localhost` or HTTPS, so open the game through a local server, not by double-clicking the file.

```
node tools/serve.mjs          # then open http://localhost:8080/
```

Any static server works too, for example `python -m http.server 8080`.

## Put it online (GitHub Pages)

1. Create a GitHub repository and push this folder to its `main` branch.
2. In the repository: **Settings → Pages → Source: GitHub Actions**.
3. Every push to `main` now runs `.github/workflows/pages.yml` and publishes the site at `https://<your-name>.github.io/<repo>/`.

Any HTTPS static host works the same way (Netlify, Cloudflare Pages, your own server). HTTPS is required for installing the app and for two-tablet play.

## Install on the tablets

Open the site in Chrome on each tablet, then use the Chrome menu → **Install app** (or **Add to Home screen**). The Parent Panel also shows an Install button when Chrome offers one. After the first launch online, single-player works with no connection.

## Moving the twins' progress from the artifact

Saves on claude.ai and on your new site are separate. To carry them over, the current artifact needs a small "Export save" button (a change to V1 that has not been made; it needs your approval). Its output is pasted into **Parent Panel → Save backup → Import save**. Without it, V2 starts fresh.

## Parent Panel

The **家长 / Parents / Ibu bapa** button opens it behind a 4-digit PIN, which is set on first use. A forgotten PIN can be reset by answering an adult multiplication question. It holds:

- the interface language
- the question settings
- answer records per child and subject
- save export and import
- version, offline readiness, storage protection and screen wake support
- the install and update buttons
- notices, bedtime, and the two-tablet family code and server (M2)

All settings are per tablet.

## Updating the game

1. Change the code.
2. Bump `version` in `build-info.js` (the service-worker cache is named after it).
3. Run `node tools/make-precache.mjs` if you added, removed or renamed files.
4. Add a `CHANGELOG.md` entry, commit and push.

Installed tablets download the new version in the background and switch to it on the next launch, or straight away from the Parent Panel's update button.

## Tests

```
npm install            # once; installs playwright-core (no browser download) and a local PeerServer for the two-tablet tests
npm test               # checks the offline file list, then runs the browser tests
```

The tests use your installed Chrome (`CHROME_PATH` if it is not at `/usr/bin/google-chrome`). Unit tests can also be opened directly at `http://localhost:8080/tests/index.html`. The two-tablet tests use two separate browser profiles and a local PeerServer. Real Wi-Fi, the router-off test, screen wake, speed, battery and heat can only be accepted on the real tablets; those checks are listed in the plan and recorded in `CHANGELOG.md`.

## Folder map

| Path | What is there |
| --- | --- |
| `index.html`, `src/ui/styles.css` | Page and styles |
| `build-info.js` | `BUILD.version`, shared by the page and the service worker |
| `sw.js`, `precache-list.js`, `manifest.webmanifest` | Offline cache and app install |
| `src/app/` | Start-up, shared game state, frame loop, renderer flag |
| `src/learning/` | Question generators and word lists |
| `src/i18n/` | Interface text: `zh.js`, `ms.js`, `en.js` (same keys) |
| `src/world/` | Map, monsters, spawning, per-frame update |
| `src/combat/` | Damage rules, rewards, items |
| `src/render-2d/` | The 2D Canvas renderer (V1's drawing) and the hero sprite loader |
| `assets/characters/2d/` | Luna, Mimi and Coco 2D sprites (5 views each), cut from the turnaround sheet |
| `docs/reference/` | The Luna, Mimi and Coco turnaround sheet, the reference for the 3D models |
| `src/systems/` | Saves and V1 migration, audio, read-aloud, PWA |
| `src/ui/` | Dialogs, battle, shop, bag, hero select, Parent Panel, controls |
| `legacy/v1-artifact/` | The original V1 file, read-only, for reference (SHA-256 e8897c3a…) |
| `tests/`, `tools/` | Tests, local server, offline-list tools |

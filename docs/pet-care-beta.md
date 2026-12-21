# Animated pet care beta
This isolated beta candidate uses the six original World 2 pet images already shipped in the beta. No extra art download, network service, game save schema or game protocol change is required.

- Pet Sanctuary → Feed → Give apple: watch the pet eat. One snack is deducted only when the animation completes.
- Play & train / Playground: throw five balls and watch the pet run out and bring each one back. Completion grants the existing play reward and one bond point, capped at 30.
- Pet Race → Start: make the same five checkpoints with Run and Jump buttons instead of quiz questions. No failed jumps or elimination. Rewards and best time are stored in the existing pet record. The other player's checkpoint is shown as a star when their existing race progress is available.
- Rescue/adopt, treasure hunts, educational combat, evolution rules and pet home are unchanged.
- The animation is lightweight 2D movement and squash/stretch of the original illustrated pet, not skeletal 3D animation.
- Leaving the activity, switching hero, or interrupting it with bedtime cancels unfinished actions. Hidden tabs pause activity.
- Existing beta saves and both tablets' PeerJS family settings are preserved. The build version is bumped; update both tablets to the same build before multiplayer.
- No Supabase or Synology changes are needed.

Validation: node tests/pet-care.mjs (deterministic real action controller); node tools/check-precache.mjs; node tests/world2-painted.mjs; npm ci then node tests/e2e/pet-care.mjs and node tests/e2e/world2-painted.mjs (Chromium; latter also exercises twin race progress). Realme Pad X acceptance testing remains necessary before releasing the candidate. Back up saves via Parent Panel before rollout. To roll back, publish the prior source with a new beta service-worker version.

# Emberfin Cove

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/JEFF4RICHA/makefun-fishing-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/JEFF4RICHA/makefun-fishing-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A complete, original fishing game for make.fun's "Make the best fishing game" bounty, $100 in USDC.

## The game

Emberfin Cove: you have one sunset — three minutes of light — on a lantern-lit pier. Cast far and deep, strike the instant a fish bites, and reel it in without snapping the line. Earn 600 coins and land 10 catches before dark, and spend what you earn at the pier shop while the clock is paused.

- **A real catch loop:** hold to charge the cast (farther = deeper water), watch the bobber, strike on the `!`, then hold to reel while easing off through each fish's surges — tension in the red snaps the line.
- **Twelve species:** Ember Minnow to the legendary Emberfin and Ghost Angler, each with its own depth, weight, value, fight and look; rare fish live deep, glow bait draws them up.
- **A day worth counting:** coin quota bar, catch log with weights and values, combo bonuses for clean streaks, best-catch tracking and an S–D sunset grade.
- **A shop that matters:** Cedar Rod (faster reel), Glow Bait (sooner, rarer bites) and Silk Line (slower tension), five levels each.
- **A place, not a backdrop:** sinking sun, lighthouse beam, pier cat, god rays, coral, seaweed, jellyfish and a reef full of swimming fish; synthesised cast, splash, bite and coin sounds.

## Play it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No network, no build step — static files under `game/` only.

Controls: ←/→ or mouse aim · HOLD Space/click to charge, release to cast · Space/click to strike · HOLD to reel · B shop (1/2/3 buy) · M mute · R restart after sunset.

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` (Node 22, standard library only).
- `game/` — the playable game as static files: `index.html` and ES modules under `game/src/` (species/config, world state machine, rendering, input, audio, screenshot scenes).
- `screenshots/` — 4 real renders of the game's own code, staged deterministically with `?shot=cover|caught|shop|end&seed=1`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## Local hand-in check

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=4bv4gnr8&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>

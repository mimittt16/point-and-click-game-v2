# Warung Senja — Point and Click

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/mimittt16/point-and-click-game-v2/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/mimittt16/point-and-click-game-v2/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A cozy point-and-click game set at a small Indonesian coffee stall at dusk.
You are the keeper of **Warung Senja**: unlock the sugar tin with the brass
key, pour coffee from the steaming kettle, and serve it to Pak Darma, the
evening's last customer, before the stall closes warm for the night.

Entry for the make.fun bounty
[Make the best point and click game](https://make.fun/c/best-point-and-click-game-20261206-2000).

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server — no build step, no network requests, no libraries).

- **Click the hotspots**: the steaming **kettle**, the old **radio**, and
  **Oren the cat** napping on the bench. Each one answers at once.
- **Ibu Sari**, the stall owner, talks you through the evening in the
  dialogue box.
- **Inventory strip** (always at the bottom): a cup of coffee and a brass
  key. Click an object to pick it up, click it again to put it away.
- **The evening's job**: pick up the key → unlock the sugar tin → pour
  coffee from the kettle → serve the full cup to Pak Darma. He drinks,
  pays, and thanks you — and the warm end screen closes the night.
- Shortcuts: `R` toggles the radio, `K` wakes or pets the cat,
  `Enter` starts the game.

## Screenshots

The three screenshots in `screenshots/` are real renders of this code, taken
in headless Chromium from deterministic shot states (`?shot=start|play|end&seed=1`).

## Layout

- `game/index.html` — the page; `game/src/` holds one job per file:
  `config.js` (tuning, palette, layout), `random.js` (seeded RNG),
  `world.js` (rules and state), `render.js` (all the painted art),
  `input.js` (pointer and keyboard), `dialogue.js` (every spoken line),
  `inventory.js` (cup and key), `shots.js` (deterministic shot scenes),
  `main.js` (boot and frame loop).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with the vendored make.fun
  library. Run it twice and the outputs are byte-identical:
  `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
- `vendor/makefun-game.ts` — the kit's library, unchanged.

All art is drawn procedurally on canvas (layered gradients, brush strokes,
a warm dusk palette). No external images, fonts, sounds or requests.

## License

MIT — see [LICENSE](LICENSE).

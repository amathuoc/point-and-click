# point-and-click

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/amathuoc/point-and-click/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/amathuoc/point-and-click/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**Last Light at Gannet Wharf** is a short, complete point and click adventure that runs in a desktop browser from plain static files: no build step, no network, no asset files. Every backdrop, character and item is painted in code on a canvas with seeded gouache-style brush strokes.

The keeper is away, the lighthouse lamp is dead, and the night ferry *Halcyon* is due at nine bells. You are Odile, the lamplighter's apprentice. Trade a smoked herring to Sixpence the gull for the stolen shed key, dress the great lamp with wick and oil, and win a light from Marrow, the one-eyed ferry-cat whose pipe has not gone out since 1904.

Marrow remembers how you treat him. Ring the harbour bell in his ear or pinch his supper and he will make you answer for it before he lends his ember; his greetings, his menu of questions and the ending's epilogue all change with what you did.

**Controls:** left-click to walk, take, talk and use · right-click to look · 1-5 to hold an item, then click where to use it · Tab / Shift+Tab to cycle hotspots, Enter to use, L to look · Home / End to jump to the first or last hotspot · H to show every hotspot · ? or Q for a nudge from Odile · Space or Enter to hurry dialogue · R to replay from the ending.

**Source layout (game/src/):** `main.js` boot and frame loop · `game.js` walking, clicks, items, rooms · `story.js` every interaction, Marrow's memory and the epilogue · `dialogue.js` lines and choices · `scenes.js` hotspots and the live parts of each room · `backdrops.js` the painted rooms · `actors.js` Odile, Marrow and Sixpence · `items.js` inventory items and icons · `ui.js` inventory strip, cursor, labels, title and ending cards · `render.js` frame drawing · `input.js` mouse and keyboard · `audio.js` synthesised sound · `paint.js` brush tools · `rng.js` seeded randomness · `shots.js` screenshot staging (`?shot=cover|lamp|choice|ending`), which also replays the whole story to its ending.

Released under the MIT License.

## Run it

```sh
node serve.ts            # then open http://localhost:8080 in desktop Chrome
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # the hand-in
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>

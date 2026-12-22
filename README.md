# best-escape-room-game-20261221-1600

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/zenryumaken/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/zenryumaken/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**THE TIDE VAULT — 7 Views · 75 Hotspots · 44 Clues · 3 Endings.** A harbour
vault flooding at dawn, explored view by view: the great tide door, the chart
room, the engine wall, the flooded hold, the keeper's desk, the portrait
gallery, and a treasure vault sealed behind Lock 2. Every count in the title
is counted from `game/src/data.js` by the autotest — nothing advertised that
is not really in the game.

- **3 great locks, 6 mechanisms:** turn the tide rings to MOON–WAVE–STAR,
  crack the rivet keypad (the constellation counts 4-1-7-2), open the desk
  drawer (3-7-1), restore power with the dry fuse, oil and crank the manifold,
  bleed the valves GREEN → BRASS → RED, then turn the brass key.
- **75 clickable hotspots** across the 7 views, **44 named clues**, 9 inventory
  items, 3 hints, a 10-minute rising-tide timer, score, win/lose states, reset.
- **3 endings:** ESCAPED, the TREASURE ENDING (leave wearing the pearl crown),
  and THE TIDE TAKES YOU.
- Living rooms in every view: perspective plank floors and side walls, stone
  texture, prop shadows, dominant-prop reflections shimmering in the rising
  water, bobbing props, spray, dust in the light shafts, valve steam,
  particle bursts and floating clue text on dark pills.
- Pure deterministic simulation (`game/src/sim.js`) with a full autotest:
  `node tools/sim-test.mjs` counts the depth, solves to both winning endings,
  proves all 44 clues reachable, and checks the wrong paths (34 checks).
- Judge screenshots are the actual gameplay views staged at each lock's
  payoff moment (`?shot=cover|rings|keypad|escape` = tide door with Lock 1
  open, chart room keypad showing 4-1-7-2 with Lock 2 open, engine wall with
  the valves bled and Lock 3 open, treasure vault at the treasure ending) —
  HUD, view nav, inventory, clue count and tide timer visible in every shot,
  regenerated deterministically by `node tools/shots.mjs`.

## Run it

```sh
node serve.ts
# open http://localhost:8080 — click hotspots, view pills move between the
# seven views, H = hint, R = reset, digits type on the keypad
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>

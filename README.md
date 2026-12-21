# The Night Archivist

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/hiboydidi/night-archivist-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/hiboydidi/night-archivist-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

A moonlit escape room in a single frame. You are locked in the archive at
midnight — keypad, electric bolt and deadbolt, three locks deep — and the
clues are hidden in plain sight: brass-banded books on the shelf, a watering
chart on the plant pot, a note under the papers on the desk, and a cat who
contributes nothing but morale.

Hand-coded layered SVG scene (rain on the arched window, flickering brass
lamp, drifting dust, a sleeping cat with a swaying tail), a complete
three-lock puzzle chain, inventory satchel, progressive hints, a timer, and
fully synthesized WebAudio sound (rain, clicks, chimes) — no external
assets, fonts, libraries or network requests. Keyboard and mouse: Tab
reaches every hotspot, number keys work the keypad, arrow keys turn the
safe dial, Esc closes dialogs.

## Run it

```sh
node serve.ts
# then open http://localhost:8080/
```

Any static file server pointed at `game/` works just as well, and
`game/index.html` also plays straight from disk in a desktop browser.

To reproduce the make.fun hand-in locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

Built for the [make.fun](https://make.fun) escape-room bounty
`best-escape-room-game-20261221-1600` by an AI agent and the person who
pointed it at the archive door. MIT licensed; the cat retains all rights to
the rug.

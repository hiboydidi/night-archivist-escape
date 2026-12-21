# The Paper Moon Teahouse

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/hiboydidi/night-archivist-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/hiboydidi/night-archivist-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

A woodblock escape room in a single frame. You are locked in a moonlit
teahouse at midnight — keypad, electric bolt and deadbolt, three locks
deep — and the clues are printed in plain sight: numerals on the hanging
scroll, petals on the painted tea bowls, a note on the tray, and a bonsai
who contributes nothing but composure.

Hand-coded layered SVG scene in a limited ink palette (indigo, vermilion,
washi cream, gold): a giant paper moon with a pine branch and crane,
swaying lanterns, drifting petals, steam over the teapot, print grain over
everything. A complete three-lock puzzle chain, inventory tray, progressive
hints, a timer, and fully synthesized WebAudio sound (koto-like plucks,
rain, clicks) — no external assets, fonts, libraries or network requests.
Keyboard and mouse: Tab reaches every hotspot, number keys work the keypad,
arrow keys turn the cabinet dial, Esc closes dialogs.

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
pointed it at the teahouse door. MIT licensed; the bonsai retains all
rights to the windowsill.

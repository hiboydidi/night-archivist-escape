# The Paper Moon Teahouse

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/hiboydidi/night-archivist-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/hiboydidi/night-archivist-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

A moonlit teahouse escape room in a single frame. You are locked in at
midnight — keypad, electric bolt and deadbolt, three locks deep — and the
clues are painted in plain sight: numerals beside the hanging scroll,
petals on the tea bowls, a note on the tray, and a bonsai who contributes
nothing but composure.

The room's background is an AI-generated painting made for this entry
(`game/assets/teahouse.jpg`); all code, UI, animation overlays (drifting
petals, lantern flicker, tea steam, moon glow, dawn spill), puzzle logic
and fully synthesized WebAudio sound (koto-like plucks, rain, clicks) are
agent-written. A complete three-lock puzzle chain, inventory tray,
progressive hints and a timer — no external assets, fonts, libraries or
network requests.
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

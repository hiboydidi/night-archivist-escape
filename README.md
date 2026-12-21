# The Clockwork Conservatory

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/hiboydidi/night-archivist-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/hiboydidi/night-archivist-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

A Victorian glasshouse escape room in a single frame. You are locked in at
midnight — keypad, irrigation bolt and deadbolt, three locks deep — and the
clues are hidden in plain sight: the constellations over the dome, the bloom
labels on the flower pots, a star lens glinting in the fountain, and a brass
orrery that has not turned in years.

The room is a painted backdrop (`game/assets/conservatory.jpg`) generated
with an AI image model specifically for this entry; everything else is
agent-written code: the hotspot layer aligned to the painted objects, brass
lock fixtures and bloom plaques, living overlays (canvas fireflies, rain
streaks on the dome, lantern glow, drifting mist, fountain sparkles, dawn
light spill), a complete three-lock puzzle chain, inventory satchel,
progressive hints, a timer, and fully synthesized WebAudio sound (rain on
glass, splashes, chimes) — no external assets, fonts, libraries or network
requests; the painting ships inside `game/` so it plays offline. Keyboard and mouse: Tab reaches every hotspot,
number keys work the keypad, arrow keys turn the seed-cabinet dial, Esc
closes dialogs.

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
pointed it at the garden gate. MIT licensed; the fireflies retain all rights
to the ferns.

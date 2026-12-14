# The title screen, left alone: the train's full loop

**Video:** `title-ride.mp4` (1:54, 1920×1080, 30 fps, H.264 + AAC, with game audio)
**Raw take:** `capture.mp4` (picture) + `audio.webm` (game sound), kept unedited
**Checks:** `report.json`: 2 of 2 passed, no console errors · stills in `stills/` (one per scene) · overview in `contact-sheet.png`

## Tested version
- Lost Traveler `firstperson/`, commit `3f3a23d` plus the uncommitted fixes from the new-game recording (`3697-intro.js`, `3696-title-screen.js`, `3690-sound-effects.js`; none of them change the idle ride)
- `http://localhost:8000/firstperson/?debug` (the title screen on, as a player sees it), a brand-new player (no save, so the menu is 設定 · はじめる)
- Playwright Chromium (GPU on, Metal), 1280×720 layout at 1.5× pixel density = 1920×1080, captured from Chrome

## What happens
Nothing is pressed and the mouse is never moved (no cursor on screen). You sit on the long seat of the last car, looking across the aisle and out of the south window. The game's name is printed on the window, the menu on the seat back, the controls on the panel under the seat. The train runs east at 16 m/s along the viaduct and loops: from the 岬トンネル (the cape tunnel), through みなと without stopping, into a second tunnel past the station whose inside matches the first. Inside it you're moved back into the 岬トンネル at the same depth, so the ride comes round with no cut. One loop is 1,680 m, about 1:45. Sound: the recorded ride (`train-ride.mp3`), no announcement (that only plays after はじめる).

The take starts a few seconds inside the 岬トンネル and ends just after the train comes out of it again: exactly one loop.

| Time | Scene outside the window | Where (x, m) |
|---|---|---|
| 0:00 | In the 岬トンネル, lamps going by | -1380 |
| 0:04 | Out of the tunnel: the old town (古い町), wooden houses, a bathhouse chimney, a red post box | -1322 … -1160 |
| 0:15 | The cherry river (桜の川): cherry trees, a red footbridge, the river running to the sea | -1140 … -985 |
| 0:27 | The shrine (神社): a red torii at the foot of a cedar hill, stone steps and lanterns | -960 … -790 |
| 0:39 | Rice paddies (田んぼ): young rice, a farmhouse with a tiled roof, poles and wires, a scarecrow | -770 … -540 |
| 0:54 | The coast road (海辺の道): black pines, a guardrail, a bus stop, the seawall and the bay | -520 … -330 |
| 1:07 | Onto the town's viaduct: みなと町 | -310 |
| 1:27 | Through みなと station (1番線) without stopping | 6 … 112 |
| 1:42 | Into the tunnel past the station, round to the 岬トンネル, and out into the old town again | 238 → -1380 |

Labels change when the camera passes each scene's start (the x ranges in `2586-build-countryside.js`, `STA.px0/px1`, `TITLE.tun`).

## Checks
- A full loop played with nothing pressed (the wrap inside the tunnel was seen, and the ride came back out into the old town).
- At the end it is still the title screen: no START, the selection never moved, the train still at cruise speed.

## How it was made
- `../tools/title-ride.mjs` opens the game as a new player, hides the cursor and never touches the keyboard or mouse. It reads the camera's position each 0.1 s to place the chapter labels. The time before the take (loading, waiting for the tunnel) is cut out.
- No screenshots are taken during the take (one stalls Chrome's rendering for ~0.5 s, which showed as a freeze); the stills are cut from the edited video afterwards: `python3 stills.py <dir> <video>`.
- Sound is lined up with a flash + beep before the take, as in the other recordings.

Re-run (local server on port 8000):
```
cd lost-traveler/documentation/tools && npm install && npx playwright-core install chromium
node title-ride.mjs ../title-ride/run-new && python3 edit.py ../title-ride/run-new "Lost Traveler · The title screen, left alone: the train's full loop" ../title-ride/run-new/title-ride.mp4 && python3 stills.py ../title-ride/run-new ../title-ride/run-new/title-ride.mp4
```

## Credits
Game, design and sound: the project author. Recording script, edit and this README: made with Claude Code, following the same pipeline as the other scene recordings.

# 自販機 (vending machine): interaction walkthrough

**Video:** `vending.mp4` (0:26, 1920×1080, 30 fps, H.264 + AAC, with game audio)
**Raw take:** `capture.mp4` (picture) + `audio.webm` (game sound), kept unedited
**Checks:** `report.json`: 10 of 10 passed, no console errors · stills in `stills/` · overview in `contact-sheet.png`

## Tested version
- Lost Traveler `firstperson/`, commit `f3da3ff` plus uncommitted changes: the free-drinks fix below, the 取る fix, the room 201 fixes, an `index.html` change
- `http://localhost:8000/firstperson/?debug&title=0&t=asa`, a normal Day 1 morning, outside any mission
- Playwright Chromium (GPU on, Metal), 1280×720 layout at 1.5× pixel density = 1920×1080, captured from Chrome

## What the video shows (chapter labels appear bottom-left)
| Time | Interaction | Control |
|---|---|---|
| 0:00 | A vending machine on the main street, by the school | — |
| 0:02 | Walk up: 飲み物を買う | E |
| 0:08 | どれにする？ Point at drinks: the little screen reads out the name, rōmaji, English and price (カフェオレ, 麦茶, ココア) | mouse |
| 0:13 | Buy a hot one (ココア, あたたか〜い): ¥130 … ガコン！, the wallet goes 2,000 → 1,870 円 (−130円), it drops into the tray, you pick it up | click |
| 0:17 | Drink it: ごちそうさま！ | E |

Kept short on purpose: one machine, the core loop. Every street machine (and the one on the station platform) uses the same code (`360-vending-machine-choose-pick.js`). Not shown: やめる ✕ / Esc to close without buying, number keys 1–9 to buy, and cold drinks (つめた〜い), which work the same way.

## Fixed before this take
- **Drinks were free.** The toast said ¥130, but the wallet stayed at 2,000 円. Fix in `360-vending-machine-choose-pick.js`, `buyDrink()`: it now calls `walletPay(d.price)` (327-hud.js), so the wallet drops with the usual −円 pop. If you can't afford the drink, nothing drops and a toast says 「お金が たりない… · ¥(what you have)」, as at the konbini register. That second case isn't in the video.

## How it was made
- `../tools/vend.mjs` plays the game with real input: W to walk, E, mouse hover and click on the machine's buttons. A few read-only handles are appended to the `game.js` served to the test browser; the repo is not changed by the recorder.
- Sound is captured in the page and lined up with a flash + beep before the first chapter.

Re-run (local server on port 8000):
```
cd lost-traveler/documentation/tools && npm install && npx playwright install chromium
node vend.mjs ../vending/run-new && python3 edit.py ../vending/run-new "Lost Traveler · 自販機 Vending machine" ../vending/run-new/vending.mp4
```

## Credits
Game, design and art: the project author. Recording script, edit and this README: made with Claude Code, following the course's "How to make a project video" guide.

# カフェ みなと (café): ordering, interaction walkthrough

**Video:** `cafe-order.mp4` (2:43, 1920×1080, 30 fps, H.264 + AAC, with game audio and voices)
**Raw take:** `capture.mp4` (picture) + `audio.webm` (game sound), kept unedited
**Checks:** `report.json`: 18 of 18 passed, no console errors · stills in `stills/` · overview in `contact-sheet.png`
The café's customers (けんた, さき and りょう) have their own video: `../cafe-customers/`.

## Tested version
- Lost Traveler `firstperson/`, commit `3f3a23d` (main)
- `http://localhost:8000/firstperson/?debug&title=0&t=asa`, a normal Day 1 morning
- Playwright Chromium (GPU on, Metal), 1280×720 layout at 1.5× pixel density = 1920×1080, captured from Chrome

## What the video shows (chapter labels appear bottom-left)
| Time | Interaction | Control |
|---|---|---|
| 0:00 | Morning (朝): in through the automatic door | W |
| 0:05 | Read the メニュー board over the counter (reading, rōmaji, "coffee ¥300, café latte ¥380…"), save it to the notebook | click |
| 0:13 | The barista: 注文する. いらっしゃいませ！ ご注文は？ → お水を ください → "the water is over there, it's self-service" → だいじょうぶです | E, 1–3 |
| 0:36 | Self-service water: 水を注ぐ, a glass from the tray, filled from the pitcher | E |
| 0:42 | Drink it | E |
| 0:47 | Order again (また来てくれましたね): コーヒーを ください (+1 phrase stamp) → ホット → 店内 → 300円 (wallet 2,000 → 1,700) → she makes it at the machine → a white mug | E, 1–3 |
| 1:37 | Drink it | E |
| 1:42 | Once more: アイス → 持ち帰り → 300円 (1,700 → 1,400) → a plastic cup with a straw | E, 1–3 |
| 2:32 | Out the door with it; drink it on the street | W, E |

Every reply is said in the barista's voice, with furigana, rōmaji and the translation. Not shown, as it repeats what's shown: 「すみません、わかりません」 (she says it's okay and asks again). The café's restroom (door, flush, tap) works like room 201's and isn't part of ordering.

## Observed issue (not fixed)
- **Ordering a coffee skips Day 1 steps.** The barista's last line carries `goal: 'tanakaRoom'`, and `goalReach()` (329-goal-sign.js) moves the mission forward from any earlier step. Here the mission was still step 1, 「駅員さんに 学校への 道を きく」, and after the coffee it jumped to 「田中先生に 住むところを きく」 (visible from 1:37), skipping the station staff, reception and class steps.

## How it was made
- `../tools/cafe-order.mjs` (with `cafecommon.mjs`) plays the game with real input: W to walk, E, number keys for replies, Enter or Space for the next line, a click to read the sign. A few read-only handles are appended to the `game.js` served to the test browser; the repo is not changed by the recorder.
- Sound is captured in the page and lined up with a flash + beep before the first chapter.

Re-run (local server on port 8000):
```
cd lost-traveler/documentation/tools && npm install && npx playwright install chromium
node cafe-order.mjs ../cafe-order/run-new && python3 edit.py ../cafe-order/run-new "Lost Traveler · カフェ みなと Ordering" ../cafe-order/run-new/cafe-order.mp4
```

## Credits
Game, design, characters and voices: the project author. Recording script, edit and this README: made with Claude Code, following the course's "How to make a project video" guide.

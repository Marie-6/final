# ラーメン一番 (ramen shop): interaction walkthrough

**Video:** `ramen.mp4` (2:12, 1920×1080, 30 fps, H.264 + AAC, with game audio)
**Raw take:** `capture.mp4` (picture, 1080p) + `audio.webm` (game sound), kept unedited
**Checks:** `report.json`: 18 of 18 passed · stills in `stills/` · overview in `contact-sheet.png`

## Tested version
- Lost Traveler `firstperson/`, commit `f3da3ff` (with the uncommitted `index.html` change in the working tree at recording time)
- Served by the local live-refresh server: `http://localhost:8000/firstperson/?debug&title=0&t=hiru`
- Playwright Chromium (GPU on, Metal), 1280×720 layout at 1.5× pixel density = 1920×1080 frames, captured from Chrome at about 43 fps

## What the video shows (chapter labels appear bottom-left)
| Time | Interaction | Control |
|---|---|---|
| 0:00 | Daytime (昼), the shop front from the street | — |
| 0:03 | Read the ラーメン 一番 sign: reading card + narrator, then 手帳に はる (save to notebook) | click the sign |
| 0:11 | Open the sliding door (開ける), walk in; the cook calls いらっしゃいませ！ | E |
| 0:18 | **First-visit guide card 食券の買い方** appears (4 steps, ticks itself off) | automatic |
| 0:21 | 券売機: put in a 1000円 note, hover a button (reading + price), buy 醤油ラーメン + 味玉, the おつり button glows, take 120円 change | E, then clicks |
| 0:40 | Read a poster inside (本日のおすすめ 味噌ラーメン) | click |
| 0:46 | Sit at the counter: your ticket goes on the counter; the guide card ends with いただきます！ You did it. | E |
| 0:52 | The cook takes the ticket and reads the order back, 少々お待ちください, cooks, serves: お待たせしました！ | automatic |
| 1:09 | Eat: いただきます, four bites with chopsticks, ごちそうさまでした | E ×4 |
| 1:21 | Put the bowl back up (上げる); the cook takes it: ありがとうございました！ またどうぞ！ | E |
| 1:29 | Settings ⚙ → その他 → 時間 → 夜 (the real setting, not a URL change) | clicks |
| 1:37 | **Night: さき and りょう** at their table, eating with chopsticks and chatting; you hear them and the captions show (one full 9-line chat) | walk close |

Only at night: さき and りょう (in the daytime they are at the café). The cook is there at all times.
Not shown: their 2nd and 3rd chats (same feature, different lines), and the other 10 menu buttons (they all work the same way).

## How it was made
- `../tools/ramen.mjs` drives the real game with the real controls: W to walk, E for actions, mouse clicks on signs, the 券売機 and settings. `?debug` is used only to put the camera at the street front at the start and to turn the camera smoothly. The game source was not changed.
- A small cursor arrow is drawn on top of the page while the mouse uses on-screen panels (headless Chromium records no cursor). It is not part of the game.
- Sound: every Web Audio context and the voice player are copied into a recorder inside the page. A white flash and a beep before the first chapter line the audio up with the picture (cut from the final edit). Checked: the cook's 少々お待ちください and お待たせしました voices start within 0.05 s of their captions.
- Picture: Chrome's own frame capture (JPEG quality 95) rather than Playwright's video recorder, which is low-bitrate 720p; the frames are re-timed to a steady 30 fps.
- `../tools/edit.py` trims to the first chapter, adds the audio, and writes the chapter labels.

Re-run (local server on port 8000):
```
cd lost-traveler/documentation/tools && npm install && npx playwright install chromium
node ramen.mjs ../ramen/run-new && python3 edit.py ../ramen/run-new "Lost Traveler · ラーメン一番 Ramen shop" ../ramen/run-new/ramen.mp4
```

## Observed issues (from this run)
- The cook's order line (はい、醤油ラーメンと 味玉ですね！) has **no voice**: the caption shows silently. The console logs a 402 from a voice request, which points to a line missing from `sounds/voice/` and the online voice refusing. Running the voice harvest (3699) for this dish combination would fix it.
- Two 404s on page load (missing resources, present before this recording).

## Credits
Game, design, characters and voices: the project author. Recording script, edit and this README: made with Claude Code, following the course's "How to make a project video" guide.

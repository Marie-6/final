# A new game (はじめる): title screen, passport, tour guide

**Video:** `new-game.mp4` (2:02, 1920×1080, 30 fps, H.264 + AAC, with game audio)
**Raw take:** `capture.mp4` (picture) + `audio.webm` (game sound), kept unedited
**Checks:** `report.json`: 19 of 20 passed (the one miss is a real issue, see below), no console errors · stills in `stills/` · overview in `contact-sheet.png`

## Tested version
- Lost Traveler `firstperson/`, commit `3f3a23d` plus the two uncommitted fixes below (`3697-intro.js`, `3696-title-screen.js` + `3690-sound-effects.js`)
- `http://localhost:8000/firstperson/?debug` (the title screen on, as a player sees it)
- **A brand-new player:** a fresh browser profile, so no saved name, no save (the menu shows only 設定 · はじめる, no つづける) and the tour has never been seen
- Playwright Chromium (GPU on, Metal), 1280×720 layout at 1.5× pixel density = 1920×1080, captured from Chrome

## What the video shows (chapter labels appear bottom-left)
| Time | Interaction | Control |
|---|---|---|
| 0:00 | Title screen: you ride the train toward みなと; the title is printed on the window, the menu on the seat back | — |
| 0:07 | Move along the menu (設定 ← → はじめる), then はじめる (START) | A / D, Enter |
| 0:12 | The chime and the announcement, **voiced**: まもなく、みなと、みなとです… in Japanese, then English, with subtitles; the train brakes into 1番線 | — |
| 0:24 | The doors open and the passport comes up: type the name (Marie); the カタカナ (マリー) fills in by itself | click, typing |
| 0:32 | Stamp it: the entry stamp (みなと入国 · 1日目) comes down and the passport closes | click |
| 0:34 | A note from the school slips out: check in at the school | click |
| 0:41 | **Tour guide 1/9:** ようこそ！ Welcome to みなと町 | click Show me |
| 0:48 | **2/9** あるく: the controls bar lights up (mouse to look, WASD, Shift, E, click signs, Esc, hold M to talk) | click Next |
| 0:57 | **3/9** もくひょう: the mission card lights up | click Next |
| 1:04 | **4/9** みち: "Find the place" (the yellow arrow); **nothing is lit, see below** | click Next |
| 1:12 | **5/9** おかね: the wallet (2,000円) | click Next |
| 1:18 | **6/9** 自信: confidence petals | click Next |
| 1:26 | **7/9** 手帳: the notebook counter (N) | click Next |
| 1:34 | **8/9** 設定: the gear (Esc) | click Next |
| 1:42 | **9/9** いってらっしゃい！ First mission: ask at the station office window (窓口) | click Let's go! |
| 1:50 | Stand up, walk the aisle to the open door by the 駅名標, step onto the platform | W |
| 1:55 | Turn toward the goal: the arrow and pin point to the 窓口 | mouse |

Time of day: the game's default. The tour can be skipped (Skip tour / Esc) or stepped back (←); the video goes through every step forwards. It is shown once: `tourDone` is stored when it ends (checked).

## Fixed before this take
- **A flash between the school note and the tour.** Both have a dark backdrop, but `3697-intro.js` waited 300 ms after the note closed before opening the tour, so the full-bright street flashed up for a moment in between. Fix: the tour opens the moment the note closes.
- **The announcement voices were nearly silent.** `sfx.mul` is one shared volume that each sound sets just before it plays. On the title ride the wheel sounds (`sfxWheel`) keep setting it to .288, and `titleAnnounce()` never set its own, so both recordings (JA and EN) played at about 29%, under the ride noise. Fix: `3696-title-screen.js` sets `sfxLevel('voice')` before the clips, and `3690-sound-effects.js` adds `voice: 1` to the level table.

## Found while recording (not fixed)
- **The live voice service is refusing requests: HTTP 402 (Payment Required) from `api.inworld.ai`** (`voiceFetch`, `364-voice.js`). Any line without a pre-recorded file stays silent, e.g. the passport's 🔊 はじめまして。マリーです。. This is the account's credit/quota, not the code. The recorder can include that step once it works again: `SAY=1 node newgame.mjs …`.
- **Tour step 4 (みち, "Find the place") lights up nothing.** The step points at `#goal .where` (`3295-tour.js:14`), but the mission card in `329-goal-sign.js` no longer has a `.where` element. The arrow is now the floating pin / edge marker (`goalPin`, `goalEdge`). So the card sits in the middle of the screen with no highlight, while it talks about "the yellow arrow". To fix it, point the step at the marker, or add back a small arrow on the card.

## How it was made
- No screenshots are taken during the take (one stalls Chrome's rendering for ~0.5 s, which showed as a freeze); the stills are cut from the edited video afterwards: `python3 stills.py <dir> <video>`.
- `../tools/newgame.mjs` plays the real game with the real controls: A / D and Enter on the title, typing into the passport, clicking the buttons with a visible cursor, W to walk. A few read-only handles are added to the `game.js` served to the test browser (the title state, the train, the passport, the note and the tour step); the repo is not changed by the recorder.
- `open(..., { fresh: true })` in `../tools/lib.mjs` skips the stored name and "tour seen" flag that the other scenes use, so this is a real first visit.
- The title screen hides everything that isn't part of it, which also hid the sync flash, so the flash is now forced visible. The loading screen is white too, and the train ride is loud, so `edit.py` now looks for the last white flash and the loudest beep before the first chapter (this also works for the earlier scenes).

Re-run (local server on port 8000):
```
cd lost-traveler/documentation/tools && npm install && npx playwright-core install chromium
node newgame.mjs ../new-game/run-new && python3 edit.py ../new-game/run-new "Lost Traveler · A new game: title, passport, tour guide" ../new-game/run-new/new-game.mp4 && python3 stills.py ../new-game/run-new ../new-game/run-new/new-game.mp4
```

## Credits
Game, design, characters and voices: the project author. Recording script, edit and this README: made with Claude Code, following the same pipeline as the other scene recordings.

# Day 1: the main mission (1日目), start to finish

**Video:** `day1-mission.mp4` (8:56, 1920×1080, 30 fps, H.264 + AAC, with game audio)
**Raw take:** `capture.mp4` (picture) + `audio.webm` (game sound), kept unedited
**Checks:** `report.json`: 34 of 34 passed · no frame over 90 ms during the take · console: only the voice service's HTTP 402 (see below) · stills in `stills/` · overview in `contact-sheet.png`

## Tested version
- Lost Traveler `firstperson/`, commit `3f3a23d` plus the uncommitted changes in `3690-sound-effects.js`, `3696-title-screen.js`, `3697-intro.js`
- `http://localhost:8000/firstperson/?debug` (the title screen on, as a player sees it)
- A returning player: a name (マリー · Marie) and a save at the very start of Day 1 (the mission card at its first stop, 2000円, nothing done yet, at the station). The take starts on the title screen and clicks **つづける**, so the train rides in to 1番線 without the passport, the school note and the tour (those are in `../new-game`).
- Playwright Chromium (GPU on, Metal), 1280×720 layout at 1.5× pixel density = 1920×1080, captured from Chrome

## Only the main mission
Every stop on the mission card, in order, and nothing else. Nobody else is talked to: no classmates, no ディエゴ (so no optional lunch), no café guests, no walkers, no wrong doors at さくら荘. The time of day changes the way the game changes it (noon after class, night after 田中先生's card).

## What the video shows (chapter labels appear bottom-left)
| Time | Mission stop | What happens | Control |
|---|---|---|---|
| 0:00 | | The title screen: riding the train toward みなと | — |
| 0:06 | | Click つづける on the seat back; the train runs in to 1番線, おかえりなさい | mouse |
| 0:21 | 駅員さん | Stand up, step off; down the stairs, through the ticket gates to the 窓口 | W |
| 0:47 | | Ask: すみません、日本語学校は どこですか？ She gives the way | E, 1 |
| 1:18 | 受付 | Out the east exit, along the street to the language school | W + Shift |
| 1:40 | | Ring the 受付 bell; 田中先生's first talk (はじめまして, the kana check: あいうえお, さしすせそ, すし) | E, Enter, 1 |
| 3:16 | 教室 | Down the hallway, sit at a desk: the chime, the first lesson opens | E |
| 3:24 | | The four lesson boards: 〜をください · drinks · ホット/アイス, 店内/持ち帰り · your turn | Space |
| 4:03 | カフェ | Across the street to カフェ みなと (noon) | W + Shift |
| 4:17 | | Order: コーヒーを ください → ホットで → 店内で, pay 300円, drink it | E, 1 |
| 5:06 | 受付 | Back to the school; ring the bell. どこに とまりますか？ わかりません → he writes さくら荘 on a card; the screen fades to night | E, 1 |
| 6:00 | さくら荘 | Walk to さくら荘 by the station | W + Shift |
| 6:14 | | Knock at 101: 佐藤さん. こんばんは · はじめまして、マリーです · room 201 · おやすみなさい | E, 1 |
| 7:03 | ばんごはん | ラーメン 一番: open the door, 券売機 (1000円 → しょうゆラーメン → おつり) | E, click |
| 7:24 | | Sit at the counter, the cook takes the ticket and serves it; eat (4 bites), ごちそうさまでした | E |
| 8:06 | にっき | Up the さくら荘 stairs to 201, open the door, the bedroom door | W, E |
| 8:20 | | Sit at the desk: the にっき opens; fill in the blanks (7) | E, click |
| 8:47 | | おやすみなさい → 1日目 クリア！ → wake up on 2日目 | click |

Replies: always the right answer (the first one that isn't a "miss"), so every stop moves the card on the first try.

## Found while recording (not fixed)
- **The live voice service still answers HTTP 402 (Payment Required)** from `api.inworld.ai` (`364-voice.js`). Lines with a pre-recorded file are voiced; any line without one stays silent. That's the account's credit, not the code.
- **The recorder saved the test name under the wrong key.** `lib.mjs` stored `{ kana, romaji }`, but the game reads `playerName.ro` (`3275-passport.js:299`), so romaji and English lines fell back to "Watashi" ("I'm Watashi"). Fixed in `lib.mjs` (`ro: 'Marie'`). The earlier scene recordings that show the name in romaji were made with the old key.

## How it was made
- `../tools/day1.mjs` plays the real game with the real controls: W to walk (Shift to run on long, level stretches), E, 1–3 for replies, Enter/Space, and mouse clicks on the ticket machine and the diary.
- Walking paths come from `../tools/walknav.mjs`, a path-finder added to the `game.js` served to the test browser. It uses the game's own `floorAt` (stairs, platform, さくら荘 upstairs) and colliders, so every path can be walked with W. The repo's game code is not changed. If a closed sliding door is in the way, the recorder opens it with E.
- Every walking path is searched before the take, from where each walk starts (a search during the take stalled the page's rendering: 16 s for the station → school walk, 0.5–2 s for the others). A frame timer in the page logs any frame over 90 ms (`stalls` in `report.json`); this take has none. The still moments left in the video are the player pausing to look at the next place, the lesson boards, the talks and the diary page.
- The save つづける loads is put in localStorage before the page opens (`init` in `lib.mjs`).
- Recorded into a folder outside `lost-traveler/`, then moved here. Writing frames inside it can make the live-refresh server reload the page mid-take.
- Stills are cut from the edited video afterwards (`stills.py`); there are no screenshots during the take.

Re-run (local server on port 8000; write the take outside `lost-traveler/`):
```
cd lost-traveler/documentation/tools && npm install && npx playwright-core install chromium
node day1.mjs /tmp/day1 && python3 edit.py /tmp/day1 "Lost Traveler · Day 1: the main mission" /tmp/day1/day1-mission.mp4 && python3 stills.py /tmp/day1 /tmp/day1/day1-mission.mp4
```
To test one leg: `FROM=cafe UNTIL=cafe node day1.mjs /tmp/leg` (stops: ekiin, uketsuke, class, cafe, tanakaRoom, sakurasou, dinner, diary).

## Credits
Game, design, characters and voices: the project author. Recording script, path-finder, edit and this README: made with Claude Code, following the same pipeline as the other scene recordings.

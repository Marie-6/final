# 201号室 (my room at さくら荘): interaction walkthrough

**Video:** `room.mp4` (2:12, 1920×1080, 30 fps, H.264 + AAC, with game audio)
**Raw take:** `capture.mp4` (picture) + `audio.webm` (game sound), kept unedited
**Checks:** `report.json`: 30 of 30 passed, no console errors · stills in `stills/` · overview in `contact-sheet.png`

## Tested version
- Lost Traveler `firstperson/`, commit `f3da3ff` plus uncommitted changes: the 取る fix in `36989-konbini-take-home.js`, the two room fixes below, and an `index.html` change
- `http://localhost:8000/firstperson/?debug&title=0&t=yoru`
- Playwright Chromium (GPU on, Metal), 1280×720 layout at 1.5× pixel density = 1920×1080, captured from Chrome

## Prepared before the first chapter (cut from the video)
- **Shopping:** an onigiri (めんたいこ) and a cup noodle were bought at みなとマート, through the real checkout (お会計, a bag), so there is something to take home.
- **Day 1's mission set to its last step, 机で日記を書く (write the diary).** That is where Day 1 stands after 佐藤さん and dinner. It was set with the game's own `goalReach(goalAt('diary'))`, so the bed, the desk and the diary behave as they do at bedtime, and the diary's おやすみなさい is the real one, not the "TEST" button.
- The camera starts on the 2F corridor outside 201.

## What the video shows (chapter labels appear bottom-left)
| Time | Interaction | Control |
|---|---|---|
| 0:00 | Night (夜): the さくら荘 2F corridor | — |
| 0:02 | Open the 201 door (開ける), walk into the 玄関, close it behind you (閉める) | E |
| 0:10 | Light switch: 電気を消す, then 電気をつける | E |
| 0:15 | Shopping on the dining table (テーブルに置く), then take it back (テーブルから取る) | P |
| 0:22 | Cold things into the fridge (冷蔵庫に入れる): the onigiri goes in, the cup noodle stays in your hands | P |
| 0:28 | Kitchen tap: 手を洗う | E |
| 0:35 | Kettle: お湯を沸かす, it steams and whistles, then a mug of tea; drink it | E |
| 0:44 | Bathroom side: open the sliding door | E |
| 0:49 | Toilet: open its sliding door, 流す (flush) | E |
| 1:01 | Bath: open its door, お風呂に入る (sink into the tub, steam) | E |
| 1:12 | TV: テレビをつける (tomorrow's weather) | E |
| 1:22 | Sit on the sofa (座る), stand up (立つ) | E |
| 1:30 | Bedroom: open the door; the bed (寝る) says "write your diary at the desk first" | E |
| 1:40 | Sit at the desk: the にっき opens by itself | E |
| 1:44 | Fill in today's blanks (the right word each time) | click |
| 1:49 | おやすみなさい → fade → you wake in bed on **Day 2 (2日目)**, morning | click |
| 1:57 | Morning (朝): sunlight through the window, the daytime view | — |
| 2:01 | The bed in the morning: 寝る now just lies you down for a moment | E |

Time of day: night on arrival (lights matter), morning after sleeping. Nobody else is in the flat. Not shown, as they repeat features already shown: the washbasin (same as the kitchen tap), the bathroom and bedroom light switches, the dining chairs, taking things back out of the fridge (冷蔵庫から出す).

## Fixed before this take
- **The toilet couldn't be reached.** You may only pass the toilet doorway down its middle (`room201Y` in 2593), and the washbasin's collision box, widened by your body's 0.3 m radius, covered the only spot in front of that doorway. So 流す could never be used. Fix: `2595-my-room-bed-bath.js`, the basin's `solid(...)` now stops 0.35 m short of its toilet end. The basin looks the same; you can now stand at the toilet door and walk in.
- **The inside of the 201 entrance door showed a "202" number.** The steel-door texture (`doorMat`) paints a random room number, and the same face was used on both sides; only the corridor side has the 201 plate over it. Fix: `2593-build-my-room.js`, the door helper takes an optional inside material, and the entrance door uses plain steel on the inside.

## How it was made
- `../tools/room.mjs` plays the real game with the real controls: W to walk, E, P, clicks in the diary. A few read-only handles are appended to the `game.js` served to the test browser (whether you are holding something, the flat's doors, the mission step); the repo is not changed by the recorder.
- Room 201 keeps its own collision list (`room201Y`), so walking routes are fixed waypoints through the middle of each doorway.
- Sound is captured in the page and lined up with a flash + beep before the first chapter. Picture: Chrome frame capture, re-timed to 30 fps.

Re-run (local server on port 8000):
```
cd lost-traveler/documentation/tools && npm install && npx playwright install chromium
node room.mjs ../room/run-new && python3 edit.py ../room/run-new "Lost Traveler · 201号室 My room" ../room/run-new/room.mp4
```

## Credits
Game, design, characters and voices: the project author. Recording script, edit and this README: made with Claude Code, following the course's "How to make a project video" guide.

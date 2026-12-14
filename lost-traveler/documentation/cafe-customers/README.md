# カフェ みなと (café): the customers, interaction walkthrough

**Video:** `cafe-customers.mp4` (1:36, 1920×1080, 30 fps, H.264 + AAC, with game audio and voices)
**Raw take:** `capture.mp4` (picture) + `audio.webm` (game sound), kept unedited
**Checks:** `report.json`: 4 of 4 passed, no console errors · stills in `stills/` · overview in `contact-sheet.png`
Ordering at the counter has its own video: `../cafe-order/`.

## Tested version
- Lost Traveler `firstperson/`, commit `3f3a23d` (main)
- `http://localhost:8000/firstperson/?debug&title=0&t=asa`; the time of day is changed in the game's own settings (設定 → そのほか → 時間)
- Playwright Chromium (GPU on, Metal), 1280×720 layout at 1.5× pixel density = 1920×1080, captured from Chrome

## Who is in the café, by time of day
| | 朝 morning | 昼 noon | 夜 night |
|---|---|---|---|
| けんた (student, table for two): talk with him | ✓ | ✓ | ✓ |
| さき and りょう (armchairs by the window): overhear them | — | ✓ | — |
| 店員さん (barista) | ✓ | ✓ | ✓ |

## What the video shows (chapter labels appear bottom-left)
| Time | Interaction | Control |
|---|---|---|
| 0:00 | Morning (朝): in through the automatic door | W |
| 0:05 | けんた, a customer: 話す. He looks up, turns in his chair, あ、どうも。ここ、はじめてですか？ | E |
| 0:12 | A wrong reply on purpose (ごちそうさまでした。): ははは、まだ なにも 飲んで いませんよ。 He asks again; the right replies follow: はい、はじめてです → たのしみです → he introduces himself (the 「？？？」 name tag becomes けんたさん) → じゃあ、また | 1–2, Enter |
| 0:51 | Noon (昼): さき and りょう appear in the armchairs. Stand by their table and overhear their whole chat: 10 lines, each in the speaker's voice with a caption (furigana, rōmaji, English), while they nod, smile and sip their coffee | — |
| 1:27 | Night (夜): the armchairs are empty; けんた is still at his table | — |

Their chat, as heard in this take: ここの コーヒー、おいしいね。 / うん。ぼくは 毎日 来てるよ。 / 毎日？ すごいね！ / 今日の 昼ごはんは 何を 食べた？ / サンドイッチ。りょうくんは？ / まだ。コーヒーだけ。 / えー！ ちゃんと 食べて！ / はい、はい。あとで ラーメンを 食べるよ。 / いいね！ わたしも 行きたい！ / じゃあ、いっしょに 行こう。 (At night the two of them are at the ramen shop instead: see `../ramen/`.)

## How it was made
- `../tools/cafe-people.mjs` (with `cafecommon.mjs`) plays the game with real input: W to walk, E, number keys for replies, Enter for the next line, and the settings panel to change the time of day. A few read-only handles are appended to the `game.js` served to the test browser; the repo is not changed by the recorder.
- Sound is captured in the page and lined up with a flash + beep before the first chapter. The stills are cut from the finished video (`stills.py`); screenshots taken during the take froze the picture for a few seconds.
- Don't edit files under `lost-traveler/` during a take: the live-refresh server reloads the page.

Re-run (local server on port 8000):
```
cd lost-traveler/documentation/tools && npm install && npx playwright install chromium
node cafe-people.mjs ../cafe-customers/run-new && python3 edit.py ../cafe-customers/run-new "Lost Traveler · カフェ みなと Customers" ../cafe-customers/run-new/cafe-customers.mp4
python3 stills.py ../cafe-customers/run-new ../cafe-customers/run-new/cafe-customers.mp4
```

## Credits
Game, design, characters and voices: the project author. Recording script, edit and this README: made with Claude Code, following the course's "How to make a project video" guide.

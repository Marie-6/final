# Settings (設定): how the learning help changes signs and conversations

**Video:** `settings.mp4` (0:41, 1920×1080, 30 fps, H.264 + AAC, with game audio), a tight cut: only the differences
**Raw take:** `capture.mp4` (picture) + `audio.webm` (game sound), kept unedited (1:45, everything in between)
**Checks:** `report.json`: 15 of 15 passed, no console errors · stills in `stills/` · overview in `contact-sheet.png`

## Tested version
- Lost Traveler `firstperson/`, commit `3f3a23d` plus the uncommitted fixes from the new-game recording (`3697-intro.js`, `3696-title-screen.js`, `3690-sound-effects.js`; none of them touch settings, signs or talks)
- `http://localhost:8000/firstperson/?debug&title=0&t=hiru` (daytime), player Marie, tour already seen
- Playwright Chromium (GPU on, Metal), 1280×720 layout at 1.5× pixel density = 1920×1080, captured from Chrome

## The idea
One spot, the ticket office window (窓口) at みなと駅, with both a sign and a person. The default is shown once: the sign (窓口, read aloud: まどぐち), her first line, her question with your replies. After that, each settings change shows only **the click in the ⚙ panel, the same sign card and the same line**, so only the difference is on screen. Opening the panel, turning between the sign and the window, and her walk to the window are cut out.

## What the video shows (labels bottom-left)
| Time | Shown | What to look at |
|---|---|---|
| 0:00 | **Default (はじめて)**: the sign | 窓口 with まどぐち over it, *madoguchi*, "Ticket office window (ask the staff here)", read aloud |
| 0:02 | Her line | こんにちは: the English fades in **after her voice** (声のあと) |
| 0:04 | Her question, your replies | romaji and English on everything, readings over 日本語学校 |
| 0:07 | ⚙ **翻訳 off** | |
| 0:08 | Sign · talk | no English; the romaji stays |
| 0:12 | ⚙ **ローマ字 off, ふりがな off** | |
| 0:15 | Sign · talk | Japanese only: no reading over 窓口 or 日本語学校, no romaji, no English |
| 0:20 | ⚙ preset **はじめて**, then **中文** | |
| 0:22 | Sign · talk | 人工窗口（可以问工作人员）, 请问有什么事吗？; no romaji (romaji only comes with English) |
| 0:27 | ⚙ **EN**, timing **すぐ** | |
| 0:29 | Her line | あ、また いらっしゃいましたね: the English is there while she's still speaking |
| 0:33 | ⚙ timing **Tab だけ** | |
| 0:34 | Talk, then hold Tab | no English until Tab is held; it hides again on release |
| 0:39 | ⚙ preset **はじめて** | everything back to the default |

From the second visit she greets you with あ、また いらっしゃいましたね (*Oh, you came back*). Each talk is left with Esc at her question, so the first mission is never finished.

## Checks (`report.json`)
- For each setting, what is actually visible on the sign card and in the talk box (furigana, the romaji line, the translation line), and that the sign was read aloud each time.
- The timing: with 声のあと the English appeared as her voice ended; with すぐ it was there from the start while her voice ran 2.3 s.
- At the end all settings are back to the default (はじめて, EN, after the voice), so the recording leaves nothing changed.

## Fixed in the recorder
- **The first まどぐち lost its start.** The recorder hooks the game's voice player into its sound capture on the first play, which cut off the beginning of the first voice in a take. Now the sign is tapped once before the take starts (cut from the video), so every まどぐち in the video is complete.

## Not shown
The こえ tab (mic, narrator voice, voice and text speed) and その他 (name, time of day).

## How it was made
- `../tools/settings.mjs`: real controls only. It taps the sign with a click, uses E to talk, Enter for the next line, Esc to leave, the cursor in the ⚙ panel, and holds Tab to peek. It marks the moments to keep, as segments in `report.json`.
- `../tools/edit-cut.py` joins the kept segments, with the sound lined up (flash + beep) and a short fade at each cut, puts the labels on, and cuts a still from each labelled segment.
- The voices are saved recordings (`sounds/voice/`: the 駅員さん's lines and the narrator's まどぐち), so this video doesn't need the live voice service.

Re-run (local server on port 8000):
```
cd lost-traveler/documentation/tools && npm install && npx playwright-core install chromium
node settings.mjs ../settings/run-new && python3 edit-cut.py ../settings/run-new "" ../settings/run-new/settings.mp4
```

## Credits
Game, design, characters and voices: the project author. Recording script, edit and this README: made with Claude Code, following the same pipeline as the other scene recordings.

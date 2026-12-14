# みなとマート (konbini): interaction walkthrough

**Video:** `konbini.mp4` (5:28, 1920×1080, 30 fps, H.264 + AAC, with game audio)
**Raw take:** `capture.mp4` (picture) + `audio.webm` (game sound), kept unedited
**Checks:** `report.json`: 26 of 26 passed (including: every product prompt reads 取る), no console errors · stills in `stills/` · overview in `contact-sheet.png`

## Tested version
- Lost Traveler `firstperson/`, commit `f3da3ff` plus the uncommitted 取る fix in `36989-konbini-take-home.js` (and the uncommitted `index.html` change)
- `http://localhost:8000/firstperson/?debug&title=0&t=asa&nightShop=.25`
- Playwright Chromium (GPU on, Metal), 1280×720 layout at 1.5× pixel density = 1920×1080, captured from Chrome

## What the video shows (chapter labels appear bottom-left)
| Time | Interaction | Control |
|---|---|---|
| 0:00 | Morning (朝): the shop from the street | — |
| 0:02 | Read the pole sign: コンビニ 24時間 (card + narrator) | click |
| 0:08 | The automatic door opens as you come near; the clerk calls いらっしゃいませ！ | walk |
| 0:14 | **Morning only: the おばあさん** shopping with her red basket | — |
| 0:22 | Talk to her: おはようございます, さむいですね, what you had for breakfast (なにも食べませんでした), and she gives you a 肉まん; また あした | E, replies 1–3 |
| 1:10 | Eat her 肉まん | E per bite |
| 1:17 | Look at a product, take it: an onigiri (めんたいこ) | E |
| 1:24 | Drinks fridge: open the glass door (開ける), take a tea | E |
| 1:33 | Hands full: a third item is refused ("Grab a shopping basket") | E |
| 1:39 | Take a basket (かごを持つ): what you held goes into it; take a cup noodle | E |
| 1:49 | Take an ice bar, then look at its empty spot and put it back (戻す) | E |
| 2:01 | Register: お会計、お願いします. He scans each item while the receipt fills in; 肉まん? (いいえ), point card (いいえ), bag (はい, +3円), the total, pay, receipt | E, replies |
| 2:58 | Order a hot snack (からあげ): he fetches it from the warmer; point card, bag; then **the price, said in kana only**: pick the ticket you heard (220円) | E, replies |
| 3:47 | Eat it | E |
| 3:56 | Settings ⚙ → その他 → 時間 → 夜 | clicks |
| 4:03 | **Night only: ディエゴ and やまださん** chatting by the magazine rack; you overhear them with captions (9 lines) | walk close |
| 4:40 | Then they shop with baskets; ディエゴ pays the clerk (bag? 680円, by card), overheard with captions | — |

Not shown, as they repeat features already shown: the other hot snacks, ordering two 肉まん, やまださん paying after ディエゴ, the point-card "はい" miss (only the correct いいえ is picked). Taking the shopping home (P in room 201) belongs to the room video.

## How it was made
- `../tools/konbini.mjs` plays the real game with the real controls (W to walk, E, number keys for replies, Enter to go on, clicks for the sign and settings). Replies are chosen by the script; on the price question it picks the right ticket.
- For the recorder only, a line is appended to the `game.js` *served to the test browser* that gives read-only handles to a few objects: the おばあさん's position, whether a talk is open, the walking planner `navGrid`. The repo's files are not changed.
- Before the first chapter (cut from the edit), the script tries standing spots for each product and keeps the ones where the game's own aim (`kbAim`) picks it, so every 取る in the video aims at a real product.
- `?nightShop=.25` (the game's own test switch) makes ディエゴ and やまださん shop 4× quicker, so ディエゴ pays within the video. The おばあさん's 5-minute shop is not shortened, so her paying is not shown.
- Sound is captured in the page and lined up with a flash + beep before the first chapter. Picture: Chrome frame capture, re-timed to 30 fps.

Re-run (local server on port 8000):
```
cd lost-traveler/documentation/tools && npm install && npx playwright install chromium
node konbini.mjs ../konbini/run-new && python3 edit.py ../konbini/run-new "Lost Traveler · みなとマート Konbini" ../konbini/run-new/konbini.mp4
```

## Fixed before this take
- Product prompts used to read 「E テーブルから取る」 instead of 「取る」: `36989-konbini-take-home.js` reused the key `VERBS.toru` from the konbini pickup (3612). The room's verb now has its own key, `VERBS.tableToru` (36989 lines 10, 85, 99). Checked in this take: all four product prompts read 「取る」.

## Known weak spot in the footage
- At 1:17 (taking the onigiri) the camera stands at the end of the chilled case, so a grey side panel fills the left half of the frame.

## Credits
Game, design, characters and voices: the project author. Recording script, edit and this README: made with Claude Code, following the course's "How to make a project video" guide.

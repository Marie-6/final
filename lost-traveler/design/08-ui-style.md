# Lost Traveler: UI Style Rules

These rules keep every screen in the game looking like one set. When a new screen or element is designed, check it against this page.

## 1. The core idea: navy glass, dressed like the street

The interface should look like it belongs to the same street as the 3D scene. Its base is dark navy glass with white text, which sits calmly over the world. The details come from the street's own signs (受付, the 駅名標, the café boards): navy and white, Zen Maru Gothic, colored line stripes and round line badges. Everyday UI is calm glass. Only rewards are loud.

| Moment | Style | Feel |
| --- | --- | --- |
| Everyday UI (prompt, HUD, dialogue, settings) | Navy glass with sign details | Quiet, readable, never covers what you are looking at |
| Choices you can pick | Light ticket cards (切符) on the glass | Clearly clickable, the one light surface |
| Rewards (new phrase, day complete) | Red ink stamp | Loud for a moment, then gone |

> History: v2 "travel paper" (cream stickers, thick ink lines) was tried and dropped because it clashed with the 3D scene.

## 2. Materials

| Material | Look | Used for |
| --- | --- | --- |
| **Glass** | Navy `rgba(16,24,42,.74)`, background blur, 1px light keyline, soft lift shadow | Prompt, HUD, goal sign, dialogue band and nameplate, mic, settings, sign card, toast |
| **Light card** | Off-white `#F3F7F4` ticket with side notches and a dashed perforation | Reply tickets, the reward phrase card |
| **Chalk** | Handwritten strokes on the blackboard | Lesson content only |
| **Ink stamp** | Red `#D8433F` ring, slightly rotated | Station stamps and reward moments only |

Anything clickable on the blackboard is glass or a light card, never chalk.

## 3. Details that come from the street

- **Keyline:** every glass panel has a 1px inner line `rgba(255,255,255,.14)`, like a printed sign border.
- **Line stripe:** a 4–5px colored stripe on the edge says what a thing is: green = street, goal, place; sakura = a person talking; amber = an action; red = stamp or mic.
- **Line badges:** numbers (reply 1–3, station number, lesson step) are filled circles with a white numeral, like the station badge on the 駅名標.
- **Pictograms:** small line icons (purse, flower, book, gear, speaker, sign, pin) in white or amber.
- **No thick black outlines and no cartoon stickers.** Shadows are soft.

## 4. Color roles

| Color | Meaning | Examples |
| --- | --- | --- |
| Navy glass | Base surface | Prompt, HUD, dialogue, panels |
| White | Main text | Japanese lines, names |
| Amber `#FFC93C` | Action, current item, furigana on glass | E key, つぎへ, step dots, furigana |
| Green `#7DB83A` | Street, goal, heard/correct | Goal sign stripe, 聞こえた, a correct ticket |
| Sakura `#F4A9BE` | People, gentle miss | Nameplate stripe, missed ticket |
| Sky `#6EC6F0` | Hints only | Hint bubble stripe |
| Red `#D8433F` | Stamps and the mic | Station stamp, mic dot |

**Never use green, sakura or sky for decoration**, because players read them as correct, miss and hint.

## 5. Typography

| Text | Style |
| --- | --- |
| Japanese, main line | Zen Maru Gothic 900, large, white on glass |
| Furigana | Small, amber on glass (orange-red on light cards) |
| Romaji (English track only) | Small, `#C5D0E6` on glass |
| Translation | White at 90% on glass, green-teal on light cards |
| Chalk text | Klee One, blackboard only |

- Zen Maru Gothic is the only UI font, the same one the street's signs are painted with. It shows long vowels correctly (Kōhī, Satō, Tōkyō). Fredoka was dropped because it cannot draw ī.
- The Japanese is always the largest text in its element.
- The Chinese track needs its own Chinese font matched in weight to Zen Maru (Japanese fonts often cannot show Simplified characters such as 热).

## 6. Japanese text display

- **Every kanji has furigana,** on both tracks. This includes UI labels the player reads, such as 教室を出る.
- **Katakana and hiragana never get furigana.** Write カフェ, not カフェ with かふぇ above it.
- **Romaji appears only on the English track.** The Chinese track never shows romaji.
- **Translations follow the hint rules.** For content not yet taught, translations show. For content already taught in a lesson, translations are hidden until the player asks with ヒント.
- **Long vowels in romaji use macrons:** Kōhī, Satō, Tōkyō.

## 7. Components

### Placement
Prompt bottom-center (never over the middle of the scene), goal sign top-left, HUD top-right, controls strip bottom-left, dialogue as the lower-third band with replies above it on the left, cards and panels centered.

### Buttons

| Type | Look | Example |
| --- | --- | --- |
| Primary | Small amber ticket with notches and a key hint | つぎへ ▼ [Space], 手帳にはる |
| Secondary | Glass pill with a light outline | ← もどる, OK |
| Icon | Small glass circle with a pictogram | ♪ replay, ✕, ⚙ |
| Key hint | Small white keycap | E, Space, Tab, M, 1–3 |

### Action prompt
A glass pill at the bottom center with an amber stripe on the left: the amber E key, the verb in Japanese with furigana, and the meaning under it. The reticle in the middle gets a small amber ring when something can be used.

### Microphone
A glass pill above the reply tickets: red dot and moving amber bars while listening (話してください), a green edge when heard (聞こえた！), a sakura edge for try again (もう一回), grey when off.

### Dialogue
v1's lower-third band. On the left, the speaker's name as plain text with a short underline in their color (sakura, teal, amber for you) and the role under it. No portrait, no frame. On the right, the line in white with amber furigana, romaji and translation under it, then ♪ replay and the amber つぎへ ticket.

### Choices: tickets
Up to three light tickets, numbered 1–3 with navy line badges. Hover slides the ticket right and turns the badge amber. A pick turns green (with a red きこえた stamp when heard by the mic) or sakura with a ? chip for a gentle miss. The others fade.

### HUD
Glass pills: がま口 wallet (yen), 自信 confidence (five sakura petals, it only grows), 手帳 and 設定 as glass circles. Paying drops a −300円 chip; confidence pops a 自信 +1 chip.

### Goal tracker: station sign (駅名標)
A glass card in the 駅名標 layout that says **what** and **where**:
- Top line: 1日目 · Day 1 · きょうの もくひょう, with progress dots (green = done, amber = now).
- The place as a big name with furigana and an icon badge (bell 受付, school 教室, cup カフェ), and the task under it.
- A "where" row: an amber arrow that turns toward the place as you look around, the distance in meters, and a short hint ("Across the street from the school"). Within 3 m it says ここ！
- A green stripe with the previous and next stops.
- A small pin floats over the place in the world while it is in front of you.
Never use codes the player has to decode (no "D1 03"). Hidden during conversations, in class and in settings. A クリア stamp lands when the day is done.

### Settings (設定)
A navy glass panel with a green top stripe: learning help (furigana, romaji, translation and when it shows), voice and mic, time of day, and presets. Tab peeks at hidden translations anywhere.

### Hints
A glass bubble with a sky stripe. Hints are the only thing that uses sky blue.

### Diary and letters: postcard (絵はがき)
The bedtime diary and letters from characters use the postcard style. Postcards mean "written down", so they are not used for live conversation.

### Rewards

| Moment | Style |
| --- | --- |
| New phrase | A red 駅スタンプ slams onto the screen next to a light phrase card, with a "pon" |
| Word saved | The 手帳 badge counts up |
| Day complete | クリア stamp on the station sign |

### Reactions

NPCs show small icons above their heads: ? when confused, 💧 after a funny mistake, ✨ for a right answer, ♪ when happy.

## 8. Motion and feedback

- Every reaction is **fast and skippable.** Nothing makes the player wait.
- Stamps land with a short "pon" sound. Coins fly to the counter. New words float into the notebook.
- In conversations, the camera eases in to frame the player and the NPC, and the background dims slightly.

## 9. Checklist for a new screen

- [ ] Glass, light card, chalk or stamp, never mixed in one element
- [ ] Nothing clickable is chalk
- [ ] Keyline + soft shadow; no thick black outlines, no stickers
- [ ] A line stripe or line badge where it helps say what the thing is
- [ ] Green, sakura and sky only used for their meanings
- [ ] Zen Maru Gothic only (Klee One on the blackboard)
- [ ] Every kanji has furigana; no furigana on kana
- [ ] No romaji on the Chinese track; long vowels display correctly
- [ ] Nothing covers the middle of the screen while walking
- [ ] Goal tracker hidden if a conversation is open
- [ ] Readable on a real in-game screenshot, by day and by night

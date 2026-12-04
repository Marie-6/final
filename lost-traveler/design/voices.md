# Lost Traveler: Voices

Dec 1, 2026 · @Marie

Who speaks with which voice, and the rules for spoken lines. Characters are described in [Game Rules](05-game-rules.md).

Spoken lines use Inworld text-to-speech (model `inworld-tts-2`). Each speaker keeps one voice for the whole game, so players can tell who is talking by sound alone.

| Speaker | Inworld voice | Why this voice | Speed |
| --- | --- | --- | --- |
| 田中先生 (Tanaka-sensei) | Haruto | Slow, deep, older man: fits a patient teacher | Normal |
| 店員さん (café staff) | Asuka | Friendly, energetic young woman: fits いらっしゃいませ, and sounds clearly different from Tanaka | Normal |
| 駅員さん (station staff) | Olivia | | Normal |
| 佐藤さん (Satō-san) | Rupert | | Normal |
| ミンジュ (classmate) | Hina | Young, native Japanese voice | Normal |
| 店員さん (みなとマート clerk) | Fish Audio `d738c70d…` (shared with the bike man) | Chosen by @Marie for the konbini staff | Normal |
| Wrong doors: bookshop clerk / dentist receptionist / くらや shopkeeper | Satoshi / Asuka / Haruto | Inworld has only four native Japanese voices (Satoshi, Haruto, Asuka, Hina), so these short parts reuse them | Normal |
| Narrator: signs, the 手帳, the diary, the passport, the class lesson's 🔊 Listen buttons | Jason or Hina, picked in 設定 | Jason reads like a guide, not a character; Hina is a native Japanese voice | 0.8x |

The ゆっくり setting in 設定 slows every voice to 0.8x of its speed.

**Voice rules:**

1. **Characters speak in their own voice.** A new character gets its own voice before it gets lines.
2. **Teaching is slower.** Anything said to teach a phrase (the lesson's 🔊 buttons) plays at 0.8x. Conversations play at normal speed, like real life.
3. **No robotic voice.** Every line is a saved recording in `firstperson/sounds/voice/` (listed in `manifest.json`), so the game speaks offline and without a key. A line with no recording asks Inworld; if that fails too, it stays silent and its text types out. The computer's built-in voice is not used: it sounded robotic.
4. **The API key stays private.** It lives in `prototype/key.js` on the developer's computer, which is never uploaded to GitHub.
5. **Every sign can be read aloud.** Signs made from a bare word (shop names, banner flags, tenant towers) get their reading from `src/071-sign-readings.js`.
6. **Record new lines before committing.** After adding dialogue or signs: open `?debug`, run `voiceDownload()` in the console, then `node lost-traveler/firstperson/tools/fetch-voices.mjs ~/Downloads/voice-lines.json`. Lines already saved are skipped. New conversations go in `HARVEST_TALKS` (`src/3699-voice-harvest.js`).

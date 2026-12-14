# Final presentation

- **PowerPoint:** [Lost-Traveler-Final.pptx](https://github.com/Marie-6/final/releases/download/final-presentation/Lost-Traveler-Final.pptx) (download from the release; 166 MB with the videos embedded). The cover video, the Day 1 recording and the thank-you background start by themselves in the slideshow.
- **Web version:** https://marie-6.github.io/final/presentation/ (arrow keys or the buttons at the bottom to move, F for full screen, the Sound button to hear the videos). It is a public copy of the claude.ai Slides deck (https://claude.ai/artifact/D2b5ZDQQCzDWzwfcj2NWmd, MFA ixD only), built by `web-deck/public.py` into `index.html` + `video/`.

## What's here
- `build-deck.js`: builds the PowerPoint with pptxgenjs, in the game's navy-glass UI style.
- `web-deck/`: the web version's source: `gen.py` + `talk.py` write `project/` (one HTML file per slide, `deck.css`, `deck.json`).
- `media/`: video posters and stills used by the slides. The cut clips (`media/*.mp4`) are rebuilt from `lost-traveler/documentation/` with ffmpeg and aren't in the repo.

## The talk (5–7 minutes)
Show the experience first (Day 1, every mission) → one choice that mattered → how it works (system map) → what I saw and changed → one honest limit → one thing the class can use.

# final

Final project.

- **[research/](research/)** — how people learn a new language for daily conversation
  - 🌐 Website: https://marie-6.github.io/final/research/
  - 📄 Notes: [research/README.md](research/README.md)
- **[lost-traveler/](lost-traveler/)** — Lost Traveler (迷子の旅人), a 3D game that teaches beginner Japanese — first version
  - 🎮 Play: https://marie-6.github.io/final/lost-traveler/firstperson/
  - 🗣️ Voice interaction prototype: https://marie-6.github.io/final/lost-traveler/prototype/
  - 📄 Notes: [lost-traveler/README.md](lost-traveler/README.md)
  - 🎬 Documents: all the interaction demo videos: [lost-traveler/documentation/](lost-traveler/documentation/)
- **[presentation/](presentation/)**: the final presentation
  - 🖥️ Slides (web): https://claude.ai/artifact/D2b5ZDQQCzDWzwfcj2NWmd
  - 📊 PowerPoint: [Lost-Traveler-Final.pptx](https://github.com/Marie-6/final/releases/download/final-presentation/Lost-Traveler-Final.pptx)

## Who it's for
Beginners in Japanese who can read and study a little but freeze when they have to talk in real everyday situations. The help language is English or Chinese, and each group is taught a little differently.

## How to play
You arrive by train at みなと, a Tokyo-style town, and follow the goal sign through Day 1: make your passport, find the language school, ask the station staff the way, order at the café, find a room at さくら荘 and write your diary. People talk to you in Japanese, and you answer by tapping a reply or saying it out loud. New phrases and stamps are collected in your 手帳 (notebook).

| Key | Action |
|---|---|
| WASD / arrow keys, mouse | Walk and look around (Shift to walk faster) |
| E | Talk, sit, eat, open, pick up |
| P | Put things away (fridge, table) or take them back out |
| Hold M | Answer out loud with the mic |
| Space | Next line in a conversation |
| N | Open the 手帳 notebook |
| Tab (hold) | Peek at hidden translations |
| Esc | Settings |

## Run it locally
The game loads three.js and fonts from the internet, so you need a connection.

1. `cd lost-traveler`
2. `python3 -m http.server 8000`
3. Open http://localhost:8000/firstperson/ in **Chrome or Edge**.

Use `localhost` rather than opening the file by double-clicking it: browsers only allow the microphone on `https://` or `localhost` pages. Without a mic, tapping replies still works.

**Voices:** most lines play from saved recordings in `firstperson/sounds/voice/`, so no key is needed. If `lost-traveler/prototype/key.js` holds an Inworld API key, any line without a recording is spoken by Inworld text-to-speech. Without either, the game falls back to the browser's built-in Japanese voice. `key.js` is in `.gitignore`, so the key never goes to GitHub.

## How it works
- **3D:** three.js 0.160 loaded from a CDN, with no framework and no bundler. Every street, building, room, prop and the train is built in code from simple shapes and canvas-drawn textures. One extra step when the game loads removes flickering surfaces (z-fighting), and static meshes are merged so the game runs fast.
- **Code layout:** the game is split into small numbered files in `lost-traveler/firstperson/src/`, one per place, system or interaction. `node lost-traveler/firstperson/build.mjs` joins them in order into `firstperson/game.js`, the file the page loads.
- **Talking:** each character has a scripted conversation with reply choices. When you hold M, the browser's speech recognition (Web Speech API) listens, and the reply closest to what you said is chosen. Mouths move and the text types in step with the voice.
- **Saving:** progress (money, 自信 confidence, story step, what you carry and what's in your room) is saved in the browser's localStorage, so つづける / CONTINUE picks up where you stopped.

## How I built Lost Traveler, step by step

### 1. Research first (Nov 17)
I started from my own interests and looked for a real frustration inside them. I researched how people learn a new language for daily conversation and found the main pain point: learners can read and study, but freeze when they have to talk in real everyday situations. I put this on the [research site](https://marie-6.github.io/final/research/).

### 2. First version: simple 3D and basic interaction (Nov 19)
I designed the game (one Tokyo-style city, English or Chinese as the help language, speaking as the main input) and built one small Day 1 slice before anything else: a station bench, Tanaka-sensei, one lesson and a café. It was simple 3D in one HTML file, where you walk around, talk to characters and answer by tapping or speaking into the mic. This is still in [`lost-traveler/prototype/`](https://marie-6.github.io/final/lost-traveler/prototype/).

### 3. The voices sounded too AI, so I changed them (Nov 19)
The first version used the computer's built-in voice, and it sounded robotic. Not good for learning pronunciation. I tried the ElevenLabs API first, but its voice was an English voice reading Japanese. Then I switched to the **Inworld text-to-speech API**, which has native Japanese voices, and gave each character their own: Haruto for Tanaka-sensei, Asuka for the café staff, and Jason as the narrator. Because Tanaka's voice is a man's, Tanaka-sensei became a man. The API key stays in a private file that never goes to GitHub, and the built-in voice is only the backup.

### 4. A new 3D style: a real first-person street (Nov 20–22)
The simple 3D looked too much like a toy. I rebuilt the game as a **first-person walk** through a detailed Tokyo-style street with three.js: shops, a konbini, an izakaya, vending machines, poles and wires, trees, cars, and morning / afternoon / evening light. I also tried a toon-shaded look in Unity, but decided to stay in the browser and removed it. Then I added places you can walk into: a café with a full interior, the Japanese language school, and みなと駅 with ticket gates, a platform and a train you can board, plus the elevated railway and the city behind the street.

### 5. Characters in 3D who really talk (Nov 23)
I changed the characters from flat pictures into **3D people** in the world: Tanaka-sensei at the school reception and the barista in the café. Their mouths move with the voice, the text types in step with the audio, and you answer by speaking into the mic. The barista takes your coffee order and asks 店内 or 持ち帰り, and sitting at a classroom desk starts the first blackboard lesson.

### 6. Changing the style of the game's UI (Nov 24)
I tried three UI styles. v1 was dark navy glass. v2 was a "travel paper" look (tickets, luggage tags, stamps), but it clashed with the 3D scene and covered what you were looking at. v3 went back to v1's navy glass, dressed with details from the street's own signs: line colors, round badges and pictograms. I also added the HUD (wallet and 自信 confidence), a goal sign that shows where to go, a passport where you choose your name, a first-time tour, and small EN/中文 translations under Japanese buttons.

### 7. Sound and feel (Nov 28–29)
Voice, text and mouths now stay in sync. I added recorded footsteps, a sound for every interaction, a choice of narrator voice, the 手帳 notebook with a diary, the station staff (駅員さん) you can ask for directions, and a railway crossing (踏切).

### 8. A real start and a story (Nov 29–30)
The game now opens with a **title screen on a moving train**, passing the sea, the countryside and Mt. Fuji, with a recorded train sound and a Japanese/English announcement. When you arrive at みなと, the Day 1 story begins: make your passport, find the school, ask the station staff the way, order at the café, find a place to live at さくら荘, write your diary in Room 201, and sleep into Day 2. Your game saves, so つづける / CONTINUE picks up where you stopped.

### 9. Fixing flickering stripes all over the map (Dec 3)
On the ramen shop front I saw dark dashed stripes flickering under the roof. This is called **z-fighting**: two surfaces sit in exactly the same place, so the computer can't decide which one is in front and keeps switching between them. Here the dark ceiling of the ramen shop ended exactly on the building's front wall. When I scanned the whole map, I found about 2,500 more places like this (window frames, signs, the station, the street). Instead of fixing them one by one, I added one step when the game loads ([`295-coplanar-faces.js`](lost-traveler/firstperson/src/295-coplanar-faces.js)). It finds every pair of surfaces that overlap in the same spot and moves the smaller one a few millimetres: details like frames and signs come forward, and pieces that should be hidden go behind the wall. New buildings I add later are fixed the same way.

| Before | After |
|---|---|
| ![Before: dark dashed stripes flicker under the ramen shop roof](lost-traveler/firstperson/shots/zfight_before.png) | ![After: the wall under the roof is clean](lost-traveler/firstperson/shots/zfight_after.jpg) |

### 10. A konbini you can shop in (Dec 3–4)
みなとマート is now a convenience store you can walk into. The shelves and fridges are stocked, and you can pick things up or carry them in a basket. A clerk (店員さん) stands behind the register with his own voice. He calls いらっしゃいませ！ when you come in, and you talk to him the same way as the other characters.

You can ask for a 肉まん or one of the hot snacks in the warmer (からあげ, コロッケ, フランク…). He walks to the steamer or the warmer, takes it out with tongs and comes back. Then comes the real konbini routine: the point card, the bag, and the price, which he says only in kana so you have to listen for the number. You pay from your wallet, and you can eat the food a bite at a time.

| Walking in | Talking to the clerk |
|---|---|
| ![Inside みなとマート: shelves, fridges, and the clerk behind the register](lost-traveler/firstperson/shots/konbini_1_store.jpg) | ![The clerk says いらっしゃいませ！ and you choose what to say](lost-traveler/firstperson/shots/konbini_2_greeting.jpg) |
| **He fetches your 肉まん** | **Listening for the price** |
| ![The clerk takes a meat bun out of the steamer](lost-traveler/firstperson/shots/konbini_3_steamer.jpg) | ![He says the price in kana and you pick the number you heard](lost-traveler/firstperson/shots/konbini_4_price.jpg) |

If you carry goods to the register, you can say お会計、お願いします. He picks up each item by hand, passes it over the scanner and sets it down, and each beep adds a line to the receipt. Then he asks ご一緒に肉まんやホットスナックはいかがですか？, the way real clerks do. After the point card and the bag, he reads out the total, and you leave with a レジ袋 in one hand and your hot food in the other.

| Scanning one item at a time | "A meat bun or a hot snack with that?" |
|---|---|
| ![The clerk lifts a ramen cup from the basket while the receipt fills in](lost-traveler/firstperson/shots/konbini_5_scanning.jpg) | ![He offers a meat bun or a hot snack; the receipt shows the subtotal](lost-traveler/firstperson/shots/konbini_6_offer.jpg) |
| **The total** | **Paid: the bag and the からあげ** |
| ![He says the total, 1,105円, and the receipt shows every item](lost-traveler/firstperson/shots/konbini_7_total.jpg) | ![After paying: the shopping bag in one hand, the fried chicken in the other](lost-traveler/firstperson/shots/konbini_8_paid.jpg) |

Every line he says and every reply you can give is recorded, so the store works with sound for everyone. The only exception is the spoken total, which changes with every basket; it's shown on the receipt and in the subtitle.

### 11. Taking your shopping home (Dec 4)
What you buy no longer disappears: you carry it home to your room at さくら荘. A new key, **P**, puts things away, so it never mixes with E (sit, talk, eat). By the fridge, P is 冷蔵庫に入れる: the door swings open and the drinks, onigiri and pudding go onto the shelves. At the dining table, P is テーブルに置く: everything else comes out of the bag onto the free placemats, next to the cups and the fruit bowl. P again takes things back out (冷蔵庫から出す, テーブルから取る). Your game saves what's in your hands, on the table and in the fridge, so it's all still there the next day.

| By the fridge | Into the fridge |
|---|---|
| ![Holding the shopping bag by the fridge; the P button says 冷蔵庫に入れる](lost-traveler/firstperson/shots/home_1_fridge.jpg) | ![The fridge door is open, with the tea and the onigiri on a shelf](lost-traveler/firstperson/shots/home_2_fridge_open.jpg) |
| **At the dining table** | **On the table** |
| ![At the dining table with the bag; the P button says テーブルに置く](lost-traveler/firstperson/shots/home_3_table.jpg) | ![The chips and the apple on a placemat; the P button now says テーブルから取る](lost-traveler/firstperson/shots/home_4_table_set.jpg) |

### 12. Clearer labels (Dec 5)
Two small fixes after playtesting. The mission card for finding your new home used to say カードと 同じ 看板を さがす ("Find the sign that matches the card"), which left players unsure what to look for. It now names the place: **さくら荘の 看板を さがす** (Find the さくら荘 sign). And the てちょう / にっき index tabs on the side of the 手帳 now carry the same small translation line as every other button (Notebook / Diary, or 手帐 / 日记 in Chinese), so they follow the language and translation settings too.
### 13. Buying ramen, and a quieter ramen shop at night (Dec 6)
The first time you walk into ラーメン 一番, a small card on the right shows **食券の買い方** (How to buy ramen) in four steps: お金を入れる (put money in), ボタンを押す (press a button), **おつりを忘れずに！** (don't forget your change) and カウンターに座る (sit at the counter). Each step ticks itself off as you do it, and the card goes away for good once your ticket is on the counter. On the machine, the おつり button now blinks while change is still inside, the way a real one lights up. At night, さき and りょう's chat over their ramen used to get cut off or repeated whenever the cook spoke. Now everyone in the shop waits for the voice that is playing to finish, so their conversation is never interrupted.

| First time inside | At the ticket machine |
|---|---|
| ![Just inside ラーメン 一番: the 食券の買い方 card on the right, on step 1, お金を入れる](lost-traveler/firstperson/shots/ramen_1_guide.jpg) | ![A ramen ticket bought with 1000円: the おつり button blinks and the card is on おつりを忘れずに](lost-traveler/firstperson/shots/ramen_2_change.jpg) |

| At night: さき and りょう over their ramen |
|---|
| ![さき and りょう at their table at night, her line ここの ラーメン、おいしいね！ on screen](lost-traveler/firstperson/shots/ramen_3_night_pair.jpg) |

### How I keep track
Every big decision, the options I considered and why I chose one are written in [`lost-traveler/design/02-decision-log.md`](lost-traveler/design/02-decision-log.md), and each day of the story has its own design doc in [`lost-traveler/design/`](lost-traveler/design/).

# final

Final project.

- **[research/](research/)** — how people learn a new language for daily conversation
  - 🌐 Website: https://marie-6.github.io/final/research/
  - 📄 Notes: [research/README.md](research/README.md)
- **[lost-traveler/](lost-traveler/)** — Lost Traveler (迷子の旅人), a 3D game that teaches beginner Japanese — first version
  - 🎮 Play: https://marie-6.github.io/final/lost-traveler/firstperson/
  - 🗣️ Voice interaction prototype: https://marie-6.github.io/final/lost-traveler/prototype/
  - 📄 Notes: [lost-traveler/README.md](lost-traveler/README.md)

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

### How I keep track
Every big decision, the options I considered and why I chose one are written in [`lost-traveler/design/02-decision-log.md`](lost-traveler/design/02-decision-log.md), and each day of the story has its own design doc in [`lost-traveler/design/`](lost-traveler/design/).

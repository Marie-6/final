// Builds Lost-Traveler-Final.pptx. Run: NODE_PATH=<dir with pptxgenjs> node build-deck.js
// Style follows lost-traveler/design/08-ui-style.md: navy glass, white text, amber actions,
// round line badges, red ink stamp for the "chosen" moments.
const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require(process.env.APPLY_THEME);

const M = (f) => path.join(__dirname, "media", f);
const S = (f) => path.join(__dirname, "media", "stills", f);
const ZB = path.join(__dirname, "..", "lost-traveler", "firstperson", "shots", "zfight_before.png");
const ZA = path.join(__dirname, "..", "lost-traveler", "firstperson", "shots", "zfight_after.jpg");
const b64 = (f) => "data:image/png;base64," + fs.readFileSync(f).toString("base64");

const THEME = {
  name: "Lost Traveler Navy Glass",
  headFontFace: "Arial Rounded MT Bold",
  bodyFontFace: "Arial",
  colors: {
    dk1: "0E1626", // night navy (slide background)
    lt1: "FFFFFF", // main text
    dk2: "1B2740", // glass panel
    lt2: "C5D0E6", // muted text (romaji color)
    accent1: "FFC93C", // amber: action, current
    accent2: "7DB83A", // green: goal, correct
    accent3: "F4A9BE", // sakura: people, gentle miss
    accent4: "6EC6F0", // sky: hints
    accent5: "D8433F", // red: stamp, mic
    accent6: "34405A", // keyline
    hlink: "FFC93C",
    folHlink: "F4A9BE",
  },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
pres.title = "Lost Traveler: final presentation";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;
const NAVY = C.text1, GLASS = C.text2, WHITE = C.background1, MUTED = C.background2;
const AMBER = C.accent1, GREEN = C.accent2, SAKURA = C.accent3, SKY = C.accent4, RED = C.accent5, KEY = C.accent6;

// ---------- layouts ----------
const footer = [
  { text: { text: "迷子の旅人  Lost Traveler", options: { x: 0.6, y: 7.0, w: 5, h: 0.3, fontSize: 10, color: MUTED, margin: 0 } } },
];
pres.defineSlideMaster({
  title: "Content",
  background: { color: NAVY },
  objects: [
    ...footer,
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.45, w: 12.1, h: 0.75, fontSize: 34, bold: false, color: WHITE, valign: "top", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 1.25, w: 12.1, h: 0.5, fontSize: 18, color: MUTED, valign: "top", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 12.2, y: 7.0, w: 0.5, h: 0.3, fontSize: 10, color: MUTED, align: "right" },
});
pres.defineSlideMaster({
  title: "TwoPictures",
  background: { color: NAVY },
  objects: [
    ...footer,
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.45, w: 12.1, h: 0.75, fontSize: 34, color: WHITE, valign: "top", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 1.25, w: 12.1, h: 0.5, fontSize: 18, color: MUTED, valign: "top", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "picLeft", type: "pic", x: 0.6, y: 2.15, w: 5.85, h: 3.55, color: MUTED }, text: "Click the icon to add the start-card screenshot" } },
    { placeholder: { options: { name: "picRight", type: "pic", x: 6.85, y: 2.15, w: 5.85, h: 3.55, color: MUTED }, text: "Click the icon to add the bench screenshot" } },
  ],
  slideNumber: { x: 12.2, y: 7.0, w: 0.5, h: 0.3, fontSize: 10, color: MUTED, align: "right" },
});
pres.defineSlideMaster({ title: "Video", background: { color: NAVY }, objects: [] });
const COVER_NAME = "Marie";
pres.defineSlideMaster({
  title: "Cover",
  background: { color: NAVY },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.9, y: 3.85, w: 11.5, h: 1.3, fontSize: 54, color: WHITE, valign: "bottom", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.9, y: 5.3, w: 11.0, h: 0.6, fontSize: 20, color: WHITE, valign: "top", margin: 0 }, text: "" } },
  ],
});

// ---------- helpers ----------
let n = 0;
const id = (s) => `${s}-${++n}`;
function glass(s, x, y, w, h, o = {}) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h, rectRadius: o.r ?? 0.12, objectName: id("glass"),
    fill: { color: o.fill ?? GLASS, transparency: o.t ?? 0 },
    line: { color: o.line ?? KEY, width: o.lw ?? 1 },
    shadow: o.shadow === false ? undefined : { type: "outer", color: "000000", opacity: 0.35, blur: 8, offset: 3, angle: 90 },
  });
}
function badge(s, x, y, d, label, color = AMBER, textColor = NAVY, fs) {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color }, line: { color, width: 0 }, objectName: id("badge") });
  s.addText(String(label), { x, y, w: d, h: d, align: "center", valign: "middle", margin: 0, fontSize: fs ?? Math.round(d * 26), bold: true, color: textColor, isTextBox: true, objectName: id("badge-label") });
}
function txt(s, text, x, y, w, h, o = {}) {
  s.addText(text, { x, y, w, h, margin: 0, valign: "top", fontSize: 16, color: WHITE, isTextBox: true, objectName: id("text"), ...o });
}
// Solid amber pointer triangle (the game's ▸ style)
function pointer(s, x, y, size = 0.28, rot = 90, color = AMBER) {
  s.addShape(pres.shapes.ISOSCELES_TRIANGLE, { x, y, w: size, h: size * 0.86, rotate: rot, fill: { color }, line: { color, width: 0 }, objectName: id("pointer") });
}
function stamp(s, x, y, d, label) {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, rotate: -12, fill: { color: RED, transparency: 100 }, line: { color: RED, width: 3 }, objectName: id("stamp") });
  s.addText(label, { x, y, w: d, h: d, rotate: -12, align: "center", valign: "middle", margin: 0, fontSize: 16, bold: true, color: RED, isTextBox: true, objectName: id("stamp-label") });
}
function slide(title, summary, notes, section) {
  const s = pres.addSlide({ masterName: "Content", sectionTitle: section });
  s.addText(title, { placeholder: "title" });
  s.addText(summary, { placeholder: "body" });
  if (notes) s.addNotes(notes);
  return s;
}
function addSection(t) { pres.addSection({ title: t }); return t; }

// =====================================================================
const B = {};
B["cover"] = () => {
// 1. COVER
{
  // Full-bleed title-ride video, autoplaying and looping (timing added after writeFile), only the name on top
  const s = pres.addSlide({ masterName: "Video", sectionTitle: sec });
  s.addMedia({ type: "video", path: M("00-title-ride.mp4"), cover: b64(M("00-title-ride.png")), x: 0, y: 0, w: 13.333, h: 7.5, objectName: "cover-video" });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 6.45, w: 2.2, h: 0.6, rectRadius: 0.3, fill: { color: NAVY, transparency: 25 }, line: { color: KEY, width: 1 }, objectName: "cover-name-glass" });
  txt(s, COVER_NAME, 0.6, 6.45, 2.2, 0.6, { align: "center", valign: "middle", fontSize: 20, bold: true, objectName: "cover-name" });
  s.addNotes("Lost Traveler is a 3D game you play in the browser. This is its title screen: a train ride to みなと. You arrive in a Tokyo-style town and get through your first day using only beginner Japanese. Today: how I got here, from research to the playable Day 1.");
}

};

B["reel"] = () => {
// 2. SHOW THE EXPERIENCE: the whole Day 1 run, every mission
{
  const s = slide("Day 1, every mission", "Recording of the real game: all seven missions, from the train to the diary",
    "Show the experience first. This is the full screen recording of Day 1 in the live browser game, with game audio, not a mock-up. Mission 1 at 0:21: ask the station staff the way to the school. Mission 2 at 1:40: Tanaka at the school reception. Mission 3 at 3:16: the first classroom lesson. Mission 4 at 4:03: order a coffee at the café. Mission 5 at 5:06: ask Tanaka for a place to stay. Mission 6 at 6:00: meet Sato-san at さくら荘, then ramen for dinner at 7:03, then up to room 201. Mission 7 at 8:06: write the diary and go to bed. Day 2 starts at 8:47.", sec);
  const vw = 8.98, vh = vw * 9 / 16;
  s.addShape(pres.shapes.RECTANGLE, { x: 0.56, y: 1.91, w: vw + 0.08, h: vh + 0.08, fill: { color: KEY }, line: { color: KEY, width: 0 }, objectName: "reel-frame" });
  s.addMedia({ type: "video", path: M("00-day1-full.mp4"), cover: b64(M("00-day1-full.png")), x: 0.6, y: 1.95, w: vw, h: vh, objectName: "day1-full" });
  const cx = 9.85, cw = 2.85;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: cx, y: 1.95, w: 2.1, h: 0.4, rectRadius: 0.2, fill: { color: RED }, line: { color: RED, width: 0 }, objectName: "rec-chip" });
  txt(s, "RECORDING · 8:56", cx, 1.95, 2.1, 0.4, { align: "center", valign: "middle", fontSize: 12, bold: true, charSpacing: 1 });
  [["0:21", "Ask the station staff the way"], ["1:40", "Talk with Tanaka"], ["3:16", "Classroom: the first lesson"], ["4:03", "Order a coffee"],
   ["5:06", "Ask Tanaka for a place to stay"], ["6:00", "Sato-san, ramen, your room"], ["8:06", "Write the diary · go to bed"]].forEach(([tm, t], i) => {
    const y = 2.5 + i * 0.63;
    badge(s, cx, y + 0.04, 0.4, i + 1, AMBER, NAVY, 13);
    txt(s, tm, cx + 0.5, y, 0.6, 0.48, { valign: "middle", fontSize: 12, bold: true, color: AMBER });
    txt(s, t, cx + 1.1, y, cw - 1.1, 0.48, { valign: "middle", fontSize: 13 });
  });
}

};

B["choice"] = () => {
// 3. ONE CHOICE THAT MATTERED
{
  const s = slide("One choice that mattered", "Speaking out loud is the main input, and a wrong answer costs nothing, because fear is what stops beginners",
    "The choice: you answer by holding M and speaking; tapping a reply is only the backup. And a wrong answer never gets a red X: the character laughs and asks again. Why: my research found learners freeze because they rarely practise speaking and are scared to. Duolingo's own study found only about half reach basic speaking. And being prompted to fix your own mistake teaches more than being corrected. The cost: it's slower to build than a quiz app, every line needs a voice, and speech recognition limits which browsers work.", sec);
  glass(s, 0.6, 2.2, 5.9, 4.45, { line: AMBER, lw: 2 });
  txt(s, "THE CHOICE", 0.95, 2.5, 5, 0.3, { fontSize: 13, bold: true, color: AMBER, charSpacing: 1 });
  [["Hold M and answer out loud", "Tapping a reply is only the backup"], ["Mistakes are safe", "A laugh and a second try, never a red X"]].forEach(([t, sub], i) => {
    const y = 3.1 + i * 1.5;
    badge(s, 0.95, y, 0.6, i + 1, AMBER, NAVY, 18);
    txt(s, t, 1.8, y - 0.05, 4.5, 0.45, { fontSize: 20, bold: true });
    txt(s, sub, 1.8, y + 0.42, 4.5, 0.4, { fontSize: 15, color: MUTED });
  });
  txt(s, "WHY", 7.0, 2.5, 5, 0.3, { fontSize: 13, bold: true, color: MUTED, charSpacing: 1 });
  [["Fear, not vocabulary", "is why learners freeze (research)"], ["~50%", "reach basic speaking on Duolingo"], ["Fixing it yourself", "teaches more than being corrected"]].forEach(([big, sub], i) => {
    const y = 3.0 + i * 1.2;
    pointer(s, 7.0, y + 0.1, 0.24);
    txt(s, big, 7.45, y, 5.2, 0.45, { fontSize: 20, bold: true, color: i === 1 ? AMBER : WHITE });
    txt(s, sub, 7.45, y + 0.45, 5.2, 0.35, { fontSize: 15, color: MUTED });
  });
}

};

B["system"] = () => {
// 4. SYSTEM MAP (from Marie's hand-drawn map)
{
  const s = slide("How it works", "Start, then each day is a chain of missions; people and objects to use are everywhere along the way",
    "This is my system map. From the start screen you choose New, which opens the passport so you create your name; Continue, which picks up where you left off; Settings; and the main keys. Day 1 is seven missions in a row: find the school and ask the station staff, talk with Tanaka, go to the classroom and learn the phrases and words, order a coffee, ask Tanaka for a place to stay, talk to Sato-san and go to your room, then write the diary and go to bed, which starts a new day. Day 2 and Day 3 follow the same way. Along the way you interact with people (Tanaka, Sato-san, the barista, the station staff) and with items (vending machines, seats and drinks, the restroom, and everything in your room: bathroom, kettle, bed).", sec);
  const colX = [1.95, 4.65, 7.35, 10.05], cw = 2.4;
  // row A: start
  const pill = (x, y, w, h, t, col) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.2, fill: { color: col }, line: { color: col, width: 0 }, objectName: id("map-pill") });
    txt(s, t, x, y, w, h, { align: "center", valign: "middle", fontSize: 16, bold: true, color: NAVY });
  };
  pill(0.6, 2.05, 1.1, 0.7, "START", AMBER);
  [["New", "passport + your name"], ["Continue", "where you left off"], ["Settings", "help, language, time"], ["Main keys", "walk, talk, mic"]].forEach(([t, sub], i) => {
    glass(s, colX[i], 2.05, cw, 0.7, { shadow: false });
    txt(s, [{ text: t + "  ", options: { bold: true } }, { text: sub, options: { color: MUTED } }], colX[i] + 0.18, 2.05, cw - 0.3, 0.7, { valign: "middle", fontSize: 13 });
  });
  pointer(s, 1.05, 2.82, 0.22, 180);
  // row B: Day 1 missions
  pill(0.6, 3.1, 1.1, 2.0, "DAY 1", WHITE);
  const ms = [
    "Find the school · ask the station staff", "Talk with Tanaka", "Classroom: learn phrases and words", "Order a coffee",
    "Ask Tanaka for a place to stay", "Talk to Sato-san · go to your room", "Write the diary · go to bed",
  ];
  const at = [[0, 3.1], [1, 3.1], [2, 3.1], [3, 3.1], [3, 4.2], [2, 4.2], [1, 4.2]];
  ms.forEach((t, i) => {
    const [c, y] = at[i];
    glass(s, colX[c], y, cw, 0.9, { shadow: false, line: i === 0 ? AMBER : KEY });
    badge(s, colX[c] + 0.15, y + 0.24, 0.42, i + 1, AMBER, NAVY, 13);
    txt(s, t, colX[c] + 0.7, y, cw - 0.8, 0.9, { valign: "middle", fontSize: 13 });
  });
  [0, 1, 2].forEach((c) => pointer(s, colX[c] + cw + 0.04, 3.44, 0.22, 90));
  pointer(s, colX[3] + cw / 2 - 0.11, 4.0, 0.22, 180);
  [3, 2, 1].forEach((c) => pointer(s, colX[c] - 0.26, 4.54, 0.22, 270));
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: colX[0], y: 4.2, w: cw, h: 0.9, rectRadius: 0.12, fill: { color: NAVY }, line: { color: AMBER, width: 1.5, dashType: "dash" }, objectName: "new-day" });
  txt(s, [{ text: "New day", options: { bold: true, color: AMBER, breakLine: true } }, { text: "Day 2 → Day 3 → …", options: { color: MUTED } }], colX[0] + 0.2, 4.2, cw - 0.3, 0.9, { valign: "middle", fontSize: 13 });
  // row C: interactions
  [["Interaction with people", SAKURA, "田中先生 · 佐藤さん · the barista (店員さん) · station staff (駅員さん)"],
   ["Interaction with items", SKY, "Vending machines · seats and drinks · restroom · everything in my room: bath, kettle, bed…"]].forEach(([t, col, body], i) => {
    const x = i === 0 ? 0.6 : 6.75;
    glass(s, x, 5.35, 5.95, 1.35);
    txt(s, t, x + 0.3, 5.5, 5.3, 0.35, { fontSize: 15, bold: true, color: col });
    txt(s, body, x + 0.3, 5.9, 5.4, 0.7, { fontSize: 14 });
  });
}

};

B["saw"] = () => {
// 5. WHAT I SAW
{
  const s = slide("What I saw, and what I changed", "Six changes I made after watching people play the first version",
    "The changes since the first playtest: vending machine product names now have translations; mission hints show the direction and distance to the destination; staff and teachers now stand in front of their windows so players find them; the z-fighting fix; classmates, pedestrians and cars you can interact with; and the arrow keys now turn the camera, with the sensitivity adjusted.", sec);
  txt(s, "SINCE THE FIRST PLAYTEST", 0.6, 2.2, 8, 0.3, { fontSize: 13, bold: true, color: AMBER, charSpacing: 1 });
  [
    ["Drink names were Japanese only", "Translations on the vending machines"],
    ["Mission places were hard to find", "Hints with direction and distance"],
    ["Staff were hard to spot", "Staff and teachers stand at their windows"],
    ["Flickering stripes on buildings", "The z-fighting fix"],
    ["Few things to interact with", "Classmates, pedestrians and cars"],
    ["Camera on the mouse only", "Arrow keys turn it; sensitivity tuned"],
  ].forEach(([a, b], i) => {
    const y = 2.7 + i * 0.68;
    txt(s, a, 0.6, y, 5.2, 0.56, { valign: "middle", fontSize: 18, color: MUTED });
    pointer(s, 5.95, y + 0.15, 0.26);
    glass(s, 6.5, y, 6.2, 0.56, { shadow: false });
    txt(s, b, 6.75, y, 5.8, 0.56, { valign: "middle", fontSize: 18, bold: true });
  });
}

};

B["voices"] = () => {
// ONE PROBLEM I SOLVED: the robotic built-in voice
  const s = slide("One problem I solved", "The built-in voice sounded robotic, so every character now speaks with a real Japanese voice",
    "The first version used the computer's built-in voice. It sounded robotic, which is bad when the whole point is to learn how Japanese sounds. I switched to the Inworld text-to-speech API, which has native Japanese voices, and gave each character their own: Haruto for Tanaka-sensei, Asuka for the barista, Olivia for the station staff, Rupert for Sato-san. Inworld only has four native Japanese voices, so for more characters I added Fish Audio: the konbini clerk, Kenta, the bike man, and a voice for your own replies that matches your passport photo. Every line is then saved as a recording, 2,132 of them, so the game speaks offline, needs no API key, and every line plays at the same loudness.", sec);
  const cards = [
    { k: "THE PROBLEM", c: SAKURA, t: "Built-in voice", l: "Robotic: bad for learning how Japanese sounds", list: "The computer’s own text-to-speech" },
    { k: "FIX 1", c: AMBER, t: "Inworld", l: "Native Japanese voices, one per character", list: "田中先生 Haruto · 店員さん Asuka · 駅員さん Olivia · 佐藤さん Rupert" },
    { k: "FIX 2", c: SKY, t: "Fish Audio", l: "More voices once Inworld’s four ran out", list: "Konbini clerk · けんた · the bike man · your own replies" },
  ];
  cards.forEach((c, i) => {
    const x = 0.6 + i * 4.1, w = 3.9;
    glass(s, x, 2.2, w, 3.4, { line: i === 0 ? SAKURA : KEY, lw: i === 0 ? 2 : 1 });
    txt(s, c.k, x + 0.35, 2.45, w - 0.7, 0.3, { fontSize: 13, bold: true, color: c.c, charSpacing: 1 });
    txt(s, c.t, x + 0.35, 2.85, w - 0.7, 0.6, { fontSize: 28, bold: true, fontFace: THEME.headFontFace });
    txt(s, c.l, x + 0.35, 3.55, w - 0.7, 0.7, { fontSize: 16 });
    s.addShape(pres.shapes.LINE, { x: x + 0.35, y: 4.4, w: w - 0.7, h: 0, line: { color: KEY, width: 1 }, objectName: id("divider") });
    txt(s, c.list, x + 0.35, 4.55, w - 0.7, 0.9, { fontSize: 14, color: MUTED });
    if (i < 2) pointer(s, x + w + 0.04, 3.75, 0.13 * 2, 90);
  });
  glass(s, 0.6, 5.85, 12.1, 0.85, { shadow: false, fill: NAVY });
  txt(s, [{ text: "2,132 lines  ", options: { color: AMBER, bold: true } }, { text: "saved as recordings: the game speaks offline, with no API key, every line at the same loudness" }], 0.95, 5.85, 11.5, 0.85, { valign: "middle", fontSize: 16 });
};
B["limit"] = () => {
// 6. ONE HONEST LIMIT
{
  const s = slide("One honest limit", "It’s a rehearsal: replies are scripted, so the mic picks the closest answer and can’t judge pronunciation",
    "The speech recognition only decides which of the scripted replies you said. It can't tell you your pronunciation was off, you can't say something off-script, and it needs Chrome or Edge. That matches what the research says about AI practice: it lowers fear, but it is a rehearsal for a real conversation, not a replacement.", sec);
  const cols = [
    { x: 0.6, t: "What it does", c: GREEN, line: KEY, rows: ["Hears you say a reply out loud", "Picks the closest scripted answer", "Lowers the fear of speaking"] },
    { x: 6.85, t: "What it can’t do yet", c: SAKURA, line: SAKURA, rows: ["Judge your pronunciation", "Understand an off-script answer", "Replace a real person"] },
  ];
  cols.forEach((k) => {
    glass(s, k.x, 2.2, 5.85, 3.55, { line: k.line, lw: k.line === SAKURA ? 2 : 1 });
    txt(s, k.t, k.x + 0.45, 2.5, 5, 0.5, { fontSize: 24, bold: true, color: k.c });
    k.rows.forEach((r, i) => {
      badge(s, k.x + 0.45, 3.3 + i * 0.75, 0.42, i + 1, k.c, NAVY, 13);
      txt(s, r, k.x + 1.1, 3.3 + i * 0.75, 4.5, 0.42, { valign: "middle", fontSize: 17 });
    });
  });
  glass(s, 0.6, 6.0, 12.1, 0.7, { shadow: false, fill: NAVY });
  txt(s, [{ text: "Next  ", options: { color: AMBER, bold: true } }, { text: "playtest with beginners, then a pronunciation check on the replies" }], 0.95, 6.0, 11.5, 0.7, { valign: "middle", fontSize: 16 });
}

};

B["useful"] = () => {
// 7. ONE THING THE CLASS CAN USE
{
  const s = slide("One thing you can use", "Flickering stripes in a 3D scene? Fix them all in one step when the scene loads, not one by one",
    "This is called z-fighting: two surfaces sit in exactly the same place, so the renderer keeps switching which one is in front. I found about 2,500 of them. Instead of fixing each one, 295-coplanar-faces.js runs once when the game loads: it finds every pair of surfaces that overlap in the same spot and moves the smaller one a few millimetres. Details come forward, hidden pieces go behind the wall, and new buildings are fixed automatically. Works in any three.js scene.", sec);
  txt(s, "BEFORE", 0.6, 2.15, 3, 0.3, { fontSize: 13, bold: true, color: SAKURA, charSpacing: 1 });
  txt(s, "AFTER", 6.95, 2.15, 3, 0.3, { fontSize: 13, bold: true, color: GREEN, charSpacing: 1 });
  const bw = 5.75, aw = 5.75;
  s.addImage({ path: ZB, x: 0.6, y: 2.5, w: bw, h: bw * 514 / 1054, objectName: "zfight-before", altText: "Before: dark dashed stripes flicker under the ramen shop roof" });
  s.addImage({ path: ZA, x: 6.95, y: 2.5, w: aw, h: Math.min(3.15, aw * 829 / 1456), sizing: { type: "cover", w: aw, h: 3.15 }, objectName: "zfight-after", altText: "After: the ramen shop front is clean" });
  glass(s, 0.6, 5.85, 12.1, 0.85, { shadow: false });
  txt(s, [{ text: "295-coplanar-faces.js  ", options: { color: AMBER, bold: true } }, { text: "finds overlapping surfaces and nudges the smaller one a few mm: 2,500 fixed at once" }], 0.95, 5.85, 11.5, 0.85, { valign: "middle", fontSize: 16 });
}

};

B["thanks"] = () => {
// 8. THANK YOU
{
  const s = pres.addSlide({ masterName: "Cover", sectionTitle: sec });
  // background: the room 201 walkthrough, silent, looping
  s.addMedia({ type: "video", path: M("00-room-bg.mp4"), cover: b64(M("00-room-bg.png")), x: 0, y: 0, w: 13.333, h: 7.5, objectName: "closing-video" });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: NAVY, transparency: 75 }, line: { color: NAVY, width: 0 }, objectName: "closing-dim" });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 3.4, w: 13.333, h: 4.1, fill: { color: NAVY, transparency: 25 }, line: { color: NAVY, width: 0 }, objectName: "closing-dim-low" });
  txt(s, "PLAY IT IN THE BROWSER", 0.9, 3.45, 8, 0.35, { fontSize: 14, color: AMBER, bold: true, charSpacing: 2 });
  s.addText([{ text: "ありがとうございました" }], { placeholder: "title" });
  s.addText([{ text: "marie-6.github.io/final/lost-traveler/firstperson", options: { hyperlink: { url: "https://marie-6.github.io/final/lost-traveler/firstperson/" }, color: WHITE } }], { placeholder: "body" });
  s.addNotes("Thank you. The game and the research site are both online; questions welcome.");
}


};

B["workflow"] = () => {
// 2. WORKFLOW
{
  const s = slide("My workflow", "Seven steps, each one decided by what the step before it found",
    "I started with research, not with an idea for a game. Each step answered a question the previous one raised.", sec);
  const steps = [
    ["Research", "How adults learn to talk"],
    ["Topic", "Language over dance"],
    ["Case studies", "Apps, AI, feedback"],
    ["Competitors", "Where the gap is"],
    ["Concept", "Three ideas, one pick"],
    ["Build", "Nov 19 – Dec 6"],
    ["Demo", "Day 1, on video"],
  ];
  const x0 = 0.6, colW = 12.1 / 7, d = 0.9, y = 2.9;
  s.addShape(pres.shapes.LINE, { x: x0 + colW / 2, y: y + d / 2, w: colW * 6, h: 0, line: { color: KEY, width: 2 }, objectName: "flow-line" });
  steps.forEach(([t, sub], i) => {
    const cx = x0 + colW * i + colW / 2;
    badge(s, cx - d / 2, y, d, i + 1, i === 6 ? AMBER : WHITE, NAVY, 24);
    txt(s, t, cx - colW / 2 + 0.05, y + 1.2, colW - 0.1, 0.45, { align: "center", fontSize: 18, bold: true });
    txt(s, sub, cx - colW / 2 + 0.1, y + 1.7, colW - 0.2, 0.7, { align: "center", fontSize: 14, color: MUTED });
  });
  glass(s, 0.6, 5.5, 12.1, 1.0, { shadow: false });
  txt(s, [{ text: "Throughline  ", options: { color: AMBER, bold: true } }, { text: "Learners can study Japanese but freeze when they have to speak it" }], 0.95, 5.5, 11.5, 1.0, { valign: "middle", fontSize: 18 });
}


};

B["problem"] = () => {
// 5. RESEARCH: THE PROBLEM
{
  const s = slide("Research: why learners freeze", "Not because they know too little, but because they almost never practise speaking",
    "I read reviews, meta-analyses and app studies (13 sources, on the research site). People spend months on flashcards and apps and can recognise hundreds of words. Then a real person asks a question and their mind goes blank. Recognising a word and saying it out loud in real time are different skills.", sec);
  const rows = [["Recognising words", "Coming up with words fast"], ["Tapping the right answer", "Speaking out loud"], ["Alone, no time pressure", "With a person, in real time"], ["The app marks it wrong", "Noticing and fixing it yourself"]];
  txt(s, "WHAT MOST LEARNERS PRACTISE", 0.6, 2.2, 5.5, 0.35, { fontSize: 13, bold: true, color: MUTED, charSpacing: 1 });
  txt(s, "WHAT CONVERSATION NEEDS", 7.2, 2.2, 5.5, 0.35, { fontSize: 13, bold: true, color: AMBER, charSpacing: 1 });
  rows.forEach(([a, b], i) => {
    const y = 2.7 + i * 0.98;
    glass(s, 0.6, y, 5.6, 0.8, { shadow: false, fill: NAVY });
    txt(s, a, 0.9, y, 5.1, 0.8, { valign: "middle", fontSize: 18, color: MUTED });
    pointer(s, 6.55, y + 0.27, 0.3);
    glass(s, 7.2, y, 5.5, 0.8, { shadow: false, line: AMBER });
    txt(s, b, 7.5, y, 5.0, 0.8, { valign: "middle", fontSize: 18, bold: true });
  });
}

};

B["fear"] = () => {
// 6. FEAR LOOP
{
  const s = slide("Fear keeps learners quiet", "Speaking anxiety works like stage fright: less speaking means less practice, and the fear stays",
    "Language anxiety is worst when speaking (Horwitz). Nervous learners are less willing to talk, so they get less practice and stay nervous. This loop is what my game has to break.", sec);
  const cx = 6.67, cy = 4.4, rx = 3.2, ry = 1.55, w = 3.0, h = 0.85;
  const nodes = [["Scared to speak", 0, -1], ["Speak less", 1, 0], ["Less practice", 0, 1], ["Still unsure", -1, 0]];
  nodes.forEach(([t, dx, dy], i) => {
    const x = cx + dx * rx - w / 2, y = cy + dy * ry - h / 2;
    glass(s, x, y, w, h, { line: i === 0 ? SAKURA : KEY, lw: i === 0 ? 2 : 1, r: 0.4 });
    txt(s, t, x, y, w, h, { align: "center", valign: "middle", fontSize: 20, bold: i === 0 });
  });
  // pointers between nodes (clockwise)
  pointer(s, cx + 1.85, cy - 1.45, 0.32, 135);
  pointer(s, cx + 1.85, cy + 1.15, 0.32, 225);
  pointer(s, cx - 2.15, cy + 1.15, 0.32, 315);
  pointer(s, cx - 2.15, cy - 1.45, 0.32, 45);
  txt(s, "the loop", cx - 1, cy - 0.25, 2, 0.5, { align: "center", fontSize: 16, italic: true, color: MUTED });
}

};

B["helps"] = () => {
// 7. WHAT HELPS
{
  const s = slide("What actually helps", "The research agrees on five habits, and most learners only do the first two",
    "1: about 2,000–3,000 word families cover around 95% of everyday speech. 2: testing yourself spread over days beats re-reading or cramming. 3: fluent speakers lean on ready-made phrases, but reading them doesn't carry over; you have to use them. 4: being prompted to fix your own mistake teaches more than hearing the correct form. 5: AI and low-pressure rehearsal mostly make people less nervous.", sec);
  const items = [["Common words first", "~2,500 words ≈ 95% of daily speech"], ["Test yourself over days", "Recall beats re-reading"], ["Say phrases out loud", "Reading them doesn't transfer"], ["Fix your own mistakes", "Prompts beat corrections"], ["Make speaking safe", "Rehearse where no one judges"]];
  glass(s, 0.6, 2.2, 4.75, 4.45, { fill: NAVY, shadow: false });
  glass(s, 5.6, 2.2, 7.1, 4.45, { line: AMBER, lw: 2 });
  txt(s, "APPS ALREADY DO THIS", 0.95, 2.45, 4, 0.3, { fontSize: 13, bold: true, color: MUTED, charSpacing: 1 });
  txt(s, "USUALLY SKIPPED  →  MY FOCUS", 5.95, 2.45, 6, 0.3, { fontSize: 13, bold: true, color: AMBER, charSpacing: 1 });
  items.forEach(([t, sub], i) => {
    const left = i < 2;
    const x = left ? 0.95 : 5.95, y = 3.0 + (left ? i : i - 2) * 1.15;
    badge(s, x, y, 0.55, i + 1, left ? KEY : AMBER, left ? WHITE : NAVY, 16);
    txt(s, t, x + 0.8, y - 0.04, left ? 3.4 : 5.8, 0.4, { fontSize: 18, bold: true, color: left ? MUTED : WHITE });
    txt(s, sub, x + 0.8, y + 0.36, left ? 3.4 : 5.8, 0.35, { fontSize: 14, color: MUTED });
  });
}

};

B["cases"] = () => {
// 8. CASE STUDIES
{
  const s = slide("Case studies", "Apps build vocabulary and AI lowers fear, but neither gets a beginner to a real conversation",
    "Duolingo's own 2021 study of 258 learners: about half reached A2 speaking by the end of the A2 section; the company called the gains modest, and most of this research is written by its own staff. AI conversation studies from 2025–26 mostly find lower anxiety and more confidence, but they are small and short, and students say AI can't replace a person. Lyster & Saito's review of oral feedback: prompting learners to fix their own mistake works better than recasting it for them.", sec);
  const cards = [
    { k: "Duolingo speaking study, 2021", big: "~50%", bigC: AMBER, line: "reached basic speaking (A2)", take: "Great for words, weak for talking" },
    { k: "AI conversation partners, 2025–26", big: "Less fear", bigC: SKY, line: "but small studies, no real people", take: "A rehearsal space, not the real thing" },
    { k: "Corrective feedback, Lyster & Saito", big: "Self-fix", bigC: GREEN, line: "beats being given the answer", take: "Let players correct themselves" },
  ];
  cards.forEach((c, i) => {
    const x = 0.6 + i * 4.1, w = 3.9;
    glass(s, x, 2.2, w, 4.45);
    txt(s, c.k, x + 0.35, 2.5, w - 0.7, 0.6, { fontSize: 14, bold: true, color: MUTED });
    txt(s, c.big, x + 0.35, 3.1, w - 0.7, 1.0, { fontSize: 44, bold: true, color: c.bigC, fontFace: THEME.headFontFace });
    txt(s, c.line, x + 0.35, 4.15, w - 0.7, 0.7, { fontSize: 16, color: WHITE });
    s.addShape(pres.shapes.LINE, { x: x + 0.35, y: 5.15, w: w - 0.7, h: 0, line: { color: KEY, width: 1 }, objectName: id("divider") });
    pointer(s, x + 0.35, 5.47, 0.22);
    txt(s, c.take, x + 0.7, 5.35, w - 1.05, 0.9, { fontSize: 16, bold: true });
  });
}

};

B["competitors"] = () => {
// 9. COMPETITOR ANALYSIS
{
  const s = slide("Competitor analysis", "Nobody puts beginners in a real situation where speaking out loud is the main input",
    "Flashcard apps and Duolingo train recognition: tapping and reading. AI chat partners get you speaking, but in an empty chat window with no place, no people and no stakes. Tutors and language exchanges are the real thing, but that is exactly where beginners are most scared. Lost Traveler sits in the empty corner: a real-feeling situation, speaking as the input, and mistakes that cost nothing.", sec);
  const X = 1.6, Y = 2.15, W = 10.1, H = 4.55;
  glass(s, X, Y, W, H, { fill: NAVY, shadow: false });
  s.addShape(pres.shapes.LINE, { x: X + W / 2, y: Y + 0.15, w: 0, h: H - 0.3, line: { color: KEY, width: 1.5 }, objectName: "axis-v" });
  s.addShape(pres.shapes.LINE, { x: X + 0.15, y: Y + H / 2, w: W - 0.3, h: 0, line: { color: KEY, width: 1.5 }, objectName: "axis-h" });
  txt(s, "Speak out loud", 0.3, Y + 0.05, 1.2, 0.6, { fontSize: 13, color: MUTED, align: "right", bold: true });
  txt(s, "Tap and read", 0.3, Y + H - 0.6, 1.2, 0.6, { fontSize: 13, color: MUTED, align: "right", bold: true });
  txt(s, "Drills on a screen", X, Y + H + 0.02, 3, 0.3, { fontSize: 13, color: MUTED, bold: true });
  txt(s, "Real situations", X + W - 3, Y + H + 0.02, 3, 0.3, { fontSize: 13, color: MUTED, bold: true, align: "right" });
  const dot = (px, py, d, color, label, sub, lx, ly, lw = 2.6) => {
    s.addShape(pres.shapes.OVAL, { x: X + px * W - d / 2, y: Y + (1 - py) * H - d / 2, w: d, h: d, fill: { color }, line: { color: NAVY, width: 1.5 }, objectName: id("dot") });
    txt(s, label, X + lx * W, Y + (1 - ly) * H, lw, 0.35, { fontSize: 16, bold: true, color: color === AMBER ? AMBER : WHITE });
    txt(s, sub, X + lx * W, Y + (1 - ly) * H + 0.34, lw, 0.3, { fontSize: 12, color: MUTED });
  };
  dot(0.12, 0.13, 0.32, MUTED, "Flashcard apps", "words, not speech", 0.16, 0.24);
  dot(0.27, 0.33, 0.32, MUTED, "Duolingo", "modest speaking gains", 0.31, 0.43);
  dot(0.26, 0.8, 0.32, SKY, "AI chat partners", "speaking, but no place", 0.07, 0.72);
  dot(0.86, 0.72, 0.32, SAKURA, "Tutors, exchanges", "real, but scary", 0.6, 0.68, 2.2);
  dot(0.8, 0.88, 0.55, AMBER, "Lost Traveler", "real and safe", 0.59, 0.95, 1.75);
}

};

B["gap"] = () => {
// 10. THE GAP (in Marie's words)
{
  const s = slide("The gap I chose", "Learning should feel fun: everyday situations, not a textbook to memorise",
    "I want learning to feel fun and enjoyable. I think learning through everyday situations is the least stressful approach. Even if you don't understand something at first, hearing it a few times as you play can help it stick. It's a low-pressure way to learn everyday conversation without having to memorize a textbook.", sec);
  const pts = [
    ["Fun first", "Learning should feel enjoyable", AMBER],
    ["Everyday situations", "The least stressful way in", SAKURA],
    ["Hear it again", "Not understood at first? It sticks as you play", SKY],
  ];
  pts.forEach(([t, sub, col], i) => {
    const x = 0.6 + i * 4.1, w = 3.9;
    glass(s, x, 2.2, w, 3.0, { line: i === 0 ? AMBER : KEY, lw: i === 0 ? 2 : 1 });
    badge(s, x + 0.35, 2.55, 0.7, i + 1, col, NAVY, 22);
    txt(s, t, x + 0.35, 3.5, w - 0.7, 0.55, { fontSize: 24, bold: true });
    txt(s, sub, x + 0.35, 4.1, w - 0.7, 0.8, { fontSize: 16, color: MUTED });
  });
  glass(s, 0.6, 5.5, 12.1, 1.15, { shadow: false, fill: NAVY });
  txt(s, [{ text: "“", options: { color: AMBER, bold: true, fontSize: 32 } }, { text: "A low-pressure way to learn everyday conversation, without having to memorise a textbook.", options: { italic: true } }, { text: "”", options: { color: AMBER, bold: true, fontSize: 32 } }],
    0.95, 5.5, 11.5, 1.15, { valign: "middle", fontSize: 20 });
}

};

B["concepts"] = () => {
// 11. CONCEPTS
{
  const s = slide("Three concepts, one pick", "Lost Traveler won because being lost in a city gives every word a reason to be learned",
    "After deciding on a real game, not an app, I sketched three concepts for beginners: Little Shop, a life sim; Word Garden, a spaced-repetition garden; and Lost Traveler, a 3D adventure. Real situations build real confidence, so Lost Traveler won.", sec);
  const cards = [
    ["Little Shop", "Life sim", "Run a small shop, learn the words you sell", false],
    ["Word Garden", "Spaced-repetition garden", "Words grow as you review them", false],
    ["Lost Traveler", "3D adventure", "Lost in a Tokyo-style town; talk your way through", true],
  ];
  cards.forEach(([t, kind, line, pick], i) => {
    const x = 0.6 + i * 4.1, w = 3.9;
    glass(s, x, 2.2, w, 4.45, { line: pick ? AMBER : KEY, lw: pick ? 2 : 1 });
    if (pick) s.addImage({ path: S("town.jpg"), x: x + 0.25, y: 2.45, w: w - 0.5, h: (w - 0.5) * 9 / 16, objectName: "concept-image", altText: "みなと town from the train" });
    else {
      s.addShape(pres.shapes.RECTANGLE, { x: x + 0.25, y: 2.45, w: w - 0.5, h: (w - 0.5) * 9 / 16, fill: { color: NAVY }, line: { color: KEY, width: 1, dashType: "dash" }, objectName: id("concept-blank") });
      txt(s, t.split(" ").map((p) => p[0]).join(""), x + 0.25, 2.45, w - 0.5, (w - 0.5) * 9 / 16, { align: "center", valign: "middle", fontSize: 54, bold: true, color: KEY });
    }
    txt(s, kind.toUpperCase(), x + 0.3, 4.55, w - 0.6, 0.3, { fontSize: 12, bold: true, color: pick ? AMBER : MUTED, charSpacing: 1 });
    txt(s, t, x + 0.3, 4.9, w - 0.6, 0.5, { fontSize: 22, bold: true, color: pick ? WHITE : MUTED });
    txt(s, line, x + 0.3, 5.45, w - 0.6, 0.9, { fontSize: 15, color: MUTED });
  });
  stamp(s, 11.45, 1.75, 1.15, "選んだ\nCHOSEN");
}

};

B["rules"] = () => {
// 12. RESEARCH -> RULES
{
  const s = slide("From research to game rules", "Each research finding became one rule the whole game follows",
    "Speaking is the main input: hold M and say your reply; tapping is the backup. Phrases are only taught when the next errand needs them, then used straight away. A wrong reply gets a laugh and the question again, never a red X. The map is the curriculum: café, konbini, ramen shop, station, each a district in learning order. Players choose English or Chinese as their help language and the game teaches each group differently.", sec);
  const rows = [
    ["Speaking builds the skill", "Speaking is the main input: hold M and answer"],
    ["Phrases must be used, not read", "Every phrase is needed for a real errand"],
    ["Fear blocks practice", "Soft mistakes: a laugh and a second try"],
    ["Learn what you need first", "The map is the curriculum: café → konbini → ramen"],
  ];
  txt(s, "RESEARCH FINDING", 0.6, 2.2, 4.6, 0.3, { fontSize: 13, bold: true, color: MUTED, charSpacing: 1 });
  txt(s, "GAME RULE", 5.95, 2.2, 6, 0.3, { fontSize: 13, bold: true, color: AMBER, charSpacing: 1 });
  rows.forEach(([a, b], i) => {
    const y = 2.65 + i * 1.0;
    txt(s, a, 0.6, y, 4.6, 0.8, { valign: "middle", fontSize: 17, color: MUTED });
    pointer(s, 5.3, y + 0.26, 0.3);
    glass(s, 5.95, y, 6.75, 0.8, { shadow: false });
    badge(s, 6.2, y + 0.17, 0.46, i + 1, AMBER, NAVY, 14);
    txt(s, b, 6.9, y, 5.7, 0.8, { valign: "middle", fontSize: 17, bold: true });
  });
}

};

B["timeline"] = () => {
// 13. BUILD TIMELINE
{
  const s = slide("Build timeline", "Three weeks of small, playable steps, from a toy-like slice to a real street",
    "Nov 17: research site. Nov 19: a first Day 1 slice in simple 3D, and new voices. Nov 20–22: rebuilt as a first-person Tokyo street in three.js. Nov 23: 3D characters whose mouths move with the voice. Nov 24: the UI style. Nov 28–30: sound, the title-screen train and the Day 1 story with saving. Dec 3–4: fixed 2,500 flickering surfaces, then the konbini. Dec 6: the ramen shop.", sec);
  const ev = [
    ["Nov 17", "Research site"], ["Nov 19", "First slice + voices"], ["Nov 20–22", "First-person street"], ["Nov 23", "3D people who talk"],
    ["Nov 24", "UI style"], ["Nov 28–30", "Sound, train, story"], ["Dec 3–4", "Konbini"], ["Dec 6", "Ramen shop"],
  ];
  const x0 = 1.5, x1 = 11.83, y = 4.35, step = (x1 - x0) / (ev.length - 1);
  s.addShape(pres.shapes.LINE, { x: x0, y, w: x1 - x0, h: 0, line: { color: KEY, width: 2 }, objectName: "timeline" });
  ev.forEach(([d, t], i) => {
    const cx = x0 + i * step, up = i % 2 === 0;
    badge(s, cx - 0.22, y - 0.22, 0.44, "", i === ev.length - 1 ? AMBER : WHITE);
    const bw = 1.75, by = up ? y - 1.75 : y + 0.5;
    glass(s, cx - bw / 2, by, bw, 1.25, { shadow: false });
    txt(s, d, cx - bw / 2, by + 0.15, bw, 0.35, { align: "center", fontSize: 14, bold: true, color: AMBER });
    txt(s, t, cx - bw / 2 + 0.1, by + 0.5, bw - 0.2, 0.65, { align: "center", fontSize: 14 });
  });
}

};

B["iterations"] = () => {
// 14. ITERATIONS
{
  const s = slide("Three things I changed my mind about", "Each first try failed a real test, so I kept going until it didn't",
    "Voices: the built-in computer voice sounded robotic, ElevenLabs was an English voice reading Japanese, so I moved to Inworld with native Japanese voices, one per character. 3D look: the simple 3D looked like a toy; I tried a toon look in Unity, then stayed in the browser and built a detailed first-person street. UI: v1 navy glass, v2 travel paper clashed with the 3D scene, v3 went back to navy glass dressed with details from the street's own signs.", sec);
  const rows = [
    ["Voices", ["Built-in voice", "robotic"], ["ElevenLabs", "English voice reading Japanese"], ["Inworld", "native Japanese voices"]],
    ["3D look", ["Simple 3D", "looked like a toy"], ["Unity toon", "left the browser"], ["three.js street", "first-person, detailed"]],
    ["UI", ["v1 navy glass", "a good start"], ["v2 travel paper", "clashed with the 3D"], ["v3 glass + signs", "matches the street"]],
  ];
  rows.forEach(([label, a, b, c], r) => {
    const y = 2.25 + r * 1.5;
    txt(s, label, 0.6, y, 1.6, 1.15, { valign: "middle", fontSize: 18, bold: true, color: AMBER });
    [a, b, c].forEach(([t, sub], i) => {
      const x = 2.3 + i * 3.55, w = 3.05, last = i === 2;
      glass(s, x, y, w, 1.15, { shadow: false, fill: last ? GLASS : NAVY, line: last ? AMBER : KEY, lw: last ? 2 : 1 });
      txt(s, t, x + 0.25, y + 0.17, w - 0.5, 0.4, { fontSize: 17, bold: true, color: last ? WHITE : MUTED });
      txt(s, sub, x + 0.25, y + 0.6, w - 0.5, 0.4, { fontSize: 13, color: MUTED });
      if (i < 2) pointer(s, x + w + 0.13, y + 0.44, 0.26);
    });
  });
}

};

B["day1"] = () => {
// 15. DAY 1 OVERVIEW
{
  const s = slide("Demo: Day 1, start to finish", "Arrive by train, find the school, order coffee, eat ramen and write your diary, all in Japanese",
    "The full Day 1 run is about nine minutes (documentation/day1-mission/day1-mission.mp4). The next slides show one short clip of each place.", sec);
  const shots = [
    ["day1-mission_stills_04-platform.jpg", "1  Arrive at みなと"], ["day1-mission_stills_07-lesson-1.jpg", "2  First lesson"], ["day1-mission_stills_11-cafe.jpg", "3  Café"],
    ["day1-mission_stills_16-ramen.jpg", "4  Ramen dinner"], ["day1-mission_stills_19-diary-filled.jpg", "5  Diary"], ["day1-mission_stills_20-day2.jpg", "6  Wake up: Day 2"],
  ];
  const w = 3.9, h = w * 9 / 16, gx = 0.2, gy = 0.3;
  shots.forEach(([f, label], i) => {
    const x = 0.6 + (i % 3) * (w + gx), y = 2.1 + Math.floor(i / 3) * (h + gy);
    s.addImage({ path: S(f), x, y, w, h, rounding: false, objectName: id("still"), altText: label });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.15, y: y + h - 0.55, w: 2.4, h: 0.4, rectRadius: 0.2, fill: { color: NAVY, transparency: 20 }, line: { color: KEY, width: 1 }, objectName: id("still-tag") });
    txt(s, label, x + 0.3, y + h - 0.55, 2.2, 0.4, { valign: "middle", fontSize: 13, bold: true });
  });
}

};

B["videos"] = () => {
// 16–25. VIDEO SLIDES
const demos = [
  ["01-new-game", "Arrival: the train and the passport", "The game opens on a moving train; you arrive, name yourself and get a stamped passport", "まもなく、\nみなと", "Arriving at Minato", "0:41", "new-game",
    "The title screen is a train ride past the sea, the countryside and Mt. Fuji. The announcement is voiced in Japanese, then English. Your passport writes your name in katakana by itself, then a short tour shows the controls."],
  ["02-ask-way", "Asking the way", "The first real conversation: ask the station staff, by tapping a reply or saying it", "日本語学校は\nどこですか？", "Where is the language school?", "0:57", "day1-mission",
    "Down the stairs, through the ticket gates, to the office window. You ask すみません、日本語学校は どこですか？ and she gives you the way."],
  ["03-lesson", "The first lesson", "Class teaches exactly what the next errand needs, then sends you out to use it", "コーヒーを ください", "A coffee, please", "0:47", "day1-mission",
    "Four blackboard steps: 〜をください, drink words, hot or iced and for here or to go, then your turn. Confident players can skip it."],
  ["04-cafe-order", "Ordering at the café", "The lesson is used straight away: order, choose hot or iced, and pay from your wallet", "ホットで、\n店内で", "Hot, for here", "0:55", "cafe-order",
    "Every order earns a phrase stamp. The wallet goes from 2,000 to 1,700 yen, the barista makes the coffee at the machine, and you can drink it at a table."],
  ["05-cafe-customers", "Mistakes are safe", "A wrong reply gets a laugh and a second try, never a red X", "はい、\nはじめてです", "Yes, it's my first time", "0:46", "cafe-customers",
    "I pick a wrong reply on purpose: ごちそうさまでした before ordering anything. Kenta laughs, says you haven't drunk anything yet, and asks again. This is the soft-mistake rule from the research."],
  ["06-konbini", "Listening for the price", "The konbini clerk says the price in kana only, so you have to hear the number", "２２０円", "Pick the price you heard", "0:49", "konbini",
    "You ask for a hot snack; he fetches it with tongs, asks about the point card and the bag, then says the price only out loud. You pick the ticket with the number you heard."],
  ["07-ramen", "Buying a ramen ticket", "A guide card walks first-timers through the ticket machine and ticks itself off", "いただきます", "Let's eat", "0:58", "ramen",
    "Put in a 1000 yen note, buy shoyu ramen, don't forget your change; the button blinks until you take it. The cook reads the order back, serves it, and you eat with chopsticks."],
  ["08-room", "Writing the diary", "Day 1 ends at your desk: fill in the diary with the words you used today", "おやすみなさい", "Good night", "0:31", "room",
    "The diary blanks review the day's words. Then おやすみなさい, and you wake up on Day 2."],
  ["09-settings", "Help you can turn down", "English or 中文, romaji, furigana and translation timing can each be turned down as you improve", "翻訳・ふりがな・\nローマ字", "Translation, readings, romaji", "0:41", "settings",
    "The same sign and conversation, with help removed step by step: no translation, no romaji, no furigana. Chinese speakers get Chinese help and no romaji. Translation can wait until after the voice, or only show while Tab is held."],
  ["10-vending", "Small everyday moments", "Point at a drink to hear its name, buy one, and watch the wallet change", "あたたか〜い", "Hot drinks", "0:26", "vending",
    "Every small object in the street teaches something. The little screen reads the drink's name, romaji, English and price."],
];
demos.forEach(([f, title, sum, jp, en, len, folder, notes]) => {
  const s = slide(title, sum, notes, sec);
  const vx = 0.6, vy = 2.05, vw = 8.4, vh = vw * 9 / 16;
  s.addShape(pres.shapes.RECTANGLE, { x: vx - 0.04, y: vy - 0.04, w: vw + 0.08, h: vh + 0.08, fill: { color: KEY }, line: { color: KEY, width: 0 }, objectName: id("video-frame") });
  s.addMedia({ type: "video", path: M(f + ".mp4"), cover: b64(M(f + ".png")), x: vx, y: vy, w: vw, h: vh, objectName: id("video") });
  const cx = 9.35, cw = 3.35;
  glass(s, cx, vy, cw, vh);
  txt(s, "KEY PHRASE", cx + 0.3, vy + 0.35, cw - 0.6, 0.3, { fontSize: 12, bold: true, color: AMBER, charSpacing: 2 });
  txt(s, jp, cx + 0.3, vy + 0.8, cw - 0.6, 1.5, { fontSize: Math.max(...jp.split("\n").map((l) => l.length)) > 7 ? 22 : 26, bold: true });
  txt(s, en, cx + 0.3, vy + 2.3, cw - 0.6, 0.7, { fontSize: 15, color: MUTED });
  s.addShape(pres.shapes.LINE, { x: cx + 0.3, y: vy + 3.6, w: cw - 0.6, h: 0, line: { color: KEY, width: 1 }, objectName: id("divider") });
  pointer(s, cx + 0.3, vy + 3.86, 0.22);
  txt(s, `Clip ${len}`, cx + 0.65, vy + 3.77, cw - 0.95, 0.35, { fontSize: 14, bold: true });
  txt(s, `Full video: documentation/${folder}`, cx + 0.3, vy + 4.12, cw - 0.6, 0.45, { fontSize: 10, color: MUTED });
});

};

B["next"] = () => {
// 26. NEXT
{
  const s = slide("What's next", "Playtest Day 1 with real beginners, then grow the city one district at a time",
    "Playtest with three to five people, ideally one English speaker and one Chinese speaker, both new to Japanese. Watch without helping. Then Day 2, the subway hub with transfers and exit numbers, the park for small talk, and the airport as the final exam that uses everything.", sec);
  const items = [["Playtest", "3–5 beginners, English and 中文"], ["Day 2", "The story continues"], ["Subway, park", "Directions and small talk"], ["Airport", "The final exam"]];
  const x0 = 0.6, w = 2.85, g = 0.233;
  items.forEach(([t, sub], i) => {
    const x = x0 + i * (w + g);
    glass(s, x, 2.4, w, 3.4, { line: i === 0 ? AMBER : KEY, lw: i === 0 ? 2 : 1 });
    badge(s, x + 0.35, 2.75, 0.75, i + 1, i === 0 ? AMBER : WHITE, NAVY, 22);
    txt(s, t, x + 0.35, 3.85, w - 0.7, 0.5, { fontSize: 22, bold: true });
    txt(s, sub, x + 0.35, 4.45, w - 0.7, 0.9, { fontSize: 15, color: MUTED });
    if (i < 3) pointer(s, x + w + 0.02, 3.95, 0.2);
  });
}

};
B["first"] = () => {
// THE FIRST VERSION (Nov 19): two picture frames for Marie's screenshots
  const s = pres.addSlide({ masterName: "TwoPictures", sectionTitle: sec });
  s.addText("Where it started", { placeholder: "title" });
  s.addText("Nov 19: the first version, simple 3D in one HTML file", { placeholder: "body" });
  txt(s, "The start card: pick English or 中文, type your name", 0.6, 5.85, 5.85, 0.5, { fontSize: 15, color: MUTED });
  txt(s, "Tanaka-sensei waves near the bench at みなと駅", 6.85, 5.85, 5.85, 0.5, { fontSize: 15, color: MUTED });
  s.addNotes("This is what the first version looked like on Nov 19: simple 3D shapes, one street in a single HTML file. You woke up on a bench outside Minato Station with no phone and no wallet, chose English or Chinese as your help language, typed your name, and Tanaka-sensei waved you over. The basic idea, talking your way through everyday situations, was already there; everything after this was making the place feel real.");
};

// ---------- slide order (matches the web deck) ----------
const ORDER = [
  ["Talk", ["cover", "workflow", "problem", "cases", "gap", "timeline", "reel", "choice", "system", "saw", "voices", "limit", "useful", "thanks"]],
  ["Appendix: from research to game rules", ["rules"]],
  ["Appendix: build", ["iterations"]],
  ["Appendix: Day 1, place by place", ["day1", "videos"]],
];
let sec;
for (const [title, ids] of ORDER) { sec = addSection(title); ids.forEach((k) => B[k]()); }
const REEL_SLIDE = ORDER.flatMap(([, ids]) => ids).indexOf("reel") + 1;
const THANKS_SLIDE = ORDER.flatMap(([, ids]) => ids).indexOf("thanks") + 1;

// Make chosen slide videos start by themselves when their slide opens (optionally looping).
async function autoplayVideos(file, list) {
  const JSZip = require("jszip");
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  // pptxgenjs repeats shape ids (e.g. the slide number); give every shape on every slide a unique id
  for (const f of Object.keys(zip.files).filter((k) => /^ppt\/slides\/slide\d+\.xml$/.test(k))) {
    let k = 1;
    const x = (await zip.file(f).async("string")).replace(/<p:cNvPr id="\d+"/g, () => `<p:cNvPr id="${k++}"`);
    zip.file(f, x);
  }
  // the TwoPictures layout's frames (idx 103/104) must be picture placeholders so PowerPoint shows the "insert picture" icon
  for (const f of Object.keys(zip.files).filter((k) => /^ppt\/(slides\/slide|slideLayouts\/slideLayout)\d+\.xml$/.test(k))) {
    const x = await zip.file(f).async("string");
    const y = x.replace(/<p:ph(\s+)idx="(103|104)"/g, '<p:ph$1idx="$2" type="pic"');
    if (y !== x) zip.file(f, y);
  }
  for (const { slide, dur, loop, mute } of list) {
    const name = `ppt/slides/slide${slide}.xml`;
    let xml = await zip.file(name).async("string");
    const m = xml.match(/<p:pic>\s*<p:nvPicPr>\s*<p:cNvPr id="(\d+)"[^>]*>[\s\S]*?<a:videoFile/);
    if (!m) throw new Error(`video not found on slide ${slide}`);
    const spid = m[1];
    const timing = `<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>` +
      `<p:par><p:cTn id="2" fill="hold"><p:stCondLst><p:cond delay="indefinite"/><p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond></p:stCondLst><p:childTnLst>` +
      `<p:par><p:cTn id="3" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>` +
      `<p:par><p:cTn id="4" presetID="1" presetClass="mediacall" presetSubtype="0" fill="hold" nodeType="afterEffect"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>` +
      `<p:cmd type="call" cmd="playFrom(0.0)"><p:cBhvr><p:cTn id="5" dur="${dur}" fill="hold"/><p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl></p:cBhvr></p:cmd>` +
      `</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>` +
      `<p:video><p:cMediaNode vol="${mute ? 0 : 80000}"${mute ? ' mute="1"' : ""}><p:cTn id="6"${loop ? ' repeatCount="indefinite"' : ""} fill="hold" display="0"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl></p:cMediaNode></p:video>` +
      `</p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>`;
    xml = xml.replace(/<p:timing>[\s\S]*?<\/p:timing>/, "");
    xml = xml.includes("</p:clrMapOvr>") ? xml.replace("</p:clrMapOvr>", "</p:clrMapOvr>" + timing) : xml.replace("</p:sld>", timing + "</p:sld>");
    zip.file(name, xml);
  }
  for (const k of Object.keys(zip.files)) if (zip.files[k].dir) delete zip.files[k]; // folder entries upset cloud viewers
  fs.writeFileSync(file, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE", createFolders: false }));
}

(async () => {
  const out = path.join(__dirname, "Lost-Traveler-Final.pptx");
  await pres.writeFile({ fileName: out });
  await applyTheme(out, THEME);
  await autoplayVideos(out, [{ slide: 1, dur: 113600, loop: true }, { slide: REEL_SLIDE, dur: 535700, loop: false }, { slide: THANKS_SLIDE, dur: 132000, loop: true, mute: true }]);
  console.log("wrote", out);
})();

// A new game, from the very first screen: a brand-new player (no name, no save, tour never seen).
// Title screen on the train → はじめる → the announcement and the train braking into みなと → the passport (type your name,
// the entry stamp) → the school's note → the tour guide's 9 tips, each one lit up → stand up and step off onto the platform.
import fs from 'fs';
import { open, sleep, walkTo, pos } from './lib.mjs';
const OUT = process.argv[2] || 'out-newgame'; fs.mkdirSync(`${OUT}/stills`, { recursive: true });
const URL = 'http://localhost:8000/firstperson/?debug';
const NAME = process.env.NAME || 'Marie';
const EXPOSE = `window.__G = { TITLE, TRAIN, passportEl, noteEl, get tourI() { return tourI; }, TOUR_STEPS, get seated() { return seated; },
  get goalStep() { return goalStep; }, goalAt: () => { const t = GOAL_STEPS[goalStep].at && GOAL_STEPS[goalStep].at(); return t ? { x: t.x, y: t.y || 0, z: t.z } : null; }, get playerName() { return playerName; }, voiceSpeaking, VIA: typeof VIA !== 'undefined' ? VIA : null };`;
const { b, ctx, p, tVideo, errors, finish } = await open(URL, OUT, { expose: EXPOSE, fresh: true });
const chapters = [], checks = [], log = [], stills = [];
const now = () => +((Date.now() - tVideo) / 1000).toFixed(2);
const chapter = (en, jp) => { chapters.push({ t: now(), en, jp }); console.log(now(), '§', en); };
const check = (name, ok, detail = '') => { checks.push({ name, pass: !!ok, detail: String(detail).slice(0, 200), t: now() }); console.log(ok ? 'PASS' : 'FAIL', name, String(detail).slice(0, 120)); };
// stills: only the moment is noted here; they are cut from the edited video afterwards (stills.py). A screenshot during the
// take stalls Chrome's rendering for ~0.5 s, which showed as a freeze in the video.
let shotN = 0; const still = async n => { const f = `${String(++shotN).padStart(2, '0')}-${n}`; stills.push({ n: f, t: now() }); };
const cursor = on => p.evaluate(v => { window.__hideCursor = !v; }, on);
const face = (x, z, y = null, dur = 1) => p.evaluate(a => __faceTo(...a), [x, z, y, dur]);
const isOn = sel => p.evaluate(s => { const e = document.querySelector(s); return !!e && e.classList.contains('on'); }, sel);
async function waitFor(fn, ms = 30000, every = 200) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await p.evaluate(fn)) return true; await sleep(every); } return false; }
// glide the visible cursor onto a button, then click it
async function clickEl(sel) {
  const l = p.locator(sel).first(); const r = await l.boundingBox(); if (!r) return false;
  await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 25 }); await sleep(450); await l.click(); return true;
}

await p.waitForFunction(() => window.__G && __G.TITLE.menuMesh && window.player && !document.getElementById('loading'), null, { timeout: 180000 });
await p.mouse.move(1000, 640); await cursor(false);
check('Fresh player: no name, no save, the menu is 設定 · はじめる', await p.evaluate(() => !__G.playerName.kana && __G.TITLE.ids.join() === 'set,go'), await p.evaluate(() => __G.TITLE.ids.join()));
await p.evaluate(() => __REC.start()); await sleep(1500); await p.evaluate(() => __REC.clap()); await sleep(1200);

// ---- 1 · the title screen: riding the train
const tStart = now();
chapter('A new game · the title screen: riding the train toward みなと', 'タイトル');
await sleep(7000); await still('title');
chapter('Pick on the seat back: A / D, then Enter on はじめる (START)', 'はじめる');
await p.keyboard.press('a'); await sleep(1300); await p.keyboard.press('d'); await sleep(1300); await still('title-start');
await p.keyboard.press('Enter');
check('はじめる pressed: the train speeds up, then brakes', await p.evaluate(() => __G.TITLE.go));

// ---- 2 · the announcement, braking into 1番線
await sleep(2500);
chapter('The announcement: まもなく、みなと… (JA, then EN)', 'まもなく、みなと');
await waitFor(() => !!document.querySelector('.toast.on, #toast.on'), 10000); await sleep(1500); await still('announcement');
const stopped = await waitFor(() => __G.TRAIN.state === 'dwell' && !__G.TITLE.on, 60000);
check('The train stops at みなと 1番線 and the title hands over', stopped, await p.evaluate(() => __G.TRAIN.state));

// ---- 3 · the passport
const ppUp = await waitFor(() => __G.passportEl.classList.contains('on'), 8000);
chapter('The passport: write your name', 'パスポート・なまえ');
check('The passport comes up after the doors open', ppUp);
await sleep(2500); await still('passport-empty');
await cursor(true);
await clickEl('#ppRo'); await sleep(500);
await p.keyboard.type(NAME, { delay: 260 }); await sleep(1200);
const kana = await p.inputValue('#ppKana');
check(`Typed ${NAME}: カタカナ filled in by itself`, kana.length > 0, kana); await still('passport-name');
await sleep(1500);
if (process.env.SAY) {   // the passport's 🔊 sentence: needs the live voice service (api.inworld.ai); SAY=1 to include it
chapter('Tap the sentence to hear it: はじめまして。…です。', 'はじめまして');
  const vBefore = await p.evaluate(() => __REC.events.filter(e => e.what === 'voice-playing').length);
  await clickEl('#passport .say');
  const spoke = await waitFor(() => __G.voiceSpeaking(), 6000, 100);
  await waitFor(() => !__G.voiceSpeaking(), 15000); await sleep(1200);
  check('The helper voice reads your introduction', spoke && (await p.evaluate(() => __REC.events.filter(e => e.what === 'voice-playing').length)) > vBefore);
}
chapter('Stamp it: the entry stamp comes down', '入国スタンプ');
await clickEl('#passport .go'); await sleep(900); await still('passport-stamp');
await waitFor(() => !__G.passportEl.classList.contains('on'), 6000);
check('Name saved', await p.evaluate(() => !!__G.playerName.kana), await p.evaluate(() => JSON.stringify(__G.playerName)));

// ---- 4 · the school's note
const noteUp = await waitFor(() => __G.noteEl.classList.contains('on'), 6000);
chapter('A note from the school slips out: check in at the school', '学校からのメモ');
check('The school note opens after the passport', noteUp);
await sleep(5500); await still('school-note');
await clickEl('#schoolNote .go'); await sleep(800);

// ---- 5 · the tour guide
const tourUp = await waitFor(() => __G.tourI === 0, 6000);
check('The tour guide starts after the note', tourUp);
const steps = await p.evaluate(() => __G.TOUR_STEPS.map(s => ({ at: s.at, title: s.title.replace(/<rt>.*?<\/rt>|<[^>]+>/g, ''), h: s.en.h })));
const read = [5200, 7500, 5500, 6000, 5000, 6000, 6000, 6500, 6500];
for (let i = 0; i < steps.length; i++) {
  const s = steps[i];
  chapter(`Tour guide ${i + 1}/${steps.length}: ${s.h}`, s.title);
  const st = await p.evaluate(() => ({ i: __G.tourI, h: document.querySelector('#tour h3').textContent, lit: !document.querySelector('#tour .hole').classList.contains('none') }));
  check(`Tour step ${i + 1}: "${s.h}"${s.at ? ' lights up ' + s.at : ''}`, st.i === i && st.h === s.h && st.lit === !!s.at, JSON.stringify(st));
  await sleep(read[i] || 5500); await still(`tour-${i + 1}`);
  await clickEl('#tour .go'); await sleep(700);
}
check('Tour finished and remembered', await p.evaluate(() => __G.tourI === -1 && localStorage.getItem('tourDone') === '1'));
await cursor(false);

// ---- 6 · off the train
chapter('First mission: stand up and step off onto the platform', 'もくひょう');
await sleep(1500);
const seat = await pos(p); log.push({ seatedAt: seat, seated: await p.evaluate(() => !!__G.seated), via: await p.evaluate(() => __G.VIA && __G.VIA.z) });
const viaZ = log[log.length - 1].via ?? seat.z;
const d1 = await walkTo(p, 29.2, viaZ + .35, { near: .4 });            // stand up, along the aisle to the open door by the 駅名標
check('Moving stands you up', !(await p.evaluate(() => !!__G.seated)));
log.push({ aisle: await pos(p), left: d1 });
const d2 = await walkTo(p, 29.2, viaZ - 3.0, { near: .4 });            // out of the door onto 1番線 (the platform is on the -z side)
log.push({ platform: await pos(p), left: d2 });
check('Stepped off onto the platform', d2 < .8, JSON.stringify(await pos(p)));
await sleep(800); await still('platform');
chapter('The arrow points the way to the station office (窓口)', 'まどぐち');
const g = await p.evaluate(() => __G.goalAt()); log.push({ goal: g, step: await p.evaluate(() => __G.goalStep) });
if (g) await face(g.x, g.z, null, 2.2);
await sleep(4500); await still('arrow');
chapter('End', '');
log.push({ clapWall: await p.evaluate(() => __REC.clapWall) });
const audio = await p.evaluate(() => __REC.stop());
fs.writeFileSync(`${OUT}/audio.webm`, Buffer.from(audio, 'base64'));
const capInfo = await finish(); log.push({ capture: capInfo }); console.log('capture', capInfo);
await ctx.close(); await b.close();
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify({ scene: 'new-game', url: URL, recorded: new Date().toISOString(), tStart, chapters, checks, stills, log, consoleErrors: errors }, null, 2));
console.log('done', checks.filter(c => !c.pass).length, 'failed;', errors.length, 'console errors');

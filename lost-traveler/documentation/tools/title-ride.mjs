// The title screen left alone: nothing pressed, the mouse never moved. The train rides its loop (3696): out of the 岬トンネル,
// along the coast past the five countryside scenes (2586), through みなと without stopping, into the tunnel past the station,
// and round to the first view again. One full loop and a little more, chapter labels at each scene (by the camera's x).
import fs from 'fs';
import { open, sleep } from './lib.mjs';
const OUT = process.argv[2] || 'out-title-ride'; fs.mkdirSync(`${OUT}/stills`, { recursive: true });
const URL = 'http://localhost:8000/firstperson/?debug';
const EXPOSE = `window.__G = { TITLE, TRAIN, STA, cam: () => { const v = new THREE.Vector3(); camera.getWorldPosition(v); return v.x; } };`;
const { b, ctx, p, tVideo, errors, finish } = await open(URL, OUT, { expose: EXPOSE, fresh: true });
const chapters = [], checks = [], log = [], stills = [];
const now = () => +((Date.now() - tVideo) / 1000).toFixed(2);
const chapter = (en, jp) => { chapters.push({ t: now(), en, jp }); console.log(now(), '§', en); };
const check = (name, ok, detail = '') => { checks.push({ name, pass: !!ok, detail: String(detail).slice(0, 200), t: now() }); console.log(ok ? 'PASS' : 'FAIL', name, String(detail).slice(0, 120)); };
// stills: only the moment is noted here; they are cut from the edited video afterwards (stills.py). A screenshot during the
// take stalls Chrome's rendering for ~0.5 s, which showed as a freeze in the video.
let shotN = 0; const still = async n => { const f = `${String(++shotN).padStart(2, '0')}-${n}`; stills.push({ n: f, t: now() }); };
const state = () => p.evaluate(() => ({ x: __G.cam(), title: __G.TITLE.on, go: __G.TITLE.go, sel: __G.TITLE.sel, v: __G.TRAIN.v }));

await p.evaluate(() => { window.__hideCursor = true; });   // no cursor on screen: the mouse is never touched
await p.waitForFunction(() => window.__G && __G.TITLE.menuMesh && window.player && !document.getElementById('loading'), null, { timeout: 180000 });
const sta = await p.evaluate(() => ({ px0: __G.STA.px0, px1: __G.STA.px1, x0: __G.TITLE.x0, x1: __G.TITLE.x1, west: __G.TITLE.tun.west }));
log.push({ sta });
await p.evaluate(() => __REC.start()); await sleep(1500); await p.evaluate(() => __REC.clap()); await sleep(1200);

// the scenes along the line, by the camera's x (east is +x; 2586 / 210 / 3696)
const SCENES = [
  [sta.west, 'Out of the 岬トンネル: the old town, wooden houses, a bathhouse chimney', '岬トンネル・古い町'],
  [-1140, 'The cherry river: cherry trees, a red footbridge, the sea', '桜の川'],
  [-960, 'The shrine: a red torii, a cedar hill', '神社'],
  [-770, 'Rice paddies, a farmhouse, a scarecrow', '田んぼ'],
  [-520, 'The coast road: black pines, the seawall, the bay', '海辺の道'],
  [-310, 'Onto the town viaduct', 'みなと町'],
  [sta.px0 ?? -40, 'Through みなと station without stopping', 'みなと駅'],
  [238, 'Into the tunnel past the station, round to the start', 'トンネル'],
];
// pre-roll (cut from the video): wait until the camera is a few seconds inside the 岬トンネル, before it comes out
for (let i = 0; i < 1500; i++) { const x = await p.evaluate(() => __G.cam()); if (x > sta.west - 60 && x < sta.west - 30) break; await sleep(100); }
const tStart = now();
const s0 = await state(); log.push({ start: s0 });
chapter('The title screen, left alone: nobody presses anything', 'タイトル');
let next = 0;   // the take starts in the tunnel: every scene comes in order
let lastX = s0.x, wrapped = 0, t0 = Date.now(), loopDone = false, endAt = 0;
while (Date.now() - t0 < 200000) {
  const s = await state();
  if (s.x < lastX - 200) { wrapped++; log.push({ wrap: wrapped, at: now(), from: lastX, to: s.x }); next = SCENES.length; }   // the loop is done: no new labels
  if (next >= 0 && next < SCENES.length && s.x >= SCENES[next][0]) {
    const [, en, jp] = SCENES[next]; chapter(en, jp); setTimeout(() => still(jp).catch(() => {}), 2500); next++;
  }
  // one full loop: through the tunnel past the station, round, and out of the 岬トンネル again into the old town
  if (!loopDone && wrapped >= 1 && s.x >= sta.west + 40) { loopDone = true; endAt = Date.now() + 1500; log.push({ loopAt: now() }); }
  if (loopDone && Date.now() > endAt) break;
  lastX = s.x; await sleep(100);
}
const s1 = await state();
check('A full loop with nothing pressed', loopDone, JSON.stringify(log.filter(l => l.wrap || l.loopAt)));
check('Still on the title: no START, nothing selected by accident', s1.title && !s1.go && s1.sel === s0.sel, JSON.stringify(s1));
await still('round-again');
chapter('End', '');
log.push({ clapWall: await p.evaluate(() => __REC.clapWall) });
const audio = await p.evaluate(() => __REC.stop());
fs.writeFileSync(`${OUT}/audio.webm`, Buffer.from(audio, 'base64'));
const capInfo = await finish(); log.push({ capture: capInfo }); console.log('capture', capInfo);
await ctx.close(); await b.close();
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify({ scene: 'title-ride', url: URL, recorded: new Date().toISOString(), tStart, chapters, checks, stills, log, consoleErrors: errors }, null, 2));
console.log('done', checks.filter(c => !c.pass).length, 'failed;', errors.length, 'console errors');

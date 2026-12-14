// Room 201 at さくら荘: every interaction in one take. 夜: door, lights, shopping onto the table / into the fridge (P),
// kitchen tap, kettle and tea, TV and sofa, bathroom (toilet, bath), bedroom (bed, desk → にっき), おやすみなさい → 朝 (Day 2).
import fs from 'fs';
import { open, sleep, walkTo, pos, runTalk } from './lib.mjs';
const OUT = process.argv[2] || 'out-room'; fs.mkdirSync(OUT, { recursive: true });
const URL = 'http://localhost:8000/firstperson/?debug&title=0&t=yoru';
const EXPOSE = `window.__G = { get talking() { return talking; }, get holding() { return holding; }, get yen() { return yen; }, get seated() { return seated; }, voiceSpeaking,
  kbAim, kbItemBox, KBC, KB, KONBINI, ROOM201, HOME, get goalStep() { return goalStep; }, goalAt, goalReach, get gameDay() { return typeof gameDay !== 'undefined' ? gameDay : null; },
  knav: navGrid({ x0: -16.3, x1: -3.75, z0: -24.3, z1: -5.7, cell: .12, r: .3 }) };`;
const { b, ctx, p, tVideo, errors, finish } = await open(URL, OUT, { expose: EXPOSE });
const chapters = [], checks = [], log = [];
const now = () => +((Date.now() - tVideo) / 1000).toFixed(2);
const chapter = (en, jp) => { chapters.push({ t: now(), en, jp }); console.log(now(), '§', en); };
const check = (name, ok, detail = '') => { checks.push({ name, pass: !!ok, detail: String(detail).slice(0, 200), t: now() }); console.log(ok ? 'PASS' : 'FAIL', name, String(detail).slice(0, 120)); };
let shotN = 0; const still = async n => p.screenshot({ path: `${OUT}/${String(++shotN).padStart(2, '0')}-${n}.png` });
const txt = `const T = el => { if (!el) return ''; const c = el.cloneNode(true); c.querySelectorAll('rt').forEach(r => r.remove()); return c.textContent.replace(/\\s+/g, ' ').trim(); };`;
const shown = id => p.evaluate(`(() => { ${txt} const s = document.getElementById('${id}'); if (!s) return ''; const r = s.getBoundingClientRect(), cs = getComputedStyle(s); return r.width > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > .1 ? T(s) : ''; })()`);
const prompt = () => shown('seat'), pPrompt = () => shown('homeP');
const toastTxt = () => p.evaluate(`(() => { ${txt} return [...document.querySelectorAll('.toast,#toast')].map(T).join(' '); })()`);
const face = (x, z, y = null, dur = 1) => p.evaluate(a => __faceTo(...a), [x, z, y, dur]);
const look = (yaw, pitch, dur = 1) => p.evaluate(a => __look(...a), [yaw, pitch, dur]);
const cursor = on => p.evaluate(v => { window.__hideCursor = !v; }, on);
const hands = () => p.evaluate(() => ({ hands: __G.KBC.hands.length, basket: __G.KBC.basket ? __G.KBC.basket.length : null }));
const aimName = () => p.evaluate(() => { const a = __G.kbAim(); return a ? (a.hidden ? '(empty spot) ' : '') + a.name : ''; });
const tp = (x, z, fy) => p.evaluate(([x, z, fy]) => { player.pos.x = x; player.pos.z = z; if (fy != null) player.fy = fy; }, [x, z, fy]);
async function route(pts, near = .25) { for (let i = 0; i < pts.length; i++) { const d = await walkTo(p, pts[i][0], pts[i][1], { near: i === pts.length - 1 ? near : .35 }); log.push({ walk: pts[i], left: +d.toFixed(2), at: await pos(p) }); } }
// E on the thing the prompt names: try a few facings until the prompt matches, then press
async function useE(re, aims, label) {
  let pr = await prompt();
  for (const a of aims) { if (re.test(pr)) break; await face(a[0], a[1], a[2] ?? null, .5); await sleep(350); pr = await prompt(); }
  const ok = re.test(pr); check(`${label}: prompt ${re}`, ok, pr);
  if (ok) { await sleep(400); await p.keyboard.press('e'); }
  return ok;
}
async function waitFree(ms = 15000) { const t0 = Date.now(); await sleep(300); while (Date.now() - t0 < ms) { if (await p.evaluate(() => !document.body.classList.contains('anim') && !window.__busy)) { const pr = await prompt(); if (pr || Date.now() - t0 > 2500) return; } await sleep(200); } }

await p.waitForFunction(() => window.__G && __G.KONBINI.fx && __G.KB.items.length && __G.ROOM201.FY && __G.ROOM201.doors.length >= 5 && window.player && !document.getElementById('loading'), null, { timeout: 180000 });
await p.mouse.move(900, 600); await cursor(false);
await p.evaluate(() => __REC.start()); await sleep(1200); await p.evaluate(() => __REC.clap()); await sleep(1000);

// ---- prepared before the first chapter (cut from the edit): buy an onigiri and a cup noodle at the konbini, for real,
// and move the day's mission to its last step (write the diary), the way it stands after dinner on Day 1
const SP = await p.evaluate(async () => {
  const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const out = {};
  async function find(key, pred, dists = [.75, .95, 1.15, 1.35]) {
    for (const it of __G.KB.items.filter(it => pred(String(it.name)) && !it.hidden).slice(0, 40)) {
      const bx = __G.kbItemBox(it), c = { x: (bx.min.x + bx.max.x) / 2, y: (bx.min.y + bx.max.y) / 2, z: (bx.min.z + bx.max.z) / 2 };
      for (const d of dists) for (let a = 0; a < 8; a++) {
        const ang = a * Math.PI / 4, x = c.x + Math.sin(ang) * d, z = c.z + Math.cos(ang) * d;
        if (!__G.knav.free(x, z)) continue;
        player.pos.x = x; player.pos.z = z; player.yaw = Math.atan2(-(c.x - x), -(c.z - z)); player.pitch = Math.atan2(c.y - 1.62, d); await frame();
        const t = __G.kbAim(); if (t && pred(String(t.name)) && !t.hidden) { out[key] = { x, z, yaw: player.yaw, pitch: player.pitch }; return; }
      }
    }
  }
  await find('onigiri', n => /^(うめ|こんぶ|ツナマヨ|めんたいこ|しゃけ|さけ)/.test(n));
  await find('noodle', n => /カップめん/.test(n));
  return out;
});
for (const k of ['onigiri', 'noodle']) { const s = SP[k]; await tp(s.x, s.z); await look(s.yaw, s.pitch, .1); await sleep(500); await p.keyboard.press('e'); await sleep(1200); }
log.push({ prepHands: await hands() });
await tp(-9.95, -20.35); await look(0, -.05, .1); await sleep(800);
await p.keyboard.press('e'); await sleep(600);
await runTalk(p, s => {
  if (s.choices && s.choices.some(t => /お会計/.test(t))) return s.choices.findIndex(t => /お会計/.test(t));
  if (s.id === 'kup') return s.choices.findIndex(t => /大丈夫/.test(t));
  if (s.id === 'kbag' || /^kt\d/.test(s.id)) return 0;
  return null;
}, { readMs: 200, choiceMs: 300 });
const bought = await p.evaluate(() => (__G.KBC.bought || []).map(i => i.name));
check('Prepared: bought at the konbini (real checkout, cut from the video)', bought.length === 2, bought.join(', '));
const goalWas = await p.evaluate(() => __G.goalStep);
await p.evaluate(() => __G.goalReach(__G.goalAt('diary'))); await sleep(5000);
log.push({ goal: { was: goalWas, now: await p.evaluate(() => __G.goalStep), diary: await p.evaluate(() => __G.goalAt('diary')) } });
await tp(-8.9, -31.6, 2.85); await face(-10, -33.75, 1.5, .1); await sleep(2500);
for (let i = 0; i < 20 && (await p.evaluate(() => !!document.querySelector('.toast.on, #toast.on'))); i++) await sleep(300);

// ---- 1 · 夜: home
const tStart = now();
chapter('Night (夜) · さくら荘 2F, room 201', '夜・201号室'); await sleep(2500); await still('corridor');
chapter('Open the door: E', '開ける');
await route([[-9.3, -33.0], [-9.35, -33.75]], .2); await face(-10.2, -33.75, 1.4, .6); await sleep(300);
await useE(/開ける/, [[-10.2, -33.75, 1.2], [-10.2, -34.1, 1.2]], 'Entrance door');
await sleep(1400); await route([[-10.6, -33.95], [-11.2, -33.9]], .3);
chapter('Close it behind you', '閉める');
await face(-10, -33.85, 1.4, .8); await useE(/閉める/, [[-10, -33.6, 1.3]], 'Entrance door'); await sleep(1400);
chapter('Light switch: E', '電気を消す・つける');
await route([[-11.0, -33.1]], .25); await face(-10.6, -32.75, 1.3, .6);
await useE(/電気を消す/, [[-10.5, -32.6, 1.3], [-10.7, -32.4, 1.3]], 'Light off'); await sleep(1800); await still('light-off');
await useE(/電気をつける/, [], 'Light on'); await sleep(1500);

// ---- 2 · the shopping: table and fridge (P)
chapter('Shopping onto the table: P', 'テーブルに置く');
await route([[-12.3, -33.2], [-12.5, -32.9]], .25); await face(-13.4, -32.9, .8, .8); await sleep(500);
let pp = await pPrompt(); check('P prompt: テーブルに置く', /テーブルに/.test(pp), pp);
await p.keyboard.press('p'); await sleep(2000); await still('on-table');
check('Goods are on the table', await p.evaluate(() => __G.HOME.table.length === 2), await p.evaluate(() => JSON.stringify({ t: __G.HOME.table.length, h: __G.KBC.bought.length })));
pp = await pPrompt(); check('P prompt: テーブルから取る (the room verb, after the 取る fix)', /テーブルから取る/.test(pp), pp);
chapter('Take them back: P', 'テーブルから取る');
await p.keyboard.press('p'); await sleep(1800);
chapter('Cold things into the fridge: P', '冷蔵庫に入れる');
await route([[-12.6, -34.3], [-14.3, -34.4], [-14.8, -34.25]], .25); await face(-14.82, -35.2, 1.0, .8); await sleep(500);
pp = await pPrompt(); check('P prompt: 冷蔵庫に入れる', /冷蔵庫/.test(pp), pp);
await p.keyboard.press('p'); await sleep(2600); await still('fridge');
check('Onigiri in the fridge, the cup noodle still in hand', await p.evaluate(() => __G.HOME.fridge.length === 1 && __G.KBC.bought.length === 1), await p.evaluate(() => JSON.stringify({ f: __G.HOME.fridge.map(i => i.name), h: __G.KBC.bought.map(i => i.name) })));

// ---- 3 · the kitchen
chapter('Kitchen tap: E (手を洗う)', '手を洗う');
await route([[-13.0, -34.35], [-12.0, -34.35]], .2); await face(-12.0, -35.2, 1.0, .6);
await useE(/洗う/, [[-12.0, -35.3, .9], [-11.8, -35.3, .9]], 'Kitchen tap'); await sleep(4500); await still('wash');
chapter('Kettle: boil water (お湯を沸かす), then drink the tea', 'お湯を沸かす・飲む');
await route([[-13.4, -34.35]], .2); await face(-13.4, -35.2, 1.0, .6);
await useE(/沸かす/, [[-13.5, -35.3, .9], [-13.3, -35.3, .9]], 'Kettle');
for (let i = 0; i < 40 && !(await p.evaluate(() => !!__G.holding)); i++) await sleep(300);
await sleep(1500); await still('tea'); check('A mug of tea in hand', await p.evaluate(() => !!__G.holding));
for (let i = 0; i < 6 && (await p.evaluate(() => !!__G.holding)); i++) { await p.keyboard.press('e'); await sleep(2600); }
check('Tea drunk', !(await p.evaluate(() => !!__G.holding)));

// ---- 4 · the bathroom side
chapter('Bathroom side: open the door', 'おふろの ドア');
await route([[-12.6, -34.3], [-11.7, -33.3], [-12.0, -32.5]], .25); await face(-12.0, -31.4, 1.4, .6);
await useE(/開ける/, [[-12.1, -31.3, 1.3]], 'Bathroom-side door'); await sleep(1500);
await route([[-12.0, -31.6], [-12.0, -30.9]], .2);
chapter('The toilet: open the door, 流す', 'トイレ・流す');
await route([[-12.25, -30.25], [-12.95, -30.25]], .12); await face(-12.95, -29.4, 1.3, .6);
await useE(/開ける/, [[-12.95, -29.4, 1.2], [-13.1, -29.4, 1.2], [-12.8, -29.4, 1.2]], 'Toilet door'); await sleep(1600);
await route([[-12.95, -29.6], [-12.85, -29.0]], .15); await face(-12.85, -28.3, .6, .6);
await useE(/流す/, [[-12.85, -28.1, .5], [-12.95, -28.2, .5], [-12.7, -28.2, .5]], 'Toilet'); await sleep(4500); await still('toilet');
await route([[-12.95, -29.6], [-12.95, -30.25], [-12.2, -30.25]], .15);
chapter('The bath: open the door, お風呂に入る', 'お風呂に入る');
await route([[-11.475, -30.5]], .15); await face(-11.475, -29.6, 1.3, .6);
await useE(/開ける/, [[-11.6, -29.6, 1.3], [-11.3, -29.6, 1.3]], 'Bath door'); await sleep(1600);
await route([[-11.475, -29.75], [-11.5, -28.85]], .1); await face(-11.5, -28.2, .6, .6);
await useE(/お風呂/, [[-11.6, -28.0, .5], [-11.8, -28.2, .5]], 'Bath'); await sleep(6000); await still('bath');

// ---- 5 · TV and the sofa
chapter('TV: E', 'テレビをつける');
await route([[-11.475, -29.75], [-11.475, -30.4], [-12.0, -30.9], [-12.0, -32.4], [-11.7, -33.3], [-12.5, -34.3], [-15.5, -34.3], [-16.5, -34.25]], .25); await face(-16.5, -35.0, 1.0, .6);
await useE(/テレビをつける/, [[-16.6, -35.1, .8], [-16.3, -35.1, .8]], 'TV'); await sleep(2800); await still('tv');
chapter('Sit on the sofa: E', '座る');
await route([[-15.4, -33.3], [-15.9, -32.6]], .25); await face(-16.05, -32.0, .5, .6);
await useE(/座る/, [[-16.05, -31.9, .4], [-16.3, -32.0, .4]], 'Sofa'); await sleep(4500); await still('sofa');
await p.keyboard.press('e'); await sleep(1600);   // stand up

// ---- 6 · the bedroom, the diary, sleep
chapter('Bedroom: the bed says “write your diary first”', '寝る');
await route([[-14.7, -32.45]], .25); await face(-14.7, -31.4, 1.4, .6);
await useE(/開ける/, [[-14.8, -31.3, 1.3]], 'Bedroom door'); await sleep(1500);
await route([[-14.8, -31.6], [-15.0, -30.6], [-16.3, -28.9]], .2); await face(-16.6, -28.35, .6, .6);
await useE(/寝る/, [[-16.8, -28.2, .5], [-16.5, -27.9, .5]], 'Bed'); await sleep(1200);
check('At bedtime the bed tells you to write the diary first', /にっき/.test(await toastTxt()), await toastTxt()); await still('bed-hint'); await sleep(2000);
chapter('Sit at the desk: the にっき opens', 'つくえ・にっき');
await route([[-16.4, -29.5]], .25); await face(-16.95, -29.5, .6, .6);
await useE(/座る/, [[-17.0, -29.6, .5], [-17.0, -29.3, .5]], 'Desk chair'); await sleep(2500);
check('The diary opens', await p.evaluate(() => !!document.querySelector('#nbk.on, #nbk[open], #nbk .dsleep')), await p.evaluate(() => document.getElementById('nbk') && document.getElementById('nbk').className));
await cursor(true); await still('diary');
chapter('Fill in the blanks of today’s page', 'にっきを書く');
let filled = 0;
for (let i = 0; i < 12; i++) {
  const c = p.locator('#nbk .chip[data-o="0"]').first(); if (!(await c.count())) break;
  await c.hover(); await sleep(700); await c.click(); filled++; await sleep(1800);
}
check('Diary blanks filled with the right words', filled >= 1, filled + ' lines'); await still('diary-filled');
chapter('おやすみなさい → the next morning (Day 2)', 'おやすみなさい');
const sl = p.locator('#nbk .dsleep'); check('おやすみなさい button (no TEST label)', (await sl.count()) && !/TEST/.test(await sl.innerText()), (await sl.count()) ? await sl.innerText() : 'missing');
await sl.hover(); await sleep(800); await sl.click(); await cursor(false);
const d0 = Date.now(); let day2 = false;
while (Date.now() - d0 < 25000) { const t = await p.evaluate(() => document.body.innerText); if (/2日目|DAY 2/.test(t)) { day2 = true; break; } await sleep(250); }
check('Wake up on Day 2 (2日目)', day2); await sleep(1500); await still('day2');
await sleep(5000);

// ---- 7 · 朝
chapter('Morning (朝): sunlight, the view out back', '朝・あさひ');
await face(-18.5, -29.5, 1.5, 2); await sleep(2500); await still('morning');
chapter('The bed in the morning: lie down a moment', '寝る（朝）');
const me = await pos(p); log.push({ wakeAt: me });
await face(-16.6, -28.35, .6, .8);
if (await useE(/寝る/, [[-16.8, -28.2, .5], [-16.5, -27.9, .5]], 'Bed (morning)')) { await sleep(6000); await still('lie-down'); }
await sleep(2000);
chapter('End', '');
await still('end');
log.push({ clapWall: await p.evaluate(() => __REC.clapWall) });
const audio = await p.evaluate(() => __REC.stop());
fs.writeFileSync(`${OUT}/audio.webm`, Buffer.from(audio, 'base64'));
const capInfo = await finish(); log.push({ capture: capInfo }); console.log('capture', capInfo);
await ctx.close(); await b.close();
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify({ scene: 'room201', url: URL, recorded: new Date().toISOString(), tStart, chapters, checks, log, consoleErrors: errors }, null, 2));
console.log('done', checks.filter(c => !c.pass).length, 'failed');

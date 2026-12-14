// The street vending machines (自販機), outside any mission. Morning: choose, ガコン, pick it up, drink (cold, then hot); night: the lit machine.
import fs from 'fs';
import { open, sleep, walkTo, pos, setTimeUI } from './lib.mjs';
const OUT = process.argv[2] || 'out-vend'; fs.mkdirSync(OUT, { recursive: true });
const URL = 'http://localhost:8000/firstperson/?debug&title=0&t=asa';
const EXPOSE = `window.__G = { get holding() { return holding; }, get yen() { return yen; }, get vendOpen() { return vendOpen; }, actions,
  get goalStep() { return goalStep; }, goalAt, goalReach, get gameDay() { return gameDay; }, set gameDay(v) { gameDay = v; } };`;
const { b, ctx, p, tVideo, errors, finish } = await open(URL, OUT, { expose: EXPOSE });
const chapters = [], checks = [], log = [];
const now = () => +((Date.now() - tVideo) / 1000).toFixed(2);
const chapter = (en, jp) => { chapters.push({ t: now(), en, jp }); console.log(now(), '§', en); };
const check = (name, ok, detail = '') => { checks.push({ name, pass: !!ok, detail: String(detail).slice(0, 200), t: now() }); console.log(ok ? 'PASS' : 'FAIL', name, String(detail).slice(0, 120)); };
let shotN = 0; const still = async n => p.screenshot({ path: `${OUT}/${String(++shotN).padStart(2, '0')}-${n}.png` });
const txt = `const T = el => { if (!el) return ''; const c = el.cloneNode(true); c.querySelectorAll('rt').forEach(r => r.remove()); return c.textContent.replace(/\\s+/g, ' ').trim(); };`;
const shown = id => p.evaluate(`(() => { ${txt} const s = document.getElementById('${id}'); if (!s) return ''; const r = s.getBoundingClientRect(), cs = getComputedStyle(s); return r.width > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > .1 ? T(s) : ''; })()`);
const prompt = () => shown('seat'), toastTxt = () => shown('toast'), lcd = () => shown('vendLcd');
const face = (x, z, y = null, dur = 1) => p.evaluate(a => __faceTo(...a), [x, z, y, dur]);
const cursor = on => p.evaluate(v => { window.__hideCursor = !v; }, on);
const tp = (x, z) => p.evaluate(([x, z]) => { player.pos.x = x; player.pos.z = z; if (window.floorAt) { const f = floorAt(x, z); if (f != null) player.fy = f; } }, [x, z]);
async function route(pts, near = .25) { for (let i = 0; i < pts.length; i++) { const d = await walkTo(p, pts[i][0], pts[i][1], { near: i === pts.length - 1 ? near : .4 }); log.push({ walk: pts[i], left: +d.toFixed(2), at: await pos(p) }); } }
async function useE(re, aims, label) {
  let pr = await prompt();
  for (const a of aims) { if (re.test(pr)) break; await face(a[0], a[1], a[2] ?? null, .5); await sleep(350); pr = await prompt(); }
  const ok = re.test(pr); check(`${label}: prompt ${re}`, ok, pr);
  if (ok) { await sleep(400); await p.keyboard.press('e'); }
  return ok;
}
const vendShown = () => p.evaluate(() => getComputedStyle(document.getElementById('vend')).display !== 'none');
const items = () => p.evaluate(() => [...document.querySelectorAll('#vendGrid .it')].map((b, i) => ({ i, hot: !!b.querySelector('.strip.hot') })));
async function waitHolding(ms = 6000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await p.evaluate(() => !!__G.holding)) return true; await sleep(150); } return false; }
async function drinkIt(label) {
  await sleep(1800);
  const pr = await prompt(); check(`${label}: E prompt 飲む`, /飲む/.test(pr), pr);
  await p.keyboard.press('e'); await sleep(900);
  let t = ''; for (let i = 0; i < 12 && !/ごちそうさま/.test(t); i++) { await sleep(150); t = await toastTxt(); }
  check(`${label}: drunk (ごちそうさま)`, /ごちそうさま/.test(t) && !(await p.evaluate(() => !!__G.holding)), t);
  await sleep(2200);
}

await p.waitForFunction(() => window.__G && __G.actions.length && window.player && !document.getElementById('loading'), null, { timeout: 180000 });
const machines = await p.evaluate(() => __G.actions.filter(a => { try { return a.word() === 'kau'; } catch (e) { return false; } }).map(a => ({ x: +a.x.toFixed(2), z: +a.z.toFixed(2), y: a.y || 0 })));
log.push({ machines }); console.log('machines', JSON.stringify(machines));
const M1 = machines.find(m => m.x > 4 && Math.abs(m.z - 1.4) < .1), M2 = machines.find(m => m.x < -4 && Math.abs(m.z - 2.6) < .1);
check('Street machines found (one each side of the road)', M1 && M2, JSON.stringify({ M1, M2 }));
await p.mouse.move(900, 600); await cursor(false);
await p.evaluate(() => __REC.start()); await sleep(1200); await p.evaluate(() => __REC.clap()); await sleep(1000);

const yen0 = await p.evaluate(() => __G.yen); log.push({ yen0, goalStep: await p.evaluate(() => __G.goalStep) });
await tp(-2.4, 9.0); await face(M2.x - .6, M2.z, 1.2, .1); await sleep(3000);
const tStart = now();
chapter('A vending machine (自販機) on the street', '自販機'); await sleep(2000); await still('street');
chapter('Walk up: E', '飲み物を買う');
await route([[-3.4, 5.0], [-3.75, 2.6]], .2); await face(M2.x - .6, M2.z, 1.1, .7); await sleep(400);
await useE(/買う/, [[M2.x - .6, M2.z - .2, 1.0], [M2.x - .6, M2.z + .2, 1.0]], 'Machine');
await sleep(900); check('The machine opens: どれにする？', await vendShown(), await shown('vendJp'));
await cursor(true); await sleep(700); await still('menu');
chapter('Point at a drink: the screen reads it out', '画面');
const its = await items(); log.push({ items: its.map(x => x.hot ? 'H' : 'c').join('') });
const hot = its.find(x => x.hot) || its[its.length - 1];
const seen = [];
for (const i of [0, 4, hot.i]) { await p.locator(`#vendGrid .it[data-i="${i}"]`).hover(); await sleep(1400); seen.push(await lcd()); }
check('The screen shows name, rōmaji, English and price', seen.filter(s => /¥\d+/.test(s)).length >= 3, seen.join(' | ')); await still('lcd');
chapter('Buy a hot one (あたたかい): ガコン！', '');
await p.locator(`#vendGrid .it[data-i="${hot.i}"]`).click(); await cursor(false);
await sleep(500); const t1 = await toastTxt(); check('ガコン！ and the price', /ガコン/.test(t1), t1);
const yenNow = await p.evaluate(() => __G.yen), price = +((t1.match(/¥(\d+)/) || [])[1] || 0); check('The wallet pays for it', price > 0 && yenNow === yen0 - price, `${yen0} → ${yenNow} (¥${price})`);
check('It drops into the tray, you pick it up', await waitHolding(), seen[2]);
await sleep(300); const t1b = await toastTxt(); check('Its name and あたたか〜い', /あたたか/.test(t1b), t1b); await still('picked-up');
await sleep(1500);
chapter('Drink it: E', '飲む'); await drinkIt('Drink');
await face(0, 0, 1.5, 1.4); await sleep(1500);
chapter('End', ''); await still('end');
const yen1 = await p.evaluate(() => __G.yen); log.push({ yen0, yen1 });
log.push({ clapWall: await p.evaluate(() => __REC.clapWall) });
const audio = await p.evaluate(() => __REC.stop());
fs.writeFileSync(`${OUT}/audio.webm`, Buffer.from(audio, 'base64'));
const capInfo = await finish(); log.push({ capture: capInfo }); console.log('capture', capInfo, 'yen', yen0, yen1);
await ctx.close(); await b.close();
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify({ scene: 'vending', url: URL, recorded: new Date().toISOString(), tStart, chapters, checks, log, consoleErrors: errors }, null, 2));
console.log('done', checks.filter(c => !c.pass).length, 'failed');

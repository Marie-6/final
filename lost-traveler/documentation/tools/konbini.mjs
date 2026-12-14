// みなとマート (konbini): every interaction in one take. 朝: the おばあさん (talk, her 肉まん, eat). Shopping: take, fridge door,
// hands full → basket, put back, checkout (お会計). Hot snack with the price quiz. 夜: ディエゴ and やまださん chat, shop and pay.
import fs from 'fs';
import { open, sleep, walkTo, pos, setTimeUI, runTalk, W, H } from './lib.mjs';
const OUT = process.argv[2] || 'out-konbini'; fs.mkdirSync(OUT, { recursive: true });
const URL = 'http://localhost:8000/firstperson/?debug&title=0&t=asa&nightShop=.25';
const EXPOSE = `window.__G = { get talking() { return talking; }, get holding() { return holding; }, get yen() { return yen; }, voiceSpeaking,
  WALKER3D, CLERK3D, KNIGHT, STUDENT3D, BIKER3D, kbAim, kbItemBox, KBC, KB, KONBINI, knav: navGrid({ x0: -16.3, x1: -3.75, z0: -24.3, z1: -5.7, cell: .12, r: .3 }) };`;
const { b, ctx, p, tVideo, errors, finish } = await open(URL, OUT, { expose: EXPOSE });
const chapters = [], checks = [], log = [];
const now = () => +((Date.now() - tVideo) / 1000).toFixed(2);
const chapter = (en, jp) => { chapters.push({ t: now(), en, jp }); console.log(now(), '§', en); };
const check = (name, ok, detail = '') => { checks.push({ name, pass: !!ok, detail: String(detail).slice(0, 200), t: now() }); console.log(ok ? 'PASS' : 'FAIL', name, String(detail).slice(0, 120)); };
let shotN = 0; const still = async n => p.screenshot({ path: `${OUT}/${String(++shotN).padStart(2, '0')}-${n}.png` });
const txt = `const T = el => { if (!el) return ''; const c = el.cloneNode(true); c.querySelectorAll('rt').forEach(r => r.remove()); return c.textContent.replace(/\\s+/g, ' ').trim(); };`;
const cap = () => p.evaluate(`(() => { ${txt} return ['ramenCap', 'cafePair'].map(id => { const e = document.getElementById(id); return e && e.classList.contains('on') ? T(e) : ''; }).filter(Boolean).join(' | '); })()`);
const prompt = () => p.evaluate(`(() => { ${txt} const s = document.getElementById('seat'); if (!s) return ''; const r = s.getBoundingClientRect(), cs = getComputedStyle(s); return r.width > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > .1 ? T(s) : ''; })()`);
const toastTxt = () => p.evaluate(`(() => { ${txt} return [...document.querySelectorAll('.toast,#toast')].map(T).join(' '); })()`);
async function waitCap(re, ms = 30000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { const c = await cap(); if (re.test(c)) return c; await sleep(150); } return null; }
const face = (x, z, y = null, dur = 1) => p.evaluate(a => __faceTo(...a), [x, z, y, dur]);
const look = (yaw, pitch, dur = 1) => p.evaluate(a => __look(...a), [yaw, pitch, dur]);
const cursor = on => p.evaluate(v => { window.__hideCursor = !v; }, on);
const W2 = 640, H2 = 360;
async function readSign(x, z, y) {
  await face(x, z, y, 1.1); await sleep(300);
  await p.mouse.click(W2, H2); await sleep(250);
  if (!(await p.evaluate(() => !!document.pointerLockElement))) { await p.mouse.click(W2, H2); await sleep(250); }
  await p.mouse.click(W2, H2); await sleep(400); await p.mouse.move(1200, 690, { steps: 8 });
  return p.evaluate(() => { const c = document.getElementById('card'); return c.style.display === 'block' ? document.getElementById('cardJp').innerText.replace(/\s+/g, '') + ' / ' + document.getElementById('cardTr').innerText : ''; });
}
// walk inside the shop along the game's own path planner
async function walkPath(x, z, near = .22) {
  const path = await p.evaluate(([x, z]) => __G.knav.path([player.pos.x, player.pos.z], [x, z]), [x, z]);
  if (!path) return walkTo(p, x, z, { near });
  for (let i = 0; i < path.length; i++) await walkTo(p, path[i][0], path[i][1], { near: i === path.length - 1 ? near : .35 });
  const q = await pos(p); if (Math.hypot(q.x - x, q.z - z) < .45) await p.evaluate(([x, z]) => __glide(x, z, .35), [x, z]);   // the last step, exactly onto the spot
}
const hands = () => p.evaluate(() => ({ hands: __G.KBC.hands.length, basket: __G.KBC.basket ? __G.KBC.basket.length : null }));
const aimName = () => p.evaluate(() => { const a = __G.kbAim(); return a ? (a.hidden ? '(empty spot) ' : '') + a.name : ''; });

await p.waitForFunction(() => window.__G && __G.KONBINI.fx && __G.KB.items.length && window.player && !document.getElementById('loading'), null, { timeout: 180000 });
await p.mouse.move(900, 600); await cursor(false);
await p.evaluate(() => __REC.start()); await sleep(1200); await p.evaluate(() => __REC.clap()); await sleep(1000);

// ---- before the first chapter (cut from the edit): find a standing spot for each product, by trying spots and asking kbAim
const SPOTS = await p.evaluate(async () => {
  const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const out = {};
  async function find(key, pred, { dists = [.75, .95, 1.15], pitches = null } = {}) {
    const its = __G.KB.items.filter(it => pred(String(it.name)) && !it.hidden);
    for (const it of its.slice(0, 40)) {
      const bx = __G.kbItemBox(it), c = { x: (bx.min.x + bx.max.x) / 2, y: (bx.min.y + bx.max.y) / 2, z: (bx.min.z + bx.max.z) / 2 };
      for (const d of dists) for (let a = 0; a < 8; a++) {
        const ang = a * Math.PI / 4, x = c.x + Math.sin(ang) * d, z = c.z + Math.cos(ang) * d;
        if (!__G.knav.free(x, z)) continue;
        player.pos.x = x; player.pos.z = z; player.yaw = Math.atan2(-(c.x - x), -(c.z - z));
        const ps = pitches || [Math.atan2(c.y - 1.62, d)];
        for (const pt of ps) { player.pitch = pt; await frame(); const t = __G.kbAim(); if (t && pred(String(t.name)) && !t.hidden) { out[key] = { x, z, yaw: player.yaw, pitch: pt, name: t.name }; return; } }
      }
    }
  }
  await find('onigiri', n => /^(うめ|こんぶ|ツナマヨ|めんたいこ|しゃけ|さけ)/.test(n));
  await find('noodle', n => /カップめん/.test(n), { dists: [1.1, 1.35] });
  await find('ice', n => /^アイスバー/.test(n), { pitches: [-.9, -.75, -.6, -.45] });
  // a fridge door: stand in front of it, open it (E) later, then aim at a drink behind it
  const d = __G.KONBINI.fridge[Math.floor(__G.KONBINI.fridge.length / 2)];
  out.fridge = { x: d.x + .95, z: d.z, yaw: Math.PI / 2, dz: d.z, dx: d.x };
  return out;
}).catch(e => ({ error: String(e) }));
console.log('spots', JSON.stringify(SPOTS)); log.push({ SPOTS });
if (SPOTS.error || !SPOTS.onigiri || !SPOTS.noodle || !SPOTS.ice) { console.log('spot search failed'); await ctx.close(); await b.close(); process.exit(1); }
const S = SPOTS;
// take whatever is aimed at with E, wait for the hands/basket count to change
async function take(label) {
  const before = await hands(); const nm = await aimName(); const pr = await prompt();
  check(`Prompt for ${label} reads 取る`, /^E取る/.test(pr), pr);
  await sleep(500); await p.keyboard.press('e'); await sleep(1300);
  const after = await hands();
  const n0 = before.hands + (before.basket || 0), n1 = after.hands + (after.basket || 0);
  check(`Take ${label} (取る)`, n1 === n0 + 1, `${nm} → hands ${after.hands}, basket ${after.basket}`);
  return n1 === n0 + 1;
}
const FINE = []; for (const r of [0, .03, .06, .09, .12]) for (let a = 0; a < (r ? 8 : 1); a++) FINE.push([r * Math.cos(a * Math.PI / 4), r * Math.sin(a * Math.PI / 4)]);
async function aimAt(sp, re, offs = null) {
  for (const [dy, dp] of offs || [[0, 0], [0, .12], [0, -.12], [.15, 0], [-.15, 0], [.15, .12], [-.15, .12], [.15, -.12], [-.15, -.12], [.3, 0], [-.3, 0], [0, .25], [0, -.25]]) {
    await look(sp.yaw + dy, sp.pitch + dp, offs ? .15 : dy || dp ? .35 : .8); await sleep(offs ? 120 : 200);
    const n = await aimName(); if (n && re.test(n)) return n;
  }
  return '';
}
const talkLog = [];
const onLine = s => { talkLog.push({ t: now(), id: s.id, by: s.by, jp: s.jp.slice(0, 60) }); };

// ---- 1 · 朝: the street front, the automatic door
await p.evaluate(() => { player.pos.x = -3.0; player.pos.z = -18.6; }); await face(-6, -15, 2.2, .1); await sleep(600);
const tStart = now();
chapter('Morning (朝) · みなとマート', '朝・コンビニの前'); await sleep(2400); await still('front');
chapter('Read a sign: tap it', '看板を読む');
let c = await readSign(-4.4, -23.4, 4.2); check('Pole sign opens a reading card', c, c);
await sleep(2600); await still('sign-card'); await p.keyboard.press('Escape'); await sleep(500);
chapter('The automatic door opens as you come near', '自動ドア');
await walkTo(p, -5.0, -15.0, { near: .3 }); await sleep(300);
await walkTo(p, -7.3, -15.0, { near: .3 });
c = await waitCap(/いらっしゃいませ/, 6000); check('Clerk calls いらっしゃいませ', c, c || '');
await face(-12, -15, 1.4, 1); await sleep(1500); await still('inside');

// ---- 2 · the おばあさん (only in the morning)
chapter('Morning only: the おばあさん shopping', '朝だけ：おばあさん');
const wpos = () => p.evaluate(() => { const r = __G.WALKER3D.root; return { x: r.position.x, z: r.position.z, vis: r.visible }; });
let w = await wpos(); check('おばあさん is in the shop in the morning', w.vis && w.x < -6 && w.x > -16, JSON.stringify(w));
for (let tries = 0; tries < 4; tries++) {
  w = await wpos();
  const me = await pos(p); const dx = me.x - w.x, dz = me.z - w.z, d = Math.hypot(dx, dz) || 1;
  const tgt = await p.evaluate(([x, z]) => __G.knav.snap(x, z), [w.x + dx / d * 1.2, w.z + dz / d * 1.2]);
  await walkPath(tgt[0], tgt[1], .3); w = await wpos(); await face(w.x, w.z, 1.45, .8); await sleep(400);
  if (/話す/.test(await prompt())) break;
}
await still('obaasan'); check('Talk prompt (話す) near her', /話す/.test(await prompt()), await prompt());
chapter('Talk to her: E', '話す');
await p.keyboard.press('e'); await sleep(800);
const wPick = s => ({ asagohan: 2, niku: 0 })[s.id] ?? (s.choices ? 0 : null);
await runTalk(p, wPick, { onLine });
check('Her talk ran to the end (she gives you a 肉まん)', talkLog.some(l => /肉|にく/.test(l.jp)), talkLog.map(l => l.jp).join(' / ').slice(0, 200));
await still('nikuman-gift');
chapter('Eat her 肉まん: E', '食べる');
{ const me = await pos(p), w2 = await wpos(), dx = me.x - w2.x, dz = me.z - w2.z, dd = Math.hypot(dx, dz) || 1;   // a step away from her, or E talks to her again
  const aw = await p.evaluate(([x, z]) => __G.knav.snap(x, z), [w2.x + dx / dd * 3, w2.z + dz / dd * 3]); await walkPath(aw[0], aw[1], .3);
  for (let i = 0; i < 6 && !/食べる/.test(await prompt()); i++) await sleep(300); log.push({ eatPrompt: await prompt() }); }
for (let i = 0; i < 8; i++) { if (!(await p.evaluate(() => !!(__G.holding && __G.holding.food)))) break; await p.keyboard.press('e'); await sleep(1700); }
check('肉まん eaten', !(await p.evaluate(() => !!(__G.holding && __G.holding.food))));
await sleep(1500);

// ---- 3 · shopping
chapter('Look at a product, E: 取る (take)', '取る');
await walkPath(S.onigiri.x, S.onigiri.z); await aimAt(S.onigiri, /^(うめ|こんぶ|ツナマヨ|めんたいこ|しゃけ|さけ)/); await sleep(400);
await take('an onigiri'); await still('onigiri');
chapter('Drinks fridge: E opens the glass door', '開ける');
await walkPath(S.fridge.x, S.fridge.z); await look(S.fridge.yaw, -.05, .9); await sleep(400);
const pr = await prompt(); await p.keyboard.press('e'); await sleep(1200); check('Fridge door opens (開ける)', /開ける/.test(pr), pr);
let got = '';
for (const pt of [-.05, -.2, .1, -.35, .25]) { await look(S.fridge.yaw, pt, .5); await sleep(250); got = await aimName(); if (got) break; }
await take('a drink from the fridge'); await still('fridge');
chapter('Hands full: a third thing needs a かご', 'かごが いる');
await walkPath(S.noodle.x, S.noodle.z); await aimAt(S.noodle, /カップめん/); await sleep(400);
const h2 = await hands(); await p.keyboard.press('e'); await sleep(900);
const h3 = await hands(); check('Two in your hands: the third is refused, a toast says get a basket', h2.hands === 2 && h3.hands === 2, await toastTxt());
await still('hands-full'); await sleep(1600);
chapter('Take a basket from the stack: E', 'かごを持つ');
const K = await p.evaluate(() => __G.KONBINI.kago);
await walkPath(K.x - .75, K.z, .2); await face(K.x, K.z, .45, .8); await sleep(300);
let kp = await prompt();
for (const dz of [.4, -.4, .7]) { if (/かご/.test(kp)) break; await face(K.x, K.z + dz, .3, .5); await sleep(300); kp = await prompt(); }
await p.keyboard.press('e'); await sleep(1300);
const hb = await hands(); check('Basket in hand: what you held goes in it', hb.basket === 2 && hb.hands === 0, JSON.stringify(hb) + ' ' + kp);
await still('basket');
await walkPath(S.noodle.x, S.noodle.z); await aimAt(S.noodle, /カップめん/); await sleep(400);
await take('a cup noodle (into the basket)');
chapter('Put it back: look at the empty spot, E: 戻す', '戻す');
await walkPath(S.ice.x, S.ice.z); await aimAt(S.ice, /^アイスバー/); await sleep(400);
await take('an ice cream');
const iceView = await p.evaluate(() => ({ yaw: player.yaw, pitch: player.pitch }));
await sleep(600); log.push({ emptySpot: await aimAt(iceView, /^\(empty spot\)/, FINE) }); await sleep(500); const back = await prompt(); const hi = await hands();
await p.keyboard.press('e'); await sleep(1300); const hi2 = await hands();
check('戻す puts the ice cream back', /戻す/.test(back) && hi2.basket === hi.basket - 1, back + ' ' + JSON.stringify(hi2)); await still('put-back');

// ---- 4 · the register: お会計
chapter('At the register: E → お会計、お願いします', 'お会計');
await walkPath(-9.95, -20.35, .2); await face(-9.95, -22.4, 1.35, .8); await sleep(500);
check('Talk prompt at the register', /話す/.test(await prompt()), await prompt());
const yen0 = await p.evaluate(() => __G.yen);
await p.keyboard.press('e'); await sleep(900);
const coPick = s => {
  if (s.choices && s.choices.some(t => /お会計/.test(t))) return s.choices.findIndex(t => /お会計/.test(t));
  if (s.id === 'kup') return s.choices.findIndex(t => /大丈夫/.test(t));
  if (s.id === 'kbag') return 0;
  if (/^kt\d/.test(s.id)) return 0;
  return null;
};
let scanShot = false;
const coLine = s => { onLine(s); if (/ピッ/.test(s.jp) && !scanShot) { scanShot = true; setTimeout(() => still('scanning').catch(() => {}), 2500); } if (s.id === 'kup') chapter('He scans each item; point card? bag? the total', 'ポイントカード・袋・合計'); };
await runTalk(p, coPick, { onLine: coLine });
const yen1 = await p.evaluate(() => __G.yen);
check('Paid at the checkout (wallet went down)', yen1 < yen0, `${yen0} → ${yen1}`);
check('Goods are now yours (bought)', await p.evaluate(() => (__G.KBC.bought || []).length > 0 || !!__G.KBC.bag), await p.evaluate(() => JSON.stringify(Object.keys(__G.KBC))));
await sleep(1200); await still('paid');

// ---- 5 · a hot snack, and the price you hear
chapter('Order a hot snack: listen for the price', 'ホットスナック・値段を聞く');
await face(-9.95, -22.4, 1.35, .4); await sleep(400);
await p.keyboard.press('e'); await sleep(900);
let quiz = null;
const hsPick = s => {
  if (s.choices && s.choices.some(t => /ホットスナック/.test(t))) return s.choices.findIndex(t => /ホットスナック/.test(t));
  if (s.id === 'snack') return 0;
  if (/^b_/.test(s.id)) return s.choices.findIndex(t => /大丈夫/.test(t));
  if (/^y\d_/.test(s.id)) { quiz = { heard: s.jp, options: s.choices, right: s.miss.findIndex(m => !m) }; return quiz.right; }
  return null;
};
await runTalk(p, hsPick, { onLine: s => { onLine(s); if (/^y\d_/.test(s.id)) setTimeout(() => still('price-quiz').catch(() => {}), 2200); } });
check('Price quiz: heard the kana price, picked the matching ticket', quiz && quiz.right >= 0, JSON.stringify(quiz));
const food = await p.evaluate(() => !!(__G.holding && __G.holding.food)); check('He hands over the からあげ', food);
await still('karaage');
chapter('Eat it: E', '食べる');
for (let i = 0; i < 8; i++) { if (!(await p.evaluate(() => !!(__G.holding && __G.holding.food)))) break; await p.keyboard.press('e'); await sleep(1600); }
await sleep(1200);

// ---- 6 · 夜: ディエゴ and やまださん
chapter('Settings → time of day → 夜', '設定：時間を夜に');
await setTimeUI(p, 'yoru', cursor); await sleep(3000);
check('Night: ディエゴ and やまださん are in the shop', await p.evaluate(() => __G.KNIGHT.on && __G.STUDENT3D.root.visible && __G.BIKER3D.root.visible), await p.evaluate(() => JSON.stringify({ on: __G.KNIGHT.on })));
chapter('Night: listen to ディエゴ and やまださん', '夜：ディエゴとやまださんの話を聞く');
await walkPath(-8.6, -12.6, .25); await face(-7.55, -10.15, 1.45, 1.2);
const heard = []; let last = '', quiet = 0; const t0 = Date.now();
while (Date.now() - t0 < 90000) {
  const cc = await cap();
  if (cc && cc !== last) { last = cc; heard.push(cc); quiet = 0; console.log('  ♪', cc.slice(0, 80)); if (heard.length === 2) await still('night-chat'); }
  else if (!cc) { quiet += .2; if (heard.length >= 3 && quiet > 7) break; }
  await sleep(200);
}
check('Their chat shows as captions while you listen', heard.length >= 3, heard.length + ' lines');
chapter('Then they shop and pay the clerk (overheard)', 'お会計を聞く');
await walkPath(-8.0, -17.6, .3); await face(-9.6, -21.4, 1.3, 1.2);
const payHeard = []; let sawPay = false; const t1 = Date.now(); last = '';
while (Date.now() - t1 < 75000) {
  const st = await p.evaluate(() => !!__G.KNIGHT.paying); if (st) sawPay = true;
  const cc = await cap(); if (cc && cc !== last) { last = cc; payHeard.push(cc); console.log('  $', cc.slice(0, 80)); if (payHeard.length === 2) await still('night-pay'); }
  if (sawPay && !st && payHeard.length >= 3) break;
  await sleep(200);
}
check('One of them pays at the register, with captions', sawPay && payHeard.length >= 2, payHeard.length + ' lines');
await sleep(2500);
chapter('End', '');
await still('end');
log.push({ talkLog, heard, payHeard, clapWall: await p.evaluate(() => __REC.clapWall) });
const audio = await p.evaluate(() => __REC.stop());
fs.writeFileSync(`${OUT}/audio.webm`, Buffer.from(audio, 'base64'));
const capInfo = await finish(); log.push({ capture: capInfo }); console.log('capture', capInfo);
await ctx.close(); await b.close();
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify({ scene: 'konbini', url: URL, recorded: new Date().toISOString(), tStart, chapters, checks, log, consoleErrors: errors }, null, 2));
console.log('done', checks.filter(c => !c.pass).length, 'failed');

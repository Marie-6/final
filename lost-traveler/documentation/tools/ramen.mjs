// ラーメン 一番: every interaction in one take. Day: sign, door, guide card, 券売機, counter, cook, eating. Night: さき and りょう.
import fs from 'fs';
import { open, sleep, walkTo, pos } from './lib.mjs';
const OUT = process.argv[2] || 'out-ramen'; fs.mkdirSync(OUT, { recursive: true });
const { b, ctx, p, tVideo, errors, finish } = await open('http://localhost:8000/firstperson/?debug&title=0&t=hiru', OUT);
const chapters = [], checks = [], log = [];
const now = () => +((Date.now() - tVideo) / 1000).toFixed(2);
const chapter = (en, jp) => { chapters.push({ t: now(), en, jp }); console.log(now(), '§', en); };
const check = (name, ok, detail = '') => { checks.push({ name, pass: !!ok, detail, t: now() }); console.log(ok ? 'PASS' : 'FAIL', name, detail); };
let shotN = 0; const still = async n => p.screenshot({ path: `${OUT}/${String(++shotN).padStart(2, '0')}-${n}.png` });
const cap = () => p.evaluate(() => ['ramenCap', 'cafePair'].map(id => { const e = document.getElementById(id); if (!e || !e.classList.contains('on')) return ''; const c = e.cloneNode(true); c.querySelectorAll('rt').forEach(r => r.remove()); return c.textContent.replace(/\s+/g, ' '); }).join(' | '));
async function waitCap(re, ms = 30000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { const c = await cap(); if (re.test(c)) { log.push({ captionSeenWall: await p.evaluate(() => Date.now()), c: c.slice(0, 40) }); return c; } await sleep(150); } return null; }
const face = (x, z, y = null, dur = 1) => p.evaluate(a => __faceTo(...a), [x, z, y, dur]);
const look = (yaw, pitch, dur = 1) => p.evaluate(a => __look(...a), [yaw, pitch, dur]);
const cardText = () => p.evaluate(() => { const c = document.getElementById('card'); return c.style.display === 'block' ? document.getElementById('cardJp').innerText.replace(/\s+/g, '') + ' / ' + document.getElementById('cardTr').innerText : ''; });
async function readSign(x, z, y) {           // aim the crosshair, then the real mouse: click to lock, click to read
  await face(x, z, y, 1.1); await sleep(300);
  await p.mouse.click(W2, H2); await sleep(250);
  if (!(await p.evaluate(() => !!document.pointerLockElement))) await p.mouse.click(W2, H2), await sleep(250);
  await p.mouse.click(W2, H2); await sleep(400);
  await p.mouse.move(1200, 690, { steps: 8 });
  return cardText();
}
const W2 = 640, H2 = 360;
const say = async () => p.evaluate(() => document.querySelector('#tm .info')?.innerText.replace(/\s+/g, ' '));

await p.waitForFunction(() => window.ramenPair && window.ramenPair.S.placed && window.player, null, { timeout: 180000 });
await p.mouse.move(900, 600); const cursor = on => p.evaluate(v => { window.__hideCursor = !v; }, on); await cursor(false);
const tAudio = await p.evaluate(() => __REC.start()); const audioOffset = (tAudio - tVideo) / 1000;
await sleep(1500); await p.evaluate(() => __REC.clap()); await sleep(1200);
const T = await p.evaluate(() => ({ x: ramenPair.S.T.x, z: ramenPair.S.T.z }));
log.push({ pairTable: T });

// ---- 1 · the street front (昼)
await p.evaluate(() => { player.pos.x = 1.6; player.pos.z = -11.5; }); await face(6, -17, 2.4, .1); await sleep(400);
const tStart = now();
chapter('Daytime · the street front', '昼・お店の前'); await sleep(2500); await still('front');
chapter('Read a sign: tap it', '看板を読む');
let c = await readSign(5.84, -17, 4.15); check('Shop sign opens a reading card', /ラーメン/.test(c), c);
await sleep(2600); await still('sign-card');
await cursor(true); await p.mouse.move(700, 560, { steps: 10 }); await p.click('#saveBtn'); await sleep(1400); check('Save to notebook', await p.evaluate(() => document.getElementById('card').classList.contains('just')));
await p.click('#closeBtn'); await sleep(300); await cursor(false); await sleep(300);

// ---- 2 · in through the sliding door
chapter('Open the door: E', '開ける');
await walkTo(p, 4.9, -17); await face(8, -17, 1.6, .6); await sleep(400);
await p.keyboard.press('e'); await sleep(1300);
await walkTo(p, 7.3, -16.6); await face(11, -18, 1.3, 1); 
c = await waitCap(/いらっしゃいませ/, 6000); check('Cook greets you: いらっしゃいませ', c, c || '');
chapter('First visit: the ticket guide card', 'はじめて：食券の買い方');
check('Ticket guide card shows on the first visit', await p.evaluate(() => document.getElementById('rg').classList.contains('on')));
await sleep(2500); await still('guide-card');

// ---- 3 · the 券売機
chapter('Ticket machine: E', '券売機');
await walkTo(p, 7.55, -15.15, { near: .25 }); await face(6.45, -15.1, 1.25, .8); await sleep(400);
await p.keyboard.press('e'); await sleep(1200); await cursor(true);
check('Ticket machine opens', await p.evaluate(() => document.getElementById('tm').classList.contains('on')));
await p.mouse.move(700, 600, { steps: 12 }); await sleep(600);
await p.hover('#tm .bt[data-i="0"]'); await sleep(1600); log.push({ hoverNoMoney: await say() });
log.push({ sync: now(), what: '1000円 note into the machine (hiss)' }); await p.click('#tm [data-in="1000"]'); await sleep(1500);
check('Guide ticks step 1, now step 2', await p.evaluate(() => [...document.querySelectorAll('#rg li')].map(l => l.className).join(',')).then(s => /^ok.*,now/.test(s) ? s : ''), '');
await p.hover('#tm .bt[data-i="0"]'); await sleep(1800); log.push({ hoverShoyu: await say() }); await still('ticket-machine');
await p.click('#tm .bt[data-i="0"]'); await sleep(1600);
await p.hover('#tm .bt[data-i="10"]'); await sleep(1400);
await p.click('#tm .bt[data-i="10"]'); await sleep(1600);
const tm1 = await p.evaluate(() => ({ printed: document.querySelectorAll('#tm .tray .ticket').length, amt: document.querySelector('#tm .amt').innerText, due: !!document.querySelector('#tm [data-change].due') }));
check('Two tickets printed, change button glows', tm1.printed === 2 && tm1.due, JSON.stringify(tm1)); await still('tickets-change-due');
await sleep(800);
await p.click('#tm [data-change]'); await sleep(1800);
check('おつり returns the change to the wallet', await p.evaluate(() => /おつり\s*120/.test(document.querySelector('#tm .tray').innerText)), await p.evaluate(() => document.querySelector('.wal')?.innerText.replace(/\s+/g, ' ')));
await p.click('#tm [data-x]'); await sleep(400); await cursor(false); await sleep(1800);

// ---- 4 · a poster inside
chapter('Read the posters inside', '店内のポスター');
c = await readSign(9.1, -12.23, 2.2); check('Poster inside reads out', c, c); await sleep(3200); await still('poster-card');
await p.keyboard.press('Escape'); await sleep(500);

// ---- 5 · the counter, the cook, the meal
chapter('Sit at the counter: E', 'カウンターに座る');
await walkTo(p, 8.3, -16.9, { near: .4 }); await walkTo(p, 10.95, -17.5, { near: .25 }); await face(10.95, -19, 1.1, .6); await sleep(300);
await p.keyboard.press('e'); await sleep(2200);
{ const q = await pos(p); check('Seated on a counter stool', Math.hypot(q.x - 10.95, q.z + 18.35) < .2, JSON.stringify(q)); if (Math.hypot(q.x - 10.95, q.z + 18.35) > .2) { await ctx.close(); await b.close(); process.exit(1); } }
c = await p.evaluate(() => document.getElementById('rg').className); check('Guide card finishes: いただきます！ You did it.', /fin/.test(c) || !/on/.test(c), c);
await still('seated-ticket');
chapter('The cook takes your ticket', '大将が食券を取る');
c = await waitCap(/ですね/, 25000); check('Cook reads your order back', c, c || '');
c = await waitCap(/少々/, 10000); check('Cook: 少々お待ちください', c, c || '');
chapter('The cook makes it → お待たせしました！', '');
c = await waitCap(/お待たせ/, 40000); check('Cook serves the bowl', c, c || ''); await sleep(2800); await still('served');
chapter('Eat: E (いただきます)', '食べる');
await p.keyboard.press('e'); await sleep(2600);
for (let i = 0; i < 3; i++) { await p.keyboard.press('e'); await sleep(2100); }
await still('eating');
c = await waitCap(/ごちそうさま/, 8000); check('Four bites, then ごちそうさまでした', c, c || '');
await sleep(3000);
chapter('Put the bowl back up: E', '上げる');
await p.keyboard.press('e'); await sleep(1200);
c = await waitCap(/ありがとうございました/, 25000); check('Cook takes the bowl: ありがとうございました', c, c || '');
await sleep(3500); await still('cook-thanks');
await p.keyboard.press('e'); await sleep(1500);   // stand up

// ---- 6 · night: さき and りょう
chapter('Settings → time of day → 夜', '設定：時間を夜に');
await cursor(true); await p.click('.gear'); await sleep(900);
const tab = p.locator('button[data-tab="other"], [data-tab="other"]').first(); await tab.click(); await sleep(900);
await p.click('#tod [data-t="yoru"]'); await sleep(1500);
await p.keyboard.press('Escape'); await cursor(false); await sleep(3500);
check('Night: さき and りょう are in the shop', await p.evaluate(() => window.ramenPair.S.on));
chapter('Night: listen to さき and りょう', '夜：さきとりょうの話を聞く');
await walkTo(p, 9.0, -17.5, { near: .4 }); await walkTo(p, 9.0, -15.6, { near: .4 }); await walkTo(p, 12.3, -14.6, { near: .25 }); await face(T.x, T.z, .95, 1.2); log.push({ atPair: now() });
const heard = []; const t0 = Date.now(); let last = '';
while (Date.now() - t0 < 55000 && heard.length < 9) { const cc = await cap(); if (cc.replace(/\|/g, '').trim() && cc !== last) { last = cc; heard.push(cc); console.log('  ♪', cc.slice(0, 90)); if (heard.length === 2) await still('night-pair'); } await sleep(200); }
check('Their chat shows as captions while you listen', heard.length >= 3, `${heard.length} lines`);
await sleep(2500);
chapter('End', '');
await still('end');
log.push({ clapWall: await p.evaluate(() => __REC.clapWall), voiceEvents: await p.evaluate(() => __REC.events) });
const audio = await p.evaluate(() => __REC.stop());
fs.writeFileSync(`${OUT}/audio.webm`, Buffer.from(audio, 'base64'));
const capInfo = await finish(); console.log('capture', capInfo); log.push({ capture: capInfo });
await ctx.close(); await b.close();
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify({ scene: 'ramen', url: 'http://localhost:8000/firstperson/?debug&title=0&t=hiru', recorded: new Date().toISOString(), tStart, audioOffset, chapters, checks, heard, log, consoleErrors: errors }, null, 2));
console.log('done', checks.filter(c => !c.pass).length, 'failed');

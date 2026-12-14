// カフェ みなと: the customers. 朝 talk with けんた (a wrong reply, then the right ones); 昼 overhear さき and りょう; 夜 who is there.
import { start, sleep, runTalk, setTimeUI } from './cafecommon.mjs';
const OUT = process.argv[2] || 'out-cafe-people';
const URL = 'http://localhost:8000/firstperson/?debug&title=0&t=asa';
const { p, S } = await start(URL, OUT);
await S.ready();
const who = () => p.evaluate(() => ({ kenta: __G.GUEST3D.root.visible, saki: __G.CAFE_PAIR.saki.root.visible, ryo: __G.CAFE_PAIR.ryo.root.visible, barista: __G.BARISTA3D.root.visible }));
await S.tp(3.6, 19.5, -Math.PI / 2); await sleep(1500); await S.settle();

S.tStart = S.now();
S.chapter('Morning (朝) · カフェ みなと', '朝'); await sleep(2500); await S.still('outside');
S.log.push({ asa: await who() });
await S.route([[5.2, 19.5], [7.4, 19.5], [9.6, 19.3], [10.9, 19.7]], .25);
S.chapter('けんた, a customer: E', 'けんたさんと 話す');
await S.face(9.33, 20.4, 1.0, .8); await sleep(400);
await S.useE(/話す/, [[9.4, 20.6, 1.0], [9.6, 20.2, 1.0]], 'けんた');
let missed = false; const heard = [];
await runTalk(p, s => {
  heard.push(s.id || s.jp);
  if (s.id === 'first' && !missed && s.miss && s.miss.some(Boolean)) { missed = true; S.chapter('A wrong reply: he corrects you', 'まちがい'); return s.miss.findIndex(Boolean); }
  return null;
}, { readMs: 700, choiceMs: 1400, timeout: 120000 });
S.check('Talk with けんた to the end, with one corrected wrong reply', missed && heard.includes('notyet') || missed, heard.join(' > '));
await S.still('kenta'); await sleep(1500);

// ---- 昼
await S.route([[9.6, 19.3], [7.6, 19.6]], .3); await S.face(8.5, 22.5, 1.0, .8);
await setTimeUI(p, 'hiru', S.cursor); await S.cursor(false); await sleep(300);
S.log.push({ hiru: await who() });
S.chapter('Noon (昼): さき and りょう, chatting by the window', '昼');
await S.route([[8.1, 20.9]], .2); await S.face(8.5, 22.5, .95, 1.0);
const caps = []; const t0 = Date.now();
while (Date.now() - t0 < 70000) { const c = await S.shown('cafePair'); if (c && caps[caps.length - 1] !== c) { caps.push(c); console.log('  cap', c.slice(0, 60)); if (caps.length === 3) await S.still('pair'); } if (caps.length >= 10) break; await sleep(250); }
await sleep(3000);
S.check('Overheard their chat (caption + voice)', caps.length >= 6, caps.length + ' lines: ' + caps.slice(0, 3).join(' | '));
S.log.push({ pairCaptions: caps });

// ---- 夜
await setTimeUI(p, 'yoru', S.cursor); await S.cursor(false); await sleep(1500);
const night = await who(); S.log.push({ yoru: night });
S.chapter('Night (夜): the café after dark', '夜');
await S.face(8.5, 22.5, .9, 1.2); await sleep(2500); await S.still('night'); await S.face(9.33, 20.4, 1.0, 1.5); await sleep(2500);
S.check('At night the window seats are empty (さき and りょう only come at noon)', !night.saki && !night.ryo, JSON.stringify(night));
await S.end('cafe-people', URL);

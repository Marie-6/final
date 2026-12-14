// カフェ みなと: ordering. Read the menu board; ask for water (self-service: pour it, drink it); order a hot coffee for here (pay, she
// makes it, hands you a mug, drink it); then an iced coffee to go, and drink it outside.
import { start, sleep, runTalk } from './cafecommon.mjs';
const OUT = process.argv[2] || 'out-cafe-order';
const URL = 'http://localhost:8000/firstperson/?debug&title=0&t=asa';
const { p, S } = await start(URL, OUT);
await S.ready();
const R = await p.evaluate(() => __G.cafeDoor.reg);
const yen = () => p.evaluate(() => __G.yen);
const hold = () => p.evaluate(() => { const h = __G.holding; return h ? (h.cup || h.kind || (h.drink && h.drink.ro) || Object.keys(h).join(',')) : null; });
async function drinkUp(label) {
  for (let i = 0; i < 40 && !(await hold()); i++) await sleep(250);
  S.check(`${label}: in your hand`, !!(await hold()), JSON.stringify(await hold())); await sleep(1500);
  const pr = await S.prompt(); S.check(`${label}: E prompt 飲む`, /飲む/.test(pr), pr);
  for (let i = 0; i < 6 && (await hold()); i++) { await p.keyboard.press('e'); await sleep(2600); }
  S.check(`${label}: drunk`, !(await hold())); await sleep(800);
}
async function toBarista() { await S.route([[11.2, 19.4]], .2); await S.face(R.x, R.z, 1.45, .7); await sleep(300); return S.useE(/注文/, [[R.x, R.z + .3, 1.45], [R.x, R.z - .3, 1.45]], 'Barista'); }
async function talk(plan) {
  const ids = [];
  await runTalk(p, s => { ids.push(s.id); if (s.choices && plan[s.id] != null) { const want = plan[s.id]; const i = s.choices.findIndex(t => want.test(t)); return i >= 0 ? i : null; } return null; }, { readMs: 600, choiceMs: 1300, timeout: 150000, onLine: st => ids.push(st.id) });
  return [...new Set(ids.filter(Boolean))];
}
await S.tp(3.6, 19.5, -Math.PI / 2); await sleep(1500); await S.settle();

S.tStart = S.now();
S.chapter('Morning (朝) · カフェ みなと: ordering', 'ちゅうもん'); await sleep(2000);
await S.route([[5.2, 19.5], [7.4, 19.5], [9.4, 19.4], [11.2, 19.4]], .25);
const signs = await p.evaluate(() => __G.tappables.map(m => { const v = m.getWorldPosition(m.position.clone()); const i = m.userData.info || {}; return { ro: i.ro, jp: (i.ruby || []).map(r => r[0]).join(''), x: +v.x.toFixed(2), y: +v.y.toFixed(2), z: +v.z.toFixed(2) }; }).filter(s => s.x > 5 && s.x < 16 && s.z > 14.5 && s.z < 24.5));
S.log.push({ signs }); console.log('signs', JSON.stringify(signs));
const menu = signs.find(s => /メニュー/.test(s.jp)) || signs.find(s => /menyū|menu/i.test(s.ro || ''));
S.chapter('Read the menu board (click)', 'メニュー');
if (menu) { await S.face(menu.x, menu.z, menu.y, 1.0); await sleep(800); }
await p.evaluate(() => __G.tapAt(0, 0)); await sleep(1400);
const card = await S.shown('card'); S.check('The menu board reads out (reading + translation)', /メニュー/.test(card), card); await S.still('menu-card');
await S.cursor(true); await p.locator('#saveBtn').hover(); await sleep(700); await p.locator('#saveBtn').click(); await sleep(1500);
S.check('Saved to the notebook', /notebook|手帐/.test(await S.shown('saved')), await S.shown('saved'));
await p.locator('#closeBtn').click(); await S.cursor(false); await sleep(600);

S.chapter('The barista: E · ask for water (お水を ください)', 'お水');
await toBarista();
const t1 = await talk({ order: /水/, more: /だいじょうぶ/ });
S.check('Water is self-service: she points to it', t1.includes('water'), t1.join(' > ')); await sleep(800);
S.chapter('Self-service water: pour a glass (注ぐ)', '注ぐ');
await S.route([[12.6, 21.0], [13.3, 22.3]], .2); await S.face(13.9, 23.3, .95, .7);
await S.useE(/注ぐ/, [[13.9, 23.4, .9], [13.7, 23.4, .9]], 'Water');
await sleep(3500); await S.still('water');
S.chapter('Drink it: E', '飲む'); await drinkUp('Water');

S.chapter('Order a coffee: hot, for here (ホット・店内)', 'ホット・店内');
const y0 = await yen();
await S.route([[12.4, 20.8], [11.2, 19.4]], .2); await toBarista();
const t2 = await talk({ order: /コーヒー/, coffee: /ホット/, here: /店内/ });
const y1 = await yen();
S.check('Hot, for here, paid 300円', t2.includes('hot') && t2.includes('in') && y0 - y1 === 300, `${t2.join(' > ')} · ${y0} → ${y1}`);
await S.still('mug');
S.chapter('Drink it: E', '飲む'); await drinkUp('Hot coffee (mug)');

S.chapter('Again: iced, to go (アイス・持ち帰り)', 'アイス・持ち帰り');
await sleep(500); await toBarista();
const t3 = await talk({ order: /コーヒー/, coffee: /アイス/, here: /持ち帰り/ });
const y2 = await yen();
S.check('Iced, to go, paid 300円', t3.includes('ice') && t3.includes('out') && y1 - y2 === 300, `${t3.join(' > ')} · ${y1} → ${y2}`);
await S.still('togo');
S.chapter('Out the door with it, drink it outside', '外で 飲む');
await S.route([[9.4, 18.6], [7.4, 19.5], [4.6, 19.5], [3.6, 18.6]], .3); await S.face(0, 16, 1.5, 1.0);
await drinkUp('Iced coffee (to go)');
await S.end('cafe-order', URL);

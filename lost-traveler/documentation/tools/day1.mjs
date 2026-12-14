// Day 1, the main mission only, in one take: every stop on the mission card, in order, and nobody else.
// 駅員さん at the 窓口 → 田中先生 at the 受付 → the first class → カフェ (order a coffee) → back to 田中先生 (a place to stay)
// → さくら荘 (佐藤さん) → dinner (ラーメン 一番) → room 201: the にっき → おやすみなさい → 1日目 クリア！
// From the very start: the title screen, click つづける (a save at the first stop of Day 1, made before the take), ride
// into 1番線, step off the train. (はじめる's passport, note and tour are their own recording, ../new-game.) No side talks:
// the classmates, ディエゴ, the café guests, the walkers and the wrong doors at さくら荘 are left alone.
// Walking is real (W, Shift to run on the street) along paths found with the game's own floors and colliders (walknav.mjs).
//   node day1.mjs <outDir>             the whole take
//   FROM=cafe node day1.mjs <outDir>   start at a later stop (for testing a leg: the mission is moved there, you are placed near it)
import fs from 'fs';
import { open, sleep, pos } from './lib.mjs';
import { WALKNAV } from './walknav.mjs';
const OUT = process.argv[2] || 'out-day1'; fs.mkdirSync(OUT, { recursive: true });
const FROM = process.env.FROM || '';
const URL = 'http://localhost:8000/firstperson/?debug' + (FROM ? '&title=0' : '');
const NAME = process.env.NAME || 'Marie';
const EXPOSE = `window.__G = { get talking() { return talking; }, get holding() { return holding; }, get yen() { return yen; }, get seated() { return seated; },
  get goalStep() { return goalStep; }, goalAt, goalReach, GOAL_STEPS, voiceSpeaking, seats, findTarget, get lessonStep() { return lessonStep; },
  STA, SCH, SKS, RAMEN, cafeDoor, slideDoors, movers, restroom, colliders, RADIUS, ROOM201, setTime: typeof setTime === 'function' ? setTime : null, tapAt, tappables,
  TITLE, TT, camera, TRAIN, VIA, passportEl, noteEl, get tourI() { return tourI; } };
// where a title menu word is on screen: points over the seat back, tried with the game's own hit test (titleHit)
window.__titleSpot = id => { const i = TITLE.ids.indexOf(id), hits = [];
  for (let y = 0; y < innerHeight; y += 6) for (let x = 0; x < innerWidth; x += 6) if (titleHit({ clientX: x, clientY: y }) === i) hits.push([x, y]);
  if (!hits.length) return null; const n = hits.length; return [hits.reduce((s, h) => s + h[0], 0) / n, hits.reduce((s, h) => s + h[1], 0) / n]; };
// frame stalls: every frame that took longer than 90 ms, by wall clock (to check the take for hitches)
window.__stalls = []; { let last = performance.now(); const f = () => { const t = performance.now(); if (t - last > 90) __stalls.push({ wall: Date.now(), ms: Math.round(t - last) }); last = t; requestAnimationFrame(f); }; requestAnimationFrame(f); }` + WALKNAV;
// the save つづける picks up: Day 1, the mission card at its first stop, 2000円, nothing done yet, at the station (spot null:
// you ride in to 1番線). The name (マリー · Marie) and "tour seen" are set by open().
const SAVE = { v: 2, day: 1, yen: 2000, goal: 'ekiin', nb: [], stamps: [], met: [], spot: null };
const { b, ctx, p, tVideo, errors, finish } = await open(URL, OUT, { expose: EXPOSE, init: FROM ? null : new Function(`try { localStorage.setItem('save', ${JSON.stringify(JSON.stringify(SAVE))}); } catch (e) {}`) });
const chapters = [], checks = [], log = [], stills = [];
const now = () => +((Date.now() - tVideo) / 1000).toFixed(2);
const chapter = (en, jp) => { chapters.push({ t: now(), en, jp }); console.log(now(), '§', en); };
const check = (name, ok, detail = '') => { checks.push({ name, pass: !!ok, detail: String(detail).slice(0, 220), t: now() }); console.log(ok ? 'PASS' : 'FAIL', name, String(detail).slice(0, 140)); };
let shotN = 0; const still = async n => { stills.push({ n: `${String(++shotN).padStart(2, '0')}-${n}`, t: now() }); };   // cut from the edited video afterwards (stills.py)
const txt = `const T = el => { if (!el) return ''; const c = el.cloneNode(true); c.querySelectorAll('rt').forEach(r => r.remove()); return c.textContent.replace(/\\s+/g, ' ').trim(); };`;
const shown = id => p.evaluate(`(() => { ${txt} const s = document.getElementById('${id}'); if (!s) return ''; const r = s.getBoundingClientRect(), cs = getComputedStyle(s); return r.width > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > .1 ? T(s) : ''; })()`);
const prompt = () => shown('seat');
const cap = () => p.evaluate(`(() => { ${txt} return ['ramenCap'].map(id => { const e = document.getElementById(id); return e && e.classList.contains('on') ? T(e) : ''; }).filter(Boolean).join(' | '); })()`);
async function waitCap(re, ms = 30000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { const c = await cap(); if (re.test(c)) return c; await sleep(150); } return null; }
const face = (x, z, y = null, dur = 1) => p.evaluate(a => __faceTo(...a), [x, z, y, dur]);
const cursor = on => p.evaluate(v => { window.__hideCursor = !v; }, on);
const goal = () => p.evaluate(() => __G.GOAL_STEPS[__G.goalStep].id);
async function waitFor(fn, ms = 30000, every = 200, arg) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await p.evaluate(fn, arg)) return true; await sleep(every); } return false; }
async function waitGoal(id, ms = 20000) { return waitFor(id => __G.GOAL_STEPS[__G.goalStep].id === id, ms, 200, id); }
async function clickEl(sel) {
  const l = p.locator(sel).first(); const r = await l.boundingBox(); if (!r) return false;
  await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 25 }); await sleep(450); await l.click(); return true;
}

// ---- walking: real keys along a path from the game's own floors and colliders
async function leg(x, z, { near = .35, run = false, timeout = 30000 } = {}) {
  await p.evaluate(([x, z]) => { window.__steer = { x, z, pitch: 0 }; }, [x, z]);
  await sleep(120);
  if (run) await p.keyboard.down('Shift');
  await p.keyboard.down('w');
  const t0 = Date.now(); let d = 99, best = 99, bestT = Date.now();
  while (Date.now() - t0 < timeout) {
    d = await p.evaluate(([x, z]) => Math.hypot(player.pos.x - x, player.pos.z - z), [x, z]); if (d < near) break;
    if (run && d < 1.5) { run = false; await p.keyboard.up('Shift'); }   // walk the last bit, so the turn at the waypoint is tight
    if (d < best - .05) { best = d; bestT = Date.now(); } else if (Date.now() - bestT > 1500) break;   // stuck against something
    await sleep(30);
  }
  await p.keyboard.up('w'); if (run) await p.keyboard.up('Shift');
  await p.evaluate(() => { window.__steer = null; });
  return d;
}
// walk to (x, z) on the floor at height fy (null: any). run: Shift on the long, level stretches
async function go(x, z, { fy = null, near = .3, run = false, pad = 10, label = '', tol = .45, key = null } = {}) {
  // key: a path searched before the take, from where this walk is expected to start (a search during the take stalls the
  // page's rendering for a moment); used when you stand within a metre of that start
  let via = null;
  if (key && PATHS[key]) { const me = await pos(p); const st = PATHS[key]; if (Math.hypot(me.x - st.from[0], me.z - st.from[1]) < 1.0) via = st.path; else log.push({ pathMissed: key, me, from: st.from }); }
  for (let attempt = 0; attempt < 4; attempt++) {
    // via: a path found before the take (a long search stalls the page's rendering)
    const path = via && !attempt ? via : await p.evaluate(([x, z, fy, pad, tol]) => __walkPath(x, z, { fy, pad, tol }), [x, z, fy, pad, tol]);
    if (!path) { log.push({ noPath: { label, to: [x, z, fy], from: await pos(p) } }); check(`Path found: ${label}`, false, JSON.stringify(await pos(p))); return false; }
    let stuck = false;
    for (let i = 0; i < path.length; i++) {
      const [px, pz, pf] = path[i], last = i === path.length - 1;
      const me = await p.evaluate(() => ({ x: player.pos.x, z: player.pos.z, fy: player.fy }));
      const L = Math.hypot(px - me.x, pz - me.z), level = Math.abs(pf - me.fy) < .05;
      const d = await leg(px, pz, { near: last ? near : .2, run: run && level && L > 4 });
      if (d > (last ? near + .25 : .6)) { stuck = true; break; }
    }
    const q = await pos(p); const left = Math.hypot(q.x - x, q.z - z);
    if (!stuck && left < Math.max(near, tol) + .3) { log.push({ walked: label, at: q }); return true; }
    // a closed sliding door in the way (the school's): open it with E, as a player would
    const door = await p.evaluate(() => { const d = __G.slideDoors.find(d => d.target < .5 && Math.abs(player.pos.x - d.x) < 1.3 && player.pos.z > d.z0 - 1 && player.pos.z < d.z1 + 1); return d ? { x: d.x, z: (d.z0 + d.z1) / 2 } : null; });
    if (door) { await face(door.x, door.z, 1.3, .6); await sleep(300); const pr = await prompt(); log.push({ doorOpened: door, pr }); if (/開/.test(pr)) { await p.keyboard.press('e'); await sleep(1200); continue; } }
    log.push({ why: await p.evaluate(() => { const x = player.pos.x + .15, z = player.pos.z, fy = player.fy; const r = {};
      r.movers = __G.movers.filter(m => Math.abs(x - m.g.position.x) < 1.15 && Math.abs(z - m.g.position.z) < 2.2).map(m => [m.g.name, m.g.position.x.toFixed(2), m.g.position.z.toFixed(2), Object.keys(m).join('/')]);
      const R = __G.RADIUS; r.cols = __G.colliders.filter(b => b.max.y > .35 && b.min.y < 1.7 && x > b.min.x - R && x < b.max.x + R && z > b.min.z - R && z < b.max.z + R).map(b => [b.min.x, b.max.x, b.min.z, b.max.z, b.min.y, b.max.y].map(v => +v.toFixed(2)));
      r.rest = __G.restroom.door ? [__G.restroom.x, __G.restroom.z0, __G.restroom.z1, __G.restroom.open] : null; return r; }) });
    log.push({ stuck: { label, at: q, attempt, path, fy: await p.evaluate(() => player.fy), ring: await p.evaluate(() => { const o = []; for (let k = 0; k < 8; k++) { const x = player.pos.x + Math.cos(k * Math.PI / 4) * .15, z = player.pos.z + Math.sin(k * Math.PI / 4) * .15; const f = floorAt(x, z, player.fy); o.push(f === null ? 'nofloor' : blocked(x, z, f) ? 'blocked' : 'ok'); } return o.join(','); }) } }); await sleep(1200);   // a car or someone in the way: wait, then find the way again
  }
  check(`Walked to ${label}`, false, JSON.stringify(await pos(p))); return false;
}
// press E on something: face it, check the prompt reads right
async function useE(re, aims, label) {
  let pr = await prompt();
  for (const a of aims) { if (re.test(pr)) break; await face(a[0], a[1], a[2] ?? null, .5); await sleep(350); pr = await prompt(); }
  const ok = re.test(pr); check(`${label}: prompt ${re}`, ok, pr);
  if (ok) { await sleep(400); await p.keyboard.press('e'); }
  return ok;
}
// a conversation: Enter for the next line once it is typed out and the voice is done; a reply picked by pick(state)
// (a number; default: the first one that isn't a "miss")
async function talk(pick = () => null, { readMs = 700, choiceMs = 1500, timeout = 240000 } = {}) {
  const lines = []; const t0 = Date.now(); let lastKey = '';
  for (let i = 0; i < 40 && !(await p.evaluate(() => !!__G.talking)); i++) await sleep(100);
  while (Date.now() - t0 < timeout) {
    const s = await p.evaluate(() => {
      const T = __G.talking; if (!T) return null;
      const L = T.line || {};
      const txt = el => { if (!el) return ''; const c = el.cloneNode(true); c.querySelectorAll('rt').forEach(r => r.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };
      return { i: T.i, done: !!T.done, hold: !!T.hold, after: T.after !== undefined, jp: L.jp || '', id: L.id || '', by: L.by || 'npc', speaking: __G.voiceSpeaking(),
        choices: L.choices && !(T.after !== undefined) ? [...document.querySelectorAll('#talk .ch .rp')].map(txt) : null, miss: L.choices ? L.choices.map(c => !!c.miss) : null };
    });
    if (!s) return lines;
    const key = s.i + '|' + s.jp;
    if (key !== lastKey) { lastKey = key; lines.push({ t: now(), id: s.id, by: s.by, jp: s.jp.slice(0, 70) }); }
    if (s.hold || !s.done) { await sleep(150); continue; }
    if (s.choices && s.choices.length) {
      await sleep(choiceMs);
      let k = pick(s); if (k == null || k < 0) k = s.miss.findIndex(m => !m); if (k < 0) k = 0;
      lines[lines.length - 1].picked = s.choices[k];
      await p.keyboard.press(String(k + 1)); await sleep(500);
      continue;
    }
    if (s.speaking) { await sleep(150); continue; }
    await sleep(readMs);
    const again = await p.evaluate(() => __G.talking ? __G.talking.i + '|' + ((__G.talking.line || {}).jp || '') : null);
    if (again === key && !(await p.evaluate(() => __G.talking && (__G.talking.hold || __G.voiceSpeaking())))) await p.keyboard.press('Enter');
    await sleep(250);
  }
  return lines;
}
const talks = {};

// ---- the stops
const PLATFORM = { x: 29.17, z: -74.64 };
const BELL = { x: -20.6, z: 13.25 }, DESK = { x: -19.75, z: 13.5 };   // the 受付 bell, and a free spot in front of it
const STEPS = {
  async ekiin() {
        chapter('Down to the ticket gates, to the station office window (窓口)', '窓口へ');
    const ok = await go(6.85, -87.6, { fy: .15, label: 'the 窓口', near: .3, key: 'madoguchi' });
    await face(8.6, -87.6, 1.45, .8); await sleep(400); await still('madoguchi');
    chapter('Ask the 駅員さん: E · 日本語学校は どこですか？', '駅員さんに 聞く');
    await useE(/聞/, [[8.6, -87.3, 1.4], [8.6, -87.9, 1.4]], '窓口');
    talks.ekiin = await talk(s => s.choices.findIndex(t => /学校/.test(t)));
    check('The 駅員さん gives the way; the card moves on to the school 受付', await waitGoal('uketsuke'), await goal());
  },
  async uketsuke() {
    chapter('Out the east exit, left, straight along the street to the school', '学校へ');
    await go(DESK.x, DESK.z, { fy: null, run: true, pad: 14, label: 'the school 受付', near: .3, tol: .3, key: 'school' });
    await face(BELL.x, BELL.z, 1.2, .8); await sleep(400); await still('uketsuke');
    chapter('Ring the bell at the 受付: E · greet 田中先生', '受付・あいさつ');
    await useE(/呼|よぶ/, [[BELL.x, BELL.z + .3, 1.1], [BELL.x, BELL.z - .3, 1.1]], '受付 bell');
    talks.tanaka1 = await talk();
    check('After the greeting the card says: take the class', await waitGoal('class'), await goal());
  },
  async class() {
    chapter('Down the hallway to the classroom: sit at a desk', '教室・席に すわる');
    const seat = await p.evaluate(() => { const g = __G.GOAL_STEPS[__G.goalStep].at(); return __G.seats.filter(s => s.x > __G.SCH.part && s.x < __G.SCH.fx && s.z > 17.5 && s.z < __G.SCH.z1 && (!s.when || s.when()))
      .map(s => ({ x: s.x, z: s.z, yaw: s.yaw, d: Math.hypot(s.x - g.x, s.z - g.z) })).sort((a, b) => a.d - b.d)[0]; });
    log.push({ seat });
    // the desks stand close: walk to the nearest free spot by the chair, then E
    await go(seat.x, seat.z, { fy: null, label: 'a classroom desk', near: .3, pad: 8, tol: 1.0, key: 'desk' });
    await face(seat.x, seat.z, .6, .6); await sleep(300);
    await useE(/座/, [[seat.x, seat.z, .5]], 'Classroom chair');
    const on = await waitFor(() => __G.lessonStep >= 0 && document.querySelector('.on #lesson, #lesson.on, [id^=lesson].on'), 6000);
    check('The chime rings and 田中先生\'s first lesson opens', on || (await p.evaluate(() => __G.lessonStep >= 0)));
    chapter('The first lesson: 〜をください', '授業：〜をください');
    await sleep(2500); await still('lesson-1');
    const read = [7000, 7000, 8000, 6000];
    for (let i = 0; i < 4; i++) {
      if (i) chapter(['', 'Drinks: コーヒー・お茶・ジュース', 'Hot or iced? Here or to go?', 'Your turn: コーヒーをください'][i], ['', 'のみもの', 'ホット・アイス・店内・持ち帰り', 'いってみよう'][i]);
      await sleep(read[i]); if (i) await still(`lesson-${i + 1}`);
      await p.keyboard.press('Space'); await sleep(900);
    }
    check('Class over: it\'s noon, and the card says the café', await waitGoal('cafe'), await goal());
    await sleep(2500);
    await p.keyboard.press('e'); await sleep(1500);   // stand up
  },
  async cafe() {
    chapter('Across the street to カフェ みなと', 'カフェへ');
    await go(11.2, 19.4, { label: 'the café counter', run: true, pad: 12, near: .25, key: 'cafe' });
    const R = await p.evaluate(() => __G.cafeDoor.reg);
    await face(R.x, R.z, 1.45, .7); await sleep(300); await still('cafe');
    chapter('Order a coffee: E · コーヒーを ください · ホットで · 店内で', 'コーヒーを 注文する');
    const y0 = await p.evaluate(() => __G.yen);
    await useE(/注文/, [[R.x, R.z + .3, 1.45], [R.x, R.z - .3, 1.45]], 'Barista');
    const plan = { order: /コーヒー/, coffee: /ホット/, here: /店内/ };
    talks.cafe = await talk(s => { const w = plan[s.id]; return w ? s.choices.findIndex(t => w.test(t)) : null; }, { readMs: 600 });
    const y1 = await p.evaluate(() => __G.yen);
    check('Ordered and paid (300円)', y0 - y1 === 300, `${y0} → ${y1}`);
    for (let i = 0; i < 40 && !(await p.evaluate(() => !!__G.holding)); i++) await sleep(250);
    await sleep(1200); await still('coffee');
    chapter('Drink it: E', '飲む');
    for (let i = 0; i < 6 && (await p.evaluate(() => !!__G.holding)); i++) { await p.keyboard.press('e'); await sleep(2600); }
    check('Coffee done; the card says back to 田中先生 for a place to stay', await waitGoal('tanakaRoom'), await goal());
  },
  async tanakaRoom() {
    chapter('Back to the school 受付', '受付に もどる');
    await go(DESK.x, DESK.z, { label: 'the school 受付 again', run: true, pad: 12, near: .3, tol: .3, key: 'school2' });
    await face(BELL.x, BELL.z, 1.2, .8); await sleep(300);
    chapter('Ring the bell: where will you stay? わかりません → さくら荘', 'どこに とまりますか');
    await useE(/呼|よぶ/, [[BELL.x, BELL.z + .3, 1.1], [BELL.x, BELL.z - .3, 1.1]], '受付 bell');
    talks.tanaka2 = await talk();
    check('田中先生 writes さくら荘 on a card; the card says find its sign', await waitGoal('sakurasou'), await goal());
    await sleep(3500); await still('night');   // the screen fades to 夜
  },
  async sakurasou() {
    chapter('Night (夜): find さくら荘, toward the station on the left', '夜・さくら荘を さがす');
    const S = await p.evaluate(() => ({ wall: __G.SKS.wall, dz: __G.SKS.door.z }));
    await go(S.wall + 1.0, S.dz, { fy: .15, label: 'さくら荘, door 101', run: true, pad: 12, near: .3, key: 'sakura' });
    await face(S.wall, S.dz, 1.5, .8); await sleep(500); await still('sakurasou');
    chapter('Knock at 101, the manager: E · こんばんは · はじめまして', 'ノック・佐藤さん');
    await useE(/ノック|叩/, [[S.wall, S.dz + .3, 1.4], [S.wall, S.dz - .3, 1.4]], 'Door 101');
    talks.sato = await talk();
    check('佐藤さん: room 201 · おやすみなさい; the card says eat dinner', await waitGoal('dinner'), await goal());
  },
  async dinner() {
    chapter('Dinner: ラーメン 一番, across the street', '晩ごはん・ラーメン');
    await go(4.9, -17, { fy: .15, label: 'the ramen shop door', run: true, pad: 10, near: .3, key: 'ramen' });
    await face(8, -17, 1.6, .6); await sleep(400);
    await useE(/開/, [[8, -16.8, 1.5]], 'Ramen shop door'); await sleep(1300);
    await go(7.55, -15.15, { label: 'the ticket machine', near: .25, pad: 4, key: 'ticket' });
    await face(6.45, -15.1, 1.25, .8); await sleep(400);
    chapter('Buy a ticket at the 券売機: 1000円, しょうゆラーメン, おつり', '食券を 買う');
    await p.keyboard.press('e'); await sleep(1200); await cursor(true);
    check('Ticket machine opens', await p.evaluate(() => document.getElementById('tm').classList.contains('on')));
    await p.mouse.move(700, 600, { steps: 12 }); await sleep(500);
    await clickEl('#tm [data-in="1000"]'); await sleep(1500);
    await clickEl('#tm .bt[data-i="0"]'); await sleep(1600); await still('ticket');
    await clickEl('#tm [data-change]'); await sleep(1800);
    await clickEl('#tm [data-x]'); await sleep(400); await cursor(false); await sleep(800);
    chapter('Sit at the counter: E · the cook takes the ticket', 'カウンターに すわる');
    await go(8.3, -16.9, { near: .4, pad: 4, label: 'into the shop', key: 'inshop' }); await go(10.95, -17.5, { near: .25, pad: 4, label: 'a counter stool', key: 'stool' });
    await face(10.95, -19, 1.1, .6); await sleep(300);
    await useE(/座/, [[10.95, -19, 1.0]], 'Counter stool'); await sleep(2000);
    let c = await waitCap(/お待たせ/, 60000); check('The cook makes it: お待たせしました！', c, c || ''); await sleep(2500); await still('ramen');
    chapter('Eat: E (いただきます)', '食べる');
    for (let i = 0; i < 4; i++) { await p.keyboard.press('e'); await sleep(i ? 2100 : 2600); }
    c = await waitCap(/ごちそうさま/, 8000); check('ごちそうさまでした', c, c || '');
    check('おなか いっぱい: the card says room 201, the diary', await waitGoal('diary', 8000), await goal());
    await sleep(2500);
    await p.keyboard.press('e'); await sleep(1200);   // the bowl back up on the counter
    await waitCap(/ありがとうございました/, 20000); await sleep(1500);
    await p.keyboard.press('e'); await sleep(1500);   // stand up
  },
  async diary() {
    chapter('Home: up the さくら荘 stairs to room 201', '201号室へ');
    await go(6.0, -17, { label: 'out of the ramen shop', near: .35, pad: 4, key: 'out' });
    await go(-9.3, -33.0, { fy: 3.0, label: 'room 201, upstairs', run: true, pad: 8, near: .25, key: 'home' });
    await go(-9.35, -33.75, { label: 'the 201 door', near: .2, pad: 3, key: 'door201' });
    await face(-10.2, -33.75, 1.4, .6); await sleep(300); await still('door-201');
    await useE(/開/, [[-10.2, -33.75, 1.2], [-10.2, -34.1, 1.2]], 'Room 201 door'); await sleep(1400);
    await leg(-10.6, -33.95, { near: .3 }); await leg(-11.2, -33.9, { near: .3 });
    chapter('The bedroom: sit at the desk, the にっき opens', 'つくえ・にっき');
    await leg(-12.6, -34.3, { near: .3 }); await leg(-14.3, -34.4, { near: .3 }); await leg(-14.7, -32.45, { near: .25 });
    await face(-14.7, -31.4, 1.4, .6);
    await useE(/開/, [[-14.8, -31.3, 1.3]], 'Bedroom door'); await sleep(1500);
    await leg(-14.8, -31.6, { near: .3 }); await leg(-15.0, -30.6, { near: .3 }); await leg(-16.4, -29.5, { near: .25 });
    await face(-16.95, -29.5, .6, .6);
    await useE(/座/, [[-17.0, -29.6, .5], [-17.0, -29.3, .5]], 'Desk chair'); await sleep(2500);
    check('The diary opens', await p.evaluate(() => !!document.querySelector('#nbk .dsleep')));
    await cursor(true); await still('diary');
    chapter('Write today\'s page: fill in the blanks', 'にっきを 書く');
    let filled = 0;
    for (let i = 0; i < 12; i++) {
      const c = p.locator('#nbk .chip[data-o="0"]').first(); if (!(await c.count())) break;
      await c.hover(); await sleep(700); await c.click(); filled++; await sleep(1800);
    }
    check('Diary blanks filled', filled >= 1, filled + ' blanks'); await still('diary-filled');
    chapter('おやすみなさい → 1日目 クリア！', 'おやすみなさい');
    const sl = p.locator('#nbk .dsleep'); check('おやすみなさい button (no TEST label)', (await sl.count()) && !/TEST/.test(await sl.innerText()), (await sl.count()) ? await sl.innerText() : 'missing');
    await sl.hover(); await sleep(800); await sl.click(); await cursor(false);
    check('Day 1 complete: 1日目 クリア！', await waitGoal('day1done', 8000) || await waitGoal('jihanki', 30000), await goal());
    const d0 = Date.now(); let day2 = false;
    while (Date.now() - d0 < 25000) { if (/2日目|DAY 2/.test(await p.evaluate(() => document.body.innerText))) { day2 = true; break; } await sleep(250); }
    check('Wake up on Day 2 (2日目)', day2); await sleep(1500); await still('day2');
    await sleep(5000);
  },
};
const ORDER = ['ekiin', 'uketsuke', 'class', 'cafe', 'tanakaRoom', 'sakurasou', 'dinner', 'diary'];
// where a leg starts when testing it on its own (FROM=…): the place the leg before ends
const START = { ekiin: [PLATFORM.x, PLATFORM.z, 'PL'], uketsuke: [6.85, -87.6, .15], class: [DESK.x, DESK.z, .15], cafe: [-17.5, 19, 'SCH'],
  tanakaRoom: [11.2, 19.4, .15], sakurasou: [DESK.x, DESK.z, .15], dinner: [-8.6, -33.75, .15], diary: [10.95, -17.5, .15] };

await p.waitForFunction(() => window.__G && window.__walkPath && window.player && __G.cafeDoor.reg && __G.ROOM201.FY && !document.getElementById('loading'), null, { timeout: 180000 });
await p.mouse.move(900, 600); await cursor(false);
const first = FROM || 'ekiin';
// ---- before the take (off camera): every walking path, searched from where each walk is expected to start
const SEAT = await p.evaluate(() => { const g = __G.GOAL_STEPS.find(s => s.id === 'class').at(); const s = __G.seats.filter(s => s.x > __G.SCH.part && s.x < __G.SCH.fx && s.z > 17.5 && s.z < __G.SCH.z1 && (!s.when || s.when()))
  .map(s => ({ x: s.x, z: s.z, d: Math.hypot(s.x - g.x, s.z - g.z) })).sort((a, b) => a.d - b.d)[0]; return s; });
const SK = await p.evaluate(() => ({ x: __G.SKS.wall + 1.0, z: __G.SKS.door.z }));
const PLAN = {   // key: [from x, z, floor], [to x, z], options. The talks leave you where they put you (田中先生's: -20.75, 13.9; the barista's: 12, 18.17)   (floor 'PL' = the platform, 'SCH' = the school floor)
  madoguchi: [[29.17, -74.64, 'PL'], [6.85, -87.6], { fy: .15, pad: 10 }],
  school: [[6.9, -87.4, .15], [DESK.x, DESK.z], { pad: 14, tol: .3 }],
  desk: [[-20.75, 13.9, .15], [SEAT.x, SEAT.z], { pad: 8, tol: 1.0 }],
  cafe: [[-17.9, 20.1, 'SCH'], [11.2, 19.4], { pad: 12 }],
  school2: [[12.0, 18.17, .15], [DESK.x, DESK.z], { pad: 12, tol: .3 }],
  sakura: [[-20.75, 13.9, .15], [SK.x, SK.z], { fy: .15, pad: 12 }],
  ramen: [[SK.x + .2, SK.z, .15], [4.9, -17], { fy: .15, pad: 10 }],
  ticket: [[4.8, -17.2, .15], [7.55, -15.15], { pad: 4 }],
  inshop: [[7.5, -15.3, .15], [8.3, -16.9], { pad: 4 }],
  stool: [[8.0, -16.7, .15], [10.95, -17.5], { pad: 4 }],
  out: [[10.76, -17.5, .15], [6.0, -17], { pad: 4 }],
  home: [[5.7, -16.65, .15], [-9.3, -33.0], { fy: 3.0, pad: 8 }],
  door201: [[-9.3, -32.85, 3.0], [-9.35, -33.75], { pad: 3 }],
};
const PATHS = {};
for (const [k, [from, to, o]] of Object.entries(PLAN)) {
  const path = await p.evaluate(([from, to, o]) => { const s = { x: player.pos.x, z: player.pos.z, fy: player.fy };
    player.pos.x = from[0]; player.pos.z = from[1]; player.fy = from[2] === 'PL' ? __G.STA.PL : from[2] === 'SCH' ? __G.SCH.FL : from[2];
    const r = __walkPath(to[0], to[1], o); player.pos.x = s.x; player.pos.z = s.z; player.fy = s.fy; return r; }, [from, to, o]);
  PATHS[k] = { from, path }; if (!path) console.log('no path ahead for', k);
}
log.push({ paths: Object.fromEntries(Object.entries(PATHS).map(([k, v]) => [k, v.path ? v.path.length : null])) });

if (FROM) {   // testing a leg: place the player, move the mission card there
  const [x, z, f] = START[first];
  await p.evaluate(([x, z, f, id]) => { const fy = f === 'PL' ? __G.STA.PL : f === 'SCH' ? __G.SCH.FL : f; player.pos.x = x; player.pos.z = z; player.fy = fy;
    if (id !== 'ekiin') __G.goalReach(__G.goalAt(id)); }, [x, z, f, first]);
  if (first === 'ekiin') await p.evaluate(() => { const t = __G.GOAL_STEPS[0].at(); __faceTo(t.x, t.z, null, .05); });
  await sleep(1500);
  check('Mission card at the right stop', (await goal()) === first, await goal());
} else {
  await p.waitForFunction(() => __G.TITLE.menuMesh, null, { timeout: 60000 });
  check('A saved game: the title menu is 設定 · つづける · はじめる', await p.evaluate(() => __G.TITLE.ids.join() === 'set,cont,go'), await p.evaluate(() => __G.TITLE.ids.join()));
}
await p.mouse.move(1100, 650); await cursor(false);
await p.evaluate(() => __REC.start()); await sleep(1200); await p.evaluate(() => __REC.clap()); await sleep(1500);
// let it render steadily before the first chapter (a stall here once froze a take's opening)
for (let i = 0; i < 20; i++) { const fps = await p.evaluate(() => new Promise(r => { let n = 0; const s = performance.now(); const f = () => { n++; if (performance.now() - s < 1000) requestAnimationFrame(f); else r(n); }; requestAnimationFrame(f); })); if (fps >= 45) break; }
const tStart = now();
if (!FROM) {
  // ---- the beginning: the title screen on the train
  chapter('Lost Traveler · the title screen: riding the train toward みなと', 'タイトル');
  await sleep(6000); await still('title');
  chapter('Click つづける (CONTINUE) on the seat back', 'つづける');
  const goAt = await p.evaluate(() => __titleSpot('cont')).catch(e => String(e));
  log.push({ continueButton: goAt });
  await cursor(true);
  if (Array.isArray(goAt)) { await p.mouse.move(goAt[0], goAt[1], { steps: 30 }); await sleep(900); await still('title-continue'); await p.mouse.click(goAt[0], goAt[1]); }
  else { await p.keyboard.press('Enter'); }
  await sleep(300); await cursor(false);
  check('つづける clicked: the save is loaded, the train runs in to みなと', await p.evaluate(() => __G.TITLE.go && __G.TITLE.cont), JSON.stringify(goAt));
  await sleep(2500);
  chapter('Into みなと, platform 1', 'みなと駅・1番線');
  check('The train stops at みなと', await waitFor(() => __G.TRAIN.state === 'dwell' && !__G.TITLE.on, 60000), await p.evaluate(() => __G.TRAIN.state));
  await sleep(1500); await still('okaerinasai');
  check('Welcome back (おかえりなさい): no passport, note or tour', await p.evaluate(() => !__G.passportEl.classList.contains('on') && !__G.noteEl.classList.contains('on') && __G.tourI === -1));
  check('The mission card: Day 1, ask the station staff', (await goal()) === 'ekiin', await goal());
  await sleep(2000);
  // off the train
  chapter('Stand up and step off onto platform 1', '1日目・みなと駅');
  const viaZ = await p.evaluate(() => __G.VIA.z);
  await leg(29.2, viaZ + .35, { near: .4 });
  await leg(29.2, viaZ - 3.0, { near: .4 });
  check('Stepped off onto the platform', await p.evaluate(() => Math.abs(player.fy - __G.STA.PL) < .1 && player.pos.z < __G.VIA.z - 2), JSON.stringify(await pos(p)));
  await p.evaluate(() => { const t = __G.GOAL_STEPS[0].at(); return __faceTo(t.x, t.z, null, 1.5); }); await sleep(2000); await still('platform');
}
for (const id of ORDER.slice(ORDER.indexOf(first))) {
  const t0 = now();
  try { await STEPS[id](); } catch (e) { check(`Step ${id} ran`, false, String(e)); console.log(e); break; }
  log.push({ step: id, from: t0, to: now(), goal: await goal() });
  if (process.env.ONLY || process.env.UNTIL === id) break;
}
chapter('End', '');
const stalls = (await p.evaluate(() => __stalls)).map(s => ({ t: +((s.wall - tVideo) / 1000).toFixed(2), ms: s.ms })).filter(s => s.t > tStart);
log.push({ talks, stalls, clapWall: await p.evaluate(() => __REC.clapWall) });
console.log('stalls over 90 ms during the take:', stalls.length, stalls.filter(s => s.ms > 300).map(s => `${s.t}s:${s.ms}ms`).join(' '));
const audio = await p.evaluate(() => __REC.stop());
fs.writeFileSync(`${OUT}/audio.webm`, Buffer.from(audio, 'base64'));
const capInfo = await finish(); log.push({ capture: capInfo }); console.log('capture', capInfo);
await ctx.close(); await b.close();
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify({ scene: 'day1-mission', url: URL, from: first, recorded: new Date().toISOString(), tStart, chapters, checks, stills, log, consoleErrors: errors }, null, 2));
console.log('done', checks.filter(c => !c.pass).length, 'failed;', errors.length, 'console errors');

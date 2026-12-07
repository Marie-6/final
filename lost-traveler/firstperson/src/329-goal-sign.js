// ---------------------------------------------------------------- goal tracker: a 駅名標 (station-name sign), top left
// Day 1 is a train line: previous stop ← current goal → next stop. The sign says what to do and where:
//   - what to do as the big headline in Japanese (furigana), its English/Chinese under it, an icon badge and progress dots (● ● ○ ○)
//   - in the world: an amber label + ▼ over the place (a big ▼ + metres once you're close), or an edge dot + ▸ when it's
//     off to the side or behind you: from any angle one of them is always on screen (the free step has neither)
// Hidden during conversations, in class and in settings.
//   goalReach(n)  moves the sign to step n (it never goes back). Steps have ids: goalAt('diary') gives the number.
//   Hooks: a script line with goal: 'id' (365), 362 after class, 36990 after dinner. The save keeps the id (3693).
const GOAL_STEPS = [
  { id: 'ekiin', name: [['駅員', 'えきいん'], ['さん', '']], icon: 'person', ro: 'Ekiin-san', ja: [['駅員','えきいん'],['さんに ',''],['学校','がっこう'],['への ',''],['道','みち'],['を きく','']], en: 'Ask the way to the school', zh: '问去学校的路',
    hint: { en: 'The station office window (窓口), by the ticket gates', zh: '车站的窗口，在检票口旁边' },
    prev: [['電車', 'でんしゃ']], next: [['受付', 'うけつけ']], at: () => ({ x: 8.6, z: -87.6, y: .15 }) },   // the 窓口 (3686, 3687)
  { id: 'uketsuke', name: [['受付', 'うけつけ']], icon: 'bell', ro: 'Uketsuke', ja: [['先生','せんせい'],['に あいさつする','']], en: 'Greet the teacher', zh: '跟老师打招呼',
    hint: { en: 'Inside the school, on the left of the street', zh: '在街道左边的学校里' },
    prev: [['みなと', ''], ['駅', 'えき']], next: [['教室', 'きょうしつ']], at: () => ({ x: -20.6, z: 13.25, y: SCH.FL }) },
  { id: 'class', name: [['教室', 'きょうしつ']], icon: 'school', ro: 'Kyōshitsu', ja: [['教室','きょうしつ'],['で ',''],['席','せき'],['に すわる','']], en: 'Take the class: sit at a desk', zh: '去上课：在课桌前坐下',
    hint: { en: 'Down the school hallway', zh: '沿着学校的走廊走' },
    prev: [['受付', 'うけつけ']], next: [['カフェ', '']], at: () => ({ x: -19.7, z: 21.3, y: SCH.FL }) },
  { id: 'cafe', name: [['カフェ', '']], icon: 'cup', ro: 'Kafe', ja: [['カフェで コーヒーを ',''],['注文','ちゅうもん'],['する','']], en: 'Order a coffee', zh: '点一杯咖啡',
    hint: { en: 'Across the street from the school', zh: '在学校对面的街上' },
    prev: [['教室', 'きょうしつ']], get next() { return studentLunchOn() ? [['昼', 'ひる'], ['ごはん', '']] : [['受付', 'うけつけ']]; }, at: () => cafeDoor.x ? { x: cafeDoor.x, z: cafeDoor.z, y: .15 } : null },
  // optional: only if you said いいですね to ディエゴ's lunch invitation (368946, 368947); his talk at his desk sets the goal on to tanakaRoom
  { id: 'lunch', optional: () => studentLunchOn(), name: [['昼', 'ひる'], ['ごはん', '']], icon: 'bowl', ro: 'Hirugohan', ja: [['ディエゴさんと ',''],['昼','ひる'],['ごはんを ',''],['食','た'],['べる','']], en: 'Have lunch with Diego', zh: '和迭戈一起吃午饭',
    hint: { en: 'He waits at his desk in the classroom, back row', zh: '他在教室最后一排的座位上等你' },
    prev: [['カフェ', '']], next: [['受付', 'うけつけ']], at: () => ({ x: -20.45, z: 19.85, y: SCH.FL }) },
  // after the café (3662-talk-tanaka-room.js → 3688-wrong-doors.js → 3689-talk-sato.js → 3407-diary-page.js)
  { id: 'tanakaRoom', name: [['受付', 'うけつけ']], icon: 'bell', ro: 'Uketsuke', ja: [['田中','たなか'],['先生','せんせい'],['に ',''],['住','す'],['む ところを きく','']], en: 'Back to Tanaka: ask about a place to stay', zh: '回去找田中老师：问住的地方',
    hint: { en: 'Ring the bell at the school reception again', zh: '再去按学校接待处的铃' },
    prev: [['カフェ', '']], next: [['さくら', ''], ['荘', 'そう']], at: () => ({ x: -20.6, z: 13.25, y: SCH.FL }) },
  { id: 'sakurasou', name: [['さくら', ''], ['荘', 'そう']], icon: 'flower', ro: 'Sakura-sō', ja: [['さくら',''],['荘','そう'],['の ',''],['看板','かんばん'],['を さがす','']], en: 'Find the さくら荘 sign', zh: '找到「さくら荘」的招牌',
    hint: { en: 'Toward the station, on the left of the street', zh: '在车站那边，街道的左边' },
    prev: [['受付', 'うけつけ']], next: [['ばんごはん', '']], at: () => ({ x: SKS.wall + .4, z: SKS.door ? SKS.door.z : -33.75, y: .15 }) },   // 佐藤さん's door (3689)
  // dinner: finish a meal anywhere, the ramen counter or a konbini hot snack (36990-eat-dinner.js); the pin shows the nearer door
  { id: 'dinner', name: [['ばんごはん', '']], icon: 'bowl', ro: 'Bangohan', ja: [['晩','ばん'],['ごはんを ',''],['食','た'],['べる','']], en: 'Eat dinner: ramen or the konbini', zh: '吃晚饭：拉面或便利店',
    hint: { en: 'The ramen shop or the konbini, on the street', zh: '街上的拉面店或便利店' },
    prev: [['さくら', ''], ['荘', 'そう']], next: [['にっき', '']], at: () => dinnerSpot() },
  // the last mission of every day: sit at the desk in your bedroom and write the diary (3692 opens it), then おやすみなさい
  { id: 'diary', name: [['にっき', '']], icon: 'book', ro: 'Nikki', ja: [['机','つくえ'],['で ',''],['日記','にっき'],['を ',''],['書','か'],['く','']], en: 'Sit at your desk and write your diary', zh: '坐到书桌前写日记',
    hint: { en: 'Room 201, the bedroom: sit on the desk chair, then press おやすみなさい', zh: '201号房间的卧室：坐到书桌椅子上，再按 おやすみなさい' },
    prev: [['ばんごはん', '']], next: [['おやすみ', '']], at: () => ({ x: -16.95, z: -29.5, y: 3.0 }) },   // the desk chair (2595)
  { id: 'day1done', name: [['2', ''], ['日目', 'にちめ']], icon: 'flower', ro: 'Futsuka-me', ja: [['1',''],['日目','にちめ'],[' クリア！','']], en: 'Day 1 complete! A new day in みなと', zh: '第一天完成！みなと的新一天', hint: null,
    prev: [['にっき', '']], next: [['2', ''], ['日目', 'にちめ']], done: true, at: () => null },   // after sleeping you wake up on day 2 (3694)
  // ---- Day 2 (a first sketch until the real day 2 is built). day: 2 → its own progress dots; reach: walk within r m and it's done
  { id: 'jihanki', day: 2, name: [['自販機', 'じはんき']], icon: 'cup', ro: 'Jihanki', ja: [['自販機','じはんき'],['で ',''],['飲','の'],['み',''],['物','もの'],['を ',''],['買','か'],['う','']], en: 'Buy a morning drink at a vending machine', zh: '在自动售货机买一瓶早上的饮料',
    hint: { en: 'Out on the street, south of さくら荘', zh: '在さくら荘南边的街上' },
    prev: [['さくら', ''], ['荘', 'そう']], next: [['学校', 'がっこう']], at: () => ({ x: -4.85, z: -59, y: .15 }) },   // 360 buyDrink moves on
  { id: 'school2', day: 2, name: [['学校', 'がっこう']], icon: 'school', ro: 'Gakkō', ja: [['歩','ある'],['いて ',''],['学校','がっこう'],['へ ',''],['行','い'],['く','']], en: 'Walk to school for your second class', zh: '走去学校上第二节课',
    hint: { en: 'The language school, up the street', zh: '在街道那头的语言学校' },
    prev: [['自販機', 'じはんき']], next: [['つづく', '']], at: () => ({ x: -20.6, z: 13.25, y: SCH.FL }), reach: 2.5 },
  { id: 'tsuzuku', day: 2, name: [['つづく', '']], icon: 'flower', ro: 'Tsuzuku', ja: [['2',''],['日目','ふつかめ'],['は つづく…','']], en: 'Day 2 continues soon…', zh: '第二天，待续……', hint: null,
    prev: [['学校', 'がっこう']], next: [['3', ''], ['日目', 'にちめ']], done: true, at: () => null },
];
const goalAt = id => GOAL_STEPS.findIndex(s => s.id === id);   // a step's number by its id: use this, never a bare number
const goalDay = s => s.day || 1;   // which day a step belongs to
let goalStep = 0;
const goalEl = (() => {
  const st = document.createElement('style');
  st.textContent = `
#goal{position:fixed;z-index:3;top:calc(14px + env(safe-area-inset-top,0px));left:16px;width:330px;font-family:var(--font);color:#fff;pointer-events:none;animation:uiIn .3s ease-out}
#goal .bd{position:relative;border-radius:14px;overflow:hidden;background:var(--glass);-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);box-shadow:var(--keyline),var(--lift)}
#goal .top{display:flex;align-items:center;gap:6px;padding:8px 12px 0;font:700 11px var(--font);letter-spacing:.04em;color:#C5D0E6}
#goal .top rt{font-size:6px;color:var(--sun)}
#goal .top svg{flex:none}
#goal .top .day{color:#fff}
#goal .top{gap:4px!important;letter-spacing:0!important}
#goal .top > span{white-space:nowrap}
#goal .dots{margin-left:auto;display:flex;gap:3px}
#goal .dots i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.22)}
#goal .dots i.on{background:var(--matcha)}
#goal .dots i.now{background:var(--sun);box-shadow:0 0 0 2px rgba(255,201,60,.35)}
#goal .mid{display:flex;align-items:center;gap:12px;padding:4px 14px 6px 12px}
#goal .ic{display:grid;place-items:center;flex:none;width:42px;height:42px;border-radius:50%;background:var(--matcha);box-shadow:inset 0 0 0 2px rgba(255,255,255,.9)}
#goal .mid{padding:6px 14px 10px 12px!important}
#goal .task{font:900 23px var(--font);line-height:1.55;color:#fff;word-break:keep-all;overflow-wrap:anywhere}
#goal .task rt{font:700 10px var(--font);color:var(--sun)}
#goal .tl{margin-top:2px;font:700 14px var(--font);line-height:1.35;color:#C5D0E6}
#goal .nm{display:none}
#goal .nm{margin-top:3px;font:900 16px var(--font);line-height:1.5;color:var(--sun)}
#goal .nm rt{font-size:8px;color:var(--sun);font-weight:700}
#goal .nm .ro{font:700 11px var(--font);color:#C5D0E6}
#goal .hn{display:none;margin-top:4px;font:500 11px var(--font);color:#C5D0E6}
#goal.free .hn{display:block}
#goal .band{display:flex;justify-content:space-between;padding:4px 12px 5px;background:var(--matcha);font:900 12px var(--font);color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.25)}
#goal .band rt{font-size:6px;color:#fff}
#goal .stamp{position:absolute;right:8px;top:14px;width:70px;height:70px;border-radius:50%;border:4px solid var(--hanko);color:var(--hanko);display:none;place-items:center;font:900 17px var(--font);transform:rotate(-14deg);background:rgba(255,248,238,.92)}
#goal.done .stamp{display:grid;animation:goalStamp .35s ease-out}
#goal.moved .bd{animation:goalMove .5s ease-out}
@keyframes goalStamp{0%{transform:rotate(-14deg) scale(1.8);opacity:0}100%{transform:rotate(-14deg) scale(1);opacity:1}}
@keyframes goalMove{0%{transform:translateX(-10px);opacity:.4}100%{transform:none;opacity:1}}
#goalPin{position:fixed;z-index:2;left:0;top:0;display:none;pointer-events:none;font-family:var(--font);color:#fff;text-align:center;will-change:transform}
#goalPin .lb{display:inline-flex;align-items:center;gap:7px;padding:4px 5px 4px 5px;border-radius:999px;background:var(--sun);color:var(--ink2);box-shadow:0 0 16px rgba(255,201,60,.45),var(--lift);font:900 15px var(--font);white-space:nowrap}
#goalPin .lb i{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--matcha);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.9)}
#goalPin .lb small{padding-right:6px;font:700 12px var(--font);color:var(--ink2);opacity:.75}
#goalPin .lb rt{font-size:6px;color:var(--ink2)}
#goalPin .tri{display:block;margin:5px auto 0;filter:drop-shadow(0 2px 3px rgba(10,16,30,.5));animation:goalBob 1.2s ease-in-out infinite}
@keyframes goalBob{0%,100%{transform:translateY(0)}50%{transform:translateY(5px)}}
#goalPin .dm{display:none;margin-top:4px;font:900 17px var(--font);color:#fff;text-shadow:0 1px 3px rgba(10,16,30,.85),0 0 8px rgba(10,16,30,.5)}
#goalPin.close .lb{display:none}
#goalPin.close .dm{display:block}
#goalPin.close .tri{width:44px;height:32px;animation-duration:.9s}
#goalEdge{position:fixed;z-index:2;left:0;top:0;display:none;width:0;height:0;pointer-events:none;font-family:var(--font);will-change:transform}
#goalEdge .dot{position:absolute;left:-19px;top:-19px;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:var(--matcha);box-shadow:inset 0 0 0 2px #fff,0 0 0 3px var(--sun),var(--lift)}
#goalEdge .dot::after{content:'';position:absolute;inset:-3px;border-radius:50%;border:3px solid var(--sun);animation:goalPing 1.6s ease-out infinite}
@keyframes goalPing{0%{transform:scale(1);opacity:.9}100%{transform:scale(1.9);opacity:0}}
#goalEdge .rot{position:absolute;left:0;top:0;width:0;height:0}
#goalEdge .rot i{position:absolute;left:25px;top:-7px;width:0;height:0;border-style:solid;border-width:7px 0 7px 10px;border-color:transparent transparent transparent var(--sun);filter:drop-shadow(0 1px 2px rgba(10,16,30,.7))}
#goalEdge small{position:absolute;left:50%;top:23px;transform:translateX(-50%);padding:1px 7px;border-radius:999px;background:var(--sun);box-shadow:var(--lift);font:900 11px var(--font);color:var(--ink2);white-space:nowrap}
body:has(#talk.on) #goal,body:has(#lesson1.on) #goal,body:has(#set.on) #goal,body.shot #goal{display:none}
body:has(#talk.on) :is(#goalPin,#goalEdge),body:has(#lesson1.on) :is(#goalPin,#goalEdge),body:has(#set.on) :is(#goalPin,#goalEdge),body.shot :is(#goalPin,#goalEdge),body.title :is(#goalPin,#goalEdge){display:none!important}
@media (max-width:620px){#goal{width:240px}#goal .task{font-size:18px}#goal .tl{font-size:12px}#goal .ic{width:34px;height:34px}}`;
  document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'goal'; el.setAttribute('aria-live', 'polite');
  el.innerHTML = `<div class="bd"><div class="top">${uiIcon('pin', '#FFC93C', 13)}<span class="day"></span><span>· きょうの もくひょう</span><span class="dots"></span></div>`
    + '<div class="mid"><span class="ic"></span><div><div class="task"></div><div class="tl"></div><div class="nm"></div><div class="hn"></div></div></div>'
    + '<div class="band"><span class="pv"></span><span class="nx"></span></div><div class="stamp">クリア</div></div>';
  document.body.appendChild(el);
  return el;
})();
const goalPin = (() => {
  const p = document.createElement('div'); p.id = 'goalPin';
  // a glass label over the place and a solid amber triangle ▼ under it (the title screen's ▸ cursor, turned down), bobbing gently
  p.innerHTML = '<div class="lb"><i></i><span class="pn"></span><small></small></div>'
    + '<svg class="tri" width="28" height="20" viewBox="0 0 22 16"><path d="M3.5 2.5h15a1.6 1.6 0 0 1 1.3 2.5l-7.5 9.2a1.6 1.6 0 0 1-2.6 0L2.2 5a1.6 1.6 0 0 1 1.3-2.5z" fill="#FFC93C"/></svg><b class="dm"></b>';
  document.body.appendChild(p); return p;
})();
// when the place is off screen or behind you: a dot on the screen edge, with an arrow pointing the way to turn
const goalEdge = (() => {
  const e = document.createElement('div'); e.id = 'goalEdge';
  e.innerHTML = '<div class="rot"><i></i></div>'
    + '<div class="dot"></div><small></small>';
  document.body.appendChild(e); return e;
})();
function goalPaint() {
  const s = GOAL_STEPS[goalStep], q = c => goalEl.querySelector(c), en = lang === 'en';
  q('.day').innerHTML = paperRuby([[String(gameDay), ''], ['日目', 'にちめ']]) + (en ? ` · Day ${gameDay}` : ` · 第${gameDay}天`);   // 3271
  // one dot per mission of today's day (the last step of a day is its クリア card, no dot)
  const today = GOAL_STEPS.map((x, i) => i).filter(i => goalDay(GOAL_STEPS[i]) === goalDay(s) && !GOAL_STEPS[i].done && (!GOAL_STEPS[i].optional || GOAL_STEPS[i].optional()));
  q('.dots').innerHTML = today.map(i => `<i class="${i < goalStep ? 'on' : i === goalStep ? 'now' : ''}"></i>`).join('');
  q('.ic').innerHTML = uiIcon(s.icon, '#fff', 22);
  // what to do, in Japanese with furigana, is the headline; its translation sits under it (always shown: you need it to play)
  q('.task').innerHTML = paperRuby(s.ja);
  q('.tl').textContent = en ? s.en : s.zh;
  q('.nm').innerHTML = paperRuby(s.name) + (en && !s.done ? ` <span class="ro">· ${s.ro}</span>` : '');
  q('.hn').textContent = s.hint ? (en ? s.hint.en : s.hint.zh) : '';
  q('.pv').innerHTML = '← ' + paperRuby(s.prev);
  q('.nx').innerHTML = paperRuby(s.next) + ' →';
  goalEl.classList.toggle('done', !!s.done);
  goalEl.classList.toggle('free', !!s.free);   // no arrow: read the street yourself
  goalPin.querySelector('i').innerHTML = uiIcon(s.icon, '#fff', 14);
  goalEdge.querySelector('.dot').innerHTML = uiIcon(s.icon, '#fff', 20);
  goalPin.querySelector('.pn').innerHTML = paperRuby(s.name);
}
function goalReach(n) {
  if (n <= goalStep || !GOAL_STEPS[n]) return;
  const o = GOAL_STEPS[n - 1]; if (o && o.optional && o.optional() && goalStep < n - 1) n--;   // an optional step you took on comes first (lunch)
  goalStep = n; goalPaint();
  goalEl.classList.remove('moved'); void goalEl.offsetWidth; goalEl.classList.add('moved');
  if (n === goalAt('class')) setTimeout(settingsHint, 1200);   // first time only (328-settings.js)
}
// where to go: turn the arrow toward the place, show how far, and float a pin over it when it's in front of you
const goalV = new THREE.Vector3();
let goalLastDist = -1;
function goalTrack() {
  requestAnimationFrame(goalTrack);
  const s = GOAL_STEPS[goalStep], t = s.at && s.at();
  if (!t || document.getElementById('loading')) { goalPin.style.display = goalEdge.style.display = 'none'; return; }
  const dx = t.x - player.pos.x, dz = t.z - player.pos.z, d = Math.hypot(dx, dz);
  const rx = Math.cos(player.yaw), rz = -Math.sin(player.yaw);
  const side = dx * rx + dz * rz;
  if (s.reach && d < s.reach && Math.abs((t.y || 0) - player.fy) < 1.5) { goalReach(goalStep + 1); return; }   // walked there: done
  const m = Math.round(d);
  if (m !== goalLastDist) {
    goalLastDist = m;
    goalPin.querySelector('small').textContent = goalEdge.querySelector('small').textContent = goalPin.querySelector('.dm').textContent = `${m} m`;
  }
  // close by (inside the room): just a big ▼ right over the spot (the counter, the desk) with the distance, like a map pin
  const close = d < 7;
  goalV.set(t.x, t.y + (close ? 1.25 : 1.6), t.z).applyMatrix4(camera.matrixWorldInverse);   // camera space: -z ahead
  const inFront = goalV.z < -.2;
  goalV.applyMatrix4(camera.projectionMatrix);   // → screen (NDC)
  // keep the markers below the goal card (top left) and the HUD (top right): nothing hides under them
  const gr = goalEl.getBoundingClientRect(), safeTop = Math.max(gr.height ? gr.bottom + 16 : 0, 70);   // height 0 = card hidden
  const px = (goalV.x + 1) / 2 * innerWidth;
  let py = (1 - goalV.y) / 2 * innerHeight;
  // in front of you and not far off to the side: always the pin, slid down/up into view when the spot is above/below the screen
  const onScreen = inFront && Math.abs(goalV.x) < .92 && goalV.y > -1.6 && goalV.y < 2.5;
  const showPin = onScreen;
  goalPin.style.display = showPin ? 'block' : 'none';
  goalPin.classList.toggle('close', close);
  if (showPin) {
    const sc = close ? 1 : Math.max(.75, Math.min(1.1, 1.15 - d / 120));
    const h = close ? 60 : 70;   // the pin's height above its tip
    py = Math.max(safeTop + h, Math.min(innerHeight - 70, py));
    goalPin.style.transform = `translate(${px.toFixed(0)}px,${py.toFixed(0)}px) translate(-50%,${close ? '-56' : '-100'}%) scale(${sc.toFixed(2)})`;
    goalPin.style.transformOrigin = '50% 100%';
  }
  // off screen or behind: a dot pinned to the screen edge in the direction of the place, its arrow pointing the way
  const showEdge = !onScreen;
  goalEdge.style.display = showEdge ? 'block' : 'none';
  if (showEdge) {
    goalV.set(t.x, t.y + 1.6, t.z).applyMatrix4(camera.matrixWorldInverse);   // camera space: +x right, +y up, -z ahead
    let ex = goalV.x, ey = -goalV.y;
    if (goalV.z > 0) { ex = (Math.sign(side) || 1) * Math.max(Math.abs(ex), 1); ey *= .3; }   // behind you: go to the side you should turn to
    const len = Math.hypot(ex, ey) || 1; ex /= len; ey /= len;
    // walk from the screen centre toward the place until hitting the safe frame (under the card at the top)
    const cx = innerWidth / 2, cy = innerHeight / 2, T = Math.min(safeTop + 28, cy - 20), B = innerHeight - 60;
    const kx = ex > 0 ? (innerWidth - 48 - cx) / ex : ex < 0 ? (cx - 48) / -ex : Infinity;
    const ky = ey > 0 ? (B - cy) / ey : ey < 0 ? (cy - T) / -ey : Infinity, k = Math.min(kx, ky);
    goalEdge.style.transform = `translate(${(cx + ex * k).toFixed(0)}px,${(cy + ey * k).toFixed(0)}px)`;
    goalEdge.querySelector('.rot').style.transform = `rotate(${(Math.atan2(ey, ex) * 180 / Math.PI).toFixed(1)}deg)`;
  }
}
setTimeout(() => { goalPaint(); goalTrack(); }, 0);   // after 340 has declared lang

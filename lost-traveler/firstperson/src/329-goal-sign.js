// ---------------------------------------------------------------- goal tracker: a 駅名標 (station-name sign), top left
// Day 1 is a train line: previous stop ← current goal → next stop. The sign says what to do and where:
//   - the place as a big name with an icon badge (person 駅員さん, bell 受付, school 教室, cup カフェ) and progress dots (● ● ○ ○)
//   - an amber arrow + distance that turn with you, and a short hint ("across the street from the school")
//   - a small pin floating over the place in the world while it is in front of you
// Hidden during conversations, in class and in settings.
//   goalReach(n)  moves the sign to step n (it never goes back). Hooks: a script line with goal: n (365), 362 after class.
const GOAL_STEPS = [
  { name: [['駅員', 'えきいん'], ['さん', '']], icon: 'person', ro: 'Ekiin-san', en: 'Ask the way to the school', zh: '问去学校的路',
    hint: { en: 'The station office window (窓口), by the ticket gates', zh: '车站的窗口，在检票口旁边' },
    prev: [['電車', 'でんしゃ']], next: [['受付', 'うけつけ']], at: () => ({ x: 8.6, z: -87.6, y: .15 }) },   // the 窓口 (3686, 3687)
  { name: [['受付', 'うけつけ']], icon: 'bell', ro: 'Uketsuke', en: 'Greet the teacher', zh: '跟老师打招呼',
    hint: { en: 'Inside the school, on the left of the street', zh: '在街道左边的学校里' },
    prev: [['みなと', ''], ['駅', 'えき']], next: [['教室', 'きょうしつ']], at: () => ({ x: -20.6, z: 13.25, y: SCH.FL }) },
  { name: [['教室', 'きょうしつ']], icon: 'school', ro: 'Kyōshitsu', en: 'Take the class: sit at a desk', zh: '去上课：在课桌前坐下',
    hint: { en: 'Down the school hallway', zh: '沿着学校的走廊走' },
    prev: [['受付', 'うけつけ']], next: [['カフェ', '']], at: () => ({ x: -19.7, z: 21.3, y: SCH.FL }) },
  { name: [['カフェ', '']], icon: 'cup', ro: 'Kafe', en: 'Order a coffee', zh: '点一杯咖啡',
    hint: { en: 'Across the street from the school', zh: '在学校对面的街上' },
    prev: [['教室', 'きょうしつ']], next: [['受付', 'うけつけ']], at: () => cafeDoor.x ? { x: cafeDoor.x, z: cafeDoor.z, y: .15 } : null },
  // after the café (3662-talk-tanaka-room.js → 3688-wrong-doors.js → 3689-talk-sato.js → 3407-diary-page.js)
  { name: [['受付', 'うけつけ']], icon: 'bell', ro: 'Uketsuke', en: 'Back to Tanaka: ask about a place to stay', zh: '回去找田中老师：问住的地方',
    hint: { en: 'Ring the bell at the school reception again', zh: '再去按学校接待处的铃' },
    prev: [['カフェ', '']], next: [['さくら', ''], ['荘', 'そう']], at: () => ({ x: -20.6, z: 13.25, y: SCH.FL }) },
  { name: [['さくら', ''], ['荘', 'そう']], icon: 'flower', ro: 'Sakura-sō', en: 'Find the sign that matches the card', zh: '找到和卡片一样的招牌',
    hint: { en: 'Toward the station. Read the signs: no arrow this time!', zh: '在车站那边。读一读招牌：这次没有箭头！' }, free: true,
    prev: [['受付', 'うけつけ']], next: [['にっき', '']], at: () => null },
  // the last mission of every day: sit at the desk in your bedroom and write the diary (3692 opens it), then おやすみなさい
  { name: [['にっき', '']], icon: 'book', ro: 'Nikki', en: 'Sit at your desk and write your diary', zh: '坐到书桌前写日记',
    hint: { en: 'Room 201, the bedroom: sit on the desk chair, then press おやすみなさい', zh: '201号房间的卧室：坐到书桌椅子上，再按 おやすみなさい' },
    prev: [['さくら', ''], ['荘', 'そう']], next: [['おやすみ', '']], at: () => ({ x: -16.95, z: -29.5, y: 3.0 }) },   // the desk chair (2595)
  { name: [['さくら', ''], ['荘', 'そう']], icon: 'flower', ro: 'Sakura-sō', en: 'Day 1 complete!', zh: '第一天完成！', hint: null,
    prev: [['にっき', '']], next: [['2', ''], ['日目', 'にちめ']], done: true, at: () => null },
];
let goalStep = 0;
const goalEl = (() => {
  const st = document.createElement('style');
  st.textContent = `
#goal{position:fixed;z-index:3;top:calc(14px + env(safe-area-inset-top,0px));left:16px;width:290px;font-family:var(--font);color:#fff;pointer-events:none;animation:uiIn .3s ease-out}
#goal .bd{position:relative;border-radius:14px;overflow:hidden;background:var(--glass);-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);box-shadow:var(--keyline),var(--lift)}
#goal .top{display:flex;align-items:center;gap:6px;padding:8px 12px 0;font:700 11px var(--font);letter-spacing:.04em;color:#C5D0E6}
#goal .top rt{font-size:6px;color:var(--sun)}
#goal .top svg{flex:none}
#goal .top .day{color:#fff}
#goal .dots{margin-left:auto;display:flex;gap:4px}
#goal .dots i{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.22)}
#goal .dots i.on{background:var(--matcha)}
#goal .dots i.now{background:var(--sun);box-shadow:0 0 0 2px rgba(255,201,60,.35)}
#goal .mid{display:flex;align-items:center;gap:12px;padding:4px 14px 6px 12px}
#goal .ic{display:grid;place-items:center;flex:none;width:42px;height:42px;border-radius:50%;background:var(--matcha);box-shadow:inset 0 0 0 2px rgba(255,255,255,.9)}
#goal .nm{font:900 28px var(--font);line-height:1.45}
#goal .nm rt{font-size:10px;color:var(--sun);font-weight:700}
#goal .task{font:700 12px var(--font);margin-top:-2px;color:#fff}
#goal .where{display:flex;align-items:center;gap:8px;margin:0 12px 8px;padding:5px 10px;border-radius:10px;background:rgba(255,255,255,.08);font:500 11px var(--font);color:#C5D0E6}
#goal .where b{font:900 13px var(--font);color:var(--sun);white-space:nowrap}
#goal .where .ar{flex:none;width:20px;height:20px;display:grid;place-items:center;transition:transform .12s linear}
#goal .where.here .ar{transform:none!important}
#goal .band{display:flex;justify-content:space-between;padding:4px 12px 5px;background:var(--matcha);font:900 12px var(--font);color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.25)}
#goal .band rt{font-size:6px;color:#fff}
#goal .stamp{position:absolute;right:8px;top:14px;width:70px;height:70px;border-radius:50%;border:4px solid var(--hanko);color:var(--hanko);display:none;place-items:center;font:900 17px var(--font);transform:rotate(-14deg);background:rgba(255,248,238,.92)}
#goal.done .stamp{display:grid;animation:goalStamp .35s ease-out}
#goal.done .where{display:none}
#goal.free .where .ar,#goal.free .where b{display:none}
#goal.moved .bd{animation:goalMove .5s ease-out}
@keyframes goalStamp{0%{transform:rotate(-14deg) scale(1.8);opacity:0}100%{transform:rotate(-14deg) scale(1);opacity:1}}
@keyframes goalMove{0%{transform:translateX(-10px);opacity:.4}100%{transform:none;opacity:1}}
#goalPin{position:fixed;z-index:2;left:0;top:0;display:none;transform:translate(-50%,-100%);pointer-events:none;font-family:var(--font);color:#fff;text-align:center}
#goalPin .lb{display:inline-flex;align-items:center;gap:6px;padding:4px 10px 4px 6px;border-radius:999px;background:var(--glass-hi);box-shadow:var(--keyline),var(--lift);font:900 13px var(--font);white-space:nowrap}
#goalPin .lb i{display:grid;place-items:center;width:20px;height:20px;border-radius:50%;background:var(--matcha)}
#goalPin .lb small{font:700 11px var(--font);color:var(--sun)}
#goalPin .lb rt{font-size:6px;color:var(--sun)}
#goalPin .stem{width:2px;height:16px;margin:0 auto;background:linear-gradient(var(--sun),rgba(255,201,60,0))}
body:has(#talk.on) #goal,body:has(#lesson1.on) #goal,body:has(#set.on) #goal,body.shot #goal{display:none}
body:has(#talk.on) #goalPin,body:has(#lesson1.on) #goalPin,body:has(#set.on) #goalPin,body.shot #goalPin{display:none!important}
@media (max-width:620px){#goal{width:220px}#goal .nm{font-size:21px}#goal .ic{width:34px;height:34px}}`;
  document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'goal'; el.setAttribute('aria-live', 'polite');
  el.innerHTML = `<div class="bd"><div class="top">${uiIcon('pin', '#FFC93C', 13)}<span class="day"></span><span>· きょうの もくひょう</span><span class="dots">${'<i></i>'.repeat(GOAL_STEPS.length - 1)}</span></div>`
    + '<div class="mid"><span class="ic"></span><div><div class="nm"></div><div class="task"></div></div></div>'
    + `<div class="where"><span class="ar">${uiIcon('arrow', '#FFC93C', 18)}</span><b></b><span class="hn"></span></div>`
    + '<div class="band"><span class="pv"></span><span class="nx"></span></div><div class="stamp">クリア</div></div>';
  document.body.appendChild(el);
  return el;
})();
const goalPin = (() => {
  const p = document.createElement('div'); p.id = 'goalPin';
  p.innerHTML = '<div class="lb"><i></i><span class="pn"></span><small></small></div><div class="stem"></div>';
  document.body.appendChild(p); return p;
})();
function goalPaint() {
  const s = GOAL_STEPS[goalStep], q = c => goalEl.querySelector(c), en = lang === 'en';
  q('.day').innerHTML = paperRuby([['1', ''], ['日目', 'にちめ']]) + (en ? ' · Day 1' : ' · 第1天');
  q('.dots').querySelectorAll('i').forEach((d, i) => { d.className = i < goalStep ? 'on' : i === goalStep ? 'now' : ''; });
  q('.ic').innerHTML = uiIcon(s.icon, '#fff', 22);
  q('.nm').innerHTML = paperRuby(s.name);
  q('.task').innerHTML = (en ? `<span class="ro">${s.ro} · </span>` : '') + (en ? s.en : s.zh);
  q('.hn').textContent = s.hint ? (en ? s.hint.en : s.hint.zh) : '';
  q('.pv').innerHTML = '← ' + paperRuby(s.prev);
  q('.nx').innerHTML = paperRuby(s.next) + ' →';
  goalEl.classList.toggle('done', !!s.done);
  goalEl.classList.toggle('free', !!s.free);   // no arrow: read the street yourself
  goalPin.querySelector('i').innerHTML = uiIcon(s.icon, '#fff', 13);
  goalPin.querySelector('.pn').innerHTML = paperRuby(s.name);
}
function goalReach(n) {
  if (n <= goalStep || !GOAL_STEPS[n]) return;
  goalStep = n; goalPaint();
  goalEl.classList.remove('moved'); void goalEl.offsetWidth; goalEl.classList.add('moved');
  if (n === 2) setTimeout(settingsHint, 1200);   // first time only (328-settings.js)
}
// where to go: turn the arrow toward the place, show how far, and float a pin over it when it's in front of you
const goalV = new THREE.Vector3();
let goalLastDist = -1;
function goalTrack() {
  requestAnimationFrame(goalTrack);
  const s = GOAL_STEPS[goalStep], t = s.at && s.at(), where = goalEl.querySelector('.where');
  if (!t || document.getElementById('loading')) { goalPin.style.display = 'none'; return; }
  const dx = t.x - player.pos.x, dz = t.z - player.pos.z, d = Math.hypot(dx, dz);
  const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw), rx = Math.cos(player.yaw), rz = -Math.sin(player.yaw);
  const ahead = dx * fx + dz * fz, side = dx * rx + dz * rz, ang = Math.atan2(side, ahead) * 180 / Math.PI;
  const here = d < 3, en = lang === 'en';
  where.classList.toggle('here', here);
  where.querySelector('.ar').style.transform = `rotate(${ang.toFixed(1)}deg)`;
  const m = Math.round(d);
  if (m !== goalLastDist || here !== where._here) {
    goalLastDist = m; where._here = here;
    where.querySelector('b').textContent = here ? (en ? 'ここ！ You\'re here' : 'ここ！就在这里') : `${m} m`;
    goalPin.querySelector('small').textContent = `${m} m`;
  }
  goalV.set(t.x, t.y + 2.2, t.z).project(camera);
  const show = !here && ahead > 0 && goalV.z < 1 && Math.abs(goalV.x) < .95 && Math.abs(goalV.y) < .95;
  goalPin.style.display = show ? 'block' : 'none';
  if (show) goalPin.style.transform = `translate(${((goalV.x + 1) / 2 * innerWidth).toFixed(0)}px,${((1 - goalV.y) / 2 * innerHeight).toFixed(0)}px) translate(-50%,-100%)`;
}
setTimeout(() => { goalPaint(); goalTrack(); }, 0);   // after 340 has declared lang

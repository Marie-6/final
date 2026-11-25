// ---------------------------------------------------------------- goal tracker: a 駅名標 (station-name sign), top left
// Day 1 is a train line: previous stop ← current goal → next stop, with a station number. Same paper as the tickets;
// the 今日の目標 label sits on a small paper tab. Hidden during conversations and in class.
//   goalReach(n)  moves the sign to step n (it never goes back). Hooks: a script line with goal: n (365), 362 after class.
const GOAL_STEPS = [
  { name: [['受付', 'うけつけ']], ro: 'Uketsuke', en: 'Greet the teacher', zh: '跟老师打招呼', prev: [['みなと', ''], ['駅', 'えき']], next: [['教室', 'きょうしつ']] },
  { name: [['教室', 'きょうしつ']], ro: 'Kyōshitsu', en: 'Take the class', zh: '去上课', prev: [['受付', 'うけつけ']], next: [['カフェ', '']] },
  { name: [['カフェ', '']], ro: 'Kafe', en: 'Order a coffee', zh: '点一杯咖啡', prev: [['教室', 'きょうしつ']], next: [['つづく', '']] },
  { name: [['カフェ', '']], ro: 'Kafe', en: 'Day 1 complete!', zh: '第一天完成！', prev: [['教室', 'きょうしつ']], next: [['2', ''], ['日目', 'にちめ']], done: true },
];
let goalStep = 0;
const goalEl = (() => {
  const st = document.createElement('style');
  st.textContent = `
#goal{position:fixed;z-index:3;top:calc(14px + env(safe-area-inset-top,0px));left:16px;width:280px;font-family:var(--font);color:#fff;pointer-events:none;animation:uiIn .3s ease-out}
#goal .bd{position:relative;border-radius:14px;overflow:hidden;background:var(--glass);-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);box-shadow:var(--keyline),var(--lift)}
#goal .top{display:flex;align-items:center;gap:6px;padding:7px 12px 0;font:700 11px var(--font);letter-spacing:.06em;color:#C5D0E6}
#goal .top rt{font-size:6px;color:var(--sun)}
#goal .top svg{flex:none}
#goal .mid{display:flex;align-items:center;gap:12px;padding:2px 14px 8px 12px}
#goal .num{width:42px;height:42px;flex-direction:column;line-height:1;background:var(--matcha);box-shadow:inset 0 0 0 2px rgba(255,255,255,.9);font-size:15px}
#goal .num small{font-size:8px;display:block;letter-spacing:.04em}
#goal .nm{font:900 28px var(--font);line-height:1.5}
#goal .nm rt{font-size:10px;color:var(--sun);font-weight:700}
#goal .ro{font:700 12px var(--font);margin-top:-2px;color:#fff}
#goal .ro .ro{color:#C5D0E6;font-weight:500}
#goal .band{display:flex;justify-content:space-between;padding:4px 12px 5px;background:var(--matcha);font:900 12px var(--font);color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.25)}
#goal .band rt{font-size:6px;color:#fff}
#goal .stamp{position:absolute;right:8px;top:12px;width:70px;height:70px;border-radius:50%;border:4px solid var(--hanko);color:var(--hanko);display:none;place-items:center;font:900 17px var(--font);transform:rotate(-14deg);background:rgba(255,248,238,.92)}
#goal.done .stamp{display:grid;animation:goalStamp .35s ease-out}
#goal.moved .bd{animation:goalMove .5s ease-out}
@keyframes goalStamp{0%{transform:rotate(-14deg) scale(1.8);opacity:0}100%{transform:rotate(-14deg) scale(1);opacity:1}}
@keyframes goalMove{0%{transform:translateX(-10px);opacity:.4}100%{transform:none;opacity:1}}
body:has(#talk.on) #goal,body:has(#lesson1.on) #goal,body.shot #goal{display:none}
@media (max-width:620px){#goal{width:210px}#goal .nm{font-size:21px}#goal .num{width:34px;height:34px;font-size:12px}}`;
  document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'goal'; el.setAttribute('aria-live', 'polite');
  el.innerHTML = `<div class="bd"><div class="top">${uiIcon('pin', '#FFC93C', 13)}きょうの もくひょう · TODAY</div>`   // kana: a tiny label can't carry furigana cleanly
    + '<div class="mid"><span class="num"><small>D1</small><b></b></span><div><div class="nm"></div><div class="ro"></div></div></div>'
    + '<div class="band"><span class="pv"></span><span class="nx"></span></div><div class="stamp">クリア</div></div>';
  document.body.appendChild(el);
  return el;
})();
function goalPaint() {
  const s = GOAL_STEPS[goalStep], q = c => goalEl.querySelector(c);
  q('.num b').textContent = String(Math.min(goalStep + 1, 3)).padStart(2, '0');
  q('.nm').innerHTML = paperRuby(s.name);
  q('.ro').innerHTML = (lang === 'en' ? `<span class="ro">${s.ro} · </span>` : '') + `<b>${lang === 'en' ? s.en : s.zh}</b>`;
  q('.pv').innerHTML = '← ' + paperRuby(s.prev);
  q('.nx').innerHTML = paperRuby(s.next) + ' →';
  goalEl.classList.toggle('done', !!s.done);
}
function goalReach(n) {
  if (n <= goalStep || !GOAL_STEPS[n]) return;
  goalStep = n; goalPaint();
  goalEl.classList.remove('moved'); void goalEl.offsetWidth; goalEl.classList.add('moved');
  if (n === 1) setTimeout(settingsHint, 1200);   // first time only (328-settings.js)
}
setTimeout(goalPaint, 0);   // after 340 has declared lang

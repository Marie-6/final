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
#goal{position:fixed;z-index:3;top:calc(10px + env(safe-area-inset-top,0px));left:16px;width:300px;font-family:var(--font);color:var(--ink2);pointer-events:none}
#goal .tab{display:inline-block;margin-left:14px;padding:1px 12px 4px;border:2px solid var(--ink2);border-bottom:0;border-radius:10px 10px 0 0;background:var(--paper);font:700 12px var(--font);position:relative;top:2px}
#goal .tab rt{font-size:7px;color:var(--tomato)}
#goal .tab small{font:700 11px var(--latin);letter-spacing:.06em;margin-left:4px}
#goal .bd{position:relative;background:var(--paper);border:2px solid var(--ink2);border-radius:12px;box-shadow:var(--soft);overflow:hidden;text-align:center;padding:6px 12px 0}
#goal .num{position:absolute;left:10px;top:10px;width:40px;height:40px;border-radius:50%;border:4px solid var(--matcha);background:var(--paper);display:grid;place-content:center;line-height:1;font:700 15px var(--latin)}
#goal .num small{font-size:9px;display:block}
#goal .nm{font:700 30px var(--font);line-height:1.5;min-height:52px;display:flex;align-items:flex-end;justify-content:center}
#goal .nm rt{font-size:11px;color:var(--tomato);font-weight:700}
#goal .ro{font:600 12px var(--latin);margin:0 0 6px}
#goal .ro b{color:var(--ink2);font-weight:600}
#goal .band{display:flex;justify-content:space-between;margin:0 -12px;padding:3px 12px 4px;background:var(--matcha);border-top:2px solid var(--ink2);font:900 12px var(--font)}
#goal .band rt{font-size:7px;color:var(--ink2)}
#goal .stamp{position:absolute;right:-8px;top:14px;width:76px;height:76px;border-radius:50%;border:4px solid var(--hanko);color:var(--hanko);display:none;place-items:center;font:900 18px var(--font);transform:rotate(-14deg);opacity:.9;background:rgba(255,244,223,.6)}
#goal.done .stamp{display:grid;animation:goalStamp .35s ease-out}
#goal.moved .bd{animation:goalMove .5s ease-out}
@keyframes goalStamp{0%{transform:rotate(-14deg) scale(1.8);opacity:0}100%{transform:rotate(-14deg) scale(1);opacity:.9}}
@keyframes goalMove{0%{transform:translateX(-10px);opacity:.4}100%{transform:none;opacity:1}}
body:has(#talk.on) #goal,body:has(#lesson1.on) #goal,body.shot #goal{display:none}
@media (max-width:620px){#goal{width:220px}#goal .nm{font-size:22px;min-height:42px}#goal .num{width:32px;height:32px;border-width:3px;font-size:12px}}`;
  document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'goal'; el.setAttribute('aria-live', 'polite');
  el.innerHTML = '<div class="tab"><ruby>今日<rt>きょう</rt></ruby>の<ruby>目標<rt>もくひょう</rt></ruby><small>TODAY</small></div>'
    + '<div class="bd"><div class="num"><small>D1</small><b></b></div><div class="nm"></div><div class="ro"></div><div class="band"><span class="pv"></span><span class="nx"></span></div><div class="stamp">クリア</div></div>';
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

// ---------------------------------------------------------------- ラーメン 一番: first-visit guide to the ticket machine
// The first time you walk into the ramen shop, a card on the right lists how to buy: money in, press a button,
// take your おつり (change), sit at the counter. Each step ticks itself off as you do it (it watches TM, 361),
// and the card goes away for good once your ticket is on the counter, or when you close it.
// It sits at the side, under the HUD, so the middle of the screen stays clear. ?ramenguide shows it again (testing).
const RG = { on: false, done: false, base: null, step: -1 };
try { RG.done = !!localStorage.getItem('ramenGuideDone') && !params.has('ramenguide'); } catch (e) {}
const RG_STEPS = [
  { r: [['お', ''], ['金', 'かね'], ['を', ''], ['入', 'い'], ['れる', '']],
    en: 'At the 券売機 by the door, put in a 1000円 note or 100円 coins.', zh: '在门边的餐券机投入1000日元纸币或100日元硬币。' },
  { r: [['ボタンを', ''], ['押', 'お'], ['す', '']],
    en: 'Press a lit button. Out comes a 食券 (meal ticket).', zh: '按一个亮着的按钮，就会出来一张餐券。' },
  { r: [['おつりを', ''], ['忘', 'わす'], ['れずに', '']],
    en: 'Money left over stays in the machine. Press おつり to get your change back!', zh: '剩下的钱还在机器里。按「おつり」把零钱取回来！' },
  { r: [['カウンターに', ''], ['座', 'すわ'], ['る', '']],
    en: 'Sit at the counter. Your ticket goes on the counter and the cook takes it.', zh: '坐到柜台前。餐券放在柜台上，厨师会来取。' },
];
const rgEl = (() => {
  const st = document.createElement('style');
  st.textContent = `
#rg{position:fixed;z-index:4;top:calc(66px + env(safe-area-inset-top,0px));right:16px;width:300px;max-width:calc(100% - 32px);display:none;padding:12px 14px 12px 18px;font-family:var(--font);box-shadow:var(--keyline),var(--lift),inset 4px 0 0 var(--hanko);animation:uiIn .3s ease-out}
#rg.on{display:block}
#rg .hd{display:flex;align-items:center;gap:8px;margin-bottom:8px}
#rg .hd b{font-size:16px;font-weight:900}
#rg .hd rt{font-size:7px}
#rg .hd small{font:600 11px var(--font);color:#C5D0E6}
#rg .hd .ibtn{margin-left:auto;pointer-events:auto}
#rg ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
#rg li{display:grid;grid-template-columns:22px 1fr;gap:2px 8px;align-items:start;padding:6px 8px;border-radius:10px;opacity:.5;transition:opacity .2s,background .2s}
#rg li .n{grid-row:span 2;display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.14);font:900 12px var(--font)}
#rg li .j{font-weight:900;font-size:14px}
#rg li .j rt{font-size:7px}
#rg li p{margin:0;font:500 12px/1.5 var(--font);color:#E4E9EF;display:none}
#rg li.now{opacity:1;background:rgba(255,255,255,.08)}
#rg li.now p{display:block}
#rg li.now .n{background:var(--sun);color:#1D2B4A}
#rg li.ok{opacity:.7}
#rg li.ok .n{background:var(--matcha);color:#fff}
#rg li.warn.now{background:rgba(216,67,63,.22)}
#rg .end{margin-top:8px;font-weight:900;font-size:14px;color:var(--sun);display:none}
#rg.fin .end{display:block}
#tm .btn2.due{box-shadow:0 0 0 2px var(--sun);animation:rgDue 1s ease-in-out infinite}
@keyframes rgDue{50%{box-shadow:0 0 0 2px var(--sun),0 0 14px 2px rgba(255,201,60,.6)}}
@media (max-width:1000px){body:has(#tm.on) #rg{display:none}}`;
  document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'rg'; el.className = 'glass'; el.setAttribute('aria-live', 'polite');
  document.body.appendChild(el);
  el.addEventListener('click', e => { if (e.target.closest('[data-x]')) rgFinish(false); });
  return el;
})();
function rgPaint() {
  const L = lang === 'zh' ? 'zh' : 'en';
  rgEl.innerHTML = `<div class="hd"><b>${rubyHTML([['食券', 'しょっけん'], ['の', ''], ['買', 'か'], ['い', ''], ['方', 'かた']])}</b>`
    + `<small>${L === 'en' ? 'How to buy ramen' : '怎么买拉面'}</small><button class="ibtn" data-x title="${L === 'en' ? 'Close' : '关闭'}">✕</button></div>`
    + `<ol>${RG_STEPS.map((s, i) => `<li class="${i < RG.step ? 'ok' : i === RG.step ? 'now' : ''}${i === 2 ? ' warn' : ''}"><span class="n">${i < RG.step ? '✓' : i + 1}</span>`
    + `<span class="j">${rubyHTML(s.r)}</span><p>${s[L]}</p></li>`).join('')}</ol>`
    + `<div class="end">${rubyHTML([['いただきます！', '']])} ${L === 'en' ? 'You did it.' : '成功了！'}</div>`;
}
// which step you're on, read off the machine's state (361)
function rgStepNow() {
  const bought = TM.tickets.length > RG.base;
  if (bought && TM.tickets.slice(RG.base).some(t => TM.placed.includes(t))) return 4;
  if (!bought) return TM.credit > 0 ? 1 : 0;
  return TM.credit > 0 ? 2 : 3;
}
function rgFinish(cheer) {
  RG.done = true; try { localStorage.setItem('ramenGuideDone', '1'); } catch (e) {}
  if (!cheer) { RG.on = false; rgEl.classList.remove('on'); return; }
  rgEl.classList.add('fin');
  setTimeout(() => { RG.on = false; rgEl.classList.remove('on', 'fin'); }, 3000);
}
setInterval(() => {
  if (RG.done || document.body.classList.contains('shot') || typeof player === 'undefined') return;
  const inside = inRamen(player.pos.x, player.pos.z) || TM.open || (seated && RAMEN.stools && RAMEN.stools.includes(seated.seat));
  if (inside && !RG.on) { if (RG.base === null) RG.base = TM.tickets.length - TM.tickets.filter(t => !TM.placed.includes(t)).length; RG.on = true; RG.step = -1; rgEl.classList.add('on'); }
  else if (!inside && RG.on) { RG.on = false; rgEl.classList.remove('on'); }
  if (!RG.on) return;
  const s = rgStepNow();
  if (s !== RG.step || rgEl.dataset.lang !== lang) { RG.step = s; rgEl.dataset.lang = lang; rgPaint(); }
  if (s >= RG_STEPS.length) rgFinish(true);
}, 300);

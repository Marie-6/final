// ---------------------------------------------------------------- HUD: がま口 wallet, 自信 confidence, 手帳 notebook, 設定 settings (top right)
// One row of paper pieces, all the same height.
//   walletPay(n)      takes n yen out of the wallet; a −n円 tag drops from it
//   confidenceAdd(n)  fills n more sakura petals (5 at most). Confidence only grows: a gentle miss costs nothing.
//   hudWords(n)       the number on the 手帳 badge
// The wallet stays visible during conversations (paying should be felt); everything hides in class and in screenshots.
let yen = 2000, confidence = 0, hudWordCount = 0;
const CONF_MAX = 5;
const hudEl = (() => {
  const st = document.createElement('style');
  st.textContent = `
#hud{position:fixed;z-index:22;top:calc(14px + env(safe-area-inset-top,0px));right:16px;display:flex;gap:8px;align-items:center;font-family:var(--font);color:#fff}
#hud .pill,#hud .hb{position:relative;height:38px;background:var(--glass);-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);box-shadow:var(--keyline),var(--lift)}
#hud .pill{display:flex;align-items:center;gap:7px;padding:0 14px 0 11px;border-radius:999px}
#hud .pill svg{flex:none}
#hud .wal b{font:900 17px var(--font);letter-spacing:.02em}
#hud .wal small{font:700 11px var(--font);color:#C5D0E6}
#hud .cf .lb{font:900 12px var(--font);line-height:1}
#hud .cf rt{font-size:7px;color:var(--sun)}
#hud .m{display:flex;gap:4px;margin-left:2px}
#hud .m i{width:9px;height:9px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:rgba(255,255,255,.18)}
#hud .m i.on{background:var(--pink);box-shadow:0 0 6px rgba(244,169,190,.6)}
#hud .m i.new{animation:hudPetal .6s ease-out}
@keyframes hudPetal{0%{transform:rotate(-45deg) scale(2)}100%{transform:rotate(-45deg)}}
#hud .hb{width:38px;display:grid;place-items:center;border-radius:50%;padding:0;border:0;color:#fff;cursor:pointer}
#hud .hb:hover{background:var(--glass-hi)}
#hud .nb i{position:absolute;top:-5px;right:-6px;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:var(--sun);color:#1D2B4A;font:900 11px/18px var(--font);font-style:normal;text-align:center}
#hud .nb i:empty{display:none}
#hud .pop{position:absolute;left:50%;top:100%;margin-top:8px;transform:translateX(-50%);white-space:nowrap;padding:3px 11px 4px;border-radius:999px;background:var(--glass-hi);box-shadow:var(--keyline),var(--lift);font:900 13px var(--font);animation:hudPop 1.6s ease-out forwards;pointer-events:none}
#hud .pop.pay{color:#FF8A7A}
#hud .pop.up{color:var(--pink)}
#hud .pop rt{font-size:7px;color:var(--sun)}
@keyframes hudPop{0%{opacity:0;transform:translate(-50%,-8px)}15%{opacity:1;transform:translate(-50%,0)}75%{opacity:1}100%{opacity:0;transform:translate(-50%,8px)}}
body:has(#lesson1.on) #hud,body.shot #hud{display:none}
@media (max-width:620px){#hud .cf .lb{display:none}#hud .pill{padding:0 10px 0 8px}}`;
  document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'hud';
  el.innerHTML = `<div class="pill wal" title="がま口 · wallet">${uiIcon('purse', '#FFC93C', 20)}<b></b><small>円</small></div>`
    + `<div class="pill cf" title="自信 · confidence">${uiIcon('flower', '#F4A9BE', 20)}<span class="lb"><ruby>自信<rt>じしん</rt></ruby></span><span class="m">${'<i></i>'.repeat(CONF_MAX)}</span></div>`
    + `<button type="button" class="hb nb" title="手帳 · notebook (N)">${uiIcon('book', '#fff', 19)}<i></i></button>`
    + `<button type="button" class="hb gear" title="設定 · settings (Esc)">${uiIcon('gear', '#fff', 19)}</button>`;
  document.body.appendChild(el);
  return el;
})();
function hudPaint(grew) {
  hudEl.querySelector('.wal b').textContent = yen.toLocaleString('en-US');
  hudEl.querySelectorAll('.m i').forEach((p, i) => { p.classList.toggle('on', i < confidence); p.classList.toggle('new', i < confidence && i >= confidence - (grew || 0)); });
  hudEl.querySelector('.nb i').textContent = hudWordCount || '';
}
function hudPop(sel, html, cls) {
  const host = hudEl.querySelector(sel), p = document.createElement('span');
  p.className = 'pop ' + cls; p.innerHTML = html; host.appendChild(p);
  setTimeout(() => p.remove(), 1700);
}
function walletPay(n) { yen = Math.max(0, yen - n); hudPaint(); hudPop('.wal', `−${n}<small>円</small>`, 'pay'); }
function confidenceAdd(n) {
  const add = Math.min(n, CONF_MAX - confidence); if (add <= 0) return;
  confidence += add; hudPaint(add); hudPop('.cf', `<ruby>自信<rt>じしん</rt></ruby> +${add}`, 'up');
}
function hudWords(n) { hudWordCount = n; hudPaint(); }
hudEl.querySelector('.nb').addEventListener('click', () => toast(`<ruby>手帳<rt>てちょう</rt></ruby> · ${hudWordCount} ${lang === 'en' ? 'words saved' : '个词'}`, 1800));
hudEl.querySelector('.gear').addEventListener('click', () => settingsOpen());
addEventListener('keydown', e => { if (e.key.toLowerCase() === 'n' && !e.repeat && !talking && lessonStep < 0) hudEl.querySelector('.nb').click(); });
hudPaint();

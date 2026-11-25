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
#hud{position:fixed;z-index:22;top:calc(14px + env(safe-area-inset-top,0px));right:16px;display:flex;gap:10px;align-items:center}
#hud .pill{position:relative;display:flex;align-items:center;gap:7px;height:44px;padding:0 14px 0 10px;border-radius:999px;background:var(--paper);color:var(--ink2);border:2px solid var(--ink2);box-shadow:var(--soft)}
#hud .pill svg{flex:none}
#hud .wal b{font:900 18px var(--font)}
#hud .wal small{font:700 12px var(--font);color:var(--brown)}
#hud .cf .lb{font:900 13px var(--font);line-height:1}
#hud .cf rt{font-size:8px;color:var(--tomato)}
#hud .m{display:flex;gap:3px}
#hud .m i{width:13px;height:11px;border-radius:4px;background:var(--kraft);border:1.5px solid var(--ink2)}
#hud .m i.on{background:var(--pink)}
#hud .m i.new{animation:hudPetal .5s ease-out}
@keyframes hudPetal{0%{transform:scale(1.8)}100%{transform:none}}
#hud .ibtn{width:44px;height:44px;position:relative}
#hud .nb i{position:absolute;top:-7px;right:-8px;min-width:20px;padding:0 5px;border-radius:999px;background:var(--sun);border:2px solid var(--ink2);font:700 11px/16px var(--latin);font-style:normal;color:var(--ink2)}
#hud .nb i:empty{display:none}
#hud .pop{position:absolute;left:50%;top:100%;margin-top:6px;transform:translateX(-50%);white-space:nowrap;padding:2px 9px 3px;border-radius:8px;border:2px solid var(--ink2);box-shadow:var(--soft);font:900 13px var(--font);animation:hudPop 1.6s ease-out forwards;pointer-events:none}
#hud .pop.pay{background:var(--paper);color:var(--hanko)}
#hud .pop.up{background:var(--pink);color:var(--ink2)}
#hud .pop rt{font-size:8px}
@keyframes hudPop{0%{opacity:0;transform:translate(-50%,-8px) rotate(-4deg)}15%{opacity:1;transform:translate(-50%,0) rotate(-4deg)}75%{opacity:1}100%{opacity:0;transform:translate(-50%,10px) rotate(-4deg)}}
body:has(#lesson1.on) #hud,body.shot #hud{display:none}
@media (max-width:620px){#hud .cf .lb{display:none}#hud .pill{padding:0 10px 0 8px}}`;
  document.head.appendChild(st);
  const svg = (w, h, inner) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" stroke="#1B2140" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${inner}</svg>`;
  const purse = svg(26, 24, '<path d="M3 10h20v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z" fill="#FFC93C"/><path d="M3 10a10 3 0 0 1 20 0"/><path d="M9 10V7a2 2 0 0 1 4 0a2 2 0 0 1 4 0v3"/><circle cx="11" cy="4" r="1.6" fill="#E8563A"/><circle cx="15" cy="4" r="1.6" fill="#E8563A"/>');
  const bloom = svg(22, 22, '<g fill="#FF9FB8" stroke-width="1.6">' + [0, 72, 144, 216, 288].map(a => `<ellipse cx="11" cy="5.2" rx="3.1" ry="3.9" transform="rotate(${a} 11 11)"/>`).join('') + '</g><circle cx="11" cy="11" r="2.4" fill="#FFC93C" stroke-width="1.6"/>');
  const book = svg(24, 24, '<path d="M5 5a2 2 0 0 1 2-2h11v15H7a2 2 0 0 0-2 2z" fill="#2FA59A"/><path d="M5 20a2 2 0 0 0 2 2h11v-4" fill="#FFF4DF"/><path d="M9 7h5"/>');
  const gear = svg(24, 24, '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" fill="#FFC93C"/><circle cx="12" cy="12" r="3" fill="#FFF4DF"/>');
  const el = document.createElement('div'); el.id = 'hud';
  el.innerHTML = `<div class="pill wal" title="がま口 · wallet">${purse}<b></b><small>円</small></div>`
    + `<div class="pill cf" title="自信 · confidence">${bloom}<span class="lb"><ruby>自信<rt>じしん</rt></ruby></span><span class="m">${'<i></i>'.repeat(CONF_MAX)}</span></div>`
    + `<button type="button" class="ibtn nb" title="手帳 · notebook (N)">${book}<i></i></button>`
    + `<button type="button" class="ibtn gear" title="設定 · settings (Esc)">${gear}</button>`;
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

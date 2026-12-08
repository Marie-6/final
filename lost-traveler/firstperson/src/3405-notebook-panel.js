// ---------------------------------------------------------------- 手帳 notebook: an open booklet like the passport (3275)
// Left page: 駅スタンプ for phrases used in real life (new ones slam in). Right page: sign words taped in as 切符.
// Tap a stamp or ticket to hear it. Opens from the book in the HUD (327-hud.js) or N; Esc, N, とじる or a click outside closes it.
// notebookSave(item) is the one way in:
//   signs   (340-reading-signs.js): { kind: 'sign', ruby: [['漢字','かんじ'],…], ro, en, zh }
//   phrases (3685-stamp-reward.js): { kind: 'phrase', jp: '<ruby>…</ruby>', ro, en, zh, place }
// `notebook` (340) stays the Set of romaji the sign card checks; NB_ITEMS keeps the full entries, newest last.
// Like 円 and 自信, it's kept in the save for つづける (3693-save-game.js).
const NB_ITEMS = new Map();
function notebookSave(it) {
  if (!it || !it.ro) return;
  notebook.add(it.ro);
  if (!NB_ITEMS.has(it.ro)) NB_ITEMS.set(it.ro, it);
  hudWords(notebook.size);
  if (nbkEl.classList.contains('on')) notebookPaint();
}
const nbkEl = (() => {
  const st = document.createElement('style');
  st.textContent = `
#nbk{position:fixed;inset:0;z-index:30;display:none;place-items:center;padding:12px;background:radial-gradient(rgba(10,16,30,.3),rgba(10,16,30,.68));font-family:var(--font);perspective:1600px}
#nbk.on{display:grid}
#nbk .book{--ink:#1D2B4A;--pg:#F3EEDF;--red:#C8372F;position:relative;display:grid;grid-template-columns:1fr 1fr;width:min(860px,100%);height:min(680px,calc(100vh - 24px));grid-template-rows:minmax(0,1fr);padding:10px;border-radius:16px;background:linear-gradient(135deg,#24345A,#16213C);box-shadow:0 30px 60px rgba(5,10,20,.55),inset 0 0 0 2px rgba(255,201,60,.35);animation:ppIn .45s cubic-bezier(.2,.9,.3,1)}
#nbk .book::after{content:'';position:absolute;left:50%;top:10px;bottom:10px;width:2px;margin-left:-1px;background:rgba(29,43,74,.25);pointer-events:none}
#nbk .rib{position:absolute;top:-6px;right:58px;width:22px;height:64px;background:var(--hanko);clip-path:polygon(0 0,100% 0,100% 100%,50% 82%,0 100%);box-shadow:0 2px 4px rgba(0,0,0,.3);z-index:2;pointer-events:none}
#nbk .pg{position:relative;display:flex;flex-direction:column;min-height:420px;padding:20px 22px 16px;background:var(--pg);color:var(--ink);overflow:auto;
  background-image:repeating-linear-gradient(transparent 0 31px,rgba(110,198,240,.16) 31px 32px)}
#nbk .pg.l{border-radius:8px 2px 2px 8px;box-shadow:inset -18px 0 22px -14px rgba(29,43,74,.35)}
#nbk .pg.r{border-radius:2px 8px 8px 2px;box-shadow:inset 18px 0 22px -14px rgba(29,43,74,.35);transform-origin:left center;animation:ppOpen .7s .15s cubic-bezier(.3,.8,.3,1) both}
#nbk .top{display:flex;align-items:center;gap:8px;padding-bottom:8px;margin-bottom:14px;border-bottom:1.5px solid rgba(29,43,74,.18);font:900 11px var(--font);letter-spacing:.16em;color:var(--brown)}
#nbk .top b{font:900 18px var(--font);letter-spacing:.08em;color:var(--ink)}
#nbk .top b rt{font:700 10px var(--font);color:#4A5878}
#nbk .top .seal{display:grid;place-items:center;flex:none;width:30px;height:30px;border-radius:50%;background:var(--ink);box-shadow:0 0 0 2px var(--pg),0 0 0 3.5px var(--sun)}
#nbk .top .no{margin-left:auto;font:700 12px ui-monospace,Menlo,monospace;letter-spacing:.06em;color:var(--red)}
#nbk .stamps{display:grid;grid-template-columns:repeat(3,1fr);gap:14px 8px;justify-items:center;flex:0 1 auto;min-height:130px;max-height:calc(3 * 118px + 2 * 14px + 24px);overflow-y:auto;overscroll-behavior:contain;margin:0 -10px;padding:12px 10px;box-sizing:border-box;scrollbar-width:thin;scrollbar-color:rgba(200,55,47,.35) transparent}   /* 9 stamps (3x3) to a page; more scroll inside the page instead of spilling out of the book */
#nbk .st{position:relative;width:118px;height:118px;display:grid;place-items:center;align-content:center;border-radius:50%;text-align:center;padding:0 10px;box-sizing:border-box}
#nbk .st.got{border:4px double var(--red);color:var(--red);transform:rotate(var(--r,-10deg));mix-blend-mode:multiply;cursor:pointer;background:radial-gradient(rgba(200,55,47,.06),transparent 70%);transition:transform .15s}
#nbk .st.got:hover{transform:rotate(var(--r,-10deg)) scale(1.06)}
#nbk .st.got.new{animation:nbStamp .35s cubic-bezier(.5,0,.7,1.4) backwards}
@keyframes nbStamp{0%{opacity:0;transform:rotate(var(--r,-10deg)) scale(2.4)}70%{opacity:1;transform:rotate(var(--r,-10deg)) scale(.94)}}
#nbk .st em{font:900 9px var(--font);font-style:normal;letter-spacing:.14em}
#nbk .st b{font:900 15px/1.6 var(--font);margin:2px 0}
#nbk .st b rt{font:700 9px var(--font);color:var(--red)}
#nbk .st small{font:700 7.5px var(--font);letter-spacing:.14em}
#nbk .st.empty{border:2.5px dotted rgba(200,55,47,.3);color:rgba(200,55,47,.4);font:900 22px var(--font)}
#nbk .st.empty small{display:block;font:700 8px var(--font);letter-spacing:.14em}
#nbk .pick{margin-top:auto;padding-top:14px;min-height:62px}
#nbk .say{padding:10px 14px;border-radius:12px;background:#fff;box-shadow:0 2px 0 rgba(29,43,74,.12),inset 0 0 0 1.5px rgba(29,43,74,.12)}
#nbk .say b{display:block;font:900 17px var(--font);line-height:2.3}
#nbk .say b rt{font:700 11px var(--font);color:#4A5878}
#nbk .say .ro{display:block;font:600 12px var(--font);color:#6E7A93}
#nbk .say .tr{display:block;font:500 13px var(--font);color:var(--ink)}
#nbk .say small.k{display:flex;align-items:center;gap:6px;font:700 10px var(--font);letter-spacing:.08em;color:#6E7A93}
#nbk .tip{margin:0;font:500 12px/1.6 var(--font);color:#5A6782}
#nbk .tickets{position:relative;flex:1;min-height:0;overflow:hidden;margin:-8px -6px 0;padding:8px 6px 4px;display:grid;grid-template-columns:1fr 1fr;gap:16px 12px;align-content:start}
#nbk .book > .pg{overflow:visible}   /* a stamp slamming in starts 2.4x big: let it hang over the page edges instead of being cut */
#nbk .st.got.new{z-index:5}
#nbk .pc{display:flex;flex-direction:column;flex:1;min-height:0}
#nbk .leaf{position:absolute;z-index:3;pointer-events:none;transform-style:preserve-3d;transform-origin:left center;will-change:transform}
#nbk .leaf > .pg{position:absolute;inset:0;margin:0;min-height:0;overflow:hidden;animation:none!important;backface-visibility:hidden;-webkit-backface-visibility:hidden}
#nbk .leaf > .pg.l{transform:rotateY(180deg)}
#nbk .leaf > .pg::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(29,43,74,.18),transparent 30%)}
@keyframes nbFw{from{transform:perspective(2000px) rotateY(0deg)}to{transform:perspective(2000px) rotateY(-180deg)}}
@keyframes nbBk{from{transform:perspective(2000px) rotateY(-180deg)}to{transform:perspective(2000px) rotateY(0deg)}}
#nbk .pgr{display:flex;align-items:center;gap:6px}#nbk .pgr[hidden]{display:none}
#nbk .pgr button{display:grid;place-items:center;width:28px;height:28px;border:0;border-radius:50%;background:#fff;color:var(--ink);font:900 16px var(--font);cursor:pointer;box-shadow:0 2px 0 rgba(29,43,74,.25)}
#nbk .pgr button:disabled{opacity:.35;cursor:default}#nbk .pgr .pn{font:700 12px ui-monospace,Menlo,monospace;color:var(--red);min-width:34px;text-align:center}
#nbk .tkt{position:relative;padding:12px 12px 10px 16px;text-align:left;border:0;background:none;color:var(--ink);cursor:pointer;--n:7px;transform:rotate(var(--r,0deg));transition:transform .15s}
#nbk .tkt:hover{transform:rotate(var(--r,0deg)) translateY(-2px)}
#nbk .tkt::before{content:'';position:absolute;left:50%;top:-7px;width:44px;height:14px;margin-left:-22px;background:var(--tape,rgba(244,169,190,.75));transform:rotate(-4deg);z-index:1;box-shadow:0 1px 1px rgba(0,0,0,.08)}
#nbk .tkt > *:not(.tk){display:block}
#nbk .tkt b{font:900 18px var(--font);line-height:2.3}
#nbk .tkt b rt{font:700 11px var(--font);color:#4A5878}
#nbk .tkt .ro{font:600 11px var(--font);color:#6E7A93}
#nbk .tkt .tr{font:500 12px var(--font);color:var(--ink)}
#nbk .tkt.blank{cursor:default;color:rgba(29,43,74,.35);border:2px dashed rgba(29,43,74,.2);border-radius:12px;text-align:center;font:700 12px/1.6 var(--font)}
#nbk .tkt.blank::before{opacity:.5}
#nbk .ft{display:flex;align-items:center;gap:10px;margin-top:auto;padding-top:14px;font:700 11px var(--font);color:#6E7A93}
#nbk .ft kbd{box-shadow:0 2px 0 rgba(29,43,74,.25);background:#fff}
#nbk .ft .btn{margin-left:auto}
@media (max-width:680px){#nbk .book{grid-template-columns:1fr;grid-template-rows:auto;height:auto;max-height:calc(100vh - 24px);overflow:auto}#nbk .tickets{overflow:visible}#nbk .book::after,#nbk .rib{display:none}#nbk .pg{min-height:0;border-radius:8px!important;box-shadow:none!important}#nbk .pg.r{margin-top:6px;animation:none}#nbk .st{width:92px;height:92px}#nbk .st b{font-size:12px}#nbk .stamps{max-height:calc(3 * 92px + 2 * 14px + 24px)}}`;
  document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'nbk'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Notebook');
  el.innerHTML = `<div class="book"><span class="rib"></span>
<div class="pg l"><div class="pc"></div></div>
<div class="pg r"><div class="pc"></div>
<div class="ft"><span class="kh"></span><span class="pgr" hidden><button type="button" class="pv" aria-label="Previous page">‹</button><span class="pn"></span><button type="button" class="nx2" aria-label="Next page">›</button></span><button type="button" class="btn ticket x"><span class="tk"></span><span class="lb"></span></button></div></div>
</div>`;
  document.body.appendChild(el);
  return el;
})();
// The 手帳 is a run of pages shown two at a time, like a real book: page 0 is the 駅スタンプ, then the ことば tickets
// fill as many pages as they need (the book never changes size). Turning a page swings the right page over the spine;
// its back is the next spread's left page (nbkFlip).
let nbkPick = null, nbkSeen = 0;   // the stamp shown under the grid; how many stamps the last open showed (new ones slam in)
let nbkPages = [], nbkSpread = 0, nbkTurning = false;   // page HTML; which pair of pages is open
const NB_TILT = [-10, 7, -4, 9, -13, 4], NB_TAPE = ['rgba(244,169,190,.75)', 'rgba(110,198,240,.6)', 'rgba(255,201,60,.65)', 'rgba(125,184,58,.55)'];
const nbkText = jp => jp.replace(/<rt>.*?<\/rt>/g, '').replace(/<[^>]+>/g, '');
// 〜は with nothing before it gets read "ha" by the voice: say the particle as わ (wa) and drop the 〜
const nbkSpeech = t => t.replace(/〜は/g, 'わ').replace(/〜/g, '');
function nbkSay(it) { speak(it.kind === 'phrase' ? nbkSpeech(nbkText(it.jp)) : it.ruby.map(([k, r]) => r || k).join(''), 'narr'); }
const nbkSpreads = () => Math.ceil(nbkPages.length / 2);
function notebookPaint() {
  const en = lang === 'en', all = [...NB_ITEMS.values()];
  const phrases = all.filter(i => i.kind === 'phrase'), signs = all.filter(i => i.kind !== 'phrase').reverse();
  const lines = i => (en ? `<span class="ro">${i.ro}</span>` : '') + `<span class="tr">${en ? i.en : i.zh}</span>`;
  const top = (icon, title, sub, n) => `<div class="top"><span class="seal">${uiIcon(icon, '#FFC93C', 15)}</span><div><b>${title}</b><br><span>${sub}</span></div><span class="no">× ${n}</span></div>`;
  // page 0: stamps in the order you earned them, then empty spots still to collect, and the one you tapped
  const slots = Math.max(9, Math.ceil(phrases.length / 3) * 3);   // a full 3x3 page, then whole rows (the grid scrolls past 9)
  const p = phrases.find(x => x.ro === nbkPick) || phrases[phrases.length - 1];
  const stampsPage = top('bell', '<ruby>駅<rt>えき</rt></ruby>スタンプ', en ? 'PHRASES USED IN REAL LIFE' : '真实生活中用上的句子', phrases.length)
    + '<div class="stamps">' + phrases.map((p, i) => `<button type="button" class="st got${i >= nbkSeen ? ' new' : ''}" data-ro="${p.ro}" style="--r:${NB_TILT[i % 6]}deg;animation-delay:${.5 + (i - nbkSeen) * .15}s"><em>${p.place || 'みなと'}</em><b>${p.jp}</b><small>MINATO</small></button>`).join('')
    + Array.from({ length: slots - phrases.length }, () => `<span class="st empty">?<small>${en ? 'NOT YET' : '还没有'}</small></span>`).join('') + '</div>'
    + '<div class="pick">' + (p
      ? `<div class="say"><small class="k">${uiIcon('speaker', '#6E7A93', 13)}${en ? 'Tap a stamp to hear it' : '点印章听发音'}</small><b>${p.jp}</b>${lines(p)}</div>`
      : `<p class="tip">${en ? 'Say or choose the right phrase in a real conversation, like ordering a coffee at the café, and its station stamp is pressed here.' : '在真实对话里说出或选对句子（比如在咖啡店点咖啡），这里就会盖上一个车站印章。'}</p>`) + '</div>';
  nbkSeen = phrases.length;
  // the ことば pages: tickets taped in, newest first, as many per page as fit (measured in the right page, which also holds the footer)
  const wordsTop = top('book', 'ことば', en ? 'WORDS FROM SIGNS' : '招牌上的词', signs.length);
  const tk = signs.length
    ? signs.map((w, i) => `<button type="button" class="tkt ticket" data-ro="${w.ro}" style="--r:${(i % 2 ? 1.2 : -1.2)}deg;--tape:${NB_TAPE[i % 4]}"><span class="tk"></span><b>${paperRuby(w.ruby)}</b>${lines(w)}</button>`)
    : [`<span class="tkt blank">${en ? 'Click a sign to read it,<br>then press <b>手帳に はる</b>' : '点招牌读一读，<br>再按 <b>手帳に はる</b>'}</span>`, `<span class="tkt blank">${en ? 'and it sticks here' : '就会贴在这里'}</span>`];
  const chunks = nbkEl.classList.contains('on') ? nbkMeasure(wordsTop, tk) : [tk];
  nbkPages = [stampsPage, ...chunks.map(c => wordsTop + `<div class="tickets">${c.join('')}</div>`)];
  if (nbkPages.length % 2) nbkPages.push('');   // a blank last page
  nbkSpread = Math.min(nbkSpread, nbkSpreads() - 1);
  nbkEl.querySelector('.kh').innerHTML = en ? 'Tap anything to hear it · <kbd>N</kbd>' : '点一下听发音 · <kbd>N</kbd>';
  nbkEl.querySelector('.x .lb').innerHTML = uiBtnLabel('とじる', 'Close', '合上');
  nbkShow();
  const sg = nbkSpread === 0 && nbkEl.querySelector('.pg.l .stamps'), nw = sg && sg.querySelector('.st.got.new');
  if (nw) sg.scrollTop = nw.offsetTop - sg.offsetTop - 12;   // scroll the grid to the first new stamp so it slams in where you can see it
  nbkPages[0] = nbkPages[0].replace(/"st got new"/g, '"st got"');   // the new stamps slam in once, not on every turn back
}
// split the tickets into pages: lay them all out in the right page and break between rows that run past its bottom
function nbkMeasure(head, tk) {
  const pc = nbkEl.querySelector('.pg.r .pc');
  pc.innerHTML = head + `<div class="tickets">${tk.join('')}</div>`;
  const box = pc.querySelector('.tickets'), els = [...box.children], H = box.clientHeight - 12, out = [[]];
  let top = 8;
  els.forEach((e, i) => {
    if (e.offsetTop > top && e.offsetTop + e.offsetHeight - top > H) { out.push([]); top = e.offsetTop; }
    out[out.length - 1].push(tk[i]);
  });
  return out;
}
const nbkPageEl = side => nbkEl.querySelector('.book > .pg.' + side);
function nbkFill(side, i) { nbkPageEl(side).querySelector('.pc').innerHTML = nbkPages[i] || ''; }
function nbkPager() {
  const g = nbkEl.querySelector('.pgr'), n = nbkSpreads(); g.hidden = n < 2;
  g.querySelector('.pn').textContent = `${nbkSpread + 1} / ${n}`;
  g.querySelector('.pv').disabled = nbkSpread === 0; g.querySelector('.nx2').disabled = nbkSpread >= n - 1;
}
function nbkShow() { nbkFill('l', nbkSpread * 2); nbkFill('r', nbkSpread * 2 + 1); nbkPager(); }
// a turning leaf: front = a right page, back = a left page, hinged on the spine.
// Next: the leaf starts flat on the right (the old right page) and swings over; its back lands as the new left page.
// Back: the leaf starts flat on the left (its back = the old left page) and swings to the right (the new right page).
function nbkFlip(d) {
  const n = Math.max(0, Math.min(nbkSpreads() - 1, nbkSpread + d));
  if (n === nbkSpread || nbkTurning) return;
  const R = nbkPageEl('r'), L = nbkPageEl('l');
  if (innerWidth <= 680) { nbkSpread = n; return nbkShow(); }   // pages stacked on a phone: no leaf
  nbkTurning = true;
  const leaf = document.createElement('div'); leaf.className = 'leaf';
  const face = (el, i) => { const f = el.cloneNode(true); f.querySelector('.pc').innerHTML = nbkPages[i] || ''; return f; };
  const front = face(R, d > 0 ? nbkSpread * 2 + 1 : n * 2 + 1), back = face(L, d > 0 ? n * 2 : nbkSpread * 2);
  leaf.append(front, back);
  Object.assign(leaf.style, { left: R.offsetLeft + 'px', top: R.offsetTop + 'px', width: R.offsetWidth + 'px', height: R.offsetHeight + 'px',
    animation: `${d > 0 ? 'nbFw' : 'nbBk'} .7s cubic-bezier(.45,.05,.3,1) forwards` });
  // under the leaf: the page it uncovers shows the new spread right away; the page it lands on swaps when it lands
  if (d > 0) nbkFill('r', n * 2 + 1); else nbkFill('l', n * 2);
  R.parentNode.appendChild(leaf);
  nbkSpread = n; nbkPager();
  leaf.addEventListener('animationend', () => { nbkShow(); leaf.remove(); nbkTurning = false; }, { once: true });
}
addEventListener('resize', () => { if (nbkEl.classList.contains('on') && !nbkTurning) notebookPaint(); });
function notebookOpen() {
  if (typeof settingsClose === 'function') settingsClose();
  if (locked()) document.exitPointerLock();
  keys.clear(); nbkSpread = 0; nbkEl.classList.add('on'); notebookPaint();
  diaryPaint();   // 3407-diary-page.js (only if the にっき tab is open)
  nbkEl.querySelectorAll('.pg').forEach(p => p.scrollTop = 0);
}
function notebookClose() { nbkEl.classList.remove('on'); nbkEl.querySelectorAll('.leaf').forEach(x => x.remove()); nbkTurning = false; }   // a turn cut short never ends on its own
nbkEl.addEventListener('click', e => {
  if (e.target === nbkEl || e.target.closest('.x')) return notebookClose();
  if (e.target.closest('.pv')) return nbkFlip(-1);
  if (e.target.closest('.nx2')) return nbkFlip(1);
  const b = e.target.closest('[data-ro]'), it = b && NB_ITEMS.get(b.dataset.ro);
  if (!it) return;
  nbkSay(it);
  if (it.kind === 'phrase') { nbkPick = it.ro; notebookPaint(); }
});
// while open, keys stay here (Tab still peeks at hidden translations; 328 also skips Esc→settings while this is open)
addEventListener('keydown', e => {
  if (!nbkEl.classList.contains('on') || e.key === 'Tab') return;
  e.stopImmediatePropagation();
  if (!e.repeat && (e.key === 'Escape' || e.key.toLowerCase() === 'n')) notebookClose();
  else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') nbkFlip(1);
  else if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') nbkFlip(-1);
}, true);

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
#nbk .book{--ink:#1D2B4A;--pg:#F3EEDF;--red:#C8372F;position:relative;display:grid;grid-template-columns:1fr 1fr;width:min(860px,100%);max-height:calc(100vh - 24px);padding:10px;border-radius:16px;background:linear-gradient(135deg,#24345A,#16213C);box-shadow:0 30px 60px rgba(5,10,20,.55),inset 0 0 0 2px rgba(255,201,60,.35);animation:ppIn .45s cubic-bezier(.2,.9,.3,1)}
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
#nbk .stamps{display:grid;grid-template-columns:repeat(3,1fr);gap:14px 8px;justify-items:center}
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
#nbk .tickets{display:grid;grid-template-columns:1fr 1fr;gap:16px 12px;align-content:start}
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
@media (max-width:680px){#nbk .book{grid-template-columns:1fr;overflow:auto}#nbk .book::after,#nbk .rib{display:none}#nbk .pg{min-height:0;border-radius:8px!important;box-shadow:none!important}#nbk .pg.r{margin-top:6px;animation:none}#nbk .st{width:92px;height:92px}#nbk .st b{font-size:12px}}`;
  document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'nbk'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Notebook');
  el.innerHTML = `<div class="book"><span class="rib"></span>
<div class="pg l"><div class="top"><span class="seal">${uiIcon('bell', '#FFC93C', 15)}</span><div><b><ruby>駅<rt>えき</rt></ruby>スタンプ</b><br><span class="lt"></span></div><span class="no sn"></span></div>
<div class="stamps"></div><div class="pick"></div></div>
<div class="pg r"><div class="top"><span class="seal">${uiIcon('book', '#FFC93C', 15)}</span><div><b>ことば</b><br><span class="rt2"></span></div><span class="no wn"></span></div>
<div class="tickets"></div>
<div class="ft"><span class="kh"></span><button type="button" class="btn ticket x"><span class="tk"></span><span class="lb"></span></button></div></div>
</div>`;
  document.body.appendChild(el);
  return el;
})();
let nbkPick = null, nbkSeen = 0;   // the stamp shown under the grid; how many stamps the last open showed (new ones slam in)
const NB_TILT = [-10, 7, -4, 9, -13, 4], NB_TAPE = ['rgba(244,169,190,.75)', 'rgba(110,198,240,.6)', 'rgba(255,201,60,.65)', 'rgba(125,184,58,.55)'];
const nbkText = jp => jp.replace(/<rt>.*?<\/rt>/g, '').replace(/<[^>]+>/g, '');
// 〜は with nothing before it gets read "ha" by the voice: say the particle as わ (wa) and drop the 〜
const nbkSpeech = t => t.replace(/〜は/g, 'わ').replace(/〜/g, '');
function nbkSay(it) { speak(it.kind === 'phrase' ? nbkSpeech(nbkText(it.jp)) : it.ruby.map(([k, r]) => r || k).join(''), 'narr'); }
function notebookPaint() {
  const en = lang === 'en', all = [...NB_ITEMS.values()];
  const phrases = all.filter(i => i.kind === 'phrase'), signs = all.filter(i => i.kind !== 'phrase').reverse();
  const q = c => nbkEl.querySelector(c), lines = i => (en ? `<span class="ro">${i.ro}</span>` : '') + `<span class="tr">${en ? i.en : i.zh}</span>`;
  q('.lt').textContent = en ? 'PHRASES USED IN REAL LIFE' : '真实生活中用上的句子';
  q('.rt2').textContent = en ? 'WORDS FROM SIGNS' : '招牌上的词';
  q('.sn').textContent = `× ${phrases.length}`;
  q('.wn').textContent = `× ${signs.length}`;
  // stamps: in the order you earned them, then empty spots still to collect
  const slots = Math.max(6, Math.ceil((phrases.length + 1) / 3) * 3);
  q('.stamps').innerHTML = phrases.map((p, i) => `<button type="button" class="st got${i >= nbkSeen ? ' new' : ''}" data-ro="${p.ro}" style="--r:${NB_TILT[i % 6]}deg;animation-delay:${.5 + (i - nbkSeen) * .15}s"><em>${p.place || 'みなと'}</em><b>${p.jp}</b><small>MINATO</small></button>`).join('')
    + Array.from({ length: slots - phrases.length }, () => `<span class="st empty">?<small>${en ? 'NOT YET' : '还没有'}</small></span>`).join('');
  nbkSeen = phrases.length;
  const p = phrases.find(x => x.ro === nbkPick) || phrases[phrases.length - 1];
  q('.pick').innerHTML = p
    ? `<div class="say"><small class="k">${uiIcon('speaker', '#6E7A93', 13)}${en ? 'Tap a stamp to hear it' : '点印章听发音'}</small><b>${p.jp}</b>${lines(p)}</div>`
    : `<p class="tip">${en ? 'Say or choose the right phrase in a real conversation, like ordering a coffee at the café, and its station stamp is pressed here.' : '在真实对话里说出或选对句子（比如在咖啡店点咖啡），这里就会盖上一个车站印章。'}</p>`;
  // words: tickets taped in, newest first
  q('.tickets').innerHTML = signs.length
    ? signs.map((w, i) => `<button type="button" class="tkt ticket" data-ro="${w.ro}" style="--r:${(i % 2 ? 1.2 : -1.2)}deg;--tape:${NB_TAPE[i % 4]}"><span class="tk"></span><b>${paperRuby(w.ruby)}</b>${lines(w)}</button>`).join('')
    : `<span class="tkt blank">${en ? 'Click a sign to read it,<br>then press <b>手帳に はる</b>' : '点招牌读一读，<br>再按 <b>手帳に はる</b>'}</span><span class="tkt blank">${en ? 'and it sticks here' : '就会贴在这里'}</span>`;
  q('.kh').innerHTML = en ? 'Tap anything to hear it · <kbd>N</kbd>' : '点一下听发音 · <kbd>N</kbd>';
  q('.x .lb').innerHTML = uiBtnLabel('とじる', 'Close', '合上');
}
function notebookOpen() {
  if (typeof settingsClose === 'function') settingsClose();
  if (locked()) document.exitPointerLock();
  keys.clear(); notebookPaint(); nbkEl.classList.add('on');
  diaryPaint();   // 3407-diary-page.js (only if the にっき tab is open)
  nbkEl.querySelectorAll('.pg').forEach(p => p.scrollTop = 0);
}
function notebookClose() { nbkEl.classList.remove('on'); }
nbkEl.addEventListener('click', e => {
  if (e.target === nbkEl || e.target.closest('.x')) return notebookClose();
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
}, true);

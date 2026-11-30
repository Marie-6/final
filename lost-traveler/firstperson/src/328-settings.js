// ---------------------------------------------------------------- 設定 settings: a みなと線 定期券 (commuter pass)
// Help layers live here, not on every dialogue: furigana, romaji, translation and when it shows, mic, voice and text speed,
// translation language (#lang, wired in 340-reading-signs.js) and time of day (#tod, wired in 280).
// Opens from the gear in the HUD (327-hud.js) or Esc when nothing else is open. Saved in localStorage.
// Holding Tab anywhere peeks at hidden translations (body.peek).
const UI_SET_DEFAULT = { furi: true, romaji: true, trans: true, when: 'after', voice: 'normal', text: 'normal' };
const UI_SET = Object.assign({}, UI_SET_DEFAULT, (() => { try { return JSON.parse(localStorage.getItem('uiSet')) || {}; } catch (e) { return {}; } })());
const UI_PRESETS = {
  hajimete: { furi: true, romaji: true, trans: true, when: 'after' },     // はじめて: all help
  narete: { furi: true, romaji: false, trans: true, when: 'tab' },        // なれてきた: furigana, translation on Tab
  nihongo: { furi: false, romaji: false, trans: false, when: 'tab' },     // 日本語だけ: Japanese only (Tab still peeks)
};
const uiTextMul = () => ({ slow: 1.6, normal: 1, fast: .55 })[UI_SET.text] || 1;   // typing speed when there is no voice (365)
const uiVoiceMul = () => UI_SET.voice === 'slow' ? .8 : 1;                          // voice speed (364-voice.js)
function uiSetApply() {
  const b = document.body.classList;
  b.toggle('no-furi', !UI_SET.furi); b.toggle('no-romaji', !UI_SET.romaji);
  b.toggle('no-trans', !UI_SET.trans || UI_SET.when === 'tab'); b.toggle('trans-now', UI_SET.when === 'now');
}
function uiSetSave() { try { localStorage.setItem('uiSet', JSON.stringify(UI_SET)); } catch (e) {} uiSetApply(); settingsPaint(); }
const setEl = (() => {
  const st = document.createElement('style');
  st.textContent = `
body.no-furi rt{visibility:hidden}
body.no-romaji .ro{display:none!important}
body.no-trans:not(.peek) .tr{display:none!important}
#set{position:fixed;inset:0;z-index:30;display:none;place-items:center;padding:16px;font-family:var(--font);color:#fff;
  background:radial-gradient(ellipse at 50% 40%,rgba(16,24,42,.35),rgba(8,12,24,.72)),repeating-linear-gradient(135deg,rgba(255,255,255,.025) 0 12px,transparent 12px 24px);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
#set.on{display:grid}
#set .pass{position:relative;width:min(880px,100%);max-height:calc(100vh - 32px);display:grid;grid-template-rows:auto 1fr auto;border-radius:18px;overflow:hidden;
  background:linear-gradient(180deg,rgba(22,33,58,.96),rgba(14,21,38,.97));box-shadow:var(--keyline),0 24px 60px rgba(4,8,18,.55);animation:setIn .3s cubic-bezier(.2,.9,.3,1.2)}
@keyframes setIn{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}
#set .pass::before{content:'';position:absolute;left:0;right:0;top:0;height:6px;background:linear-gradient(90deg,var(--matcha) 0 70%,#fff 70% 72%,var(--sun) 72% 100%)}
#set .hd{display:flex;align-items:center;gap:14px;padding:22px 18px 14px 24px}
#set .hd .ic{display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:var(--matcha);box-shadow:0 0 0 4px rgba(125,184,58,.25)}
#set .hd b{font:900 30px var(--font);line-height:1.25;letter-spacing:.04em}
#set .hd rt{font-size:10px}
#set .hd small{display:block;font:700 12px var(--font);letter-spacing:.3em;color:#C5D0E6}
#set .hd .tk{margin-left:auto;display:flex;align-items:center;gap:8px;padding:5px 14px 5px 6px;border-radius:999px;background:rgba(255,255,255,.07);box-shadow:var(--keyline);font:700 12px var(--font);color:#C5D0E6;letter-spacing:.06em}
#set .hd .tk i{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--matcha);color:#fff;font:900 11px var(--font);font-style:normal}
#set .hd .tk rt{font-size:6px}
#set .main{display:grid;grid-template-columns:230px 1fr;min-height:0;border-top:1px solid rgba(255,255,255,.1)}
#set .tabs{display:flex;flex-direction:column;gap:6px;padding:16px 12px 16px 16px;background:rgba(0,0,0,.16);border-right:1px solid rgba(255,255,255,.08)}
#set .tab{display:flex;align-items:center;gap:12px;width:100%;padding:10px 12px;border-radius:12px;background:none;color:#C5D0E6;text-align:left;cursor:pointer;transition:background .15s,color .15s,transform .15s}
#set .tab .no{display:grid;place-items:center;width:34px;height:34px;flex:none;border-radius:9px;background:#fff;box-shadow:inset 0 0 0 4px var(--c);color:#1D2B4A;font:900 13px var(--font)}
#set .tab b{display:block;font:900 18px var(--font);line-height:1.3;color:inherit}
#set .tab small{display:block;font:700 10px var(--font);letter-spacing:.18em;opacity:.8}
#set .tab:hover{background:rgba(255,255,255,.06);color:#fff}
#set .tab.on{background:#fff;color:#1D2B4A;transform:translateX(6px);box-shadow:0 6px 16px rgba(4,8,18,.35)}
#set .tab.on .no{background:var(--c);color:#fff;box-shadow:none}
#set .ps{margin-top:auto;padding-top:14px;border-top:1px dashed rgba(255,255,255,.16)}
#set .ps > span{display:block;margin:0 0 8px 4px;font:700 10px var(--font);letter-spacing:.18em;color:#C5D0E6}
#set .ps button{display:flex;align-items:center;justify-content:space-between;width:100%;margin-top:6px;padding:8px 12px;border-radius:10px;background:rgba(255,255,255,.06);box-shadow:var(--keyline);font:900 14px var(--font);color:#fff;cursor:pointer}
#set .ps button::after{content:'';width:10px;height:10px;border-radius:50%;box-shadow:inset 0 0 0 2px rgba(255,255,255,.4)}
#set .ps button.on{background:var(--sun);color:#1D2B4A;box-shadow:none}
#set .ps button.on::after{background:#1D2B4A;box-shadow:none}
#set .ps button.on rt{color:#1D2B4A}
#set .bd{padding:14px 22px 18px;overflow:auto}
#set section{display:none;animation:setTab .22s ease-out}
#set section.on{display:block}
@keyframes setTab{from{opacity:0;transform:translateX(10px)}to{opacity:1;transform:none}}
#set h4{display:flex;align-items:baseline;gap:10px;margin:2px 0 10px;font:900 22px var(--font)}
#set h4 small{font:700 11px var(--font);letter-spacing:.2em;color:#C5D0E6}
#set h4 rt{font-size:8px}
#set .r{position:relative;display:flex;align-items:center;justify-content:space-between;gap:14px;margin:6px 0;padding:12px 14px 12px 22px;border-radius:12px;background:rgba(255,255,255,.04);box-shadow:var(--keyline);transition:background .15s,transform .15s}
#set .r::before{content:'';position:absolute;left:0;top:10px;bottom:10px;width:5px;border-radius:0 3px 3px 0;background:transparent;transition:background .15s}
#set .r.f{background:rgba(255,201,60,.1);box-shadow:inset 0 0 0 1.5px rgba(255,201,60,.55);transform:translateX(4px)}
#set .r.f::before{background:var(--sun)}
#set .r b{display:block;font:900 17px var(--font);line-height:1.5}
#set .r span{display:block;font:500 12px var(--font);color:#C5D0E6}
#set .sw{position:relative;display:grid;grid-template-columns:1fr 1fr;width:132px;height:38px;padding:3px;border-radius:10px;background:rgba(0,0,0,.28);box-shadow:var(--keyline);flex:none;cursor:pointer;font:900 14px var(--font)}
#set .sw::before,#set .sw::after{position:relative;z-index:1;display:grid;place-items:center;color:#C5D0E6;transition:color .15s}
#set .sw::before{content:'オフ'}#set .sw::after{content:'オン'}
#set .sw[aria-checked="true"]::after,#set .sw[aria-checked="false"]::before{color:#1D2B4A}
#set .sw > i{position:absolute;top:3px;bottom:3px;left:3px;width:calc(50% - 3px);border-radius:8px;background:#C5D0E6;transition:left .18s cubic-bezier(.3,1.4,.5,1),background .18s}
#set .sw[aria-checked="true"] > i{left:50%;background:var(--matcha)}
#set .sw[aria-checked="true"]::after{color:#fff}
#set .seg{display:flex;gap:4px;padding:3px;border-radius:10px;background:rgba(0,0,0,.28);box-shadow:var(--keyline);flex:none}
#set .seg button{min-width:58px;padding:7px 12px;border-radius:8px;background:none;font:900 14px var(--font);color:#C5D0E6;cursor:pointer;transition:background .15s,color .15s}
#set .seg button:hover{color:#fff;background:rgba(255,255,255,.06)}
#set .seg button[aria-pressed="true"]{background:var(--sun);color:#1D2B4A;box-shadow:0 3px 0 #C99A1E}
#set .seg button[aria-pressed="true"] rt{color:#1D2B4A}
#set #setName{padding:8px 16px;border-radius:10px;font:900 15px var(--font)}
#set .ft{display:flex;flex-wrap:wrap;align-items:center;gap:6px 18px;padding:12px 22px;border-top:1px solid rgba(255,255,255,.1);background:rgba(0,0,0,.2);font:700 12px var(--font);color:#C5D0E6}
#set .ft span{display:inline-flex;align-items:center;gap:4px}
#set .ft .back{margin-left:auto;padding:8px 18px;border-radius:10px;background:#fff;color:#1D2B4A;font:900 14px var(--font);cursor:pointer;box-shadow:0 3px 0 #9AA7BD}
#set .ft .back:active{transform:translateY(2px);box-shadow:0 1px 0 #9AA7BD}
#set rt{color:var(--sun)}
@media (max-width:640px){#set .main{grid-template-columns:1fr}#set .tabs{flex-direction:row;flex-wrap:wrap;border-right:0;border-bottom:1px solid rgba(255,255,255,.08)}
  #set .tab{width:auto;flex:1;gap:8px;padding:8px}#set .tab .no{width:28px;height:28px;font-size:11px}#set .tab b{font-size:15px;white-space:nowrap}#set .tab.on{transform:none}#set .tab small{display:none}
  #set .r{flex-wrap:wrap}#set .bd{padding:12px 14px 16px}#set .ps{display:none}#set .ft .k{display:none}#set .hd .tk{display:none}}`;
  document.head.appendChild(st);
  const sw = k => `<button type="button" class="sw" role="switch" data-k="${k}"><i></i></button>`;
  const seg = (k, opts) => `<div class="seg" data-k="${k}">${opts.map(([v, l]) => `<button type="button" data-v="${v}">${l}</button>`).join('')}</div>`;
  const row = (jp, id, ctl) => `<div class="r"><div><b>${jp}</b><span data-t="${id}"></span></div>${ctl}</div>`;
  const tab = (id, no, c, jp, en) => `<button type="button" class="tab" data-tab="${id}" style="--c:${c}"><span class="no">${no}</span><span><b>${jp}</b><small>${en}</small></span></button>`;
  const el = document.createElement('div'); el.id = 'set'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Settings');
  el.innerHTML = `<div class="pass">
<div class="hd"><span class="ic">${uiIcon('gear', '#fff', 24)}</span><div><b><ruby>設定<rt>せってい</rt></ruby></b><small>SETTINGS</small></div>
  <span class="tk"><i>M</i>みなと<ruby>線<rt>せん</rt></ruby> <ruby>定期券<rt>ていきけん</rt></ruby></span><button type="button" class="ibtn x" aria-label="Close">${uiIcon('close', '#fff', 16)}</button></div>
<div class="main">
<div class="tabs">
  ${tab('help', 'S1', 'var(--matcha)', 'ことば', 'LEARNING HELP')}
  ${tab('voice', 'S2', 'var(--sky)', 'こえ', 'VOICE &amp; MIC')}
  ${tab('other', 'S3', 'var(--sun)', 'そのほか', 'OTHER')}
  <div class="ps"><span>おすすめ · PRESETS</span><button type="button" data-p="hajimete"><span>はじめて</span></button><button type="button" data-p="narete"><span>なれてきた</span></button><button type="button" data-p="nihongo"><span><ruby>日本語<rt>にほんご</rt></ruby>だけ</span></button></div>
</div>
<div class="bd">
<section data-tab="help"><h4>ことばのヒント<small>LEARNING HELP</small></h4>
${row('ふりがな', 'furi', sw('furi'))}
${row('ローマ<ruby>字<rt>じ</rt></ruby>', 'romaji', sw('romaji'))}
${row('<ruby>翻訳<rt>ほんやく</rt></ruby>', 'trans', sw('trans'))}
${row('<ruby>翻訳<rt>ほんやく</rt></ruby>のことば', 'lang', '<div class="seg" id="lang"><button type="button" data-l="en" aria-pressed="true">EN</button><button type="button" data-l="zh" aria-pressed="false">中文</button></div>')}
${row('<ruby>翻訳<rt>ほんやく</rt></ruby>のタイミング', 'when', seg('when', [['now', 'すぐ'], ['after', '<ruby>声<rt>こえ</rt></ruby>のあと'], ['tab', 'Tab だけ']]))}
</section>
<section data-tab="voice"><h4>こえ<small>VOICE &amp; MIC</small></h4>
${row('マイクで こたえる', 'mic', sw('mic'))}
${row('<ruby>声<rt>こえ</rt></ruby>の はやさ', 'voice', seg('voice', [['slow', 'ゆっくり'], ['normal', 'ふつう']]))}
${row('<ruby>文字<rt>もじ</rt></ruby>の はやさ', 'text', seg('text', [['slow', 'ゆっくり'], ['normal', 'ふつう'], ['fast', 'はやい']]))}
</section>
<section data-tab="other"><h4>そのほか<small>OTHER</small></h4>
${row('なまえ', 'name', '<button type="button" class="btn2" id="setName"></button>')}
${row('<ruby>時間<rt>じかん</rt></ruby>', 'tod', '<div class="seg" id="tod"><button type="button" data-t="asa"><ruby>朝<rt>あさ</rt></ruby></button><button type="button" data-t="hiru"><ruby>昼<rt>ひる</rt></ruby></button><button type="button" data-t="yoru"><ruby>夜<rt>よる</rt></ruby></button></div>')}
</section>
</div>
</div>
<div class="ft"><span class="k"><kbd>Q</kbd><kbd>E</kbd> タブ</span><span class="k"><kbd>↑</kbd><kbd>↓</kbd> えらぶ</span><span class="k"><kbd>←</kbd><kbd>→</kbd> かえる</span><button type="button" class="back"><kbd>Esc</kbd> もどる</button></div>
</div>`;
  document.body.appendChild(el);
  return el;
})();
const SET_TEXT = {
  en: { furi: 'Readings above kanji', romaji: 'Romaji under each line', trans: 'Translation', lang: 'Translation language', when: 'When the translation shows',
    mic: 'Answer by speaking', voice: 'Voice speed', text: 'Text speed', tod: 'Time of day', name: 'Your name (your パスポート)' },
  zh: { furi: '汉字上的读音', romaji: '每句下面的罗马字（仅英文）', trans: '翻译', lang: '翻译语言', when: '什么时候显示翻译',
    mic: '用说话来回答', voice: '语速', text: '文字速度', tod: '时间', name: '你的名字（护照）' },
};
function settingsPaint() {
  const T = SET_TEXT[lang] || SET_TEXT.en;
  setEl.querySelectorAll('[data-t]').forEach(s => { if (s.tagName === 'SPAN') s.textContent = T[s.dataset.t] || ''; });
  setEl.querySelectorAll('.sw').forEach(b => b.setAttribute('aria-checked', String(b.dataset.k === 'mic' ? talkMicOn : !!UI_SET[b.dataset.k])));
  setEl.querySelectorAll('.seg[data-k] button').forEach(b => b.setAttribute('aria-pressed', String(UI_SET[b.parentNode.dataset.k] === b.dataset.v)));
  setEl.querySelector('#setName').textContent = (playerName.kanji || playerName.kana || '—') + ' ✎';   // 3275-passport.js
  setEl.querySelectorAll('.ps button').forEach(b => { const p = UI_PRESETS[b.dataset.p]; b.classList.toggle('on', Object.keys(p).every(k => UI_SET[k] === p[k])); });
}
function settingsOpen() { if (locked()) document.exitPointerLock(); keys.clear(); settingsPaint(); settingsTab(setTabNow); setEl.classList.add('on'); }
// tabs and the focused row (keyboard: Q/E tab, ↑↓ row, ←→ value, Enter/Space toggle or open)
const SET_TABS = ['help', 'voice', 'other'];
let setTabNow = 'help', setRow = 0;
function settingsTab(id) {
  setTabNow = id; setRow = 0;
  setEl.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.dataset.tab === id));
  setEl.querySelectorAll('section').forEach(t => t.classList.toggle('on', t.dataset.tab === id));
  settingsFocus(0);
}
const setRows = () => [...setEl.querySelectorAll('section.on .r')];
function settingsFocus(i) {
  const R = setRows(); setRow = (i + R.length) % R.length;
  R.forEach((r, k) => r.classList.toggle('f', k === setRow));
  R[setRow] && R[setRow].scrollIntoView({ block: 'nearest' });
}
function settingsNudge(d) {           // d = -1 / +1: move the focused row's value; 0: toggle / open
  const r = setRows()[setRow]; if (!r) return;
  const s = r.querySelector('.sw'), seg = r.querySelector('.seg'), nm = r.querySelector('#setName');
  if (s) { const on = s.getAttribute('aria-checked') === 'true'; if (d === 0 || (d > 0) !== on) s.click(); }
  else if (seg) { const B = [...seg.querySelectorAll('button')], i = B.findIndex(b => b.getAttribute('aria-pressed') === 'true'); const j = Math.max(0, Math.min(B.length - 1, (i < 0 ? 0 : i) + (d || 1))); if (j !== i) B[j].click(); }
  else if (nm && d === 0) nm.click();
}
setEl.addEventListener('pointerover', e => { const r = e.target.closest('section.on .r'); if (r) settingsFocus(setRows().indexOf(r)); });
function settingsClose() { setEl.classList.remove('on'); }
setEl.addEventListener('click', e => {
  if (e.target === setEl || e.target.closest('.x') || e.target.closest('.back')) return settingsClose();
  const tb = e.target.closest('.tab'); if (tb) return settingsTab(tb.dataset.tab);
  if (e.target.closest('#setName')) { settingsClose(); return passportOpen(); }
  const s = e.target.closest('.sw');
  if (s) { if (s.dataset.k === 'mic') { talkMicToggle(); settingsPaint(); } else { UI_SET[s.dataset.k] = !UI_SET[s.dataset.k]; uiSetSave(); } return; }
  const b = e.target.closest('.seg[data-k] button');
  if (b) { UI_SET[b.parentNode.dataset.k] = b.dataset.v; return uiSetSave(); }
  const p = e.target.closest('.ps button');
  if (p) { Object.assign(UI_SET, UI_PRESETS[p.dataset.p]); return uiSetSave(); }
  if (e.target.closest('#lang button')) setTimeout(() => { settingsPaint(); goalPaint(); }, 0);   // lang itself changes in 340
});
addEventListener('keydown', e => {
  if (setEl.classList.contains('on')) {
    e.stopImmediatePropagation(); const k = e.key.toLowerCase();
    if (k === 'escape') settingsClose();
    else if (k === 'q' || k === 'e') { e.preventDefault(); settingsTab(SET_TABS[(SET_TABS.indexOf(setTabNow) + (k === 'e' ? 1 : 2)) % 3]); }
    else if (k === 'arrowup' || k === 'w') { e.preventDefault(); settingsFocus(setRow - 1); }
    else if (k === 'arrowdown' || k === 's') { e.preventDefault(); settingsFocus(setRow + 1); }
    else if (k === 'arrowleft' || k === 'a') { e.preventDefault(); settingsNudge(-1); }
    else if (k === 'arrowright' || k === 'd') { e.preventDefault(); settingsNudge(1); }
    else if ((k === 'enter' || k === ' ') && !e.repeat) { e.preventDefault(); settingsNudge(0); }
    return;
  }
  if (e.key === 'Tab') { e.preventDefault(); document.body.classList.add('peek'); return; }
  if (e.key === 'Escape' && !e.repeat && !locked() && !document.body.classList.contains('touring') && !talking && lessonStep < 0 && !vendOpen && card.style.display !== 'block' && !nbkEl.classList.contains('on')) settingsOpen();
}, true);
addEventListener('keyup', e => { if (e.key === 'Tab') document.body.classList.remove('peek'); });
addEventListener('blur', () => document.body.classList.remove('peek'));
// the first time: after meeting Tanaka-sensei, a sky-blue hint points at the gear (called by 329-goal-sign.js)
function settingsHint() {
  try { if (localStorage.getItem('uiSetHint')) return; localStorage.setItem('uiSetHint', '1'); } catch (e) {}
  const g = hudEl.querySelector('.gear').getBoundingClientRect(), h = document.createElement('div');
  h.className = 'hint'; h.style.top = (g.bottom + 12) + 'px'; h.style.right = (innerWidth - g.right) + 'px';
  h.innerHTML = 'ヒントは <ruby>設定<rt>せってい</rt></ruby>で かえられるよ<small>' + (lang === 'en' ? 'You can change hints in settings' : '可以在设置里调整提示') + '</small>';
  document.body.appendChild(h); setTimeout(() => h.remove(), 6000);
}
uiSetApply();

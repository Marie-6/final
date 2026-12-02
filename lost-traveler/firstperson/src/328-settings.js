// ---------------------------------------------------------------- 設定 settings: a navy glass panel with a green top stripe (design/08-ui-style.md)
// Help layers live here, not on every dialogue: furigana, romaji, translation and when it shows, mic, voice and text speed,
// translation language (#lang, wired in 340-reading-signs.js) and time of day (#tod, wired in 280).
// Opens from the gear in the HUD (327-hud.js) or Esc when nothing else is open. Saved in localStorage.
// Holding Tab anywhere peeks at hidden translations (body.peek).
const UI_SET_DEFAULT = { furi: true, romaji: true, trans: true, when: 'after', voice: 'normal', text: 'normal', narr: 'jason' };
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
body.no-trans:not(.peek) .tr:not(#talk .tr):not(#nbk .tr):not(#passport .tr):not(#schoolNote .tr){display:none!important}   /* the passport (3275), the first screen, and the school's note (3698) always show their translations */
body.no-trans:not(.peek) :is(#talk,#nbk) .tr{visibility:hidden}
#set{position:fixed;inset:0;z-index:30;display:none;place-items:center;padding:16px;font-family:var(--font);color:#fff;background:radial-gradient(ellipse at 50% 45%,rgba(10,16,30,.25),rgba(10,16,30,.62))}
#set.on{display:grid}
#set .pass{position:relative;width:min(820px,100%);height:min(620px,calc(100vh - 32px));display:grid;grid-template-rows:auto 1fr auto;border-radius:14px;overflow:hidden;
  background:var(--glass-hi);-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);box-shadow:var(--keyline),var(--lift);animation:setIn .25s ease-out}
@keyframes setIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
#set .pass::before{content:'';position:absolute;left:0;right:0;top:0;height:5px;background:var(--matcha)}
#set .hd{display:flex;align-items:center;gap:12px;padding:20px 18px 12px 22px}
#set .hd .ic{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.3)}
#set .hd b{font:900 24px var(--font);line-height:1.3;letter-spacing:.04em}
#set .hd small{display:block;font:700 10px var(--font);letter-spacing:.24em;color:#C5D0E6}
#set .hd .x{margin-left:auto}
#set .main{display:grid;grid-template-columns:210px 1fr;min-height:0;border-top:1px solid rgba(255,255,255,.1)}
#set .tabs{display:flex;flex-direction:column;gap:4px;padding:14px 12px;border-right:1px solid rgba(255,255,255,.08)}
#set .tab{position:relative;display:flex;align-items:center;gap:12px;width:100%;padding:9px 12px;border-radius:10px;background:none;color:#C5D0E6;text-align:left;cursor:pointer;transition:background .15s,color .15s}
#set .tab .no{display:grid;place-items:center;width:28px;height:28px;flex:none;border-radius:50%;background:#1D2B4A;box-shadow:inset 0 0 0 2px rgba(255,255,255,.85);color:#fff;font:900 13px var(--font);transition:background .15s}
#set .tab b{display:block;font:900 17px var(--font);line-height:1.3;color:inherit}
#set .tab small{display:block;font:700 9px var(--font);letter-spacing:.16em;opacity:.8}
#set .tab:hover{background:rgba(255,255,255,.06);color:#fff}
#set .tab.on{background:rgba(255,255,255,.1);color:#fff;box-shadow:var(--keyline)}
#set .tab.on::before{content:'';position:absolute;left:0;top:9px;bottom:9px;width:4px;border-radius:0 3px 3px 0;background:var(--sun)}
#set .tab.on .no{background:var(--sun);color:#1D2B4A;box-shadow:none}
#set .ps{margin-top:auto;padding-top:12px;border-top:1px solid rgba(255,255,255,.1)}
#set .ps > span{display:block;margin:0 0 6px 4px;font:700 9px var(--font);letter-spacing:.16em;color:#C5D0E6}
#set .ps button{display:flex;align-items:center;justify-content:space-between;width:100%;margin-top:5px;padding:7px 12px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.18);font:900 14px var(--font);color:#C5D0E6;cursor:pointer;transition:background .15s,color .15s}
#set .ps button:hover{background:rgba(255,255,255,.12);color:#fff}
#set .ps button::after{content:'';width:8px;height:8px;border-radius:50%;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.4)}
#set .ps button.on{color:#fff;border-color:var(--sun)}
#set .ps button.on::after{background:var(--sun);box-shadow:none}
#set .bd{padding:14px 20px 18px;overflow:auto}
#set section{display:none;animation:setTab .2s ease-out}
#set section.on{display:block}
@keyframes setTab{from{opacity:0}to{opacity:1}}
#set h4{display:flex;align-items:baseline;gap:10px;margin:2px 0 10px;font:900 19px var(--font)}
#set h4 small{font:700 10px var(--font);letter-spacing:.18em;color:#C5D0E6}
#set .r{position:relative;display:flex;align-items:center;justify-content:space-between;gap:14px;margin:6px 0;min-height:72px;box-sizing:border-box;padding:6px 14px 8px 18px;border-radius:10px;background:rgba(255,255,255,.04);box-shadow:var(--keyline);transition:background .15s}
#set .r::before{content:'';position:absolute;left:0;top:9px;bottom:9px;width:4px;border-radius:0 3px 3px 0;background:transparent;transition:background .15s}
#set .r.f{background:rgba(255,255,255,.08)}
#set .r.f::before{background:var(--sun)}
#set .r b{display:block;font:900 16px var(--font);line-height:2.2}
#set .r span{display:block;font:500 12px var(--font);color:#C5D0E6}
#set .sw{position:relative;display:grid;grid-template-columns:1fr 1fr;width:132px;height:44px;padding:3px;border-radius:999px;background:rgba(0,0,0,.25);border:1px solid rgba(255,255,255,.18);flex:none;cursor:pointer;font:900 13px var(--font)}
#set .sw > span{position:relative;z-index:1;display:grid;place-content:center;text-align:center;color:#C5D0E6;transition:color .15s;line-height:1.15}
#set .sw > i{position:absolute;top:3px;bottom:3px;left:3px;width:calc(50% - 3px);border-radius:999px;background:rgba(255,255,255,.18);transition:left .18s ease,background .18s}
#set .sw[aria-checked="false"] > span:first-of-type{color:#fff}
#set .sw[aria-checked="true"] > i{left:50%;background:var(--sun)}
#set .sw[aria-checked="true"] > span:last-of-type{color:#1D2B4A}
#set .seg{display:flex;gap:2px;padding:3px;border-radius:999px;background:rgba(0,0,0,.25);border:1px solid rgba(255,255,255,.18);flex:none}
#set .seg button{min-width:58px;padding:4px 12px;line-height:1.15;border-radius:999px;background:none;font:900 13px var(--font);color:#C5D0E6;cursor:pointer;transition:background .15s,color .15s}
#set .seg button:hover{color:#fff;background:rgba(255,255,255,.08)}
#set .seg button[aria-pressed="true"]{background:var(--sun);color:#1D2B4A}
#set .seg button[aria-pressed="true"] rt{color:#1D2B4A}
#set #setName{font:900 15px var(--font)}
#set small.o{display:block;margin-top:1px;font:600 9.5px var(--font);letter-spacing:0;opacity:.85;color:inherit}
#set .ps button span small.o{display:inline;margin-left:8px}
#set .ft small.o{display:inline;margin:0 0 0 2px}
#set .ft{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;padding:10px 20px;border-top:1px solid rgba(255,255,255,.1);font:700 11px var(--font);color:#C5D0E6}
#set .ft span{display:inline-flex;align-items:center;gap:4px}
#set .ft .back{margin-left:auto}
#set .ps i{font-style:normal}
body:not(.no-trans) #set .pk{display:none}
/* with translation hidden, the English in here keeps its space (invisible), so nothing moves when Tab shows it */
body.no-trans:not(.peek) #set span.tr,body.no-trans:not(.peek) #set small.tr{display:block!important;visibility:hidden}
body.no-trans:not(.peek) #set .ps small.tr,body.no-trans:not(.peek) #set .ft small.tr,body.no-trans:not(.peek) #set i.tr{display:inline!important;visibility:hidden}
#set .pk{cursor:pointer;padding:2px 8px 2px 2px;border-radius:999px}
#set .pk:hover{background:rgba(255,255,255,.08)}
#set .pk kbd{background:var(--sun);color:#1D2B4A}
#set .pk.on{background:rgba(255,201,60,.18);box-shadow:inset 0 0 0 1px var(--sun)}
#set rt{color:var(--sun);font:700 10px var(--font)}
#set .hd rt{font-size:11px}
@media (max-width:640px){#set .main{grid-template-columns:1fr}#set .tabs{flex-direction:row;flex-wrap:wrap;border-right:0;border-bottom:1px solid rgba(255,255,255,.08)}
  #set .tab{width:auto;flex:1;gap:8px;padding:8px}#set .tab .no{width:28px;height:28px;font-size:11px}#set .tab b{font-size:15px;white-space:nowrap}#set .tab.on{transform:none}#set .tab small{display:none}
  #set .r{flex-wrap:wrap}#set .bd{padding:12px 14px 16px}#set .ps{display:none}#set .ft .k{display:none}}`;
  document.head.appendChild(st);
  const o = k => `<small class="o tr" data-s="${k}"></small>`;   // the translation under a choice (filled in settingsPaint)
  const sw = k => `<button type="button" class="sw" role="switch" data-k="${k}"><i></i><span>オフ${o('off')}</span><span>オン${o('on')}</span></button>`;
  const seg = (k, opts) => `<div class="seg" data-k="${k}">${opts.map(([v, l]) => `<button type="button" data-v="${v}">${l}${o(v)}</button>`).join('')}</div>`;
  const row = (jp, id, ctl) => `<div class="r"><div><b>${jp}</b><span class="tr" data-t="${id}"></span></div>${ctl}</div>`;
  const tab = (id, no, c, jp, en) => `<button type="button" class="tab" data-tab="${id}" style="--c:${c}"><span class="no">${no}</span><span><b>${jp}</b><small class="tr">${en}</small></span></button>`;
  const el = document.createElement('div'); el.id = 'set'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Settings');
  el.innerHTML = `<div class="pass">
<div class="hd"><span class="ic">${uiIcon('gear', '#fff', 24)}</span><div><b><ruby>設定<rt>せってい</rt></ruby></b><small class="tr">SETTINGS</small></div>
  <button type="button" class="ibtn x" aria-label="Close">${uiIcon('close', '#fff', 16)}</button></div>
<div class="main">
<div class="tabs">
  ${tab('help', '1', '', 'ことば', 'LEARNING HELP')}
  ${tab('voice', '2', '', 'こえ', 'VOICE &amp; MIC')}
  ${tab('other', '3', '', 'そのほか', 'OTHER')}
  <div class="ps"><span>おすすめ<i class="tr"> · PRESETS</i></span><button type="button" data-p="hajimete"><span>はじめて${o('hajimete')}</span></button><button type="button" data-p="narete"><span>なれてきた${o('narete')}</span></button><button type="button" data-p="nihongo"><span><ruby>日本語<rt>にほんご</rt></ruby>だけ${o('nihongo')}</span></button></div>
</div>
<div class="bd">
<section data-tab="help"><h4>ことばのヒント<small class="tr">LEARNING HELP</small></h4>
${row('ふりがな', 'furi', sw('furi'))}
${row('ローマ<ruby>字<rt>じ</rt></ruby>', 'romaji', sw('romaji'))}
${row('<ruby>翻訳<rt>ほんやく</rt></ruby>', 'trans', sw('trans'))}
${row('<ruby>翻訳<rt>ほんやく</rt></ruby>のことば', 'lang', '<div class="seg" id="lang"><button type="button" data-l="en" aria-pressed="true">EN</button><button type="button" data-l="zh" aria-pressed="false">中文</button></div>')}
${row('<ruby>翻訳<rt>ほんやく</rt></ruby>のタイミング', 'when', seg('when', [['now', 'すぐ'], ['after', '<ruby>声<rt>こえ</rt></ruby>のあと'], ['tab', 'Tab だけ']]))}
</section>
<section data-tab="voice"><h4>こえ<small class="tr">VOICE &amp; MIC</small></h4>
${row('マイクで こたえる', 'mic', sw('mic'))}
${row('ナレーションの <ruby>声<rt>こえ</rt></ruby>', 'narr', seg('narr', [['jason', 'Jason'], ['hina', 'Hina']]))}
${row('<ruby>声<rt>こえ</rt></ruby>の はやさ', 'voice', seg('voice', [['slow', 'ゆっくり'], ['normal', 'ふつう']]))}
${row('<ruby>文字<rt>もじ</rt></ruby>の はやさ', 'text', seg('text', [['slow', 'ゆっくり'], ['normal', 'ふつう'], ['fast', 'はやい']]))}
</section>
<section data-tab="other"><h4>そのほか<small class="tr">OTHER</small></h4>
${row('なまえ', 'name', '<button type="button" class="btn2" id="setName"></button>')}
${row('<ruby>時間<rt>じかん</rt></ruby>', 'tod', `<div class="seg" id="tod"><button type="button" data-t="asa"><ruby>朝<rt>あさ</rt></ruby>${o('asa')}</button><button type="button" data-t="hiru"><ruby>昼<rt>ひる</rt></ruby>${o('hiru')}</button><button type="button" data-t="yoru"><ruby>夜<rt>よる</rt></ruby>${o('yoru')}</button></div>`)}
</section>
</div>
</div>
<div class="ft"><span class="k"><kbd>Q</kbd><kbd>E</kbd> タブ${o('kTab')}</span><span class="k"><kbd>↑</kbd><kbd>↓</kbd> えらぶ${o('kPick')}</span><span class="k"><kbd>←</kbd><kbd>→</kbd> かえる${o('kSet')}</span><span class="k pk"><kbd>Tab</kbd> ほんやく${o('peek')}</span><button type="button" class="btn2 back"><kbd>Esc</kbd> もどる${o('back')}</button></div>
</div>`;
  document.body.appendChild(el);
  return el;
})();
const SET_TEXT = {
  en: { furi: 'Readings above kanji', romaji: 'Romaji under each line', trans: 'Translation', lang: 'Translation language', when: 'When the translation shows',
    mic: 'Answer by speaking', narr: 'Narrator voice (signs, lessons, notebook)', voice: 'Voice speed', text: 'Text speed', tod: 'Time of day', name: 'Your name (your パスポート)' },
  zh: { furi: '汉字上的读音', romaji: '每句下面的罗马字（仅英文）', trans: '翻译', lang: '翻译语言', when: '什么时候显示翻译',
    mic: '用说话来回答', narr: '旁白的声音（标志、课程、手帐）', voice: '语速', text: '文字速度', tod: '时间', name: '你的名字（护照）' },
};
const SET_OPT = {
  en: { off: 'Off', on: 'On', now: 'Right away', after: 'After the voice', tab: 'Only on Tab', slow: 'Slow', normal: 'Normal', fast: 'Fast', asa: 'Morning', hiru: 'Daytime', yoru: 'Night',
    hajimete: 'All the help', narete: 'Less help', nihongo: 'Japanese only', kTab: 'tabs', kPick: 'choose', kSet: 'change', back: 'Back', peek: 'show English' },
  zh: { off: '关', on: '开', now: '马上', after: '语音之后', tab: '只在按 Tab 时', slow: '慢', normal: '普通', fast: '快', asa: '早上', hiru: '白天', yoru: '晚上',
    hajimete: '全部提示', narete: '少一点提示', nihongo: '只看日语', kTab: '切换', kPick: '选择', kSet: '更改', back: '返回', peek: '显示中文' },
};
function settingsPaint() {
  const T = SET_TEXT[lang] || SET_TEXT.en, O = SET_OPT[lang] || SET_OPT.en;
  setEl.querySelectorAll('[data-s]').forEach(s => { s.textContent = O[s.dataset.s] || ''; });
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
function settingsClose() { setEl.classList.remove('on'); document.body.classList.remove('peek'); setEl.querySelector('.pk').classList.remove('on'); }
function settingsPeek() { const on = document.body.classList.toggle('peek'); setEl.querySelector('.pk').classList.toggle('on', on); }
setEl.addEventListener('click', e => {
  if (e.target === setEl || e.target.closest('.x') || e.target.closest('.back')) return settingsClose();
  if (e.target.closest('.pk')) return settingsPeek();
  const tb = e.target.closest('.tab'); if (tb) return settingsTab(tb.dataset.tab);
  if (e.target.closest('#setName')) { settingsClose(); return passportOpen(); }
  const s = e.target.closest('.sw');
  if (s) { if (s.dataset.k === 'mic') { talkMicSetting(); settingsPaint(); } else { UI_SET[s.dataset.k] = !UI_SET[s.dataset.k]; uiSetSave(); } return; }
  const b = e.target.closest('.seg[data-k] button');
  if (b) { UI_SET[b.parentNode.dataset.k] = b.dataset.v; uiSetSave(); if (b.parentNode.dataset.k === 'narr') speak('みなとえき', 'narr'); return; }   // let you hear the narrator you picked
  const p = e.target.closest('.ps button');
  if (p) { Object.assign(UI_SET, UI_PRESETS[p.dataset.p]); return uiSetSave(); }
  if (e.target.closest('#lang button')) setTimeout(() => { settingsPaint(); goalPaint(); }, 0);   // lang itself changes in 340
});
addEventListener('keydown', e => {
  if (setEl.classList.contains('on')) {
    e.stopImmediatePropagation(); const k = e.key.toLowerCase();
    if (e.key === 'Tab') { e.preventDefault(); if (!e.repeat) settingsPeek(); return; }   // in here Tab switches the translation on and off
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
  if (e.key === 'Escape' && !e.repeat && !locked() && !document.body.classList.contains('touring') && !talking && lessonStep < 0 && !vendOpen && !TM.open && card.style.display !== 'block' && !nbkEl.classList.contains('on')) settingsOpen();
}, true);
addEventListener('keyup', e => { if (e.key === 'Tab' && !setEl.classList.contains('on')) document.body.classList.remove('peek'); });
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

// ---------------------------------------------------------------- 設定 settings: a みなと線 定期券 (commuter pass)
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
body.no-trans:not(.peek) .tr{display:none!important}
#set{position:fixed;inset:0;z-index:30;display:none;place-items:center;padding:12px;background:rgba(10,16,30,.35);font-family:var(--font)}
#set.on{display:grid}
#set .pass{width:min(540px,100%);max-height:calc(100vh - 24px);overflow:auto;padding:0;border-radius:16px;background:var(--glass-hi);animation:uiIn .25s ease-out}
#set .hd{display:flex;align-items:center;gap:12px;padding:14px 14px 12px 20px;border-top:4px solid var(--matcha);border-bottom:1px solid rgba(255,255,255,.12);position:sticky;top:0;background:rgba(16,24,42,.96);border-radius:16px 16px 0 0;z-index:1}
#set .hd .ic{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--matcha)}
#set .hd b{font:900 22px var(--font);line-height:1.4}
#set .hd small{display:block;font:700 11px var(--font);letter-spacing:.1em;color:#C5D0E6}
#set .hd rt{font-size:8px}
#set .hd small rt{font-size:6px}
#set .hd .ibtn{margin-left:auto}
#set .bd{padding:2px 20px 8px}
#set h4{display:flex;align-items:center;gap:8px;margin:16px 0 2px;font:700 11px var(--font);letter-spacing:.12em;color:#C5D0E6}
#set h4::before{content:'';width:4px;height:12px;border-radius:2px;background:var(--sun)}
#set h4 rt{font-size:6px}
#set .r{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.08)}
#set .r:last-child{border-bottom:0}
#set .r b{display:block;font:900 15px var(--font);line-height:1.6}
#set .r span{display:block;font:500 12px var(--font);color:#C5D0E6}
#set .sw{width:48px;height:28px;border-radius:14px;background:rgba(255,255,255,.16);position:relative;padding:0;flex:none;transition:background .15s}
#set .sw::after{content:'';position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.4);transition:left .15s}
#set .sw[aria-checked="true"]{background:var(--matcha)}
#set .sw[aria-checked="true"]::after{left:23px}
#set .seg{display:flex;gap:2px;padding:3px;border-radius:999px;background:rgba(255,255,255,.08);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14);flex:none}
#set .seg button{padding:4px 12px;border-radius:999px;background:none;font:700 13px var(--font);color:#C5D0E6}
#set .seg button[aria-pressed="true"]{background:var(--sun);color:#1D2B4A}
#set .seg button[aria-pressed="true"] rt{color:#1D2B4A}
#set .ft{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px 20px 18px;border-top:1px solid rgba(255,255,255,.12)}
#set .ft > span{font:700 12px var(--font);color:#C5D0E6}
#set .ft button{padding:5px 12px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.3)!important;font:700 12px var(--font);color:#fff}
#set .ft button.on{background:var(--sun);color:#1D2B4A;border-color:var(--sun)!important}
#set .ft button.on rt{color:#1D2B4A}
#set rt{color:var(--sun)}`;
  document.head.appendChild(st);
  const sw = k => `<button type="button" class="sw" role="switch" data-k="${k}"></button>`;
  const seg = (k, opts) => `<div class="seg" data-k="${k}">${opts.map(([v, l]) => `<button type="button" data-v="${v}">${l}</button>`).join('')}</div>`;
  const row = (jp, id, ctl) => `<div class="r"><div><b>${jp}</b><span data-t="${id}"></span></div>${ctl}</div>`;
  const el = document.createElement('div'); el.id = 'set'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Settings');
  el.innerHTML = `<div class="pass paper">
<div class="hd"><span class="ic">${uiIcon('gear', '#fff', 20)}</span><div><b><ruby>設定<rt>せってい</rt></ruby></b><small>SETTINGS · みなと<ruby>線<rt>せん</rt></ruby> <ruby>定期券<rt>ていきけん</rt></ruby></small></div><button type="button" class="ibtn x" aria-label="Close">${uiIcon('close', '#fff', 16)}</button></div>
<div class="bd">
<h4>ことばのヒント · LEARNING HELP</h4>
${row('ふりがな', 'furi', sw('furi'))}
${row('ローマ<ruby>字<rt>じ</rt></ruby>', 'romaji', sw('romaji'))}
${row('<ruby>翻訳<rt>ほんやく</rt></ruby>', 'trans', sw('trans'))}
${row('<ruby>翻訳<rt>ほんやく</rt></ruby>のことば', 'lang', '<div class="seg" id="lang"><button type="button" data-l="en" aria-pressed="true">EN</button><button type="button" data-l="zh" aria-pressed="false">中文</button></div>')}
${row('<ruby>翻訳<rt>ほんやく</rt></ruby>のタイミング', 'when', seg('when', [['now', 'すぐ'], ['after', '<ruby>声<rt>こえ</rt></ruby>のあと'], ['tab', 'Tab だけ']]))}
<h4>こえ · VOICE &amp; MIC</h4>
${row('マイクで こたえる', 'mic', '<button type="button" class="sw" role="switch" data-k="mic"></button>')}
${row('ナレーションの <ruby>声<rt>こえ</rt></ruby>', 'narr', seg('narr', [['jason', 'Jason'], ['hina', 'Hina']]))}
${row('<ruby>声<rt>こえ</rt></ruby>の はやさ', 'voice', seg('voice', [['slow', 'ゆっくり'], ['normal', 'ふつう']]))}
${row('<ruby>文字<rt>もじ</rt></ruby>の はやさ', 'text', seg('text', [['slow', 'ゆっくり'], ['normal', 'ふつう'], ['fast', 'はやい']]))}
<h4>そのほか · OTHER</h4>
${row('なまえ', 'name', '<button type="button" class="btn2" id="setName"></button>')}
${row('<ruby>時間<rt>じかん</rt></ruby>', 'tod', '<div class="seg" id="tod"><button type="button" data-t="asa"><ruby>朝<rt>あさ</rt></ruby></button><button type="button" data-t="hiru"><ruby>昼<rt>ひる</rt></ruby></button><button type="button" data-t="yoru"><ruby>夜<rt>よる</rt></ruby></button></div>')}
</div>
<div class="ft"><span>Presets:</span><button type="button" data-p="hajimete">はじめて</button><button type="button" data-p="narete">なれてきた</button><button type="button" data-p="nihongo"><ruby>日本語<rt>にほんご</rt></ruby>だけ</button></div>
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
function settingsPaint() {
  const T = SET_TEXT[lang] || SET_TEXT.en;
  setEl.querySelectorAll('[data-t]').forEach(s => { if (s.tagName === 'SPAN') s.textContent = T[s.dataset.t] || ''; });
  setEl.querySelectorAll('.sw').forEach(b => b.setAttribute('aria-checked', String(b.dataset.k === 'mic' ? talkMicOn : !!UI_SET[b.dataset.k])));
  setEl.querySelectorAll('.seg[data-k] button').forEach(b => b.setAttribute('aria-pressed', String(UI_SET[b.parentNode.dataset.k] === b.dataset.v)));
  setEl.querySelector('#setName').textContent = (playerName.kanji || playerName.kana || '—') + ' ✎';   // 3275-passport.js
  setEl.querySelectorAll('.ft button').forEach(b => { const p = UI_PRESETS[b.dataset.p]; b.classList.toggle('on', Object.keys(p).every(k => UI_SET[k] === p[k])); });
}
function settingsOpen() { if (locked()) document.exitPointerLock(); keys.clear(); settingsPaint(); setEl.classList.add('on'); }
function settingsClose() { setEl.classList.remove('on'); }
setEl.addEventListener('click', e => {
  if (e.target === setEl || e.target.closest('.x')) return settingsClose();
  if (e.target.closest('#setName')) { settingsClose(); return passportOpen(); }
  const s = e.target.closest('.sw');
  if (s) { if (s.dataset.k === 'mic') { talkMicToggle(); settingsPaint(); } else { UI_SET[s.dataset.k] = !UI_SET[s.dataset.k]; uiSetSave(); } return; }
  const b = e.target.closest('.seg[data-k] button');
  if (b) { UI_SET[b.parentNode.dataset.k] = b.dataset.v; uiSetSave(); if (b.parentNode.dataset.k === 'narr') speak('みなとえき', 'narr'); return; }   // let you hear the narrator you picked
  const p = e.target.closest('.ft button');
  if (p) { Object.assign(UI_SET, UI_PRESETS[p.dataset.p]); return uiSetSave(); }
  if (e.target.closest('#lang button')) setTimeout(() => { settingsPaint(); goalPaint(); }, 0);   // lang itself changes in 340
});
addEventListener('keydown', e => {
  if (setEl.classList.contains('on')) { e.stopImmediatePropagation(); if (e.key === 'Escape') settingsClose(); return; }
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

// ---------------------------------------------------------------- passport: your name, asked once before you step into the street
// A navy-glass パスポート card (same kit as 設定): type your name in letters, the game writes it in katakana
// (foreign names are written in katakana), and you can fix the kana yourself. Saved in this browser; 設定 → なまえ reopens it.
// Conversations use it through placeholders in their scripts (365 fills them when a talk starts):
//   %NAME%  the kana name (マリー)     %RO%  the name in letters (Marie)
let playerName = { ro: '', kana: '' };
try { const s = JSON.parse(localStorage.getItem('playerName') || 'null'); if (s && s.kana) playerName = s; } catch (e) {}

// letters → katakana: Hepburn syllables, small っ for double consonants, ン, and a vowel added to a lone consonant (Tom → トム)
const KANA_TABLE = (() => {
  const T = {}, V = 'aiueo', K = 'アイウエオ';
  const rows = { k: 'カキクケコ', g: 'ガギグゲゴ', s: 'サシスセソ', z: 'ザジズゼゾ', t: 'タチツテト', d: 'ダヂヅデド', n: 'ナニヌネノ', h: 'ハヒフヘホ',
    b: 'バビブベボ', p: 'パピプペポ', m: 'マミムメモ', y: 'ヤイユイェヨ', r: 'ラリルレロ', w: 'ワウィウウェウォ', c: 'カシクセコ', j: 'ジャジジュジェジョ',
    f: 'ファフィフフェフォ', v: 'ヴァヴィヴヴェヴォ', q: 'クァクィククェクォ' };
  for (let i = 0; i < 5; i++) T[V[i]] = K[i];
  for (const [c, s] of Object.entries(rows)) {
    const parts = s.match(/.[ァィゥェォャュョ]?/g);
    for (let i = 0; i < 5; i++) T[c + V[i]] = parts[i];
  }
  Object.assign(T, { shi: 'シ', chi: 'チ', tsu: 'ツ', fu: 'フ', ti: 'ティ', di: 'ディ', tu: 'トゥ', du: 'ドゥ', ye: 'イェ', wi: 'ウィ', we: 'ウェ', wo: 'ウォ',
    she: 'シェ', che: 'チェ', je: 'ジェ', sha: 'シャ', shu: 'シュ', sho: 'ショ', cha: 'チャ', chu: 'チュ', cho: 'チョ', ja: 'ジャ', ju: 'ジュ', jo: 'ジョ', ji: 'ジ' });
  for (const [c, k] of Object.entries({ k: 'キ', g: 'ギ', n: 'ニ', h: 'ヒ', b: 'ビ', p: 'ピ', m: 'ミ', r: 'リ' }))
    Object.assign(T, { [c + 'ya']: k + 'ャ', [c + 'yu']: k + 'ュ', [c + 'yo']: k + 'ョ' });
  return T;
})();
function toKatakana(s) {
  s = String(s).normalize('NFKC');
  if (/[ぁ-ゖァ-ヶ]/.test(s)) return s.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60)).replace(/[^ァ-ヶー・]/g, '');
  s = s.toLowerCase().replace(/[^a-z]/g, '').replace(/l/g, 'r').replace(/x/g, 'ks').replace(/th/g, 's').replace(/ph/g, 'f').replace(/ck/g, 'k')
    .replace(/([aiueo])h(?![aiueo])/g, '$1').replace(/ie$/, 'i-').replace(/ee/g, 'i-').replace(/oo/g, 'u-').replace(/y$/, 'i');   // Marie → マリー, Lee → リー, Amy → アミ
  let out = '', i = 0;
  while (i < s.length) {
    const c = s[i], nx = s[i + 1];
    if (c === '-') { out += 'ー'; i++; continue; }
    if (c === nx && !'aeioun'.includes(c)) { out += 'ッ'; i++; continue; }                         // double consonant
    if (c === 'n' && (!nx || !'aiueoy'.includes(nx))) { out += 'ン'; i++; continue; }               // n before a consonant
    if (c === 'y' && i > 0 && !'aiueo'.includes(s[i - 1]) && (!nx || !/[aiueo]/.test(nx))) { out += 'イ'; i++; continue; }
    if (nx === 'y' && !'aiueo'.includes(c) && !/[aiueo]/.test(s[i + 2] || '')) { out += KANA_TABLE[c + 'i'] || ''; i += 2; continue; }   // Emily → エミリ
    let hit = '';
    for (const L of [3, 2, 1]) { const k = s.substr(i, L); if (KANA_TABLE[k]) { hit = k; break; } }
    if (hit) { out += KANA_TABLE[hit]; i += hit.length; continue; }
    out += KANA_TABLE[c + ('td'.includes(c) ? 'o' : 'u')] || ''; i++;                               // a lone consonant: Tom → トム, Ed → エド
  }
  return out;
}
const passportEl = (() => {
  const st = document.createElement('style');
  st.textContent = `
#passport{position:fixed;inset:0;z-index:40;display:none;place-items:center;padding:12px;background:rgba(10,16,30,.45);font-family:var(--font)}
#passport.on{display:grid}
#passport .pass{width:min(440px,100%);padding:0;border-radius:16px;background:var(--glass-hi);overflow:hidden;animation:uiIn .25s ease-out}
#passport .hd{display:flex;align-items:center;gap:12px;padding:14px 20px 12px;border-top:4px solid var(--matcha);border-bottom:1px solid rgba(255,255,255,.12)}
#passport .hd .ic{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--matcha)}
#passport .hd b{font:900 22px var(--font);line-height:1.4}
#passport .hd small{display:block;font:700 11px var(--font);letter-spacing:.1em;color:#C5D0E6}
#passport .bd{padding:14px 20px 18px}
#passport label{display:flex;align-items:baseline;gap:8px;margin:6px 0 6px;font:700 11px var(--font);letter-spacing:.1em;color:#C5D0E6}
#passport label::before{content:'';align-self:center;width:4px;height:12px;border-radius:2px;background:var(--sun)}
#passport label rt{font-size:6px;color:var(--sun)}
#passport input{width:100%;box-sizing:border-box;padding:10px 14px;border-radius:10px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff;font:700 18px var(--font);outline:none}
#passport input:focus{border-color:var(--sun);background:rgba(255,255,255,.12)}
#passport input.kana{font:900 26px var(--font);letter-spacing:.06em;color:var(--sun)}
#passport .tip{margin:8px 0 0;font:500 12px var(--font);color:#C5D0E6;line-height:1.5}
#passport .say{margin:14px 0 0;padding:8px 12px;border-radius:10px;background:rgba(255,255,255,.06);font:700 14px var(--font)}
#passport .say small{display:block;font:500 11px var(--font);color:#C5D0E6}
#passport .ft{display:flex;justify-content:flex-end;margin-top:16px}
#passport .btn[disabled]{opacity:.45;cursor:default}`;
  document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'passport'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Your name');
  el.innerHTML = `<div class="pass paper">
<div class="hd"><span class="ic">${uiIcon('person', '#fff', 20)}</span><div><b>パスポート</b><small>PASSPORT · みなと<ruby>町<rt>まち</rt></ruby>へ ようこそ</small></div></div>
<div class="bd">
<label for="ppRo"><span>なまえ · Your name</span></label>
<input id="ppRo" autocomplete="off" spellcheck="false" maxlength="20" placeholder="Marie">
<label for="ppKana"><span>カタカナ · In Japanese</span></label>
<input id="ppKana" class="kana" lang="ja" autocomplete="off" maxlength="12" placeholder="マリー">
<p class="tip"></p>
<div class="say"></div>
<div class="ft"><button type="button" class="btn ticket go"><span class="tk"></span>しゅっぱつ ▶</button></div>
</div></div>`;
  document.body.appendChild(el);
  return el;
})();
const PASS_TEXT = {
  en: { tip: 'Names from other countries are written in katakana. Fix it if it doesn\'t sound right (e.g. マリエ → マリー).', say: 'You\'ll introduce yourself:' },
  zh: { tip: '外国人的名字用片假名写。如果读音不对，可以自己改（例：マリエ → マリー）。', say: '你会这样自我介绍：' },
};
let passKanaEdited = false;
const passLang = () => { try { return lang; } catch (e) { return 'en'; } };   // lang is declared later, in 340
const ppRo = passportEl.querySelector('#ppRo'), ppKana = passportEl.querySelector('#ppKana'), ppGo = passportEl.querySelector('.go');
function passportPaint() {
  const T = PASS_TEXT[passLang() === 'zh' ? 'zh' : 'en'], k = ppKana.value.trim();
  passportEl.querySelector('.tip').textContent = T.tip;
  passportEl.querySelector('.say').innerHTML = `<small>${T.say}</small>はじめまして。<span style="color:var(--sun)">${talkEscName(k) || '…'}</span>です。`;
  ppGo.disabled = !k;
}
const talkEscName = s => String(s).replace(/[^ァ-ヶー・ぁ-ゖ]/g, '');
ppRo.addEventListener('input', () => { if (!passKanaEdited) ppKana.value = toKatakana(ppRo.value); passportPaint(); });
ppKana.addEventListener('input', () => { passKanaEdited = true; if (!ppKana.value.trim()) passKanaEdited = false; passportPaint(); });
ppKana.addEventListener('change', () => { ppKana.value = toKatakana(ppKana.value) || ppKana.value; passportPaint(); });
function passportOpen() {
  if (locked()) document.exitPointerLock();
  keys.clear();
  ppRo.value = playerName.ro; ppKana.value = playerName.kana; passKanaEdited = !!playerName.kana && toKatakana(playerName.ro) !== playerName.kana;
  passportPaint(); passportEl.classList.add('on');
  setTimeout(() => ppRo.focus(), 50);
}
function passportSave() {
  const kana = talkEscName(toKatakana(ppKana.value) || ppKana.value);
  if (!kana) return;
  const ro = ppRo.value.replace(/[^A-Za-z '-]/g, '').trim();
  playerName = { ro: ro ? ro[0].toUpperCase() + ro.slice(1) : kana, kana };
  try { localStorage.setItem('playerName', JSON.stringify(playerName)); } catch (e) {}
  passportEl.classList.remove('on');
}
ppGo.addEventListener('click', passportSave);
// typing your name must not walk you around, and Esc/Tab mustn't open 設定 (this runs before 328's key handler)
addEventListener('keydown', e => {
  if (!passportEl.classList.contains('on')) return;
  e.stopImmediatePropagation();
  if (e.key === 'Enter') passportSave();
}, true);
addEventListener('keyup', e => { if (passportEl.classList.contains('on')) e.stopImmediatePropagation(); }, true);
// the first time: the card comes up once the street has loaded
(function passportFirst() {
  if (playerName.kana || document.body.classList.contains('shot')) return;
  if (document.getElementById('loading')) return setTimeout(passportFirst, 300);
  passportOpen();
})();
// fill a conversation script with your name (called by startTalk in 365-talk-interaction.js)
function playerFill(script) {
  const kana = playerName.kana || 'わたし', ro = playerName.ro || 'Watashi';
  return JSON.parse(JSON.stringify(script).replace(/%NAME%/g, kana).replace(/%RO%/g, ro));
}

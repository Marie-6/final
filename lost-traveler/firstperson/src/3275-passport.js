// ---------------------------------------------------------------- passport: your name, asked once before you step into the street
// An open passport booklet: the data page (left) takes your name in letters, the game writes it in katakana
// (foreign names are written in katakana), and you can fix the kana yourself. Saved in this browser; 設定 → なまえ reopens it.
// Conversations use it through placeholders in their scripts (365 fills them when a talk starts):
//   %NAME%  the kana name (マリー), or kanji with its reading ({月|つき}) for a kanji name
//   %RO%    the name in letters (Marie, or Tsuki from the reading); zh lines get the kanji instead
// A name typed in kanji (Chinese or Japanese) keeps its kanji; the second line then asks for the reading in kana.
let playerName = { ro: '', kana: '', kanji: '', look: 'boy' };   // look: the passport photo, 'boy' (ぼく) or 'girl' (わたし)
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
// kana → letters (for the romaji line and the passport's machine line): Hepburn, ッ doubles the next consonant, ー is dropped
const KANA_RO = (() => {
  const R = {};
  for (const [ro, k] of Object.entries(KANA_TABLE)) if (!R[k]) R[k] = ro;
  return Object.assign(R, { シ: 'shi', チ: 'chi', ツ: 'tsu', フ: 'fu', ジ: 'ji', ヂ: 'ji', ヅ: 'zu', ヲ: 'o', ン: 'n' });
})();
function kanaToRomaji(s) {
  s = String(s).replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));
  let out = '', dbl = false;
  for (let i = 0; i < s.length;) {
    const two = s.substr(i, 2), one = s[i];
    if (one === 'ッ') { dbl = true; i++; continue; }
    if (one === '・' || one === ' ') { out += ' '; i++; continue; }
    const r = KANA_RO[two] && two.length === 2 ? KANA_RO[two] : KANA_RO[one] || '';
    i += KANA_RO[two] && two.length === 2 ? 2 : 1;
    out += (dbl && r ? (r.startsWith('ch') ? 't' : r[0]) : '') + r; dbl = false;   // ッチ → tchi
  }
  return out.replace(/\b[a-z]/g, c => c.toUpperCase());
}
const KANJI_RE = /[\u3400-\u9fff\uf900-\ufaff々]/;
const passportEl = (() => {
  const st = document.createElement('style');
  st.textContent = `
#passport{position:fixed;inset:0;z-index:40;display:none;place-items:center;padding:12px;background:radial-gradient(rgba(10,16,30,.35),rgba(10,16,30,.7));font-family:var(--font);perspective:1600px}
#passport.on{display:grid}
body:has(#passport.on) > :not(canvas):not(#passport):not(#loading):not(style):not(script){visibility:hidden}
#passport .book{--ink:#1D2B4A;--pg:#F3EEDF;position:relative;display:grid;grid-template-columns:1fr 1fr;width:min(820px,100%);padding:10px;border-radius:16px;background:linear-gradient(135deg,#24345A,#16213C);box-shadow:0 30px 60px rgba(5,10,20,.55),inset 0 0 0 2px rgba(255,201,60,.35);animation:ppIn .45s cubic-bezier(.2,.9,.3,1.2) both;transform-style:preserve-3d}
#passport .pg{position:relative;padding:20px 22px 18px;background:var(--pg);color:var(--ink);overflow:hidden;
  background-image:repeating-radial-gradient(circle at 20% 110%,rgba(110,198,240,.07) 0 2px,transparent 2px 9px),repeating-radial-gradient(circle at 90% -10%,rgba(125,184,58,.07) 0 2px,transparent 2px 11px)}
#passport .pg.l{border-radius:8px 2px 2px 8px;box-shadow:inset -18px 0 22px -14px rgba(29,43,74,.35)}
#passport .pg.r{border-radius:2px 8px 8px 2px;box-shadow:inset 18px 0 22px -14px rgba(29,43,74,.35);transform-origin:left center;animation:ppOpen .7s .15s cubic-bezier(.3,.8,.3,1) both;display:flex;flex-direction:column}
#passport .top{display:flex;align-items:center;gap:8px;padding-bottom:8px;margin-bottom:12px;border-bottom:1.5px solid rgba(29,43,74,.18);font:900 11px var(--font);letter-spacing:.16em;color:var(--brown)}
#passport .top b{font:900 18px var(--font);letter-spacing:.08em;color:var(--ink)}
#passport .top .seal{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--ink);box-shadow:0 0 0 2px var(--pg),0 0 0 3.5px var(--sun)}
#passport .top .no{margin-left:auto;font:700 11px ui-monospace,Menlo,monospace;letter-spacing:.06em;color:#B5413A}
#passport .data{display:grid;grid-template-columns:104px 1fr;gap:14px}
#passport .photo{position:relative;height:132px;border-radius:6px;background:linear-gradient(#DCE6EE,#C9D6E2);box-shadow:inset 0 0 0 1.5px rgba(29,43,74,.25);display:grid;place-items:end center;overflow:hidden}
#passport .photo svg{width:84px;height:84px;margin-bottom:-6px;opacity:.5}
#passport .photo .holo{position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.55) 45%,rgba(255,201,60,.25) 52%,transparent 65%);background-size:250% 100%;animation:ppHolo 4s linear infinite}
#passport .fl{margin-bottom:8px}
#passport label,#passport .k{display:block;font:700 9.5px var(--font);letter-spacing:.14em;color:#6E7A93;margin-bottom:1px}
#passport input{width:100%;box-sizing:border-box;padding:2px 2px 3px;border:0;border-bottom:1.5px dashed rgba(29,43,74,.35);border-radius:0;background:transparent;color:var(--ink);font:700 19px var(--font);outline:none;transition:background .15s}
#passport input::placeholder{color:rgba(29,43,74,.28)}
#passport input:focus{border-bottom:1.5px solid var(--ink);background:linear-gradient(transparent 62%,rgba(255,201,60,.45) 62%)}
#passport input.kana{font:900 28px var(--font);letter-spacing:.08em}
#passport input.need{border-bottom:2px solid #E2708F;background:linear-gradient(transparent 62%,rgba(244,169,190,.35) 62%);animation:ppNeed 1.6s ease-in-out infinite}
#passport input.need::placeholder{font:700 14px var(--font);letter-spacing:.02em;color:#C9506E}
@keyframes ppNeed{50%{border-bottom-color:rgba(226,112,143,.35)}}
#passport .v{font:700 14px var(--font)}
#passport .row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#passport .v .tr,#passport .say .tr{display:block;font:700 11px var(--font);letter-spacing:.04em;color:#6E7A93}
#passport .say .tr{margin-top:4px;font-size:12.5px;letter-spacing:.02em}
#passport .tip{margin:6px 0 0;font:500 11.5px/1.55 var(--font);color:#5A6782}
#passport .mrz{margin:12px -22px -18px;padding:8px 22px 10px;background:rgba(29,43,74,.06);font:600 12.5px/1.5 ui-monospace,Menlo,monospace;letter-spacing:.18em;color:#3B4766;white-space:nowrap;overflow:hidden}
#passport .visa{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center}
#passport .spot{position:relative;width:150px;height:150px;display:grid;place-items:center;border-radius:50%;border:2px dashed rgba(29,43,74,.22);font:700 11px/1.6 var(--font);color:rgba(29,43,74,.4)}
#passport .stamp{position:absolute;inset:-6px;display:none;place-items:center;align-content:center;border-radius:50%;border:4px double #C8372F;color:#C8372F;font:900 13px/1.3 var(--font);text-align:center;transform:rotate(-12deg);background:rgba(243,238,223,.6);mix-blend-mode:multiply}
#passport .stamp big{display:block;font:900 30px/1.15 var(--font);letter-spacing:.06em}
#passport .stamp small{display:block;font:700 10px var(--font);letter-spacing:.12em}
#passport.stamped .stamp{display:grid;animation:ppStamp .35s cubic-bezier(.5,0,.7,1.4) both}
#passport.stamped .sh{visibility:hidden}
#passport.stamped .pg.r{overflow:visible}   /* the stamp comes down 2.4x big: don't cut it at the page edge */
#passport.stamped .book{animation:ppThud .25s .28s ease-out}
#passport .say{position:relative;width:100%;box-sizing:border-box;padding:10px 14px;border-radius:12px;background:#fff;box-shadow:0 2px 0 rgba(29,43,74,.12),inset 0 0 0 1.5px rgba(29,43,74,.12);font:900 17px var(--font);text-align:left}
#passport .say{cursor:pointer;padding-right:44px;transition:box-shadow .15s}
#passport .say:hover{box-shadow:0 2px 0 rgba(29,43,74,.12),inset 0 0 0 2px var(--sun)}
#passport .say .spk{position:absolute;right:10px;top:50%;width:26px;height:26px;margin-top:-13px;border-radius:50%;background:var(--ink);color:#fff;display:grid;place-items:center}
#passport .say.playing .spk{background:var(--sun);color:var(--ink)}
#passport .say small{display:block;font:700 10.5px var(--font);letter-spacing:.06em;color:#6E7A93;margin-bottom:2px}
#passport .ft{display:flex;justify-content:flex-end;margin-top:14px}
#passport .go{font-size:18px;padding:10px 26px}
#passport .btn[disabled]{opacity:.45;cursor:default}
#passport .photo{background:none;box-shadow:0 2px 0 rgba(29,43,74,.15),0 0 0 3px #fff,0 0 0 4px rgba(29,43,74,.12);border-radius:3px;overflow:visible}
#passport .photo .face{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:1;border-radius:3px}
#passport .photo .holo{border-radius:3px;mix-blend-mode:soft-light}
#passport .photo .cn{position:absolute;width:16px;height:16px;background:#2B3448;opacity:.85}
#passport .photo .cn.a{left:-5px;top:-5px;clip-path:polygon(0 0,100% 0,0 100%)}
#passport .photo .cn.b{right:-5px;top:-5px;clip-path:polygon(0 0,100% 0,100% 100%)}
#passport .photo .cn.c{left:-5px;bottom:-5px;clip-path:polygon(0 0,0 100%,100% 100%)}
#passport .photo .cn.d{right:-5px;bottom:-5px;clip-path:polygon(100% 0,0 100%,100% 100%)}
#passport .photo .emb{position:absolute;right:-10px;bottom:-12px;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;align-content:center;border:2px solid rgba(255,255,255,.7);box-shadow:inset 0 0 0 4px rgba(255,255,255,.25),0 1px 2px rgba(29,43,74,.25),inset 0 -1px 2px rgba(29,43,74,.25);background:rgba(243,238,223,.25);-webkit-backdrop-filter:blur(.6px) brightness(1.06);backdrop-filter:blur(.6px) brightness(1.06);font:900 9px/1.1 var(--font);color:rgba(255,255,255,.85);text-shadow:0 1px 1px rgba(29,43,74,.35);transform:rotate(-14deg)}
#passport .photo .emb small{font:700 6px var(--font);letter-spacing:.1em}
#passport .visa{position:relative}
#passport .wm{position:absolute;left:50%;top:44%;width:86%;transform:translate(-50%,-50%);opacity:.07;pointer-events:none}
#passport .wm svg{display:block;width:100%}
#passport .old{position:absolute;left:4px;top:2px;padding:5px 12px 6px;border:2.5px solid #3A6FB4;border-radius:6px;color:#3A6FB4;font:900 10px/1.25 var(--font);text-align:center;transform:rotate(-9deg);opacity:.62;mix-blend-mode:multiply;letter-spacing:.04em}
#passport .old b{display:block;font:900 18px var(--font);letter-spacing:.08em}
#passport .old rt{font-size:5px}
#passport .old small{display:block;font:700 8px var(--font);letter-spacing:.14em}
#passport .old::after{content:'';position:absolute;inset:2px;border:1px solid #3A6FB4;border-radius:3px}
#passport .spot{border:2.5px dotted rgba(200,55,47,.35);background:radial-gradient(rgba(200,55,47,.05),transparent 70%);color:rgba(200,55,47,.55);animation:ppWait 2.2s ease-in-out infinite}
#passport .sh small{display:block;margin-top:2px;font:700 8px var(--font);letter-spacing:.16em}
#passport.stamped .spot{animation:none;border-color:transparent;background:none}
@keyframes ppWait{50%{transform:scale(1.04);border-color:rgba(200,55,47,.6)}}
#passport[data-look=boy] .face .girl,#passport[data-look=girl] .face .boy{display:none}
#passport .pcol{display:flex;flex-direction:column;gap:12px}
#passport .look{display:grid;grid-template-columns:1fr 1fr;gap:5px}
#passport .look button{padding:4px 0 3px;border:1.5px solid rgba(29,43,74,.25);border-radius:8px;background:transparent;color:#5A6782;font:900 13px/1.2 var(--font);cursor:pointer;transition:all .12s}
#passport .look button small{display:block;font:700 7.5px var(--font);letter-spacing:.14em;opacity:.8}
#passport .look button:hover{border-color:var(--ink);color:var(--ink)}
#passport[data-look=boy] .look [data-k=boy],#passport[data-look=girl] .look [data-k=girl]{background:var(--ink);border-color:var(--ink);color:#fff}
#passport[data-look=girl] .look [data-k=girl]{background:#E2708F;border-color:#E2708F}
#passport .face{animation:ppBob 3s ease-in-out infinite}
@keyframes ppBob{50%{transform:translateY(-1.5px)}}
@keyframes ppIn{from{opacity:0;transform:translateY(30px) rotateX(18deg) scale(.92)}}
@keyframes ppOpen{from{transform:rotateY(-100deg);filter:brightness(.6)}}
@keyframes ppHolo{from{background-position:150% 0}to{background-position:-100% 0}}
@keyframes ppStamp{0%{opacity:0;transform:rotate(-30deg) scale(2.4)}70%{opacity:1;transform:rotate(-10deg) scale(.94)}100%{transform:rotate(-12deg) scale(1)}}
@keyframes ppThud{50%{transform:translateY(3px) scale(.995)}}
@media (max-width:680px){#passport .book{grid-template-columns:1fr;max-height:calc(100vh - 24px);overflow:auto}#passport .pg.l,#passport .pg.r{border-radius:8px;box-shadow:none}#passport .pg.r{margin-top:6px;animation:none}#passport .spot{width:110px;height:110px}#passport .data{grid-template-columns:80px 1fr}#passport .photo{height:104px}}`;
  document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'passport'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Your name');
  const d = new Date(), issued = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
  el.innerHTML = `<div class="book">
<div class="pg l">
<div class="top"><span class="seal">${uiIcon('person', '#FFC93C', 16)}</span><div><b>パスポート</b><br><span data-t="pp"></span></div><span class="no">No. MN0001</span></div>
<div class="data">
<div class="pcol"><div class="photo"><svg class="face" viewBox="0 0 100 128" aria-hidden="true">
<defs><linearGradient id="ppSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE1F4"/><stop offset="1" stop-color="#F4F9FC"/></linearGradient></defs>
<rect width="100" height="128" fill="url(#ppSky)"/>
<g fill="#fff" opacity=".85"><ellipse cx="18" cy="18" rx="10" ry="3.5"/><ellipse cx="24" cy="15" rx="6" ry="4.5"/><ellipse cx="84" cy="26" rx="9" ry="3"/></g>
<g fill="#B3CFE3"><rect x="0" y="92" width="11" height="36" rx="1"/><rect x="9" y="102" width="9" height="26"/><rect x="82" y="88" width="11" height="40" rx="1"/><rect x="91" y="98" width="9" height="30"/></g>
<g class="girl"><path d="M19 70c0-21 13-34 31-34s31 13 31 34v28c0 7-6 9-10 6V82H29v22c-4 3-10 1-10-6z" fill="#6B4433"/></g>
<path d="M22 128c1-14 11-21 28-21s27 7 28 21z" fill="#5B7DB1"/>
<path d="M43 107c2 5 4 7 7 7s5-2 7-7z" fill="#fff"/>
<path d="M40 107l5 10-3 11h-3zM60 107l-5 10 3 11h3z" fill="#46679B"/>
<path d="M29 112c3 5 4 10 4 16h5c0-7-1-12-4-18zM71 112c-3 5-4 10-4 16h-5c0-7 1-12 4-18z" fill="#2B3448"/>
<g transform="translate(63 120)" fill="#F4A9BE"><circle cx="0" cy="-2" r="1.6"/><circle cx="1.9" cy="-.6" r="1.6"/><circle cx="1.2" cy="1.6" r="1.6"/><circle cx="-1.2" cy="1.6" r="1.6"/><circle cx="-1.9" cy="-.6" r="1.6"/><circle r=".9" fill="#FFC93C"/></g>
<rect x="45" y="97" width="10" height="12" rx="4" fill="#F2C9A8"/>
<ellipse cx="50" cy="72" rx="27" ry="26" fill="#FFE2CB"/>
<g class="boy">
<path d="M23 72c-2-20 10-33 27-33s29 13 27 33c-2-6-5-10-9-12l-1 6-6-8-3 6-6-7-4 6-5-6-4 7-4-5c-5 3-9 7-12 13z" fill="#3E2D2A"/>
<path d="M26 56c0-14 11-23 24-23s24 9 24 23z" fill="#2B3D63"/>
<path d="M50 33v23M38 36q-4 9-4 20M62 36q4 9 4 20" stroke="#22314F" stroke-width="1" fill="none"/>
<circle cx="50" cy="33.5" r="2" fill="#22314F"/>
<circle cx="50" cy="46" r="4" fill="#FFC93C"/>
<path d="M24 56c8-3 17-4 26-4s18 1 26 4l-2 4c-7-2-15-3-24-3s-17 1-24 3z" fill="#1D2B4A"/>
</g>
<g class="girl">
<path d="M23 72c0-19 12-31 27-31s27 12 27 31c-5-4-9-9-11-15-5 6-13 9-23 9 3-2 5-5 6-8-6 6-15 11-26 14z" fill="#6B4433"/>
<g transform="rotate(-12 48 44)"><ellipse cx="48" cy="45" rx="27" ry="8.5" fill="#C9506E"/><ellipse cx="48" cy="43" rx="25" ry="7" fill="#E2708F"/><path d="M48 36v-4" stroke="#C9506E" stroke-width="2.4" stroke-linecap="round"/></g>
<g fill="#FFC93C" transform="translate(72 56)"><circle cx="0" cy="-2.6" r="2.2"/><circle cx="2.5" cy="-.8" r="2.2"/><circle cx="1.6" cy="2.1" r="2.2"/><circle cx="-1.6" cy="2.1" r="2.2"/><circle cx="-2.5" cy="-.8" r="2.2"/><circle r="1.3" fill="#fff"/></g>
</g>
<g fill="#2A2F45"><ellipse cx="39" cy="76" rx="4.4" ry="5.4"/><ellipse cx="61" cy="76" rx="4.4" ry="5.4"/></g>
<g fill="#fff"><circle cx="40.6" cy="73.8" r="1.9"/><circle cx="62.6" cy="73.8" r="1.9"/><circle cx="37.8" cy="78.2" r=".9"/><circle cx="59.8" cy="78.2" r=".9"/></g>
<g fill="#FF9BB3" opacity=".75"><ellipse cx="31" cy="84" rx="5" ry="3"/><ellipse cx="69" cy="84" rx="5" ry="3"/></g>
<path d="M45.5 84.5q4.5 5 9 0q-4.5 2-9 0z" fill="#E0607A" stroke="#2A2F45" stroke-width="1.4" stroke-linejoin="round"/>
</svg><span class="holo"></span><i class="cn a"></i><i class="cn b"></i><i class="cn c"></i><i class="cn d"></i><span class="emb">みなと<small>MINATO</small></span></div>
<div class="look"><button type="button" data-k="boy">ぼく<small data-t="boy"></small></button><button type="button" data-k="girl">わたし<small data-t="girl"></small></button></div></div>
<div>
<div class="fl"><label for="ppRo">なまえ · <span data-t="name"></span></label><input id="ppRo" autocomplete="off" spellcheck="false" maxlength="20" placeholder="Marie"></div>
<div class="fl"><label for="ppKana"><span class="kl">カタカナ</span> · <span data-t="kana"></span></label><input id="ppKana" class="kana" lang="ja" autocomplete="off" maxlength="12" placeholder="マリー"></div>
<div class="row2"><div><span class="k">いきさき · <span data-t="to"></span></span><span class="v">みなと<ruby>町<rt>まち</rt></ruby><small class="tr" data-t="town"></small></span></div><div><span class="k">はっこう · <span data-t="issued"></span></span><span class="v">${issued}</span></div></div>
</div></div>
<p class="tip"></p>
<div class="mrz"></div>
</div>
<div class="pg r">
<div class="top"><b><ruby>入国<rt>にゅうこく</rt></ruby></b><span data-t="entry"></span></div>
<div class="visa">
<div class="wm" aria-hidden="true"><svg viewBox="0 0 200 120"><g fill="none" stroke="#1D2B4A" stroke-width="2" stroke-linecap="round"><path d="M10 92q15-10 30 0t30 0 30 0 30 0 30 0 30 0"/><path d="M10 104q15-10 30 0t30 0 30 0 30 0 30 0 30 0"/><path d="M60 80h80l-8 10H68z"/><path d="M100 80V40M100 46l22 26h-22M98 46 80 72h18"/><circle cx="160" cy="30" r="10"/></g></svg></div>
<div class="old"><small data-t="dep"></small><b>ふるさと</b><small data-t="home"></small><span><ruby>出国<rt>しゅっこく</rt></ruby></span><small>✈ 1日目 · <span data-t="day1"></span></small></div>
<div class="spot"><span class="sh">ここに<br>スタンプ<small data-t="here"></small></span><div class="stamp"><small>MINATO</small><big>みなと</big>入国 · 1日目<small>${issued}</small></div></div>
<div class="say"></div>
</div>
<div class="ft"><button type="button" class="btn ticket go"><span class="tk"></span>${uiBtnLabel('しゅっぱつ ▶', "Let's go", '出发')}</button></div>
</div>
</div>`;
  document.body.appendChild(el);
  return el;
})();
const PASS_TEXT = {
  en: { tip: 'Names from other countries are written in katakana. Fix it if it doesn\'t sound right (e.g. マリエ → マリー).', say: 'You\'ll introduce yourself:', reading: 'READING', readHint: 'type it: はづき or hazuki',
    tipKanji: 'Kanji names keep their kanji. Type how to read it in kana: a Japanese reading (月 → つき) or your Chinese name in katakana (王月 → ワン・ユエ).',
    pp: 'PASSPORT · Traveler', boy: 'BOY', girl: 'GIRL', name: 'NAME', kana: 'IN JAPANESE', to: 'TO', issued: 'ISSUED', entry: 'ENTRY · VISA', dep: 'DEPARTED', here: 'STAMP HERE',
    town: 'Minato Town', home: 'HOMETOWN', day1: 'DAY 1', sayTr: n => `Nice to meet you. I'm ${n}${n === '…' ? '' : '.'}` },
  zh: { tip: '外国人的名字用片假名写。如果读音不对，可以自己改（例：マリエ → マリー）。', say: '你会这样自我介绍：', reading: '读音', readHint: '输入：はづき 或 hazuki',
    tipKanji: '汉字名字会保留汉字。请用假名写出读音：日语读法（月 → つき），或用片假名写中文发音（王月 → ワン・ユエ）。',
    pp: '护照 · 旅行者', boy: '男生', girl: '女生', name: '名字', kana: '日语写法', to: '目的地', issued: '签发日', entry: '入境 · 签证', dep: '已出境', here: '在这里盖章',
    town: '港町（Minato）', home: '家乡', day1: '第1天', sayTr: n => `你好，我是${n}。` },
};
let passKanaEdited = false;
const passLang = () => { try { return lang; } catch (e) { return 'en'; } };   // lang is declared later, in 340
const ppRo = passportEl.querySelector('#ppRo'), ppKana = passportEl.querySelector('#ppKana'), ppGo = passportEl.querySelector('.go');
function passportPaint() {
  const T = PASS_TEXT[passLang() === 'zh' ? 'zh' : 'en'], k = ppKana.value.trim();
  const kj = passKanji();
  passportEl.querySelectorAll('[data-t]').forEach(e => { e.textContent = T[e.dataset.t]; });   // the helper words follow the game's language
  passportEl.querySelector('.tip').textContent = kj ? T.tipKanji : T.tip;
  passportEl.querySelector('.kl').textContent = kj ? 'よみかた' : 'カタカナ';
  if (kj) passportEl.querySelector('[data-t=kana]').textContent = T.reading;
  ppKana.placeholder = kj ? T.readHint : 'マリー';
  ppKana.classList.toggle('need', !!kj && !k);   // a kanji name with no reading yet: the line asks for it
  const nm = talkEscName(k);
  passportEl.querySelector('.say').innerHTML = `<small>${T.say}</small>はじめまして。<span style="color:var(--sun)">${kj ? `<ruby>${kj}<rt>${nm || '？'}</rt></ruby>` : nm || '…'}</span>です。<span class="tr">${T.sayTr(passTrName(kj, k))}</span><span class="spk" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19.5 5.5a9 9 0 0 1 0 13"/></svg></span>`;
  ppGo.disabled = !k;
  const mro = ((/[A-Za-z]/.test(ppRo.value) ? ppRo.value : kanaToRomaji(k)).normalize('NFKD').toUpperCase().replace(/[^A-Z]/g, '') || 'TRAVELER');
  passportEl.querySelector('.mrz').textContent = ('P<MNT<<' + mro + '<'.repeat(40)).slice(0, 44);
}
// the name inside the translated line: letters as typed, else kanji (中文) or the kana read out in letters
const passTrName = (kj, k) => { const ro = ppRo.value.replace(/[^A-Za-z '-]/g, '').trim(); return (kj && passLang() === 'zh' ? kj : ro || (k ? kanaToRomaji(k) : '')) || '…'; };
const talkEscName = s => String(s).replace(/[^ァ-ヶー・ぁ-ゖ]/g, '');
const passKanji = () => KANJI_RE.test(ppRo.value) ? ppRo.value.replace(/[^\u3400-\u9fff\uf900-\ufaff々ぁ-ゖァ-ヶー]/g, '') : '';   // 王月, 佐々木, 美ゆき
// what the second line fills in by itself: letters → katakana, kana stays as typed, kanji → nothing (only you know the reading)
const passLetters = v => KANJI_RE.test(ppRo.value) ? toKatakana(v).replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60)) : toKatakana(v);   // hazuki → はづき, Marie → マリー
const passAutoKana = v => KANJI_RE.test(v) ? '' : /[ぁ-ゖァ-ヶ]/.test(v) ? talkEscName(v) : toKatakana(v);
// a new name gets a new kana (a fixed kana belonged to the old name); only a kanji name keeps the reading you typed
ppRo.addEventListener('input', () => { const a = passAutoKana(ppRo.value); if (a || !passKanaEdited) { ppKana.value = a; passKanaEdited = false; } passportPaint(); });
ppKana.addEventListener('input', () => { passKanaEdited = true; if (!ppKana.value.trim()) passKanaEdited = false; passportPaint(); });
ppKana.addEventListener('change', () => { if (/[A-Za-z]/.test(ppKana.value)) ppKana.value = passLetters(ppKana.value); passportPaint(); });   // typed in letters? turn them into kana
function passportOpen() {
  if (locked()) document.exitPointerLock();
  keys.clear();
  passportEl.dataset.look = playerName.look || 'boy';
  const fresh = document.body.classList.contains('intro');   // はじめる (3697 intro): a new game starts with an empty passport, grey examples only
  ppRo.value = fresh ? '' : playerName.kanji || playerName.ro; ppKana.value = fresh ? '' : playerName.kana; passKanaEdited = !fresh && !!playerName.kana && passAutoKana(ppRo.value) !== playerName.kana;
  passportPaint(); passportEl.classList.remove('stamped'); passportEl.classList.add('on');
  setTimeout(() => ppRo.focus(), 50);
}
function passportSave() {
  const kana = talkEscName(/[A-Za-z]/.test(ppKana.value) ? passLetters(ppKana.value) : ppKana.value);
  if (!kana) return;
  const kanji = passKanji(), ro = ppRo.value.replace(/[^A-Za-z '-]/g, '').trim() || kanaToRomaji(kana);
  playerName = { ro: ro ? ro[0].toUpperCase() + ro.slice(1) : kana, kana, kanji, look: passportEl.dataset.look || 'boy' };
  try { localStorage.setItem('playerName', JSON.stringify(playerName)); } catch (e) {}
  passportEl.classList.add('stamped');   // the entry stamp comes down, then the passport closes
  setTimeout(() => passportEl.classList.remove('on', 'stamped'), 1100);
}
ppGo.addEventListener('click', passportSave);
// tap the sentence to hear it: the helper voice (364 speak, narrator) reads your introduction slowly, your name in kana
passportEl.querySelector('.say').addEventListener('click', () => {
  const say = passportEl.querySelector('.say'), nm = talkEscName(/[A-Za-z]/.test(ppKana.value) ? passLetters(ppKana.value) : ppKana.value);
  say.classList.add('playing');
  speak(nm ? `はじめまして。${nm}です。` : 'はじめまして。', 'narr', voiceRate('narr') * uiVoiceMul(), ms => setTimeout(() => say.classList.remove('playing'), ms || 2500));
});
passportEl.querySelector('.look').addEventListener('click', e => { const b = e.target.closest('button'); if (b) passportEl.dataset.look = b.dataset.k; });
// typing your name must not walk you around, and Esc/Tab mustn't open 設定 (this runs before 328's key handler)
addEventListener('keydown', e => {
  if (!passportEl.classList.contains('on')) return;
  e.stopImmediatePropagation();
  if (e.key === 'Enter') passportSave();
}, true);
addEventListener('keyup', e => { if (passportEl.classList.contains('on')) e.stopImmediatePropagation(); }, true);
// the first time: the card comes up once the street has loaded
(function passportFirst() {
  if ((playerName.kana && !params.has('passport')) || document.body.classList.contains('shot') || document.body.classList.contains('intro')) return;   // the arrival intro (3697) opens it instead   // ?passport shows it again (testing)
  if (document.getElementById('loading') || document.body.classList.contains('title')) return setTimeout(passportFirst, 300);   // waits for the title screen (3696)
  passportOpen();
})();
// fill a conversation script with your name (called by startTalk in 365-talk-interaction.js)
function playerFill(script) {
  const kana = playerName.kana || 'わたし', ro = playerName.ro || 'Watashi', kj = playerName.kanji;
  const jp = kj ? `{${kj}|${kana}}` : kana;   // a kanji name shows with furigana, like any other kanji in a script
  const fill = (v, key) => typeof v === 'string' ? v.replace(/%NAME%/g, jp).replace(/%RO%/g, key === 'zh' && kj ? kj : ro)
    : Array.isArray(v) ? v.map(x => fill(x)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fill(x, k)])) : v;
  return fill(script);
}

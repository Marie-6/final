// ---------------------------------------------------------------- UI kit: navy glass, dressed like the street's own signs (design/08-ui-style.md)
// The base is v1's dark navy glass with white text. The details come from the signs in the scene (受付, 駅名標, café boards):
// a thin printed keyline, a colored line stripe that says what a thing is, filled round line badges for numbers,
// and Zen Maru Gothic everywhere (the same font the signs are painted with).
//   .glass / .paper  a glass panel (keyline + soft lift)
//   .ticket          a 切符 with a notch on each side. Its first child must be <span class="tk"></span> (the card itself);
//                    --tk-bg sets the card color (light card by default; amber, green or sakura for states)
//   .btn             primary button: a small amber ticket (also needs .ticket and the .tk span)
//   .btn2            secondary button: a glass pill with an outline
//   .ibtn            icon button: a small glass circle
//   .num             a filled round line badge with a white numeral (like the station number on the 駅名標)
//   .ro / .tr        romaji and translation lines; 328-settings.js can hide them
//   kbd              v1's small white keycap
(() => {
  const st = document.createElement('style');
  st.textContent = `
:root{--glass:rgba(16,24,42,.74);--glass-hi:rgba(16,24,42,.88);--keyline:inset 0 0 0 1px rgba(255,255,255,.14);--lift:0 8px 24px rgba(10,16,30,.35);--blur:blur(10px) saturate(1.1);
  --card:rgba(243,247,244,.96);--paper:#F3F7F4;--kraft:#E4E9EF;--ink2:#1D2B4A;--sun:#FFC93C;--matcha:#7DB83A;--pink:#F4A9BE;--sky:#6EC6F0;--teal:#2E8B7A;--tomato:#E8563A;--hanko:#D8433F;--brown:#5A6782;
  --soft:var(--lift);--latin:var(--font)}
ruby{ruby-align:center}
body:has(#talk.on) .help,body:has(#lesson1.on) .help{display:none}
kbd{font:700 12px/1.6 var(--font);background:#fff;color:#1D2B4A;border-radius:5px;padding:0 6px;box-shadow:0 2px 0 rgba(29,43,74,.35);display:inline-block;vertical-align:middle;min-width:22px;text-align:center}
.glass,.paper{background:var(--glass);-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);color:#fff;border-radius:14px;box-shadow:var(--keyline),var(--lift)}
.glass rt,.paper rt{color:var(--sun)}
.ro{color:#C5D0E6}
.tr{color:rgba(255,255,255,.9)}
.num{display:inline-grid;place-items:center;flex:none;width:28px;height:28px;border-radius:50%;background:#1D2B4A;color:#fff;font:900 14px var(--font);box-shadow:inset 0 0 0 2px rgba(255,255,255,.85)}
.ticket{position:relative;isolation:isolate;--n:9px;--tk-bg:var(--card);
  --mi:radial-gradient(circle at 0 50%,#0000 var(--n),#000 calc(var(--n) + .5px)) left/51% 100% no-repeat,radial-gradient(circle at 100% 50%,#0000 var(--n),#000 calc(var(--n) + .5px)) right/51% 100% no-repeat}
.ticket>.tk{position:absolute;inset:0;z-index:-1;pointer-events:none;filter:drop-shadow(0 6px 12px rgba(10,16,30,.3))}
.ticket>.tk::after{content:'';position:absolute;inset:0;border-radius:12px;background:var(--tk-bg);-webkit-mask:var(--mi);mask:var(--mi);transition:background .15s}
.btn{display:inline-flex;align-items:center;gap:8px;padding:8px 22px;background:none;border:0;color:#1D2B4A;font:900 15px var(--font);cursor:pointer;--n:7px;--tk-bg:var(--sun)}
.btn:hover,.btn:focus-visible{--tk-bg:#FFD866;outline:none}
.btn kbd{box-shadow:0 2px 0 rgba(29,43,74,.25)}
.btn rt{color:#1D2B4A;font-size:.5em}
.btn2{display:inline-flex;align-items:center;gap:8px;padding:7px 16px;border-radius:999px;background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.35)!important;font:700 14px var(--font);cursor:pointer}
.btn2:hover{background:rgba(255,255,255,.16)}
.ibtn{width:36px;height:36px;border-radius:50%;display:inline-grid;place-items:center;padding:0;background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.3)!important;font:900 15px var(--font);cursor:pointer;flex:none}
.ibtn:hover{background:rgba(255,255,255,.2)}
.ibtn svg{display:block}
.hint{position:fixed;z-index:31;background:var(--glass-hi);-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);color:#fff;border-radius:12px;box-shadow:var(--keyline),var(--lift),inset 4px 0 0 var(--sky);padding:8px 14px 8px 18px;font:700 14px var(--font);pointer-events:none}
.hint rt{color:var(--sun)}
.hint small{display:block;font:500 12px var(--font);color:#C5D0E6}
.bl{display:inline-flex;flex-direction:column;align-items:center;line-height:1.2}
.bl small{font:700 10.5px var(--font);letter-spacing:.03em;color:inherit;opacity:.72;margin-top:1px}
.bl i{font-style:normal}
body:not(.zh) .bl .zh,body.zh .bl .en{display:none}`;
  document.head.appendChild(st);
})();
// <ruby> from [['漢字','かんじ'], ['です','']] pairs (kana never get furigana)
// a button label: Japanese with a small translation under it, EN or 中文 by body.zh (340); 328's translation switch hides it (.tr)
const uiBtnLabel = (jp, en, zh) => `<span class="bl"><span>${jp}</span><small class="tr"><i class="en">${en}</i><i class="zh">${zh}</i></small></span>`;
const paperRuby = r => r.map(([k, rt]) => rt ? `<ruby>${k}<rt>${rt}</rt></ruby>` : k).join('');
// small line icons, drawn like the pictograms on the street's signs
function uiIcon(name, color = '#fff', size = 18) {
  const P = {
    cup: '<path d="M4 8h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M8 3c0 1.5 1.5 1.5 1.5 3M12 3c0 1.5 1.5 1.5 1.5 3"/>',
    bowl: '<path d="M3 11h18a9 9 0 0 1-18 0z"/><path d="M9 21h6"/><path d="M14 3l-3 7M18 4l-5 6"/>',
    book: '<path d="M5 5a2 2 0 0 1 2-2h11v15H7a2 2 0 0 0-2 2z"/><path d="M5 20a2 2 0 0 0 2 2h11v-4"/><path d="M9 7h5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/><circle cx="12" cy="12" r="6.5"/>',
    purse: '<path d="M3 10h18v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/><path d="M8 10V7a2 2 0 0 1 4 0a2 2 0 0 1 4 0v3"/>',
    flower: '<circle cx="12" cy="12" r="2.4"/><path d="M12 9.6C10 6 10.5 3 12 3s2 3 0 6.6M14.3 11.2c3.5-2 6.3-1.4 6.6.2s-2.8 2.5-6.6.6M13.4 14.1c2.2 3.4 2 6.4.5 6.9s-2.5-2.4-1.6-6.4M10.6 14.1c-2.2 3.4-2 6.4-.5 6.9s2.5-2.4 1.6-6.4M9.7 11.2C6.2 9.2 3.4 9.8 3.1 11.4s2.8 2.5 6.6.6"/>',
    speaker: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/>',
    sign: '<rect x="3" y="4" width="18" height="11" rx="2"/><path d="M12 15v6M8 21h8"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4.2 4-6.5 8-6.5s7.2 2.3 8 6.5"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    school: '<path d="M3 21h18M5 21V10l7-5 7 5v11"/><path d="M10 21v-5h4v5M12 8.5v2.5"/>',
    arrow: '<path d="M12 20V4M5.5 10.5 12 4l6.5 6.5"/>',
    pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`;
}

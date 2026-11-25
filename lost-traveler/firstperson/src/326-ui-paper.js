// ---------------------------------------------------------------- UI: travel paper (design/08-ui-style.md)
// One look for every interface element: cream paper, a thin ink line, a soft short shadow. Only rewards are loud.
// Classes used across the game:
//   .paper           a paper card (dialogue, panels, cards)
//   .ticket          a 切符: paper with a notch on each side. Its first child must be <span class="tk"></span> (the paper itself).
//                    --tk-bg sets the paper color (sun = act now, matcha = heard/correct, pink = gentle miss).
//   .btn             primary button: a small sun-yellow ticket (also needs .ticket and the .tk span)
//   .btn2            secondary button: a plain paper pill
//   .ibtn            icon button: a small paper circle
//   .ro / .tr        romaji (muted) and translation (teal) lines; 328-settings.js can hide them
//   kbd              a small, quiet keycap
(() => {
  const st = document.createElement('style');
  st.textContent = `
:root{--paper:#FFF4DF;--kraft:#F1DDB8;--ink2:#1B2140;--sun:#FFC93C;--matcha:#7DC15B;--pink:#FF9FB8;--sky:#6EC6F0;--teal:#2FA59A;--tomato:#E8563A;--hanko:#E0473E;--brown:#8A6A4A;
  --soft:0 3px 6px rgba(27,33,64,.2);--latin:"Fredoka","Zen Maru Gothic","PingFang SC",system-ui,sans-serif}
ruby{ruby-align:center}
body:has(#talk.on) .help,body:has(#lesson1.on) .help{display:none}
kbd{font:600 12px/1.55 var(--latin);background:var(--paper);color:var(--brown);border:1.5px solid var(--brown);border-radius:6px;padding:0 6px;box-shadow:0 2px 0 rgba(138,106,74,.45);display:inline-block;vertical-align:middle;min-width:22px;text-align:center}
.paper{background:var(--paper);color:var(--ink2);border:2px solid var(--ink2);border-radius:14px;box-shadow:var(--soft)}
.paper rt,.ticket rt{color:var(--tomato)}
.tr{color:var(--teal)}
.ro{color:var(--brown)}
.ro,.ro *{font-family:"Zen Maru Gothic",var(--font)!important}   /* Fredoka has no ī: romaji must show Kōhī, Satō, Tōkyō */
.ticket{position:relative;isolation:isolate;--n:9px;--tk-bg:var(--paper);
  --mi:radial-gradient(circle at 0 50%,#0000 var(--n),#000 calc(var(--n) + .5px)) left/51% 100% no-repeat,radial-gradient(circle at 100% 50%,#0000 var(--n),#000 calc(var(--n) + .5px)) right/51% 100% no-repeat;
  --mo:radial-gradient(circle at 2px 50%,#0000 calc(var(--n) - 2px),#000 calc(var(--n) - 1.5px)) left/51% 100% no-repeat,radial-gradient(circle at calc(100% - 2px) 50%,#0000 calc(var(--n) - 2px),#000 calc(var(--n) - 1.5px)) right/51% 100% no-repeat}
.ticket>.tk{position:absolute;inset:0;z-index:-1;pointer-events:none;filter:drop-shadow(0 3px 3px rgba(27,33,64,.22))}
.ticket>.tk::before,.ticket>.tk::after{content:'';position:absolute}
.ticket>.tk::before{inset:-2px;border-radius:14px;background:var(--ink2);-webkit-mask:var(--mo);mask:var(--mo)}
.ticket>.tk::after{inset:0;border-radius:12px;background:var(--tk-bg);-webkit-mask:var(--mi);mask:var(--mi);transition:background .15s}
.btn{display:inline-flex;align-items:center;gap:8px;padding:9px 24px;background:none;border:0;color:var(--ink2);font:900 16px var(--font);cursor:pointer;--n:7px;--tk-bg:var(--sun)}
.btn:hover,.btn:focus-visible{--tk-bg:#FFD866;outline:none}
.btn2{display:inline-flex;align-items:center;gap:8px;padding:8px 16px;border-radius:999px;background:var(--paper);color:var(--ink2);border:2px solid var(--ink2)!important;box-shadow:var(--soft);font:700 15px var(--font);cursor:pointer}
.btn2:hover{background:#fff}
.ibtn{width:40px;height:40px;border-radius:50%;display:inline-grid;place-items:center;padding:0;background:var(--paper);color:var(--ink2);border:2px solid var(--ink2)!important;box-shadow:var(--soft);font:700 16px var(--latin);cursor:pointer;flex:none}
.ibtn:hover{background:#fff}
.hint{position:fixed;z-index:31;background:var(--sky);color:var(--ink2);border:2px solid var(--ink2);border-radius:14px;box-shadow:var(--soft);padding:8px 14px;font:700 14px var(--font);pointer-events:none}
.hint rt{color:var(--ink2)}
.hint small{display:block;font:500 12px var(--latin)}`;
  document.head.appendChild(st);
})();
// <ruby> from [['漢字','かんじ'], ['です','']] pairs (kana never get furigana)
const paperRuby = r => r.map(([k, rt]) => rt ? `<ruby>${k}<rt>${rt}</rt></ruby>` : k).join('');

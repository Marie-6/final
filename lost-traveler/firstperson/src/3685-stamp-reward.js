// ---------------------------------------------------------------- reward: a 駅スタンプ (station stamp) for a phrase used in real life
// The one loud moment: an ink stamp slams onto the screen next to a ticket with the phrase, with a short "pon".
// A reply can carry reward: { place, jp, ro, en, zh } (e.g. コーヒーをください at the café, 368-talk-barista.js);
// choosing or saying it calls stampReward() (365-talk-interaction.js, 3655-talk-mic.js). Each phrase stamps once:
// 自信 +2 (327-hud.js) and the phrase goes into the 手帳.
const stampDone = new Set();
let stampTimer = 0;
const stampEl = (() => {
  const st = document.createElement('style');
  st.textContent = `
#stamp{position:fixed;z-index:26;left:50%;top:18%;transform:translateX(-50%);display:none;align-items:center;pointer-events:none;font-family:var(--font)}
#stamp.on{display:flex}
#stamp .ring{position:relative;z-index:1;width:132px;height:132px;flex:none;border-radius:50%;background:var(--paper);border:6px solid var(--hanko);color:var(--hanko);display:grid;place-content:center;text-align:center;line-height:1.1;transform:rotate(-12deg);margin-right:-26px}
#stamp .ring::before{content:'';position:absolute;inset:7px;border-radius:50%;border:2px dashed var(--hanko)}
#stamp .ring small{font:900 13px var(--font)}
#stamp .ring b{font:900 44px var(--latin)}
#stamp.on .ring{animation:stampSlam .32s cubic-bezier(.2,1.6,.4,1)}
#stamp .tk2{padding:14px 30px 14px 42px;--n:10px;color:var(--ink2);animation:stampIn .3s ease-out}
#stamp .tk2 > *{display:block}
#stamp .tk2 em{font:700 12px var(--latin);font-style:normal;letter-spacing:.1em;color:var(--hanko)}
#stamp .tk2 b{font:900 24px var(--font)}
#stamp .tk2 small{font:600 12px var(--latin);color:var(--brown)}
#stamp .tk2 rt{font-size:8px}
#stamp.out{opacity:0;transition:opacity .35s}
@keyframes stampSlam{0%{transform:rotate(-12deg) scale(1.7);opacity:0}60%{opacity:1}100%{transform:rotate(-12deg) scale(1)}}
@keyframes stampIn{0%{transform:translateX(-24px);opacity:0}100%{transform:none;opacity:1}}`;
  document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'stamp'; el.setAttribute('aria-live', 'polite');
  el.innerHTML = '<div class="ring"><small class="pl"></small><b>+1</b><small>みなと</small></div><div class="tk2 ticket"><span class="tk"></span><em>NEW PHRASE!</em><b class="ph"></b><small class="nt"></small></div>';
  document.body.appendChild(el);
  return el;
})();
function stampPon() {   // a short, soft "pon"
  try {
    const ac = chimeCtx = chimeCtx || new (window.AudioContext || window.webkitAudioContext)(), t = ac.currentTime;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(620, t); o.frequency.exponentialRampToValueAtTime(300, t + .12);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.35, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .25);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .3);
  } catch (e) {}
}
function stampReward(r) {
  if (!r || stampDone.has(r.jp)) return;
  stampDone.add(r.jp);
  stampEl.querySelector('.pl').textContent = r.place || '';
  stampEl.querySelector('.ph').innerHTML = r.jp;
  stampEl.querySelector('.nt').innerHTML = (lang === 'en' ? 'used in real life' : '在真实生活中用上了') + ' · <ruby>手帳<rt>てちょう</rt></ruby> +1';
  stampEl.classList.remove('on', 'out'); void stampEl.offsetWidth; stampEl.classList.add('on');
  stampPon();
  notebookSave({ kind: 'phrase', jp: r.jp, ro: r.ro, en: r.en, zh: r.zh, place: r.place });   // 3405-notebook-panel.js
  setTimeout(() => confidenceAdd(2), 350);
  clearTimeout(stampTimer);
  stampTimer = setTimeout(() => { stampEl.classList.add('out'); setTimeout(() => stampEl.classList.remove('on', 'out'), 400); }, 2600);
}

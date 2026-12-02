// ---------------------------------------------------------------- first-time tour: a few short tips, each one lighting up the thing it talks about
// Shows once, after the passport card is closed (3275). "Skip" ends it at any step; either way it never comes back.
//   ?tour in the URL shows it again (for testing).
// The controls bar (.help, index.html) only shows during the tour; it is what the あるく step points at.
// While it is open the street can't be walked or clicked, and Esc skips it (328-settings.js checks body.touring).
const TOUR_STEPS = [
  { at: null, title: 'ようこそ！', en: { h: 'Welcome to みなと町', p: 'Your first day in Japan. Here are a few quick tips.' },
    zh: { h: '欢迎来到みなと町', p: '你在日本的第一天。先看几个小提示吧。' } },
  { at: '.help', title: 'あるく', en: { h: 'Move around', p: 'Click the street, then move the mouse (or <kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd>) to look.<br><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> walk · <kbd>Shift</kbd> run · <kbd>E</kbd> sit / use<br>Click a sign to read it. <kbd>Esc</kbd> frees the mouse.<br>Press and hold <kbd>M</kbd> to talk.' },
    zh: { h: '走动', p: '先点一下街道，再移动鼠标（或 <kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd>）看四周。<br><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> 走 · <kbd>Shift</kbd> 跑 · <kbd>E</kbd> 坐下 / 使用<br>点招牌可以读它。<kbd>Esc</kbd> 放开鼠标。<br>按住 <kbd>M</kbd> 说话。' },
    touch: { en: 'Drag to look around. Hold ▲ ▼ to walk.<br>Tap a sign to read it.<br>Press and hold the mic to talk.', zh: '拖动屏幕看四周，按住 ▲ ▼ 走路。<br>点招牌可以读它。<br>按住麦克风说话。' } },
  { at: '#goal .mid', title: 'もくひょう', en: { h: 'Your mission', p: 'This sign tells you what to do next. Finish it and the next mission appears.' },
    zh: { h: '你的任务', p: '这个牌子告诉你下一步做什么。完成后会出现下一个任务。' } },
  { at: '#goal .where', title: 'みち', en: { h: 'Find the place', p: 'The yellow arrow points the way and shows how far it is. A pin floats over the place when you face it.' },
    zh: { h: '找到地方', p: '黄色箭头指路，还会显示距离。面向目的地时，上面会浮出一个图钉。' } },
  { at: '#hud .wal', title: 'おかね', en: { h: 'Money (円)', p: 'You start with 2,000円. Buying things, like a coffee, spends it. Spend wisely!' },
    zh: { h: '钱（日元）', p: '你一开始有 2,000 日元。买东西（比如咖啡）会花掉。省着点用！' } },
  { at: '#hud .cf', title: '<ruby>自信<rt>じしん</rt></ruby>', en: { h: 'Confidence', p: 'A petal fills each time you finish a conversation or say Japanese out loud. It never goes down, so mistakes are OK!' },
    zh: { h: '自信', p: '每完成一次对话、或开口说日语，就多一片花瓣。它不会减少，所以别怕说错！' } },
  { at: '#hud .nb', title: '<ruby>手帳<rt>てちょう</rt></ruby>', en: { h: 'Your notebook', p: 'Words you save from signs and phrases you use in real conversations go here. The number shows how many you have. Press <kbd>N</kbd> to check.' },
    zh: { h: '你的手帐', p: '从招牌上存下的词、在对话里真正用上的句子都会记在这里，数字是总数。按 <kbd>N</kbd> 查看。' },
    touch: { en: 'Words you save from signs and phrases you use in real conversations go here. The number shows how many you have.', zh: '从招牌上存下的词、在对话里真正用上的句子都会记在这里，数字是总数。' } },
  { at: '#hud .gear', title: '<ruby>設定<rt>せってい</rt></ruby>', en: { h: 'Settings', p: 'Turn furigana, romaji and translations on or off, switch EN / 中文, answer with your mic, slow the voice down, or change your name and the time of day. <kbd>Esc</kbd> opens it too.' },
    zh: { h: '设置', p: '可以开关假名注音、罗马字和翻译，切换 EN / 中文，用麦克风回答，放慢语速，也能改名字和时间。按 <kbd>Esc</kbd> 也能打开。' },
    touch: { en: 'Turn furigana, romaji and translations on or off, switch EN / 中文, answer with your mic, slow the voice down, or change your name and the time of day.', zh: '可以开关假名注音、罗马字和翻译，切换 EN / 中文，用麦克风回答，放慢语速，也能改名字和时间。' } },
  { at: null, title: 'いってらっしゃい！', en: { h: 'You\'re ready', p: 'First mission: you don\'t know where the school is. Follow the arrow to the station office window (窓口) and ask the staff.' },
    zh: { h: '准备好了', p: '第一个任务：你不知道学校在哪里。跟着箭头去车站的窗口，问问工作人员。' }, last: true },
];
let tourI = -1;
const tourEl = (() => {
  const st = document.createElement('style');
  st.textContent = `
body:not(.touring) .help{display:none!important}
#tour{position:fixed;inset:0;z-index:40;display:none;font-family:var(--font)}
body.touring #tour{display:block}
#tour .hole{position:fixed;border-radius:14px;box-shadow:0 0 0 9999px rgba(10,16,30,.55),0 0 0 2px var(--sun);transition:all .3s ease;pointer-events:none}
#tour .hole.none{left:50%!important;top:50%!important;width:0!important;height:0!important;box-shadow:0 0 0 9999px rgba(10,16,30,.55)}
#tour .cardT{position:fixed;width:340px;max-width:calc(100% - 32px);padding:14px 16px 12px 20px;box-shadow:var(--keyline),var(--lift),inset 4px 0 0 var(--sky);transition:left .3s ease,top .3s ease;animation:uiIn .25s ease-out}
#tour .tt{display:flex;align-items:center;gap:8px;font:900 13px var(--font);color:var(--sun)}
#tour .tt rt{font-size:7px}
#tour .dots{margin-left:auto;display:flex;gap:4px}
#tour .dots i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.22)}
#tour .dots i.on{background:var(--sun)}
#tour h3{margin:4px 0 4px;font:900 19px var(--font)}
#tour p{margin:0;font:500 14px/1.65 var(--font);color:#E4E9EF}
#tour p kbd{margin:1px 1px}
#tour .row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px}
#tour .skip{background:none;border:0;color:#C5D0E6;font:700 13px var(--font);cursor:pointer;padding:6px 2px;text-decoration:underline;text-underline-offset:3px}
#tour .skip:hover{color:#fff}
#tour .nav{display:flex;align-items:center;gap:8px}
#tour .back{display:grid;place-items:center;width:30px;height:30px;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.28);background:transparent;color:#C5D0E6;cursor:pointer;transition:background .12s,color .12s}
#tour .back:hover{background:rgba(255,255,255,.12);color:#fff}
#tour .back svg{margin-left:-2px}`;
  document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'tour';
  el.innerHTML = '<div class="hole"></div><div class="cardT glass" role="dialog" aria-live="polite">'
    + '<div class="tt"><span class="ti"></span><span class="dots"></span></div><h3></h3><p></p>'
    + '<div class="row"><button type="button" class="skip"></button><span class="nav"><button type="button" class="back" aria-label="Back"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="btn ticket go"><span class="tk"></span><span class="lb"></span></button></span></div></div>';
  document.body.appendChild(el);
  return el;
})();
const tourLang = () => { try { return lang === 'zh' ? 'zh' : 'en'; } catch (e) { return 'en'; } };   // lang is declared later, in 340
function tourPaint() {
  const s = TOUR_STEPS[tourI], L = tourLang(), q = c => tourEl.querySelector(c), card = q('.cardT'), hole = q('.hole');
  const touch = matchMedia('(pointer:coarse)').matches;
  q('.ti').innerHTML = s.title;
  q('.dots').innerHTML = TOUR_STEPS.map((_, i) => `<i class="${i <= tourI ? 'on' : ''}"></i>`).join('');
  q('h3').textContent = s[L].h;
  q('p').innerHTML = touch && s.touch ? s.touch[L] : s[L].p;
  q('.skip').textContent = L === 'en' ? 'Skip tour' : '跳过导览';
  q('.skip').style.visibility = s.last ? 'hidden' : '';
  q('.back').style.display = tourI > 0 ? '' : 'none';
  q('.back').setAttribute('aria-label', L === 'en' ? 'Back' : '上一步');
  q('.go .lb').textContent = s.last ? (L === 'en' ? 'Let\'s go!' : '出发！') : tourI === 0 ? (L === 'en' ? 'Show me' : '开始') : (L === 'en' ? 'Next' : '下一步');
  card.style.animation = 'none'; void card.offsetWidth; card.style.animation = '';
  const t = s.at && document.querySelector(s.at), r = t && t.getBoundingClientRect();
  if (!r || !r.width) {   // nothing to point at: card in the middle
    hole.classList.add('none');
    card.style.left = Math.max(16, (innerWidth - card.offsetWidth) / 2) + 'px';
    card.style.top = Math.max(16, (innerHeight - card.offsetHeight) / 2) + 'px';
    return;
  }
  const pad = 6;
  hole.classList.remove('none');
  Object.assign(hole.style, { left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px' });
  const below = r.top + r.height / 2 < innerHeight / 2, cw = card.offsetWidth, ch = card.offsetHeight;
  card.style.left = Math.min(Math.max(16, r.left + r.width / 2 - cw / 2), innerWidth - cw - 16) + 'px';
  card.style.top = (below ? Math.min(r.bottom + pad + 14, innerHeight - ch - 16) : Math.max(16, r.top - pad - 14 - ch)) + 'px';
}
function tourOpen() {
  if (locked()) document.exitPointerLock();
  keys.clear();
  tourI = 0; document.body.classList.add('touring'); tourPaint();
  setTimeout(() => tourEl.querySelector('.go').focus(), 50);
}
function tourEnd() {
  tourI = -1; document.body.classList.remove('touring');
  try { localStorage.setItem('tourDone', '1'); } catch (e) {}
}
function tourNext() { if (tourI >= TOUR_STEPS.length - 1) return tourEnd(); tourI++; tourPaint(); }
function tourBack() { if (tourI > 0) { tourI--; tourPaint(); } }
tourEl.querySelector('.go').addEventListener('click', tourNext);
tourEl.querySelector('.skip').addEventListener('click', tourEnd);
tourEl.querySelector('.back').addEventListener('click', tourBack);
addEventListener('resize', () => { if (tourI >= 0) tourPaint(); });
// keys: Enter / → next, ← back, Esc skip; nothing reaches the street (registered before 330's key tracking)
addEventListener('keydown', e => {
  if (tourI < 0) return;
  e.stopImmediatePropagation(); e.preventDefault();
  if (e.repeat) return;
  if (e.key === 'Enter' || e.key === 'ArrowRight' || e.key === ' ') tourNext();
  else if (e.key === 'ArrowLeft') tourBack();
  else if (e.key === 'Escape') tourEnd();
}, true);
addEventListener('keyup', e => { if (tourI >= 0) e.stopImmediatePropagation(); }, true);
// the first time: wait for the street to load and the passport card to close, then start
(function tourFirst() {
  let seen = false; try { seen = !!localStorage.getItem('tourDone'); } catch (e) {}
  if ((seen && !params.has('tour')) || document.body.classList.contains('shot') || document.body.classList.contains('intro')) return;   // the arrival intro (3697) opens it instead
  if (document.getElementById('loading') || passportEl.classList.contains('on') || document.body.classList.contains('title')) return setTimeout(tourFirst, 300);
  setTimeout(() => passportEl.classList.contains('on') ? tourFirst() : tourOpen(), 400);   // the passport may open just after the title screen (3696)
})();

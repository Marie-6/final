// ---------------------------------------------------------------- the school's note (Day 1, scene 1 in design/06-day-01.md)
// When the passport is stamped and closes, a folded note from the school slips out of it:
//   日本語学校で チェックインしてください (Please check in at the Japanese school). There's no address on it, on purpose:
// without a phone you have to ask people the way. Same paper and ink as the passport pages (3275).
// noteOpen() is called by the arrival intro (3697); the tour starts once the note is put away.
const noteEl = (() => {
  const st = document.createElement('style');
  st.textContent = `
#schoolNote{position:fixed;inset:0;z-index:40;display:none;place-items:center;padding:16px;background:radial-gradient(rgba(10,16,30,.35),rgba(10,16,30,.7));font-family:var(--font)}
#schoolNote.on{display:grid}
body:has(#schoolNote.on) > :not(canvas):not(#schoolNote):not(#loading):not(style):not(script){visibility:hidden}
#schoolNote .paper{position:relative;width:min(440px,100%);padding:26px 28px 20px;border-radius:4px;color:#1D2B4A;background:#F3EEDF;
  background-image:linear-gradient(90deg,transparent 49.6%,rgba(29,43,74,.07) 50%,transparent 50.4%),repeating-linear-gradient(transparent 0 31px,rgba(110,150,200,.16) 31px 32px);
  box-shadow:0 26px 50px rgba(5,10,20,.5),0 0 0 1px rgba(29,43,74,.08);transform:rotate(-1.5deg);animation:noteIn .7s cubic-bezier(.2,.9,.3,1.1) both}
#schoolNote.away .paper{animation:noteOut .35s ease-in both}
#schoolNote .from{display:flex;align-items:center;gap:8px;padding-bottom:8px;margin-bottom:16px;border-bottom:1.5px solid rgba(29,43,74,.18);font:900 11px var(--font);letter-spacing:.16em;color:var(--brown)}
#schoolNote .from b{font:900 16px var(--font);letter-spacing:.08em;color:#1D2B4A}
#schoolNote .msg{font:900 26px/1.9 var(--font);letter-spacing:.04em;text-align:center;margin:6px 0 4px}
#schoolNote .msg rt{font-size:11px;font-weight:700;color:var(--brown)}
#schoolNote .trl{text-align:center;font:600 14px/1.5 var(--font);color:rgba(29,43,74,.7);margin-bottom:18px}
#schoolNote .ft{display:flex;align-items:center;justify-content:space-between;gap:12px}
#schoolNote .sig{font:700 13px var(--font);color:rgba(29,43,74,.6)}
#schoolNote .seal{display:inline-grid;place-items:center;width:30px;height:30px;margin-left:6px;border:2px solid rgba(200,55,47,.75);border-radius:50%;color:rgba(200,55,47,.85);font:900 11px var(--font);transform:rotate(-8deg);vertical-align:middle}
@keyframes noteIn{from{opacity:0;transform:translateY(60px) rotate(6deg) scale(.9)}}
@keyframes noteOut{to{opacity:0;transform:translateY(40px) rotate(-4deg) scale(.95)}}
`;
  document.head.appendChild(st);
  const el = document.createElement('div');
  el.id = 'schoolNote'; el.className = 'notranslate';
  el.innerHTML = `<div class="paper">
<div class="from"><b><ruby>日本語学校<rt>にほんごがっこう</rt></ruby></b><span class="fromT"></span></div>
<div class="msg"><ruby>日本語学校<rt>にほんごがっこう</rt></ruby>で<br>チェックインしてください</div>
<div class="trl"></div>
<div class="ft"><span class="sig"><ruby>受付<rt>うけつけ</rt></ruby><span class="seal">学校</span></span><button type="button" class="btn ticket go"><span class="tk"></span>${uiBtnLabel('はい ▶', 'OK', '好的')}</button></div>
</div>`;
  document.body.appendChild(el);
  return el;
})();
const NOTE_TEXT = {
  en: { from: 'A NOTE FROM THE SCHOOL', tr: 'Please check in at the Japanese school.' },
  zh: { from: '学校的便条', tr: '请到日本语学校办理报到。' },
};
function noteOpen() {
  if (locked()) document.exitPointerLock();
  keys.clear();
  const T = NOTE_TEXT[lang] || NOTE_TEXT.en;
  noteEl.querySelector('.fromT').textContent = T.from; noteEl.querySelector('.trl').textContent = T.tr;
  noteEl.classList.remove('away'); noteEl.classList.add('on');
  setTimeout(() => noteEl.querySelector('.go').focus(), 50);
}
function noteClose() {
  if (!noteEl.classList.contains('on') || noteEl.classList.contains('away')) return;
  noteEl.classList.add('away');
  setTimeout(() => noteEl.classList.remove('on', 'away'), 350);
}
noteEl.querySelector('.go').addEventListener('click', noteClose);
// nothing reaches the street while the note is up; Enter / Space / E puts it away
addEventListener('keydown', e => {
  if (!noteEl.classList.contains('on')) return;
  e.stopImmediatePropagation(); e.preventDefault();
  if (!e.repeat && (e.key === 'Enter' || e.key === ' ' || e.key.toLowerCase() === 'e')) noteClose();
}, true);
addEventListener('keyup', e => { if (noteEl.classList.contains('on')) e.stopImmediatePropagation(); }, true);

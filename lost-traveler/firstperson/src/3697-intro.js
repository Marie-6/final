// ---------------------------------------------------------------- intro: what happens when the train pulls into みなと
// Every time you press はじめる and ride in (3696 titleEnd calls introStart), the game starts the same way:
//   1. the doors open, a short beat, then the passport comes up (3275): make your own name (a saved name is filled in,
//      so Enter keeps it)
//   2. once the passport is stamped and closed, a note from the school slips out: check in at the school (3698)
//   3. once the note is put away, the tour guide walks you through the screen (3295)
// While body.intro is on, 3275's and 3295's own first-visit openers stay quiet so nothing opens twice.
// Without the title screen (?title=0, ?cam, ?bench) those first-visit openers work as before.
const INTRO = { wait: 1200 };   // ms after the doors open before the passport comes up
// the UI stays hidden from the train stopping until the tour starts: no flash of the mission card before the passport
// or between the passport and the note
{ const st = document.createElement('style');
  st.textContent = 'body.intro-wait > :not(canvas):not(#passport):not(#schoolNote):not(#toast):not(#loading):not(style):not(script){visibility:hidden}';
  document.head.appendChild(st); }
// call fn the moment el loses its 'on' class (no polling gap)
function introWhenClosed(el, fn) {
  const ob = new MutationObserver(() => { if (!el.classList.contains('on')) { ob.disconnect(); fn(); } });
  ob.observe(el, { attributes: true, attributeFilter: ['class'] });
}
function introStart() {
  document.body.classList.add('intro', 'intro-wait');
  setTimeout(() => {
    passportOpen();
    introWhenClosed(passportEl, () => {          // passport stamped and closed → the note slips out right away (3698)
      noteOpen();
      introWhenClosed(noteEl, () => {            // note put away → the UI comes back and the tour starts
        document.body.classList.remove('intro-wait');
        setTimeout(() => {
          tourOpen();
          const done = () => tourI >= 0 ? setTimeout(done, 300) : document.body.classList.remove('intro');
          done();
        }, 300);
      });
    });
  }, INTRO.wait);
}

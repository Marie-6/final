// ---------------------------------------------------------------- intro: what happens when the train pulls into みなと
// Every time you press はじめる and ride in (3696 titleEnd calls introStart), the game starts the same way:
//   1. the doors open, a short beat, then the passport comes up (3275): make your own name (a saved name is filled in,
//      so Enter keeps it)
//   2. once the passport is stamped and closed, the tour guide walks you through the screen (3295)
// While body.intro is on, 3275's and 3295's own first-visit openers stay quiet so nothing opens twice.
// Without the title screen (?title=0, ?cam, ?bench) those first-visit openers work as before.
const INTRO = { wait: 1200 };   // ms after the doors open before the passport comes up
function introStart() {
  document.body.classList.add('intro');
  const tourStep = () => {
    if (passportEl.classList.contains('on')) return setTimeout(tourStep, 300);
    setTimeout(() => {
      tourOpen();
      const done = () => tourI >= 0 ? setTimeout(done, 300) : document.body.classList.remove('intro');
      done();
    }, 400);
  };
  setTimeout(() => { passportOpen(); setTimeout(tourStep, 300); }, INTRO.wait);
}

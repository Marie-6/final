// ---------------------------------------------------------------- a short fade to a new time of day
// timeFade('yoru'): the screen dips to black, the light changes (setTime, 280), and it fades back in.
// Used after class (362: 昼) and at the end of Tanaka's second talk (365 line.time: 夜). ?t= in the URL keeps its time for testing.
function timeFade(t, then) {
  if (params.get('t') || current === t) { if (then) then(); return; }
  const f = document.createElement('div');
  f.style.cssText = 'position:fixed;inset:0;z-index:25;background:#0C1220;opacity:0;pointer-events:none;transition:opacity .8s ease';
  document.body.appendChild(f);
  requestAnimationFrame(() => requestAnimationFrame(() => { f.style.opacity = 1; }));
  setTimeout(() => { setTime(t); f.style.opacity = 0; if (then) then(); }, 1100);
  setTimeout(() => f.remove(), 2100);
}

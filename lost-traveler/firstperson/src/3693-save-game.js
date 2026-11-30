// ---------------------------------------------------------------- save game: つづける / CONTINUE on the title screen
// What you've done is kept in localStorage ('save') so the title screen can offer つづける: 円, 自信, the goal sign step,
// the 手帳 (sign words and stamped phrases), the stamps already given, and who you've met. Your name is kept by the passport (3275).
// Hooks in 3696: つづける calls saveLoad() and skips the arrival intro (passport, school note, tour); はじめる starts over
// with saveClear(); titleEnd calls saveStart(). Written every 2 s while you play (only when something changed) and on close.
// Nothing is saved without the title screen (?title=0, ?cam, ?bench), so test runs never touch your save.
const SAVE_KEY = 'save';
let saveLast = '', saveOn = false;
function saveRead() { try { return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { return null; } }
function saveHas() { return !!(saveRead() && playerName.kana); }
function saveWrite() {
  if (!saveOn) return;
  const s = JSON.stringify({ v: 1, yen, confidence, goal: goalStep, nb: [...NB_ITEMS.values()], stamps: [...stampDone], met: [...talkMet] });
  if (s === saveLast) return;
  saveLast = s; try { localStorage.setItem(SAVE_KEY, s); } catch (e) {}
}
function saveLoad() {
  const s = saveRead(); if (!s) return false;
  if (typeof s.yen === 'number') yen = s.yen;
  if (typeof s.confidence === 'number') confidence = Math.min(CONF_MAX, s.confidence);
  for (const it of s.nb || []) notebookSave(it);          // 3405: fills the 手帳 and the HUD word count
  for (const jp of s.stamps || []) stampDone.add(jp);     // 3685: no second stamp for a phrase you already used
  for (const w of s.met || []) talkMet.add(w);            // 365: people you've met greet you with their `again` line
  if (s.goal > goalStep && GOAL_STEPS[s.goal]) { goalStep = s.goal; goalPaint(); }
  if (goalStep >= 3 && !params.get('t')) setTime('hiru');   // 362: after class it's noon
  hudPaint();
  try { localStorage.setItem('tourDone', '1'); } catch (e) {}   // 3295: no tour on a continued game
  return true;
}
function saveClear() { saveLast = ''; try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }
function saveStart() { saveOn = true; saveWrite(); }
setInterval(saveWrite, 2000);
addEventListener('pagehide', saveWrite);

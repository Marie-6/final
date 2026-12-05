// ---------------------------------------------------------------- save game: つづける / CONTINUE on the title screen
// What you've done is kept in localStorage ('save') so the title screen can offer つづける: 円, 自信, the goal sign step,
// the 手帳 (sign words and stamped phrases), the stamps already given, and who you've met. Your name is kept by the passport (3275).
// Hooks in 3696: つづける calls saveLoad() and skips the arrival intro (passport, school note, tour); はじめる starts over
// with saveClear(); titleEnd calls saveStart(). Written every 2 s while you play (only when something changed) and on close.
// Where you were: the last spot you stood on freely (not seated, talking, in class or in the train). Off the station, つづける
// fades in there instead of pulling into 1番線 (3696 titleTick → titleEnd → saveSpotEnter). At the station you ride in as usual.
// Nothing is saved without the title screen (?title=0, ?cam, ?bench), so test runs never touch your save.
const SAVE_KEY = 'save';
let saveLast = '', saveOn = false, saveSpot = null;   // saveSpot: { x, z, fy, yaw } or null (the station)
function saveRead() { try { return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { return null; } }
function saveHas() { return !!(saveRead() && playerName.kana); }
// your spot, only while you're standing free; otherwise the last good one stays
function saveSpotTake() {
  const p = player.pos;
  if (seated || seatAnim || actAnim || talking || lessonStep >= 0 || inTrain(p.x, p.z)) return;
  const atStation = player.fy > STA.PL - 1 || (p.x > STA.x0 - 1 && p.x < STA.x1 + 1 && p.z < STA.zN + 1 && p.z > STA.zS - 1);
  saveSpot = atStation ? null : { x: +p.x.toFixed(2), z: +p.z.toFixed(2), fy: +player.fy.toFixed(3), yaw: +player.yaw.toFixed(3) };
}
function saveWrite() {
  if (!saveOn) return;
  saveSpotTake();
  const s = JSON.stringify({ v: 2, day: gameDay, yen, confidence, goal: GOAL_STEPS[goalStep].id, nb: [...NB_ITEMS.values()], stamps: [...stampDone], met: [...talkMet], spot: saveSpot, home: homeSave() });   // home: your konbini shopping (36989)
  if (s === saveLast) return;
  saveLast = s; try { localStorage.setItem(SAVE_KEY, s); } catch (e) {}
}
function saveLoad() {
  const s = saveRead(); if (!s) return false;
  saveSpot = s.spot && isFinite(s.spot.x) && isFinite(s.spot.z) ? s.spot : null;
  if (s.day > 1 && !params.get('day')) gameDay = s.day;   // 3271: which day you're on
  if (typeof s.yen === 'number') yen = s.yen;
  if (typeof s.confidence === 'number') confidence = Math.min(CONF_MAX, s.confidence);
  for (const it of s.nb || []) notebookSave(it);          // 3405: fills the 手帳 and the HUD word count
  for (const jp of s.stamps || []) stampDone.add(jp);     // 3685: no second stamp for a phrase you already used
  for (const w of s.met || []) talkMet.add(w);            // 365: people you've met greet you with their `again` line
  homeLoad(s.home);                                       // 36989: what you bought, in your hands, on the table, in the fridge
  // v2 saves the step's id; v1 saved its number, from before ばんごはん was added (those steps, in their old order)
  const V1_STEPS = ['ekiin', 'uketsuke', 'class', 'cafe', 'tanakaRoom', 'sakurasou', 'diary', 'day1done', 'jihanki', 'school2', 'tsuzuku'];
  const g = goalAt(typeof s.goal === 'number' ? V1_STEPS[s.goal] : s.goal);
  if (g > goalStep) { goalStep = g; goalPaint(); }
  if (goalStep === goalAt('day1done')) { gameDay = Math.max(gameDay, 2); goalStep = goalAt('jihanki'); }   // saved on the Day 1 クリア card (slept, or saved before waking existed): it's the next morning, day 2's first mission (329)
  if (goalStep >= goalAt('cafe') && !params.get('t')) setTime(goalStep >= goalAt('day1done') ? 'asa' : goalStep >= goalAt('sakurasou') ? 'yoru' : 'hiru');   // 362: after class it's noon; 3662: after Tanaka's card, night; 3694: after sleeping, morning
  goalPaint(); hudPaint();   // the goal card shows the day (3271)
  try { localStorage.setItem('tourDone', '1'); } catch (e) {}   // 3295: no tour on a continued game
  return true;
}
function saveClear() { saveLast = ''; saveSpot = null; try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }
function saveStart() { saveOn = true; saveWrite(); }
setInterval(saveWrite, 2000);
addEventListener('pagehide', saveWrite);
// つづける off the station: stand where you left off and fade in from the black of the title ride
function saveSpotEnter() {
  const sp = saveSpot; if (!sp) return false;
  seated = null; eyeY = 1.62;
  player.pos.set(sp.x, 0, sp.z); player.fy = sp.fy; frame.fy = sp.fy; player.yaw = sp.yaw || 0; player.pitch = .05;
  const f = document.createElement('div');
  f.style.cssText = 'position:fixed;inset:0;z-index:30;background:#0C1220;opacity:1;pointer-events:none;transition:opacity .9s ease';
  document.body.appendChild(f);
  requestAnimationFrame(() => requestAnimationFrame(() => { f.style.opacity = 0; }));
  setTimeout(() => f.remove(), 1200);
  return true;
}

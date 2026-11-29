// ---------------------------------------------------------------- にっき diary: what you did today (the log the diary page writes from)
// diaryNote(kind, data) records one thing (each kind+data once a day); 3407-diary-page.js turns the log into fill-in-the-blank sentences.
//   'met'    'tanaka' | 'barista' | 'ekiin'   365-talk-interaction.js (diaryTalk, every talk line)
//   'askway'                                  365, the 駅員さん's answer to 〜は どこですか
//   'order'  'hot' | 'ice'                    365, the barista's order line
//   'drink'  a DRINKS id                      360-vending-machine-choose-pick.js
//   'class'                                   362-class-begins.js, the lesson finished
// Today's log lasts for this visit (like the 手帳); ended days are kept in localStorage 'diary' (3407).
let DIARY_LOG = [], diaryYen0 = 0, diaryWords0 = 0, diaryStamps0 = 0;   // the wallet and 手帳 counts when today began
const diaryCount = phrase => [...NB_ITEMS.values()].filter(i => (i.kind === 'phrase') === phrase).length;
function diaryDayStart() { diaryYen0 = yen; diaryWords0 = diaryCount(false); diaryStamps0 = diaryCount(true); }
diaryDayStart();
function diaryNote(kind, data) {
  if (!DIARY_LOG.some(e => e.kind === kind && e.data === data)) DIARY_LOG.push({ kind, data });
}
function diaryTalk(who, line) {
  diaryNote('met', who);
  if (line.order) diaryNote('order', line.order);
  if (who === 'ekiin' && line.id === 'school') diaryNote('askway');
}
function diaryStats() {
  return { stamps: diaryCount(true) - diaryStamps0, words: diaryCount(false) - diaryWords0, yen: Math.max(0, diaryYen0 - yen),
    met: DIARY_LOG.filter(e => e.kind === 'met').map(e => e.data) };
}

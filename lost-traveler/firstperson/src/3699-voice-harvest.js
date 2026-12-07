// ---------------------------------------------------------------- voice harvest (?debug only): every line the game can say, for offline voices
// voiceHarvest() lists { voiceId, rate, text } for each line, exactly as speak() would send it to Inworld (364-voice.js),
// for both narrators (Jason, Hina) and both voice speeds (ふつう, ゆっくり). tools/fetch-voices.mjs turns the list into
// sounds/voice/*.mp3 + manifest.json, which voiceFetch plays before asking Inworld.
// New conversation? Add its script to HARVEST_TALKS below.
// Lines made from your name use the name saved now; with another name those few lines go back to Inworld.
// (the 駅員さん's first replies are put into EKIIN when the talk starts (3686), so they're listed here on their own)
const HARVEST_TALKS = () => [TANAKA_DAY1, TANAKA_ROOM, TANAKA_AFTER, TANAKA_DESK, BARISTA_DAY1, EKIIN, { who: 'ekiin', lines: [{ jp: '', choices: [EKIIN_SCHOOL, EKIIN_TRAIN, EKIIN_HELP] }] }, SATO_DAY1, CLASSMATE_TALK, ...['asa', 'hiru', 'yoru'].map(studentTalk), STUDENT_LUNCH, STUDENT_LUNCH_EAT, GUEST_TALK, ...['asa', 'hiru', 'yoru'].map(walkerTalk), BIKE_TALK, BIKE_BARK_TALK, ...CAFE_PAIR_TALKS, ...KONBINI_NIGHT_TALKS, ...RAMEN_COOK_TALKS, KONBINI_CLERK_TALK, ...WRONG_DOORS.map(d => d.script)];
function voiceHarvest() {
  const out = new Map(), set0 = { ...UI_SET };
  const add = (text, who, rate) => {
    const clean = voiceClean(text), voiceId = voiceIdFor(who);
    if (!clean.trim() || !voiceId) return;   // no Inworld voice (e.g. the wrong doors): the built-in voice, already offline
    const r = rate === undefined ? voiceRate(who) * uiVoiceMul() : rate;
    out.set(voiceId + '|' + r + '|' + clean, { voiceId, rate: r, text: clean });
  };
  const narrLines = [];   // everything the narrator reads, collected once, voiced per narrator and speed below
  const N = s => narrLines.push(s);
  // signs (340) and sign words in the 手帳 (3405) are read from their kana
  for (const o of tappables) { const i = o.userData.info; if (i && i.ruby) N(i.ruby.map(([k, r]) => r || k).join('')); }
  // lesson examples (362)
  for (const c of LESSON1) for (const it of c.items || []) N(it.jp);
  N('コーヒーをください');
  // phrases stamped into the 手帳 (3685 → 3405 nbkSay)
  const rewards = [CLASS_STAMP_FROM];
  const walk = v => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') { if (v.reward) rewards.push(v.reward); Object.values(v).forEach(walk); } };
  walk(HARVEST_TALKS().map(playerFill));
  for (const r of rewards) N(nbkSpeech(nbkText(r.jp)));
  // the diary (3407): every sentence with every word you can pick, on a first day and a later day
  const log0 = DIARY_LOG, hist0 = DY_HIST, words0 = diaryWords0;
  try {
    DIARY_LOG = [{ kind: 'askway' }, { kind: 'met', data: 'tanaka' }, { kind: 'class' }, { kind: 'order', data: 'hot' }, { kind: 'order', data: 'ice' }, { kind: 'met', data: 'sato' }];
    for (const hist of [[], [{}]]) for (const d of Object.keys(DRINKS)) for (let w = 1; w <= 11; w++) {
      DY_HIST = hist; DIARY_LOG = DIARY_LOG.filter(e => e.kind !== 'drink').concat([{ kind: 'drink', data: d }]); diaryWords0 = diaryCount(false) - w;
      for (const L of diaryLines()) for (const o of L.opts) N(dyFill(L, o).say);
    }
  } finally { DIARY_LOG = log0; DY_HIST = hist0; diaryWords0 = words0; }
  // fixed lines: settings preview (328), good night / good morning (3407, 3694), the passport (3275)
  KANA_ROWS.forEach(c => N(kanaRowSay(c)));   // the ひらがな chart reading itself (3625)
  N('みなとえき'); N('おやすみなさい'); N('おはようございます'); N('はじめまして。');
  if (playerName.kana) N(`はじめまして。${playerName.kana}です。`);
  try {
    for (const voice of ['normal', 'slow']) {
      UI_SET.voice = voice;
      for (const narr of Object.keys(NARR_VOICES)) { UI_SET.narr = narr; narrLines.forEach(s => add(s, 'narr')); }
      UI_SET.narr = set0.narr;
      for (const S of HARVEST_TALKS().map(playerFill)) for (const l of S.lines) if ((l.by || 'npc') === 'npc') add(l.jp, S.who);
      // your clicked replies, in the boy's and the girl's voice (364-voice.js MY_VOICES)
      for (const look of Object.keys(MY_VOICES)) {
        const look0 = playerName.look; playerName.look = look;
        try { for (const S of HARVEST_TALKS().map(playerFill)) for (const l of S.lines) { if (l.by === 'me') add(l.jp, 'me'); for (const c of l.choices || []) add(c.jp, 'me'); } }
        finally { playerName.look = look0; }
      }
    }
  } finally { Object.assign(UI_SET, set0); }
  return [...out.values()];
}
// saves the list as voice-lines.json (your Downloads folder), for tools/fetch-voices.mjs
function voiceDownload() {
  const a = document.createElement('a'), list = voiceHarvest();
  a.href = URL.createObjectURL(new Blob([JSON.stringify(list, null, 1)], { type: 'application/json' })); a.download = 'voice-lines.json'; a.click();
  return list.length + ' lines';
}
if (params.has('debug')) Object.assign(window, { voiceHarvest, voiceDownload });

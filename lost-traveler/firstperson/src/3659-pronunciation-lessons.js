// ---------------------------------------------------------------- pronunciation lessons with 田中先生
// One row of the kana chart at a time: he says the row, explains the tricky sound, and you say it back (a reply
// ticket: click it or hold M and say it out loud, 3655-talk-mic.js), with "once more, please" to hear it again.
// Used at the 受付 on Day 1 for beginners (366-talk-tanaka.js) and at his desk any time after (36621).
// pronLesson('a' | 'sa' | 'ta' | 'ha', prefix, done) → talk lines: ids get the prefix (so one script can hold the
// same lesson twice), and the lesson's last line goes on to the line `done`.
// a "say it back" reply: the right one, or ask to hear it again
const tdSay = (jp, ro, en, zh, next, again) => ({ by: 'npc', jp: 'どうぞ。', ro: 'Dōzo.', en: 'Go ahead.', zh: '请说。', face: 'smile',
  choices: [{ jp, ro, en, zh, next }, { jp: 'もう {一度|いちど} おねがいします。', ro: 'Mō ichido onegaishimasu.', en: 'Once more, please.', zh: '请再说一遍。', next: again }] });
const PRON_LESSONS = {
  a: [
    { id: 'a', jp: '{日本語|にほんご}の {母音|ぼいん}は {五|いつ}つです。', ro: 'Nihongo no boin wa itsutsu desu.', en: 'Japanese has five vowels.', zh: '日语有五个元音。', act: 'nod' },
    { id: 'a1', jp: 'あ、い、う、え、お。', ro: 'a, i, u, e, o.', en: 'a, i, u, e, o. Short and clear, always the same sound.', zh: 'a、i、u、e、o。短而清楚，发音永远不变。' },
    tdSay('あ、い、う、え、お。', 'a, i, u, e, o.', 'a, i, u, e, o.', 'a、i、u、e、o。', 'a2', 'a1'),
    { id: 'a2', jp: 'いいですね！「う」は {口|くち}を あまり まるく しません。', ro: 'Ii desu ne! "U" wa kuchi o amari maruku shimasen.', en: "Good! For う, don't round your lips much.", zh: '很好！发"う"的时候，嘴唇不要太圆。', face: 'smile', next: '@done' },
  ],
  sa: [
    { id: 'sa', jp: 'さ、し、す、せ、そ。', ro: 'sa, shi, su, se, so.', en: 'sa, shi, su, se, so.', zh: 'sa、shi、su、se、so。' },
    { id: 'sa1', jp: '「し」は「si」じゃなくて「shi」です。', ro: '"Shi" wa "si" ja nakute "shi" desu.', en: 'し is "shi", not "si".', zh: '"し"不是"si"，是"shi"。', act: 'point' },
    tdSay('さ、し、す、せ、そ。', 'sa, shi, su, se, so.', 'sa, shi, su, se, so.', 'sa、shi、su、se、so。', 'sa2', 'sa'),
    { id: 'sa2', jp: 'じょうずです！じゃあ、「すし」。', ro: 'Jōzu desu! Jā, "sushi".', en: 'Very good! Now: "sushi".', zh: '说得好！那么，"寿司"。', face: 'smile' },
    tdSay('すし。', 'sushi.', 'sushi.', 'sushi。', 'sa3', 'sa2'),
    { id: 'sa3', jp: 'ばっちりです！', ro: 'Bacchiri desu!', en: 'Perfect!', zh: '完美！', face: 'smile', act: 'nod', next: '@done' },
  ],
  ta: [
    { id: 'ta', jp: 'た、ち、つ、て、と。', ro: 'ta, chi, tsu, te, to.', en: 'ta, chi, tsu, te, to.', zh: 'ta、chi、tsu、te、to。' },
    { id: 'ta1', jp: '「ち」は「chi」、「つ」は「tsu」です。', ro: '"Chi" wa "chi", "tsu" wa "tsu" desu.', en: 'ち is "chi" and つ is "tsu".', zh: '"ち"读"chi"，"つ"读"tsu"。' },
    tdSay('た、ち、つ、て、と。', 'ta, chi, tsu, te, to.', 'ta, chi, tsu, te, to.', 'ta、chi、tsu、te、to。', 'ta2', 'ta'),
    { id: 'ta2', jp: '「つ」は ちょっと むずかしいですね。「つくえ」。', ro: '"Tsu" wa chotto muzukashii desu ne. "Tsukue".', en: 'つ is a little hard, isn\'t it? Try "tsukue" (desk).', zh: '"つ"有点难吧。试试"つくえ"（桌子）。', act: 'point' },
    tdSay('つくえ。', 'tsukue.', 'tsukue (desk).', 'tsukue（桌子）。', 'ta3', 'ta2'),
    { id: 'ta3', jp: 'そうそう！', ro: 'Sō sō!', en: "That's it!", zh: '对对！', face: 'smile', act: 'nod', next: '@done' },
  ],
  ha: [
    { id: 'ha', jp: 'は、ひ、ふ、へ、ほ。', ro: 'ha, hi, fu, he, ho.', en: 'ha, hi, fu, he, ho.', zh: 'ha、hi、fu、he、ho。' },
    { id: 'ha1', jp: '「ふ」は「hu」と「fu」の あいだです。くちびるを かみません。', ro: '"Fu" wa "hu" to "fu" no aida desu. Kuchibiru o kamimasen.', en: 'ふ is between "hu" and "fu". Don\'t touch your lip with your teeth.', zh: '"ふ"介于"hu"和"fu"之间。不要咬嘴唇。' },
    tdSay('は、ひ、ふ、へ、ほ。', 'ha, hi, fu, he, ho.', 'ha, hi, fu, he, ho.', 'ha、hi、fu、he、ho。', 'ha2', 'ha'),
    { id: 'ha2', jp: 'それから、「わたしは」の「は」は「わ」と {読|よ}みます。', ro: 'Sore kara, "watashi wa" no "wa" wa "wa" to yomimasu.', en: 'Also: the は in わたしは is read "wa".', zh: '还有，"わたしは"里的"は"读作"wa"。', face: 'smile', next: '@done' },
  ],
};
function pronLesson(key, pfx, done) {
  const id = x => x === '@done' ? done : pfx + x;
  const fix = l => ({ ...l, id: l.id && id(l.id), next: l.next && id(l.next), choices: l.choices && l.choices.map(c => ({ ...c, next: c.next && id(c.next) })) });
  return PRON_LESSONS[key].map(fix);
}

// ---------------------------------------------------------------- talk: 田中先生 at his desk in the 職員室 (pronunciation)
// Once you've met him, walk into the teachers' room (152) and talk to him at his desk: he stays in his chair and
// practises pronunciation with you, one row of the kana chart at a time (the lessons are in 3659).
// atDesk: true tells 367-tanaka-3d.js not to walk him to the 受付 window for this talk.
VERBS.hanasu = VERBS.hanasu || { r: [['話', 'はな'], ['す', '']], ro: 'hanasu', en: 'Talk', zh: '说话' };
const TD_MENU = [
  { jp: 'あいうえお', ro: 'a i u e o', en: 'あいうえお (the vowels)', zh: 'あいうえお（元音）', next: 'a' },
  { jp: 'さしすせそ', ro: 'sa shi su se so', en: 'さしすせそ', zh: 'さしすせそ', next: 'sa' },
  { jp: 'たちつてと', ro: 'ta chi tsu te to', en: 'たちつてと', zh: 'たちつてと', next: 'ta' },
  { jp: 'はひふへほ', ro: 'ha hi fu he ho', en: 'はひふへほ', zh: 'はひふへほ', next: 'ha' },
  { jp: 'だいじょうぶです。ありがとうございます。', ro: 'Daijōbu desu. Arigatō gozaimasu.', en: "I'm fine. Thank you very much.", zh: '没关系了，谢谢您。', next: 'bye' },
];
const TANAKA_DESK = {
  who: 'tanaka', name: '田中先生', atDesk: true,
  lines: [
    { jp: 'あ、%NAME%さん。どうしましたか？', ro: 'A, %RO%-san. Dō shimashita ka?', en: "Oh, %RO%-san. What's up?", zh: '啊，%RO%同学。怎么了？', face: 'smile', act: 'nod' },
    { id: 'menu', jp: '{発音|はつおん}の れんしゅうを しましょうか。どれに しますか？', ro: 'Hatsuon no renshū o shimashō ka. Dore ni shimasu ka?', en: 'Shall we practise pronunciation? Which one?', zh: '我们来练习发音吧。练哪个？', choices: TD_MENU },
    ...pronLesson('a', '', 'more'), ...pronLesson('sa', '', 'more'), ...pronLesson('ta', '', 'more'), ...pronLesson('ha', '', 'more'),   // 3659
    // ---- again, or goodbye
    { id: 'more', jp: 'ほかに なにか れんしゅう しますか？', ro: 'Hoka ni nanika renshū shimasu ka?', en: 'Anything else you want to practise?', zh: '还想练习别的吗？', choices: TD_MENU },
    { id: 'bye', jp: '{教室|きょうしつ}の ひらがなの {表|ひょう}も {聞|き}いて みてくださいね。', ro: 'Kyōshitsu no hiragana no hyō mo kiite mite kudasai ne.', en: 'Try listening to the hiragana chart in the classroom, too.', zh: '也去听听教室里的平假名表吧。', act: 'point' },
    { jp: 'いつでも {来|き}てください。', ro: 'Itsudemo kite kudasai.', en: 'Come by any time.', zh: '随时欢迎再来。', face: 'smile', act: 'wave', end: true },
  ],
};
// from beside or in front of his desk, once you've met him and he's in his chair
addAction(TROOM.chair[0] - .3, TROOM.chair[1], 1.9, () => 'hanasu', () => startTalk(TANAKA_DESK), () => !talking && talkMet.has('tanaka') && TANAKA3D.sit, SCH.FL);

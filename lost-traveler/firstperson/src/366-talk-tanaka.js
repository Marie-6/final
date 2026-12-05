// ---------------------------------------------------------------- talk: 田中先生 at the school's 受付 window
// There's a bell on the reception ledge. Ring it and Tanaka-sensei comes to the window (from his desk in the 職員室, 152).
// After はじめまして he asks how much Japanese you know:
// complete beginners practise あいうえお and さしすせそ with him, beginners check the vowels (3659), then the class.
// He appears in 3D at the window (367-tanaka-3d.js). face: 'smile' | 'surprised'; act: 'bow' | 'nod' | 'point' | 'wave'.
VERBS.yobu = { r: [['呼', 'よ'], ['び', ''], ['鈴', 'りん'], ['を', ''], ['鳴', 'な'], ['らす', '']], ro: 'yobirin o narasu', en: 'Ring the bell', zh: '按铃' };
const TANAKA_DAY1 = {
  who: 'tanaka', name: '田中先生', again: 'again',
  lines: [
    { by: 'narr', sfx: 'bell', jp: 'チーン♪', ro: 'chīn', en: '(You ring the bell.)', zh: '（你按了铃。）' },
    { jp: 'はーい！', ro: 'Hāi!', en: 'Coming!', zh: '来了！', face: 'surprised' },
    { jp: 'こんにちは。{日本語|にほんご}{学校|がっこう}へ ようこそ。', ro: 'Konnichiwa. Nihongo gakkō e yōkoso.', en: 'Hello. Welcome to the Japanese school.', zh: '你好。欢迎来到日语学校。', face: 'smile' },
    { jp: 'はじめまして。{田中|たなか}です。', ro: 'Hajimemashite. Tanaka desu.', en: "Nice to meet you. I'm Tanaka.", zh: '初次见面。我是田中。', introduce: true, act: 'bow' },
    { jp: 'この{学校|がっこう}の {先生|せんせい}です。', ro: 'Kono gakkō no sensei desu.', en: "I'm a teacher at this school.", zh: '我是这所学校的老师。' },
    { id: 'ask', jp: 'あなたは？', ro: 'Anata wa?', en: 'And you?', zh: '你呢？',
      choices: [
        { jp: 'はじめまして。%NAME%です。よろしく おねがいします。', ro: 'Hajimemashite. %RO% desu. Yoroshiku onegaishimasu.', en: "Nice to meet you. I'm %RO%. Please treat me well.", zh: '初次见面，我是%RO%。请多关照。', next: 'good' },
        { jp: 'さようなら。', ro: 'Sayōnara.', en: 'Goodbye.', zh: '再见。', next: 'bye', miss: true },
        { jp: 'ありがとう。', ro: 'Arigatō.', en: 'Thank you.', zh: '谢谢。', next: 'thanks', miss: true },
      ] },
    { id: 'bye', jp: 'えっ？ まだ「さようなら」じゃないですよ。', ro: 'E? Mada "sayōnara" ja nai desu yo.', en: 'Huh? It\'s not "goodbye" yet!', zh: '诶？还不是说"再见"的时候哦。', face: 'surprised', next: 'ask' },
    { id: 'thanks', jp: 'ふふ。ここは「はじめまして」ですね。', ro: 'Fufu. Koko wa "hajimemashite" desu ne.', en: 'Heh. Here you\'d say "hajimemashite".', zh: '呵呵。这里应该说"初次见面"哦。', face: 'smile', next: 'ask' },
    { id: 'good', jp: '%NAME%さんですね。よろしく おねがいします！', ro: '%RO%-san desu ne. Yoroshiku onegaishimasu!', en: "%RO%-san, right? Nice to meet you too!", zh: '是%RO%同学吧。请多关照！', face: 'smile', act: 'bow' },
    // how much Japanese do you know? Beginners get a pronunciation lesson (3659) before the class
    { id: 'level', jp: '%NAME%さんは {日本語|にほんご}、どのぐらい わかりますか？', ro: '%RO%-san wa nihongo, dono gurai wakarimasu ka?', en: 'How much Japanese do you know, %RO%-san?', zh: '%RO%同学，你懂多少日语？',
      choices: [
        { jp: 'ぜんぜん わかりません。はじめてです。', ro: 'Zenzen wakarimasen. Hajimete desu.', en: "None at all. It's my first time. (Complete beginner)", zh: '完全不懂。是第一次。（零基础）', next: 'lv0' },
        { jp: 'すこし わかります。', ro: 'Sukoshi wakarimasu.', en: 'A little. (Beginner)', zh: '懂一点。（初学者）', next: 'lv1' },
        { jp: 'まあまあ わかります。', ro: 'Māmā wakarimasu.', en: 'Fairly well. (Intermediate)', zh: '还可以。（中级）', next: 'lv2' },
        { jp: 'よく わかります。', ro: 'Yoku wakarimasu.', en: 'Quite well. (Advanced)', zh: '很懂。（高级）', next: 'lv3' },
      ] },
    { id: 'lv0', jp: 'だいじょうぶですよ！まず {発音|はつおん}を いっしょに れんしゅう しましょう。', ro: 'Daijōbu desu yo! Mazu hatsuon o issho ni renshū shimashō.', en: "That's fine! First, let's practise pronunciation together.", zh: '没关系！我们先一起练习发音吧。', face: 'smile', next: 'd1a' },
    ...pronLesson('a', 'd1', 'd1next'),
    { id: 'd1next', jp: 'つぎは さしすせそ です。', ro: 'Tsugi wa sa shi su se so desu.', en: 'Next: sa shi su se so.', zh: '接下来是さしすせそ。', next: 'd1sa' },
    ...pronLesson('sa', 'd1', 'lvok'),
    { id: 'lv1', jp: 'いいですね。じゃあ、{母音|ぼいん}だけ かくにん しましょう。', ro: 'Ii desu ne. Jā, boin dake kakunin shimashō.', en: "Good. Then let's just check the vowels.", zh: '很好。那我们只确认一下元音吧。', face: 'smile', next: 'b1a' },
    ...pronLesson('a', 'b1', 'lvok'),
    { id: 'lvok', jp: 'よく できました！{発音|はつおん}の れんしゅうは いつでも {職員室|しょくいんしつ}で できますよ。', ro: 'Yoku dekimashita! Hatsuon no renshū wa itsudemo shokuinshitsu de dekimasu yo.', en: 'Well done! You can practise pronunciation with me in the teachers\' room any time.', zh: '做得很好！随时可以来教师办公室练习发音哦。', face: 'smile', act: 'nod', next: 'class' },
    { id: 'lv2', jp: 'すごいですね！じゃあ、{今日|きょう}の クラスは ふくしゅうですね。', ro: 'Sugoi desu ne! Jā, kyō no kurasu wa fukushū desu ne.', en: "Amazing! Then today's class will be review for you.", zh: '真厉害！那今天的课对你来说是复习呢。', face: 'surprised', next: 'class' },
    { id: 'lv3', jp: 'わあ、すごい！でも、この {学校|がっこう}は {初級|しょきゅう}から ですよ。', ro: 'Wā, sugoi! Demo, kono gakkō wa shokyū kara desu yo.', en: 'Wow, impressive! But this school starts from the beginner level.', zh: '哇，真厉害！不过这所学校是从初级开始的哦。', face: 'surprised', next: 'class' },
    { id: 'class', jp: '{初級|しょきゅう}クラスは あちらです。', ro: 'Shokyū kurasu wa achira desu.', en: 'The beginner class is over there.', zh: '初级班在那边。', act: 'point' },
    { jp: 'がんばってください！', ro: 'Ganbatte kudasai!', en: 'Do your best!', zh: '加油！', face: 'smile', act: 'wave', end: true, goal: 'class' },
    { id: 'again', by: 'narr', sfx: 'bell', jp: 'チーン♪', ro: 'chīn', en: '(You ring the bell.)', zh: '（你按了铃。）' },
    { jp: 'あ、%NAME%さん。また {会|あ}いましたね。', ro: 'A, %RO%-san. Mata aimashita ne.', en: 'Oh, %RO%-san. We meet again.', zh: '啊，%RO%同学，又见面了。', face: 'smile', act: 'nod', next: 'class' },
  ],
};
addAction(-20.6, 13.25, 1.4, () => 'yobu', () => startTalk(() => goalStep >= goalAt('sakurasou') ? TANAKA_AFTER : goalStep === goalAt('tanakaRoom') ? TANAKA_ROOM : TANAKA_DAY1),
  () => !talking && player.pos.z > 12.6, SCH.FL);   // only from the hallway side, not from inside the 職員室   // after the café: 3662

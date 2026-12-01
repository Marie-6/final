// ---------------------------------------------------------------- talk: ミンジュ, a classmate in the 初級クラス
// She leans by the window at the back of the classroom (36894-classmate-3d.js). An optional talk, outside the goal steps:
// はじめまして, どこから来ましたか / 〜から来ました, よろしくおねがいします. Your country answer is your pick: every one is right.
VERBS.hanasu = VERBS.hanasu || { r: [['話', 'はな'], ['す', '']], ro: 'hanasu', en: 'Talk', zh: '说话' };
VOICES.classmate = 'Hina';
BUILTIN_VOICE.classmate = { like: /kyoko|o-ren|nanami|ayumi|haruka|female/i, pitch: 1.2 };
TALK_ROLE.classmate = { en: 'classmate · 初級クラス', zh: '同学 · 初級クラス' };
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: '#talk[data-who="classmate"]{--who:#3E7CB1;--hair:#2A1E1A;--face-bg:#BFD7EA}' }));
const CLASS_STAMP_FROM = { place: '初級クラス', jp: '〜からきました', ro: '~ kara kimashita', en: 'I came from ~', zh: '我来自~' };
const CLASSMATE_TALK = {
  who: 'classmate', name: 'ミンジュさん', again: 'again',
  lines: [
    { jp: 'あ、こんにちは！', ro: 'A, konnichiwa!', en: 'Oh, hello!', zh: '啊，你好！', face: 'smile', act: 'wave' },
    { id: 'new', jp: 'あたらしい クラスメートですか？', ro: 'Atarashii kurasumēto desu ka?', en: 'Are you a new classmate?', zh: '你是新同学吗？',
      choices: [
        { jp: 'はい、そうです。', ro: 'Hai, sō desu.', en: "Yes, that's right.", zh: '是的。', next: 'hajime' },
        { jp: 'いただきます。', ro: 'Itadakimasu.', en: "(Said before eating.)", zh: '我开动了。', next: 'eat', miss: true },
      ] },
    { id: 'eat', jp: 'ふふ、ここは {教室|きょうしつ}ですよ。ごはんじゃ ありません。', ro: 'Fufu, koko wa kyōshitsu desu yo. Gohan ja arimasen.', en: "Heh, this is a classroom. It's not mealtime!", zh: '呵呵，这里是教室哦，不是吃饭的时候。', face: 'smile', next: 'new' },
    { id: 'hajime', jp: 'はじめまして。ミンジュです。', ro: 'Hajimemashite. Minju desu.', en: "Nice to meet you. I'm Minju.", zh: '初次见面，我是敏珠。', face: 'smile', act: 'bow', introduce: true,
      choices: [
        { jp: 'はじめまして。%NAME%です。', ro: 'Hajimemashite. %RO% desu.', en: "Nice to meet you. I'm %RO%.", zh: '初次见面，我是%RO%。', next: 'from',
          reward: { place: '初級クラス', jp: 'はじめまして', ro: 'Hajimemashite', en: 'Nice to meet you', zh: '初次见面' } },
        { jp: 'さようなら。', ro: 'Sayōnara.', en: 'Goodbye.', zh: '再见。', next: 'bye', miss: true },
      ] },
    { id: 'bye', jp: 'えっ？ まだ はじめましてですよ！', ro: 'E? Mada hajimemashite desu yo!', en: "Huh? We've only just met!", zh: '诶？我们才刚认识呀！', face: 'surprised', next: 'hajime' },
    { id: 'from', jp: '%NAME%さんは どこから {来|き}ましたか？', ro: '%RO%-san wa doko kara kimashita ka?', en: 'Where are you from, %RO%?', zh: '%RO%，你是从哪里来的？',
      choices: [
        { jp: 'アメリカから {来|き}ました。', ro: 'Amerika kara kimashita.', en: 'I came from America.', zh: '我从美国来。', next: 'me', reward: CLASS_STAMP_FROM },
        { jp: '{中国|ちゅうごく}から {来|き}ました。', ro: 'Chūgoku kara kimashita.', en: 'I came from China.', zh: '我从中国来。', next: 'me', reward: CLASS_STAMP_FROM },
        { jp: 'イギリスから {来|き}ました。', ro: 'Igirisu kara kimashita.', en: 'I came from the UK.', zh: '我从英国来。', next: 'me', reward: CLASS_STAMP_FROM },
      ] },
    { id: 'me', jp: 'そうですか！ わたしは {韓国|かんこく}から {来|き}ました。', ro: 'Sō desu ka! Watashi wa Kankoku kara kimashita.', en: 'Oh, really! I came from Korea.', zh: '是吗！我从韩国来。', face: 'smile', act: 'nod' },
    { id: 'gamba', jp: 'いっしょに がんばりましょう！', ro: 'Issho ni ganbarimashō!', en: "Let's do our best together!", zh: '一起加油吧！', face: 'smile',
      choices: [
        { jp: 'よろしく おねがいします。', ro: 'Yoroshiku onegaishimasu.', en: 'I look forward to it.', zh: '请多关照。', next: 'end',
          reward: { place: '初級クラス', jp: 'よろしくおねがいします', ro: 'Yoroshiku onegaishimasu', en: 'Nice to meet you / Please treat me well', zh: '请多关照' } },
        { jp: 'おやすみなさい。', ro: 'Oyasuminasai.', en: 'Good night.', zh: '晚安。', next: 'sleep', miss: true },
      ] },
    { id: 'sleep', jp: 'ええっ、{授業|じゅぎょう}の {前|まえ}に {寝|ね}ちゃ だめですよ！', ro: 'Ee, jugyō no mae ni necha dame desu yo!', en: "Whoa, no sleeping before class!", zh: '诶，上课前可不能睡觉哦！', face: 'surprised', next: 'gamba' },
    { id: 'end', jp: 'こちらこそ、よろしく おねがいします！', ro: 'Kochira koso, yoroshiku onegaishimasu!', en: 'Likewise, nice to meet you!', zh: '我也请你多关照！', face: 'smile', act: 'bow', end: true },
    { id: 'again', jp: 'あ、%NAME%さん！ {授業|じゅぎょう}、がんばりましょうね。', ro: 'A, %RO%-san! Jugyō, ganbarimashō ne.', en: "Oh, %RO%! Let's do our best in class.", zh: '啊，%RO%！上课一起加油吧。', face: 'smile', act: 'wave', end: true },
  ],
};
